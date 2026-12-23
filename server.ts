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

async function fetchPublishedArticleOgBySlug(slug: string): Promise<ArticleOgMetadata | null> {
  if (!/^[a-z0-9-]{2,140}$/.test(slug)) return null;
  const projectId = firebaseConfig.projectId;
  const databaseId = firebaseConfig.firestoreDatabaseId || '(default)';
  if (!projectId) return null;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 2500);

  try {
    const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
      projectId
    )}/databases/${encodeURIComponent(databaseId)}/documents:runQuery`;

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
        return {
          slug,
          title: rawTitle.slice(0, 160),
          description: rawDesc.slice(0, 320),
          coverImage: rawCover.slice(0, 1000),
        };
      }
    }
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
  geral: {
    id: 'geral',
    name: 'Apps ScienceBit Computer',
    category: 'Ecossistema ScienceBit',
    playUrl: 'https://play.google.com/store/apps/dev?id=7167093111467129927',
    coverImage: '/assets/images/sciencebit_playstore_hero_showcase_1796913807036.jpg',
    summary:
      'Ecossistema de aplicativos Android desenvolvidos pela ScienceBit Computer (Wilton P. Soares Jr - Tuca) na Google Play Store: Clima & Radar PRO, Meu Dinheiro, Wall Street Scanner Pro, Monitor Bolsa de Valores (B3) e Swing Trade AI.',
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

    app.use(express.static(distPath));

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
