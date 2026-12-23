import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

interface FirebaseAppletConfig {
  projectId?: string;
  firestoreDatabaseId?: string;
}

function loadFirebaseAppletConfig(): FirebaseAppletConfig {
  try {
    const configPath = path.resolve(__dirname, 'firebase-applet-config.json');
    if (fs.existsSync(configPath)) {
      return JSON.parse(fs.readFileSync(configPath, 'utf-8')) as FirebaseAppletConfig;
    }
  } catch (err) {
    console.warn('Could not read firebase-applet-config.json for OG metadata:', err);
  }
  return {};
}

const firebaseConfig = loadFirebaseAppletConfig();

interface ArticleOgMetadata {
  slug: string;
  title: string;
  description: string;
  coverImage: string;
}

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function resolveRequestOrigin(req: express.Request): string {
  const forwardedProto = req.get('x-forwarded-proto')?.split(',')[0]?.trim();
  const proto =
    forwardedProto === 'http' || forwardedProto === 'https'
      ? forwardedProto
      : req.protocol === 'http' || req.protocol === 'https'
      ? req.protocol
      : 'https';
  const rawHost = req.get('x-forwarded-host')?.split(',')[0]?.trim() || req.get('host') || '';
  if (!rawHost || !/^[a-zA-Z0-9.-]+(:\d{1,5})?$/.test(rawHost)) {
    return 'https://sciencebit.com.br';
  }
  return `${proto}://${rawHost}`;
}

interface FirestoreRestValue {
  stringValue?: string;
  timestampValue?: string;
  arrayValue?: { values?: Array<{ stringValue?: string }> };
}

interface CachedPublishedArticle {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  appId: string;
  appName: string;
  appPlayUrl: string;
  category: string;
  tags: string[];
  seoTitle: string;
  seoDescription: string;
  whatsappCopy: string;
  instagramCopy: string;
  coverImage: string;
  videoUrl: string;
  status: 'published';
  authorId: string;
  authorName: string;
  createdAtMs: number;
  updatedAtMs: number;
}

const VALID_APP_IDS = new Set([
  'climaradarpro',
  'meudinheiro',
  'wallstreetscanner',
  'monitorb3',
  'swingtradeai',
  'radarwallstreet',
  'radarb3',
  'geral',
]);
const ARTICLE_CACHE_TTL_MS = 5 * 60 * 1000;
const MAX_SLUG_CACHE_ENTRIES = 300;

let publishedListCache: { expiresAt: number; articles: CachedPublishedArticle[] } | null = null;
let inFlightPublishedList: Promise<CachedPublishedArticle[]> | null = null;
const slugArticleCache = new Map<string, { expiresAt: number; article: CachedPublishedArticle | null }>();
const ogMetaCache = new Map<string, { expiresAt: number; meta: ArticleOgMetadata | null }>();

function setBoundedCache<T>(map: Map<string, T>, key: string, value: T): void {
  if (map.size >= MAX_SLUG_CACHE_ENTRIES) {
    const oldestKey = map.keys().next().value;
    if (oldestKey !== undefined) map.delete(oldestKey);
  }
  map.set(key, value);
}

function mapRestDocToArticle(
  docName: string,
  fields: Record<string, FirestoreRestValue>
): CachedPublishedArticle {
  const id = docName.split('/').pop() || '';
  const createdMs = fields.createdAt?.timestampValue
    ? Date.parse(fields.createdAt.timestampValue) || Date.now()
    : Date.now();
  const updatedMs = fields.updatedAt?.timestampValue
    ? Date.parse(fields.updatedAt.timestampValue) || createdMs
    : createdMs;
  const rawAppId = fields.appId?.stringValue || 'geral';
  const tags = Array.isArray(fields.tags?.arrayValue?.values)
    ? fields.tags!.arrayValue!.values!
        .map((v) => v.stringValue || '')
        .filter((v) => v.length > 0)
    : [];

  return {
    id,
    title: fields.title?.stringValue || '',
    slug: fields.slug?.stringValue || id,
    excerpt: fields.excerpt?.stringValue || '',
    content: fields.content?.stringValue || '',
    appId: VALID_APP_IDS.has(rawAppId) ? rawAppId : 'geral',
    appName: fields.appName?.stringValue || 'ScienceBit Computer',
    appPlayUrl:
      fields.appPlayUrl?.stringValue ||
      'https://play.google.com/store/apps/dev?id=7167093111467129927',
    category: fields.category?.stringValue || 'Novidades',
    tags,
    seoTitle: fields.seoTitle?.stringValue || fields.title?.stringValue || '',
    seoDescription: fields.seoDescription?.stringValue || fields.excerpt?.stringValue || '',
    whatsappCopy: fields.whatsappCopy?.stringValue || '',
    instagramCopy: fields.instagramCopy?.stringValue || '',
    coverImage: fields.coverImage?.stringValue || '/cabecalho-desenvolvedor-4096x2304.jpg',
    videoUrl: fields.videoUrl?.stringValue || '',
    status: 'published',
    authorId: fields.authorId?.stringValue || '',
    authorName: fields.authorName?.stringValue || 'Wilton P. Soares Jr (Tuca)',
    createdAtMs: createdMs,
    updatedAtMs: updatedMs,
  };
}

function getFirestoreRunQueryUrl(): string | null {
  const projectId = firebaseConfig.projectId;
  const databaseId = firebaseConfig.firestoreDatabaseId || '(default)';
  if (!projectId) return null;
  return `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
    projectId
  )}/databases/${encodeURIComponent(databaseId)}/documents:runQuery`;
}

async function fetchCachedPublishedArticles(maxItems = 100): Promise<CachedPublishedArticle[]> {
  const now = Date.now();
  if (publishedListCache && now < publishedListCache.expiresAt) {
    return publishedListCache.articles.slice(0, maxItems);
  }

  if (!inFlightPublishedList) {
    inFlightPublishedList = (async () => {
      const url = getFirestoreRunQueryUrl();
      if (!url) return [];

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);
      try {
        const response = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            structuredQuery: {
              from: [{ collectionId: 'articles' }],
              where: {
                fieldFilter: {
                  field: { fieldPath: 'status' },
                  op: 'EQUAL',
                  value: { stringValue: 'published' },
                },
              },
              orderBy: [{ field: { fieldPath: 'createdAt' }, direction: 'DESCENDING' }],
              limit: 100,
            },
          }),
        });
        if (!response.ok) {
          throw new Error(`Firestore HTTP ${response.status}`);
        }
        const rows = (await response.json()) as Array<{
          document?: { name?: string; fields?: Record<string, FirestoreRestValue> };
        }>;
        const articles: CachedPublishedArticle[] = [];
        const expiresAt = Date.now() + ARTICLE_CACHE_TTL_MS;
        for (const row of rows) {
          if (!row?.document?.name || !row.document.fields) continue;
          const art = mapRestDocToArticle(row.document.name, row.document.fields);
          articles.push(art);
          setBoundedCache(ogMetaCache, art.slug, {
            expiresAt,
            meta: {
              slug: art.slug,
              title: (art.seoTitle || art.title).slice(0, 160),
              description: (art.seoDescription || art.excerpt).slice(0, 320),
              coverImage: art.coverImage.slice(0, 1000),
            },
          });
        }
        articles.sort((a, b) => b.createdAtMs - a.createdAtMs);
        publishedListCache = { expiresAt, articles };
        return articles;
      } finally {
        clearTimeout(timeout);
        inFlightPublishedList = null;
      }
    })();
  }

  const all = await inFlightPublishedList;
  return all.slice(0, maxItems);
}

async function fetchCachedPublishedArticleBySlug(
  slug: string
): Promise<CachedPublishedArticle | null> {
  if (!/^[a-z0-9-]{2,140}$/.test(slug)) return null;
  const now = Date.now();

  if (publishedListCache && now < publishedListCache.expiresAt) {
    const inList = publishedListCache.articles.find((a) => a.slug === slug);
    if (inList) return inList;
  }

  const cached = slugArticleCache.get(slug);
  if (cached && now < cached.expiresAt) {
    return cached.article;
  }

  const url = getFirestoreRunQueryUrl();
  if (!url) return null;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3500);
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        structuredQuery: {
          from: [{ collectionId: 'articles' }],
          where: {
            compositeFilter: {
              op: 'AND',
              filters: [
                {
                  fieldFilter: {
                    field: { fieldPath: 'status' },
                    op: 'EQUAL',
                    value: { stringValue: 'published' },
                  },
                },
                {
                  fieldFilter: {
                    field: { fieldPath: 'slug' },
                    op: 'EQUAL',
                    value: { stringValue: slug },
                  },
                },
              ],
            },
          },
          limit: 1,
        },
      }),
    });
    if (!response.ok) return null;
    const rows = (await response.json()) as Array<{
      document?: { name?: string; fields?: Record<string, FirestoreRestValue> };
    }>;
    for (const row of rows) {
      if (row?.document?.name && row.document.fields) {
        const art = mapRestDocToArticle(row.document.name, row.document.fields);
        const expiresAt = Date.now() + ARTICLE_CACHE_TTL_MS;
        setBoundedCache(slugArticleCache, slug, { expiresAt, article: art });
        return art;
      }
    }
    setBoundedCache(slugArticleCache, slug, {
      expiresAt: Date.now() + 60 * 1000,
      article: null,
    });
    return null;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

async function fetchPublishedArticleOgBySlug(slug: string): Promise<ArticleOgMetadata | null> {
  if (!/^[a-z0-9-]{2,140}$/.test(slug)) return null;
  const now = Date.now();
  const cachedOg = ogMetaCache.get(slug);
  if (cachedOg && now < cachedOg.expiresAt) {
    return cachedOg.meta;
  }

  if (publishedListCache && now < publishedListCache.expiresAt) {
    const match = publishedListCache.articles.find((a) => a.slug === slug);
    if (match) {
      const meta: ArticleOgMetadata = {
        slug,
        title: (match.seoTitle || match.title).slice(0, 160),
        description: (match.seoDescription || match.excerpt).slice(0, 320),
        coverImage: match.coverImage.slice(0, 1000),
      };
      setBoundedCache(ogMetaCache, slug, { expiresAt: now + ARTICLE_CACHE_TTL_MS, meta });
      return meta;
    }
  }

  const url = getFirestoreRunQueryUrl();
  if (!url) return null;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 2500);

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        structuredQuery: {
          from: [{ collectionId: 'articles' }],
          where: {
            compositeFilter: {
              op: 'AND',
              filters: [
                {
                  fieldFilter: {
                    field: { fieldPath: 'status' },
                    op: 'EQUAL',
                    value: { stringValue: 'published' },
                  },
                },
                {
                  fieldFilter: {
                    field: { fieldPath: 'slug' },
                    op: 'EQUAL',
                    value: { stringValue: slug },
                  },
                },
              ],
            },
          },
          select: {
            fields: [
              { fieldPath: 'slug' },
              { fieldPath: 'title' },
              { fieldPath: 'excerpt' },
              { fieldPath: 'seoTitle' },
              { fieldPath: 'seoDescription' },
              { fieldPath: 'coverImage' },
              { fieldPath: 'status' },
            ],
          },
          limit: 1,
        },
      }),
    });

    if (!response.ok) return null;
    const rows = (await response.json()) as Array<{
      document?: { fields?: Record<string, { stringValue?: string }> };
    }>;

    for (const row of rows) {
      const fields = row?.document?.fields;
      if (!fields) continue;
      if (fields.slug?.stringValue === slug) {
        const rawTitle = fields.seoTitle?.stringValue || fields.title?.stringValue || '';
        const rawDesc = fields.seoDescription?.stringValue || fields.excerpt?.stringValue || '';
        const rawCover = fields.coverImage?.stringValue || '';
        if (!rawTitle) return null;
        const meta: ArticleOgMetadata = {
          slug,
          title: rawTitle.slice(0, 160),
          description: rawDesc.slice(0, 320),
          coverImage: rawCover.slice(0, 1000),
        };
        setBoundedCache(ogMetaCache, slug, {
          expiresAt: Date.now() + ARTICLE_CACHE_TTL_MS,
          meta,
        });
        return meta;
      }
    }
    setBoundedCache(ogMetaCache, slug, {
      expiresAt: Date.now() + 60 * 1000,
      meta: null,
    });
    return null;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

function injectArticleMetaTags(
  html: string,
  meta: ArticleOgMetadata,
  origin: string
): string {
  const fullTitle = escapeHtmlAttr(`${meta.title} | ScienceBit`);
  const description = escapeHtmlAttr(meta.description || meta.title);
  const articleUrl = escapeHtmlAttr(`${origin}/?artigo=${encodeURIComponent(meta.slug)}`);

  let absoluteCover = `${origin}/cabecalho-desenvolvedor-4096x2304.jpg`;
  const trimmedCover = meta.coverImage.trim();
  if (/^https:\/\//i.test(trimmedCover)) {
    absoluteCover = trimmedCover;
  } else if (/^\/[a-zA-Z0-9_./-]+$/.test(trimmedCover)) {
    absoluteCover = `${origin}${trimmedCover}`;
  }
  const safeCover = escapeHtmlAttr(absoluteCover);

  return html
    .replace(/<title>[\s\S]*?<\/title>/i, () => `<title>${fullTitle}</title>`)
    .replace(
      /<meta\s+name="description"[\s\S]*?\/?>/i,
      () => `<meta name="description" content="${description}" />`
    )
    .replace(
      /<link\s+rel="canonical"[\s\S]*?\/?>/i,
      () => `<link rel="canonical" href="${articleUrl}" />`
    )
    .replace(
      /<meta\s+property="og:type"[\s\S]*?\/?>/i,
      () => `<meta property="og:type" content="article" />`
    )
    .replace(
      /<meta\s+property="og:url"[\s\S]*?\/?>/i,
      () => `<meta property="og:url" content="${articleUrl}" />`
    )
    .replace(
      /<meta\s+property="og:title"[\s\S]*?\/?>/i,
      () => `<meta property="og:title" content="${fullTitle}" />`
    )
    .replace(
      /<meta\s+property="og:description"[\s\S]*?\/?>/i,
      () => `<meta property="og:description" content="${description}" />`
    )
    .replace(
      /<meta\s+property="og:image"[\s\S]*?\/?>/i,
      () => `<meta property="og:image" content="${safeCover}" />`
    )
    .replace(
      /<meta\s+name="twitter:title"[\s\S]*?\/?>/i,
      () => `<meta name="twitter:title" content="${fullTitle}" />`
    )
    .replace(
      /<meta\s+name="twitter:description"[\s\S]*?\/?>/i,
      () => `<meta name="twitter:description" content="${description}" />`
    )
    .replace(
      /<meta\s+name="twitter:image"[\s\S]*?\/?>/i,
      () => `<meta name="twitter:image" content="${safeCover}" />`
    );
}

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

interface AppContextInfo {
  id: string;
  name: string;
  category: string;
  playUrl: string;
  coverImage: string;
  summary: string;
}

const APP_CONTEXTS: Record<string, AppContextInfo> = {
  climaradarpro: {
    id: 'climaradarpro',
    name: 'Clima & Radar PRO',
    category: 'Clima & Meteorologia',
    playUrl: 'https://play.google.com/store/apps/details?id=com.sciencebit.climaradarpro',
    coverImage: '/assets/images/clima_radar_doppler_satellite_1796913806074.jpg',
    summary:
      'Aplicativo Android de previsão do tempo hiperlocal com Radar Doppler de chuva ao vivo, mapas de satélite em alta definição, alertas inteligentes de tempestades e frentes frias, gráficos de temperatura/umidade/vento/UV e gerador de boletins meteorológicos para WhatsApp.',
  },
  meudinheiro: {
    id: 'meudinheiro',
    name: 'Meu Dinheiro',
    category: 'Finanças Pessoais',
    playUrl: 'https://play.google.com/store/apps/details?id=com.sciencebit.meudinheiro',
    coverImage: '/assets/images/sciencebit_playstore_hero_showcase_1796913807036.jpg',
    summary:
      'Aplicativo Android de controle financeiro pessoal 100% seguro e Offline-First: todos os dados ficam no dispositivo do usuário sem envio a terceiros. Inclui painel de receitas/despesas/patrimônio, gestão completa de cartões de crédito e faturas, contas a vencer e importação de extratos OFX/CSV (Nubank, Itaú, Bradesco, Inter, Caixa, BB).',
  },
  wallstreetscanner: {
    id: 'wallstreetscanner',
    name: 'Wall Street Scanner Pro',
    category: 'Mercado Financeiro EUA',
    playUrl: 'https://play.google.com/store/apps/details?id=com.sciencebit.wallstreetscanner',
    coverImage: '/assets/images/monitor_b3_trading_desk_banner_1796913805276.jpg',
    summary:
      'Plataforma Android de escaneamento quantitativo de mais de 250 ações e ETFs norte-americanos (S&P 500, Nasdaq 100, Dow Jones, Russell 2000) com RSI(14), Estocástico Lento, estratégia Triple Screen de Alexander Elder, retrações de Fibonacci (Golden Zone 38.2%, 50%, 61.8%) e guia didático para swing trade.',
  },
  monitorb3: {
    id: 'monitorb3',
    name: 'Monitor Bolsa de Valores',
    category: 'B3 & Investimentos',
    playUrl: 'https://play.google.com/store/apps/details?id=com.sciencebit.monitorbolsadevaloresswingtrade',
    coverImage: '/assets/images/monitor_b3_trading_desk_banner_1796913805276.jpg',
    summary:
      'Aplicativo Android e plataforma web da ScienceBit para investidores e traders da B3 (ações brasileiras). Identifica ações em sobrevenda e oportunidades de repique usando IFR/RSI (14 e 2), Bandas de Bollinger, SMA/EMA, Triple Screen de Alexander Elder, modelo de Mark Minervini e suporte/resistência com IA.',
  },
  swingtradeai: {
    id: 'swingtradeai',
    name: 'Swing Trade AI',
    category: 'IA & Finanças Quantitativas',
    playUrl: 'https://play.google.com/store/apps/details?id=com.sciencebit.swingtradeai',
    coverImage: '/assets/images/monitor_b3_trading_desk_banner_1796913805276.jpg',
    summary:
      'Aplicativo Android focado em inteligência artificial e probabilidades para Swing Trade: calcula probabilidades de reversão, zonas técnicas de suporte e resistência, relação Risco/Retorno, stops técnicos automatizados e alertas de volume atípico em interface escura ergonômica.',
  },
  radarwallstreet: {
    id: 'radarwallstreet',
    name: 'Radar Wall Street',
    category: 'Alertas EUA (NYSE & NASDAQ)',
    playUrl: 'https://play.google.com/store/apps/dev?id=7167093111467129927',
    coverImage: '/playstore/radar-wallstreet-banner.jpg',
    summary:
      'Aplicativo Android em fase final de produção da ScienceBit Computer voltado a alertas técnicos rápidos e monitoramento contínuo de ações e ETFs norte-americanos (NYSE, NASDAQ, S&P 500 e Nasdaq 100) com foco educacional e compartilhamento ágil via WhatsApp.',
  },
  radarb3: {
    id: 'radarb3',
    name: 'Radar B3',
    category: 'Alertas B3 · Brasil',
    playUrl: 'https://play.google.com/store/apps/dev?id=7167093111467129927',
    coverImage: '/playstore/monitorb3-sentinel-banner.jpg',
    summary:
      'Aplicativo Android em fase final de produção da ScienceBit Computer focado em radar técnico e alertas rápidos para ações da B3 (Ibovespa, Small Caps e FIIs), destacando variações de volume, tendências e zonas de sobrevenda com foco analítico e educacional.',
  },
  geral: {
    id: 'geral',
    name: 'Apps ScienceBit Computer',
    category: 'Ecossistema ScienceBit',
    playUrl: 'https://play.google.com/store/apps/dev?id=7167093111467129927',
    coverImage: '/assets/images/sciencebit_playstore_hero_showcase_1796913807036.jpg',
    summary:
      'Ecossistema de aplicativos Android desenvolvidos pela ScienceBit Computer (Wilton P. Soares Jr - Tuca) na Google Play Store: Wall Street Scanner, Monitor Bolsa de Valores (B3), Swing Trade AI, Clima & Radar PRO, Meu Dinheiro, Radar Wall Street e Radar B3.',
  },
};

function slugify(input: string): string {
  const normalized = input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
  return normalized.length >= 3 ? normalized : `artigo-sciencebit-${Date.now()}`;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '256kb' }));

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'sciencebit-content-hub' });
  });

  // Cached public articles endpoints (5-min server & browser cache to minimize Firestore reads)
  app.get('/api/articles/published', async (req, res) => {
    try {
      const rawLimit = Number(req.query.limit);
      const maxItems = Number.isFinite(rawLimit)
        ? Math.min(100, Math.max(1, Math.floor(rawLimit)))
        : 100;
      const articles = await fetchCachedPublishedArticles(maxItems);
      res.set('Cache-Control', 'public, max-age=300, stale-while-revalidate=600');
      return res.json({ articles });
    } catch (err) {
      console.error('Error serving cached published articles:', err);
      return res.status(502).json({ error: 'Falha ao carregar artigos publicados.' });
    }
  });

  app.get('/api/articles/by-slug/:slug', async (req, res) => {
    try {
      const slug = String(req.params.slug || '').trim().toLowerCase();
      if (!/^[a-z0-9-]{2,140}$/.test(slug)) {
        return res.status(400).json({ error: 'Slug inválido.' });
      }
      const article = await fetchCachedPublishedArticleBySlug(slug);
      if (!article) {
        res.set('Cache-Control', 'public, max-age=60');
        return res.status(404).json({ article: null });
      }
      res.set('Cache-Control', 'public, max-age=300, stale-while-revalidate=600');
      return res.json({ article });
    } catch (err) {
      console.error('Error serving cached article by slug:', err);
      return res.status(502).json({ error: 'Falha ao carregar artigo.' });
    }
  });

  // Server-side Gemini API route for generating SEO articles & promotional copies
  app.post('/api/content/generate', async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        return res.status(503).json({
          error:
            'Chave da API Gemini não configurada no ambiente do servidor. Configure GEMINI_API_KEY em Settings > Secrets.',
        });
      }

      const rawAppId = typeof req.body?.appId === 'string' ? req.body.appId.trim() : 'geral';
      const appInfo = APP_CONTEXTS[rawAppId] || APP_CONTEXTS.geral;
      const topic =
        typeof req.body?.topic === 'string' ? req.body.topic.trim().slice(0, 240) : '';
      const contentType =
        typeof req.body?.contentType === 'string'
          ? req.body.contentType.trim().slice(0, 80)
          : 'Artigo SEO e Guia Prático';
      const tone =
        typeof req.body?.tone === 'string'
          ? req.body.tone.trim().slice(0, 60)
          : 'Profissional, didático e persuasivo';

      const prompt = [
        `Crie um pacote completo de conteúdo editorial e divulgação em Português do Brasil (pt-BR) para o site oficial sciencebit.com.br.`,
        `Aplicativo em foco: ${appInfo.name} (${appInfo.category})`,
        `Link oficial Google Play: ${appInfo.playUrl}`,
        `Descrição real do aplicativo: ${appInfo.summary}`,
        `Formato do conteúdo: ${contentType}`,
        `Tom de voz: ${tone}`,
        topic
          ? `Tema / ângulo solicitado pelo autor: ${topic}`
          : `Escolha um tema altamente buscado no Google Brasil que desperte interesse genuíno e leve o leitor a instalar o aplicativo no Google Play.`,
        ``,
        `Regras obrigatórias:`,
        `- Nunca mencione GitHub nem invente recursos inexistentes no aplicativo.`,
        `- Nunca escreva números fixos de quantidade total de aplicativos da desenvolvedora.`,
        `- Para aplicativos de bolsa/mercado financeiro, mantenha caráter estritamente analítico e educacional (não faça promessas de lucro garantido).`,
        `- No campo "content", escreva um artigo rico, útil e bem estruturado em 4 a 5 seções curtas usando "## Subtítulo" e listas com "- " para leitura escaneável, finalizando com uma chamada clara contendo o link clicável em Markdown para instalar o app na Play Store: [Instalar ${appInfo.name} no Google Play](${appInfo.playUrl}).`,
        `- No campo "whatsappCopy", escreva uma mensagem pronta, natural e envolvente para WhatsApp contendo o link ${appInfo.playUrl}.`,
        `- No campo "instagramCopy", escreva uma legenda envolvente com gancho inicial, benefícios claros e 6 a 8 hashtags relevantes em português.`,
        `- Respeite estritamente os limites de caracteres: title (10-120), excerpt (40-260), seoTitle (30-65), seoDescription (100-160), tags (4 a 6 termos curtos).`,
      ].join('\n');

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        system_instruction:
          'Você é um redator sênior de SEO, ASO (App Store Optimization) e marketing de aplicativos Android no Brasil, escrevendo para a marca ScienceBit Computer (sciencebit.com.br). Responda exclusivamente em JSON válido seguindo o schema.',
        input: prompt,
        generation_config: {
          thinking_level: 'low',
        },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              title: { type: 'string', description: 'Título chamativo e otimizado para SEO (10 a 120 caracteres).' },
              slug: { type: 'string', description: 'Slug URL em minúsculas sem acentos, separado por hífens.' },
              excerpt: { type: 'string', description: 'Resumo de 1 a 2 frases para o card do artigo (40 a 260 caracteres).' },
              content: { type: 'string', description: 'Corpo completo do artigo com subtítulos ## e listas com - .' },
              category: { type: 'string', description: 'Categoria curta (ex: Clima & Radar, Finanças Pessoais, Análise Técnica B3).' },
              tags: {
                type: 'array',
                items: { type: 'string' },
                description: 'Lista de 4 a 6 palavras-chave SEO curtas.',
              },
              seoTitle: { type: 'string', description: 'Meta Title para Google Search (30 a 65 caracteres).' },
              seoDescription: { type: 'string', description: 'Meta Description para Google Search (100 a 160 caracteres).' },
              whatsappCopy: { type: 'string', description: 'Mensagem formatada pronta para compartilhar no WhatsApp com o link do Google Play.' },
              instagramCopy: { type: 'string', description: 'Legenda pronta para Instagram/redes sociais com hashtags.' },
            },
            required: [
              'title',
              'slug',
              'excerpt',
              'content',
              'category',
              'tags',
              'seoTitle',
              'seoDescription',
              'whatsappCopy',
              'instagramCopy',
            ],
          },
        },
        store: false,
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        return res.status(502).json({
          error: 'O modelo não retornou texto. Tente novamente em alguns segundos.',
        });
      }

      const parsed = JSON.parse(rawText);
      const cleanTags = Array.isArray(parsed.tags)
        ? parsed.tags
            .map((t: unknown) => String(t ?? '').trim().slice(0, 40))
            .filter((t: string) => t.length > 0)
            .slice(0, 8)
        : [appInfo.category];

      return res.json({
        title: String(parsed.title || '').trim().slice(0, 160),
        slug: slugify(String(parsed.slug || parsed.title || appInfo.name)),
        excerpt: String(parsed.excerpt || '').trim().slice(0, 320),
        content: String(parsed.content || '').trim().slice(0, 20000),
        appId: appInfo.id,
        appName: appInfo.name,
        appPlayUrl: appInfo.playUrl,
        category: String(parsed.category || appInfo.category).trim().slice(0, 60),
        tags: cleanTags.length > 0 ? cleanTags : [appInfo.category],
        seoTitle: String(parsed.seoTitle || parsed.title || '').trim().slice(0, 90),
        seoDescription: String(parsed.seoDescription || parsed.excerpt || '').trim().slice(0, 180),
        whatsappCopy: String(parsed.whatsappCopy || '').trim().slice(0, 1200),
        instagramCopy: String(parsed.instagramCopy || '').trim().slice(0, 1800),
        coverImage: appInfo.coverImage,
      });
    } catch (error) {
      console.error('Error generating content with Gemini:', error);
      const message =
        error instanceof Error ? error.message : 'Erro interno ao gerar conteúdo com IA.';
      return res.status(500).json({ error: message });
    }
  });

  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });

    // Inject dynamic Open Graph & Twitter tags when sharing an article URL (/?artigo=<slug>)
    app.get('/', async (req, res, next) => {
      const slug = typeof req.query.artigo === 'string' ? req.query.artigo.trim() : '';
      if (!slug) return next();

      try {
        const articleMeta = await fetchPublishedArticleOgBySlug(slug);
        if (!articleMeta) return next();

        const rawHtml = fs.readFileSync(path.resolve(__dirname, 'index.html'), 'utf-8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, rawHtml);
        const withOg = injectArticleMetaTags(transformed, articleMeta, resolveRequestOrigin(req));
        return res.status(200).set({ 'Content-Type': 'text/html; charset=utf-8' }).end(withOg);
      } catch (err) {
        console.error('Error injecting dev article OG tags:', err);
        return next();
      }
    });

    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    const distIndexPath = path.join(distPath, 'index.html');

    app.get('/', async (req, res, next) => {
      const slug = typeof req.query.artigo === 'string' ? req.query.artigo.trim() : '';
      if (!slug) return next();

      try {
        const articleMeta = await fetchPublishedArticleOgBySlug(slug);
        if (!articleMeta) return next();

        const rawHtml = fs.readFileSync(distIndexPath, 'utf-8');
        const withOg = injectArticleMetaTags(rawHtml, articleMeta, resolveRequestOrigin(req));
        return res.status(200).set({ 'Content-Type': 'text/html; charset=utf-8' }).end(withOg);
      } catch (err) {
        console.error('Error injecting prod article OG tags:', err);
        return next();
      }
    });

    app.use(
      express.static(distPath, {
        setHeaders: (res, filePath) => {
          if (filePath.endsWith('.html')) {
            res.setHeader('Cache-Control', 'no-cache');
          } else if (filePath.includes(`${path.sep}assets${path.sep}`)) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          } else {
            res.setHeader('Cache-Control', 'public, max-age=86400');
          }
        },
      })
    );

    app.get('/politica-de-privacidade', (_req, res) => {
      res.sendFile(path.join(distPath, 'politica-de-privacidade.html'));
    });
    app.get('/privacy', (_req, res) => {
      res.sendFile(path.join(distPath, 'privacy.html'));
    });

    app.get('*', async (req, res) => {
      const slug = typeof req.query.artigo === 'string' ? req.query.artigo.trim() : '';
      if (slug) {
        try {
          const articleMeta = await fetchPublishedArticleOgBySlug(slug);
          if (articleMeta) {
            const rawHtml = fs.readFileSync(distIndexPath, 'utf-8');
            const withOg = injectArticleMetaTags(rawHtml, articleMeta, resolveRequestOrigin(req));
            return res.status(200).set({ 'Content-Type': 'text/html; charset=utf-8' }).end(withOg);
          }
        } catch (err) {
          console.error('Error injecting fallback article OG tags:', err);
        }
      }
      return res.sendFile(distIndexPath);
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ScienceBit server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
