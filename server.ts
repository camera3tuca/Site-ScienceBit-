import 'dotenv/config';
import crypto from 'crypto';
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
  'climaradarproplus',
  'meudinheiro',
  'wallstreetscanner',
  'wallstreetscannerpro',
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

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function escapeHtmlText(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function safeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c').replace(/-->/g, '--\\>');
}

function resolveAbsoluteUrl(rawUrl: string, origin: string, fallbackPath: string): string {
  const trimmed = (rawUrl || '').trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^\/[a-zA-Z0-9_./-]+$/.test(trimmed)) return `${origin}${trimmed}`;
  return `${origin}${fallbackPath}`;
}

function markdownInlineToHtml(text: string): string {
  const escaped = escapeHtmlText(text);
  return escaped
    .replace(
      /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
      (_m, label, href) => `<a href="${escapeHtmlAttr(href)}" rel="noopener noreferrer">${label}</a>`
    )
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>');
}

function markdownToSemanticHtml(content: string): string {
  const blocks = (content || '')
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);
  const htmlParts: string[] = [];

  for (const block of blocks) {
    if (block.startsWith('### ')) {
      htmlParts.push(`<h3>${markdownInlineToHtml(block.replace(/^###\s+/, ''))}</h3>`);
      continue;
    }
    if (block.startsWith('## ')) {
      htmlParts.push(`<h2>${markdownInlineToHtml(block.replace(/^##\s+/, ''))}</h2>`);
      continue;
    }
    const lines = block
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length > 0 && lines.every((l) => /^[-*•]\s+/.test(l))) {
      const items = lines
        .map((l) => `<li>${markdownInlineToHtml(l.replace(/^[-*•]\s+/, ''))}</li>`)
        .join('');
      htmlParts.push(`<ul>${items}</ul>`);
      continue;
    }
    htmlParts.push(`<p>${markdownInlineToHtml(lines.join(' '))}</p>`);
  }

  return htmlParts.join('\n');
}

function injectRootContent(html: string, innerHtml: string): string {
  return html.replace(/<div id="root"><\/div>/i, () => `<div id="root">${innerHtml}</div>`);
}

function injectArticleMetaTags(
  html: string,
  meta: ArticleOgMetadata,
  origin: string,
  fullArticle?: CachedPublishedArticle | null
): string {
  const fullTitle = escapeHtmlAttr(`${meta.title} | ScienceBit`);
  const description = escapeHtmlAttr(meta.description || meta.title);
  const canonicalUrl = `${origin}/artigo/${encodeURIComponent(meta.slug)}`;
  const articleUrl = escapeHtmlAttr(canonicalUrl);

  const absoluteCover = resolveAbsoluteUrl(
    meta.coverImage,
    origin,
    '/cabecalho-desenvolvedor-4096x2304.jpg'
  );
  const safeCover = escapeHtmlAttr(absoluteCover);

  let updated = html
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

  if (fullArticle) {
    const publishedIso = new Date(fullArticle.createdAtMs).toISOString();
    const modifiedIso = new Date(fullArticle.updatedAtMs || fullArticle.createdAtMs).toISOString();

    const schemaGraph: Record<string, unknown>[] = [
      {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: fullArticle.title,
        description: fullArticle.seoDescription || fullArticle.excerpt,
        image: [absoluteCover],
        inLanguage: 'pt-BR',
        articleSection: fullArticle.category,
        keywords: fullArticle.tags.join(', '),
        datePublished: publishedIso,
        dateModified: modifiedIso,
        author: {
          '@type': 'Person',
          name: fullArticle.authorName || 'Wilton de Paula Soares Junior (Tuca)',
        },
        publisher: {
          '@type': 'Organization',
          name: 'ScienceBit Computer',
          url: `${origin}/`,
          logo: {
            '@type': 'ImageObject',
            url: `${origin}/icone-desenvolvedor-512x512.png`,
          },
        },
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': canonicalUrl,
        },
        about: {
          '@type': 'SoftwareApplication',
          name: fullArticle.appName,
          operatingSystem: 'ANDROID',
          url: fullArticle.appPlayUrl,
        },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'ScienceBit Computer', item: `${origin}/` },
          { '@type': 'ListItem', position: 2, name: 'Blog Técnico', item: `${origin}/#artigos` },
          { '@type': 'ListItem', position: 3, name: fullArticle.title, item: canonicalUrl },
        ],
      },
    ];

    if (fullArticle.videoUrl && /^https?:\/\//i.test(fullArticle.videoUrl)) {
      schemaGraph.push({
        '@context': 'https://schema.org',
        '@type': 'VideoObject',
        name: fullArticle.title,
        description: fullArticle.excerpt || fullArticle.seoDescription,
        thumbnailUrl: [absoluteCover],
        uploadDate: publishedIso,
        contentUrl: fullArticle.videoUrl,
        embedUrl: fullArticle.videoUrl,
        publisher: {
          '@type': 'Organization',
          name: 'ScienceBit Computer',
        },
      });
    }

    const schemaTags = schemaGraph
      .map((obj) => `<script type="application/ld+json">${safeJsonLd(obj)}</script>`)
      .join('\n');
    updated = updated.replace(/<\/head>/i, () => `${schemaTags}\n</head>`);

    const ssrArticleHtml = [
      `<main style="max-width:860px;margin:0 auto;padding:24px;font-family:sans-serif;color:#0f172a;background:#fff">`,
      `<nav aria-label="Breadcrumb"><a href="${escapeHtmlAttr(origin)}/">ScienceBit Computer</a> &rsaquo; <a href="${escapeHtmlAttr(origin)}/#artigos">Blog Técnico</a> &rsaquo; <span>${escapeHtmlText(fullArticle.category)}</span></nav>`,
      `<article>`,
      `<header>`,
      `<h1>${escapeHtmlText(fullArticle.title)}</h1>`,
      `<p><strong>${escapeHtmlText(fullArticle.appName)}</strong> · <time datetime="${escapeHtmlAttr(publishedIso)}">${escapeHtmlText(publishedIso.slice(0, 10))}</time> · ${escapeHtmlText(fullArticle.authorName)}</p>`,
      `<p>${escapeHtmlText(fullArticle.excerpt)}</p>`,
      `<p><a href="${escapeHtmlAttr(fullArticle.appPlayUrl)}" rel="noopener noreferrer">Instalar ${escapeHtmlText(fullArticle.appName)} no Google Play</a></p>`,
      `</header>`,
      `<section>${markdownToSemanticHtml(fullArticle.content)}</section>`,
      fullArticle.tags.length > 0
        ? `<footer><p>Tags: ${escapeHtmlText(fullArticle.tags.join(', '))}</p></footer>`
        : '',
      `</article>`,
      `</main>`,
    ].join('\n');

    updated = injectRootContent(updated, ssrArticleHtml);
  }

  return updated;
}

const HOME_FAQ_ITEMS = [
  {
    q: 'O aplicativo Wall Street Scanner é gratuito?',
    a: 'Sim. O Wall Street Scanner oferece acesso gratuito a 50 ativos norte-americanos sem anúncios e sem coleta de dados pessoais, com assinaturas opcionais no Google Play (Bronze, Prata e Ouro) para desbloquear até 100% dos mais de 250 ativos de NYSE e NASDAQ.',
  },
  {
    q: 'Quais indicadores técnicos o Wall Street Scanner e o Monitor Bolsa de Valores (B3) utilizam?',
    a: 'Os scanners quantitativos da ScienceBit combinam RSI/IFR (14 e 2), Estocástico Lento, Bandas de Bollinger, médias SMA/EMA, Triple Screen de Alexander Elder, Trend Template de Mark Minervini, retrações de Fibonacci (Golden Zone 61.8%) e simulador de risco.',
  },
  {
    q: 'O aplicativo Meu Dinheiro envia meus dados bancários para a nuvem?',
    a: 'Não. O Meu Dinheiro usa arquitetura 100% Offline-First: todos os lançamentos, cartões e extratos OFX/CSV importados permanecem exclusivamente no dispositivo Android do usuário, sem envio a terceiros.',
  },
  {
    q: 'O Clima Pro ScienceBit mostra chuva ao vivo por Radar Doppler?',
    a: 'Sim. O Clima Pro ScienceBit combina Radar Doppler de precipitação ao vivo, imagens de satélite orbital em alta definição, alertas de tempestades severas, previsão estendida de 14 dias e gerador de boletins prontos para WhatsApp.',
  },
  {
    q: 'O Radar B3 já está disponível e o que é o Radar Wall Street?',
    a: 'O RadarB3 já está disponível na Google Play Store (https://play.google.com/store/apps/details?id=com.sciencebit.radarb3): acompanha o pregão da B3 em tempo real, com cotações de ações, FIIs, BDRs e ETFs, monitor de oscilação intradia e preço-alvo com avisos no WhatsApp, boletim de encerramento, agenda de proventos e taxas do Tesouro Direto. O Radar Wall Street (ações e ETFs da NYSE/NASDAQ) continua em fase final de produção.',
  },
];

function injectHomeSsrHtml(
  html: string,
  articles: CachedPublishedArticle[],
  origin: string
): string {
  const appsListHtml = Object.values(APP_CONTEXTS)
    .filter((a) => a.id !== 'geral')
    .map(
      (a) =>
        `<li><h3><a href="${escapeHtmlAttr(a.playUrl)}" rel="noopener noreferrer">${escapeHtmlText(
          a.name
        )}</a> (${escapeHtmlText(a.category)})</h3><p>${escapeHtmlText(a.summary)}</p></li>`
    )
    .join('\n');

  const recentArticlesHtml = articles
    .slice(0, 20)
    .map((art) => {
      const url = `${origin}/artigo/${encodeURIComponent(art.slug)}`;
      const dateStr = new Date(art.createdAtMs).toISOString().slice(0, 10);
      return `<li><article><h3><a href="${escapeHtmlAttr(url)}">${escapeHtmlText(
        art.title
      )}</a></h3><p>${escapeHtmlText(art.appName)} · ${escapeHtmlText(
        art.category
      )} · ${dateStr}</p><p>${escapeHtmlText(art.excerpt)}</p></article></li>`;
    })
    .join('\n');

  const faqHtml = HOME_FAQ_ITEMS.map(
    (item) =>
      `<dt><strong>${escapeHtmlText(item.q)}</strong></dt><dd>${escapeHtmlText(item.a)}</dd>`
  ).join('\n');

  const ssrHome = [
    `<main style="max-width:960px;margin:0 auto;padding:24px;font-family:sans-serif;color:#e2e8f0;background:#020617">`,
    `<header>`,
    `<h1>ScienceBit Computer – Aplicativos Android Oficiais no Google Play</h1>`,
    `<p>Ecossistema independente de aplicativos Android de análise quantitativa para Wall Street (NYSE/NASDAQ) e B3 (Brasil), meteorologia com Radar Doppler ao vivo e finanças pessoais 100% Offline-First. Site disponível em 7 idiomas (PT, EN, ES, JA, ZH, DE, FR).</p>`,
    `<p><a href="https://play.google.com/store/apps/dev?id=7167093111467129927">Página Oficial ScienceBit no Google Play</a> | <a href="${escapeHtmlAttr(origin)}/llms.txt">Índice para IAs (llms.txt)</a> | <a href="${escapeHtmlAttr(origin)}/feed.xml">Feed RSS</a></p>`,
    `</header>`,
    `<section><h2>Aplicativos Android ScienceBit</h2><ul>${appsListHtml}</ul></section>`,
    recentArticlesHtml
      ? `<section><h2>Blog Técnico ScienceBit – Artigos Publicados</h2><ul>${recentArticlesHtml}</ul></section>`
      : '',
    `<section><h2>Perguntas Frequentes (FAQ)</h2><dl>${faqHtml}</dl></section>`,
    `</main>`,
  ].join('\n');

  return injectRootContent(html, ssrHome);
}

function buildRobotsTxt(origin: string): string {
  return [
    '# ScienceBit Computer - robots.txt (SEO + AI Search Crawlers)',
    'User-agent: *',
    'Allow: /',
    '',
    'User-agent: Googlebot',
    'Allow: /',
    '',
    'User-agent: Google-Extended',
    'Allow: /',
    '',
    'User-agent: OAI-SearchBot',
    'Allow: /',
    '',
    'User-agent: ChatGPT-User',
    'Allow: /',
    '',
    'User-agent: GPTBot',
    'Allow: /',
    '',
    'User-agent: PerplexityBot',
    'Allow: /',
    '',
    'User-agent: ClaudeBot',
    'Allow: /',
    '',
    'User-agent: Bingbot',
    'Allow: /',
    '',
    `Sitemap: ${origin}/sitemap.xml`,
    `# AI Knowledge Index: ${origin}/llms.txt`,
    `# Full AI Knowledge Base: ${origin}/llms-full.txt`,
    `# RSS Feed: ${origin}/feed.xml`,
    '',
  ].join('\n');
}

function buildSitemapXml(origin: string, articles: CachedPublishedArticle[]): string {
  const langs = [
    { hreflang: 'pt-BR', param: 'pt' },
    { hreflang: 'en', param: 'en' },
    { hreflang: 'es', param: 'es' },
    { hreflang: 'ja', param: 'ja' },
    { hreflang: 'zh-Hans', param: 'zh' },
    { hreflang: 'de', param: 'de' },
    { hreflang: 'fr', param: 'fr' },
  ];
  const todayIso = new Date().toISOString().slice(0, 10);
  const hreflangLinks = langs
    .map(
      (l) =>
        `    <xhtml:link rel="alternate" hreflang="${l.hreflang}" href="${escapeXml(
          `${origin}/?lang=${l.param}`
        )}" />`
    )
    .concat([
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(`${origin}/`)}" />`,
    ])
    .join('\n');

  const urls: string[] = [
    [
      '  <url>',
      `    <loc>${escapeXml(`${origin}/`)}</loc>`,
      `    <lastmod>${todayIso}</lastmod>`,
      '    <changefreq>daily</changefreq>',
      '    <priority>1.0</priority>',
      hreflangLinks,
      '  </url>',
    ].join('\n'),
    [
      '  <url>',
      `    <loc>${escapeXml(`${origin}/politica-de-privacidade`)}</loc>`,
      `    <lastmod>${todayIso}</lastmod>`,
      '    <changefreq>monthly</changefreq>',
      '    <priority>0.3</priority>',
      '  </url>',
    ].join('\n'),
    [
      '  <url>',
      `    <loc>${escapeXml(`${origin}/privacy`)}</loc>`,
      `    <lastmod>${todayIso}</lastmod>`,
      '    <changefreq>monthly</changefreq>',
      '    <priority>0.3</priority>',
      '  </url>',
    ].join('\n'),
  ];

  for (const art of articles) {
    const loc = `${origin}/artigo/${encodeURIComponent(art.slug)}`;
    const lastmod = new Date(art.updatedAtMs || art.createdAtMs).toISOString().slice(0, 10);
    const imgUrl = resolveAbsoluteUrl(
      art.coverImage,
      origin,
      '/cabecalho-desenvolvedor-4096x2304.jpg'
    );
    urls.push(
      [
        '  <url>',
        `    <loc>${escapeXml(loc)}</loc>`,
        `    <lastmod>${lastmod}</lastmod>`,
        '    <changefreq>weekly</changefreq>',
        '    <priority>0.8</priority>',
        '    <image:image>',
        `      <image:loc>${escapeXml(imgUrl)}</image:loc>`,
        `      <image:title>${escapeXml(art.title)}</image:title>`,
        '    </image:image>',
        '  </url>',
      ].join('\n')
    );
  }

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
    ...urls,
    '</urlset>',
  ].join('\n');
}

function buildRssFeedXml(origin: string, articles: CachedPublishedArticle[]): string {
  const nowRfc = new Date().toUTCString();
  const items = articles.slice(0, 50).map((art) => {
    const link = `${origin}/artigo/${encodeURIComponent(art.slug)}`;
    const pubDate = new Date(art.createdAtMs).toUTCString();
    const imgUrl = resolveAbsoluteUrl(
      art.coverImage,
      origin,
      '/cabecalho-desenvolvedor-4096x2304.jpg'
    );
    return [
      '    <item>',
      `      <title>${escapeXml(art.title)}</title>`,
      `      <link>${escapeXml(link)}</link>`,
      `      <guid isPermaLink="true">${escapeXml(link)}</guid>`,
      `      <pubDate>${pubDate}</pubDate>`,
      `      <category>${escapeXml(art.category)}</category>`,
      `      <description>${escapeXml(art.seoDescription || art.excerpt)}</description>`,
      `      <media:content url="${escapeXml(imgUrl)}" medium="image" />`,
      '    </item>',
    ].join('\n');
  });

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/">',
    '  <channel>',
    '    <title>ScienceBit Computer – Blog Técnico &amp; Aplicativos Android</title>',
    `    <link>${escapeXml(`${origin}/`)}</link>`,
    `    <atom:link href="${escapeXml(`${origin}/feed.xml`)}" rel="self" type="application/rss+xml" />`,
    '    <description>Artigos técnicos diários sobre análise quantitativa em Wall Street e B3, inteligência artificial, finanças pessoais Offline-First e meteorologia com Radar Doppler.</description>',
    '    <language>pt-BR</language>',
    `    <lastBuildDate>${nowRfc}</lastBuildDate>`,
    ...items,
    '  </channel>',
    '</rss>',
  ].join('\n');
}

function buildLlmsTxt(origin: string, articles: CachedPublishedArticle[], full = false): string {
  const lines: string[] = [
    '# ScienceBit Computer',
    '',
    '> Independent Android app studio created by Wilton de Paula Soares Junior (Tuca) in Brazil, focused on quantitative financial scanners for US (NYSE/NASDAQ) and Brazilian (B3) stock markets, hyperlocal Doppler weather radar, and 100% Offline-First private personal finance apps.',
    '',
    `- Website: ${origin}/`,
    '- Google Play Developer Page: https://play.google.com/store/apps/dev?id=7167093111467129927',
    '- Support Email: camera3.tuca@gmail.com',
    '- WhatsApp: https://wa.me/5562942632021',
    '- Languages Supported on Website: Portuguese (pt-BR), English (en), Spanish (es), Japanese (ja), Chinese (zh), German (de), French (fr)',
    `- Sitemap: ${origin}/sitemap.xml`,
    `- RSS Feed: ${origin}/feed.xml`,
    `- Expanded Knowledge Base: ${origin}/llms-full.txt`,
    '',
    '## Android Applications',
    '',
  ];

  for (const appInfo of Object.values(APP_CONTEXTS)) {
    if (appInfo.id === 'geral') continue;
    lines.push(`- [${appInfo.name}](${appInfo.playUrl}) (${appInfo.category}): ${appInfo.summary}`);
  }

  lines.push('', '## Frequently Asked Questions (FAQ)', '');
  for (const item of HOME_FAQ_ITEMS) {
    lines.push(`### ${item.q}`, item.a, '');
  }

  lines.push('## Technical Blog Articles', '');
  const limit = full ? 35 : 30;
  for (const art of articles.slice(0, limit)) {
    const url = `${origin}/artigo/${encodeURIComponent(art.slug)}`;
    const dateStr = new Date(art.createdAtMs).toISOString().slice(0, 10);
    if (!full) {
      lines.push(
        `- [${art.title}](${url}) (${art.appName} · ${art.category} · ${dateStr}): ${art.excerpt}`
      );
    } else {
      lines.push(
        `### ${art.title}`,
        `- URL: ${url}`,
        `- App: ${art.appName} (${art.appPlayUrl})`,
        `- Category: ${art.category} | Date: ${dateStr} | Tags: ${art.tags.join(', ')}`,
        `- Summary: ${art.excerpt}`,
        '',
        art.content.slice(0, 4000),
        '',
        '---',
        ''
      );
    }
  }

  return lines.join('\n');
}

const AI_RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const AI_RATE_LIMIT_MAX_REQ = 25;
const aiRateLimitMap = new Map<string, { count: number; resetAt: number }>();

function checkAiRateLimit(ip: string): boolean {
  const now = Date.now();
  if (aiRateLimitMap.size > 500) {
    for (const [k, v] of aiRateLimitMap.entries()) {
      if (now >= v.resetAt) aiRateLimitMap.delete(k);
    }
  }
  const entry = aiRateLimitMap.get(ip);
  if (!entry || now >= entry.resetAt) {
    aiRateLimitMap.set(ip, { count: 1, resetAt: now + AI_RATE_LIMIT_WINDOW_MS });
    return true;
  }
  if (entry.count >= AI_RATE_LIMIT_MAX_REQ) return false;
  entry.count += 1;
  return true;
}

function normalizeSearchTokens(input: string): string[] {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length >= 2);
}

function findRelevantArticles(
  query: string,
  articles: CachedPublishedArticle[],
  maxCount = 5
): CachedPublishedArticle[] {
  const tokens = normalizeSearchTokens(query);
  if (tokens.length === 0) return articles.slice(0, maxCount);

  const scored = articles.map((art) => {
    const haystack = normalizeSearchTokens(
      `${art.title} ${art.excerpt} ${art.appName} ${art.category} ${art.tags.join(' ')}`
    ).join(' ');
    let score = 0;
    for (const tok of tokens) {
      if (haystack.includes(tok)) score += tok.length >= 4 ? 3 : 1;
    }
    return { art, score };
  });

  scored.sort((a, b) => b.score - a.score || b.art.createdAtMs - a.art.createdAtMs);
  const top = scored.filter((s) => s.score > 0).slice(0, maxCount).map((s) => s.art);
  return top.length > 0 ? top : articles.slice(0, Math.min(3, maxCount));
}

function buildDeterministicAssistantFallback(
  message: string,
  lang: string,
  matchedArticles: CachedPublishedArticle[]
): {
  reply: string;
  recommendedApps: string[];
  suggestedArticles: Array<{ slug: string; title: string; appName: string }>;
  followUps: string[];
  poweredBy: 'fallback';
} {
  const lower = message
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  const recommendedApps: string[] = [];
  if (/(wall street|nyse|nasdaq|s&p|sp500|eua|us stock|dolar|usa|etf|opcoes|options|kelly|adr)/.test(lower)) {
    recommendedApps.push('wallstreetscannerpro', 'wallstreetscanner', 'radarwallstreet');
  }
  if (/(b3|ibovespa|acoes brasil|fii|bolsa brasil|petr|vale)/.test(lower)) {
    recommendedApps.push('monitorb3', 'radarb3');
  }
  if (/(swing|ia|probabilidade|stop|atr|reversao)/.test(lower)) {
    recommendedApps.push('swingtradeai', 'wallstreetscannerpro');
  }
  if (/(clima|chuva|tempo|doppler|tempestade|satelite|weather|rain|radar|metar|drone|aqi|solar|uv|lua|astronomia)/.test(lower)) {
    recommendedApps.push('climaradarproplus', 'climaradarpro');
  }
  if (/(dinheiro|gasto|orcamento|cartao|ofx|csv|offline|financa pessoal|budget|expense)/.test(lower)) {
    recommendedApps.push('meudinheiro');
  }
  if (recommendedApps.length === 0) {
    recommendedApps.push('wallstreetscannerpro', 'climaradarproplus', 'monitorb3');
  }

  const uniqueApps = Array.from(new Set(recommendedApps)).slice(0, 3);
  const isPt = lang.startsWith('pt');
  const appLines = uniqueApps
    .map((id) => APP_CONTEXTS[id])
    .filter(Boolean)
    .map((a) => `• ${a.name} (${a.category}): ${a.summary}`)
    .join('\n');

  const reply = isPt
    ? `Com base no que você perguntou, estes aplicativos oficiais da ScienceBit Computer são os mais indicados:\n\n${appLines}\n\nTodos têm caráter analítico/educacional (em mercado financeiro) e foco em privacidade. Clique nos cartões abaixo para abrir direto na Google Play Store ou ler nossos artigos relacionados.`
    : `Based on your question, here are the most relevant official ScienceBit Computer Android apps:\n\n${appLines}\n\nFinancial tools are strictly analytical and educational with a strong privacy-first design. Use the cards below to open them on Google Play or read related guides.`;

  return {
    reply,
    recommendedApps: uniqueApps,
    suggestedArticles: matchedArticles.slice(0, 3).map((a) => ({
      slug: a.slug,
      title: a.title,
      appName: a.appName,
    })),
    followUps: isPt
      ? [
          'Quais recursos extras existem no Wall Street Scanner Pro+?',
          'O Clima & Radar PRO+ tem METAR para drones e qualidade do ar AQI?',
          'Qual app monitora ações da B3?',
        ]
      : [
          'What institutional features are in Wall Street Scanner Pro+?',
          'Does Weather & Radar PRO+ include aviation METAR, drones & AQI?',
          'Is Meu Dinheiro 100% offline and private?',
        ],
    poweredBy: 'fallback',
  };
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
    name: 'Clima Pro ScienceBit',
    category: 'Live Doppler Weather Radar & Forecast',
    playUrl: 'https://play.google.com/store/apps/details?id=com.sciencebit.climaradarpro',
    coverImage: '/assets/images/clima_radar_doppler_satellite_1796913806074.jpg',
    summary:
      'Live Doppler weather radar and hyperlocal forecast app for Android: HD orbital satellite maps, real-time rain radar, wind speed and direction overlays, severe storm and lightning alerts, 14-day outlook, and 1-tap WhatsApp weather bulletins.',
  },
  climaradarproplus: {
    id: 'climaradarproplus',
    name: 'Weather & Radar PRO+ (Clima & Radar PRO+)',
    category: 'Complete Ad-Free PRO+ Weather & Telemetry',
    playUrl: 'https://play.google.com/store/apps/details?id=com.sciencebit.climaradarproplus',
    coverImage: '/playstore/climaradarproplus-banner.jpg',
    summary:
      'Complete, 100% ad-free PRO+ weather intelligence suite for Android unlocked out of the box: live Doppler radar, storm siren, US EPA Air Quality (AQI 0-500, PM2.5/PM10/O3/NO2/CO) & Bio-UV Fitzpatrick skin calculator with Vitamin D3 window, decoded aviation METAR/TAF & drone GO/NO-GO 100m wind shear deck, solar PV kWh yield simulator, lunar astronomy & Golden Hour, highway route comparator, agro Delta-T index, and 8 languages.',
  },
  meudinheiro: {
    id: 'meudinheiro',
    name: 'Meu Dinheiro: Expense Tracker',
    category: '100% Offline Expense Tracker & Budget',
    playUrl: 'https://play.google.com/store/apps/details?id=com.sciencebit.meudinheiro',
    coverImage: '/assets/images/sciencebit_playstore_hero_showcase_1796913807036.jpg',
    summary:
      'Private 100% offline-first expense tracker and personal finance budget app for Android: all records stay strictly on your device with zero cloud lock-in, credit card & due-date control, category budgets, and fast OFX/CSV bank statement imports.',
  },
  wallstreetscanner: {
    id: 'wallstreetscanner',
    name: 'Wall Street: Stock Scanner',
    category: 'US Stocks · Stock Scanner (NYSE & NASDAQ)',
    playUrl: 'https://play.google.com/store/apps/details?id=com.sciencebit.wallstreetscanner',
    coverImage: '/assets/images/monitor_b3_trading_desk_banner_1796913805276.jpg',
    summary:
      'Real-time US stock scanner and stock market tracker for 250+ NYSE, NASDAQ, S&P 500, Nasdaq-100 & ETFs (50 free assets, ad-free, zero data collection, Bronze/Silver/Gold plans) with technical analysis: RSI(14), MACD, Slow Stochastic, Alexander Elder Triple Screen, Mark Minervini Trend Template, Fibonacci Golden Zone (61.8%) and swing trading risk simulator in 5 languages.',
  },
  wallstreetscannerpro: {
    id: 'wallstreetscannerpro',
    name: 'Wall Street Scanner Pro+ (Institutional Edition)',
    category: 'Institutional US Stocks, Kelly & Options Desk',
    playUrl: 'https://play.google.com/store/apps/details?id=com.sciencebit.wallstreetscannerpro',
    coverImage: '/playstore/wallstreetscannerpro-banner.jpg',
    summary:
      'Institutional quantitative terminal for 320+ liquid US stocks, Global & Brazilian ADRs, and Thematic/Crypto/AI ETFs across 8 universes (S&P 500, Nasdaq 100, NYSE, Dow 30, Russell 2000). Includes Half-Kelly Position Sizing calculator (ATR/Fibonacci stops & 1.5R/2R/3R targets), US Options & IV Rank desk (Bull Call Spread, Cash-Secured Put at 61.8% Fib, Delta 0.65 Call), Market Breadth, 1-click Sniper presets, Watchlist Pro, CSV Trade Journal, Elder Triple Screen, Minervini 8-Point SEPA & AI/RL models in 5 languages.',
  },
  monitorb3: {
    id: 'monitorb3',
    name: 'Monitor B3: Stock Tracker (Monitor Bolsa de Valores)',
    category: 'B3 Brasil · Stock Tracker',
    playUrl: 'https://play.google.com/store/apps/details?id=com.sciencebit.monitorbolsadevaloresswingtrade',
    coverImage: '/assets/images/monitor_b3_trading_desk_banner_1796913805276.jpg',
    summary:
      'Real-time Brazilian B3 stock tracker and technical analysis app (Android & Web) for Ibovespa stocks and FIIs: screens oversold stocks and rebound setups using IFR/RSI (14 & 2), Bollinger Bands, SMA/EMA, Alexander Elder Triple Screen, Mark Minervini model, news sentiment, and swing trading probability estimates.',
  },
  swingtradeai: {
    id: 'swingtradeai',
    name: 'Swing Trade AI: Swing Trading',
    category: 'AI Stock Screener & Market Scanner',
    playUrl: 'https://play.google.com/store/apps/details?id=com.sciencebit.swingtradeai',
    coverImage: '/assets/images/monitor_b3_trading_desk_banner_1796913805276.jpg',
    summary:
      'AI swing trading stock screener, market scanner, and technical analysis stock market app for Android: tracks daily pullbacks, multi-indicator confluence (SMA 20/50/200, EMA 9, RSI 14, MACD, ATR), automated support/resistance zones, ATR technical stops, institutional volume profiling, and Trader Academy.',
  },
  radarwallstreet: {
    id: 'radarwallstreet',
    name: 'Radar Wall St: Stock Alerts (Radar Wall Street)',
    category: 'US Stock Alerts (NYSE & NASDAQ)',
    playUrl: 'https://play.google.com/store/apps/dev?id=7167093111467129927',
    coverImage: '/playstore/radar-wallstreet-banner.jpg',
    summary:
      'Upcoming ScienceBit Computer Android release: fast US stock alerts for NYSE, NASDAQ, S&P 500, and Nasdaq-100 highlighting RSI pullbacks, breakouts, and volume surges with educational focus and 1-tap WhatsApp sharing.',
  },
  radarb3: {
    id: 'radarb3',
    name: 'Radar B3: Stock Alerts',
    category: 'Brazil B3 Stock Alerts',
    playUrl: 'https://play.google.com/store/apps/details?id=com.sciencebit.radarb3',
    coverImage: '/playstore/radarb3-screen-4.jpg',
    summary:
      'RadarB3 on Google Play: real-time B3 quotes for stocks, FIIs, BDRs and ETFs, intraday swing and target-price monitor with WhatsApp alerts, closing bulletin on WhatsApp, dividend calendar (dividends, JCP and FII income) and Tesouro Direto rates.',
  },
  geral: {
    id: 'geral',
    name: 'Apps ScienceBit Computer',
    category: 'Ecossistema ScienceBit',
    playUrl: 'https://play.google.com/store/apps/dev?id=7167093111467129927',
    coverImage: '/assets/images/sciencebit_playstore_hero_showcase_1796913807036.jpg',
    summary:
      'Ecossistema de aplicativos Android desenvolvidos pela ScienceBit Computer (Wilton P. Soares Jr - Tuca) na Google Play Store: Wall Street Scanner, Wall Street Scanner Pro+, Clima Pro ScienceBit, Clima & Radar PRO+, Monitor Bolsa de Valores (B3), Swing Trade AI, Meu Dinheiro, Radar Wall Street e Radar B3.',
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
        `- No campo "content", escreva um artigo rico, útil e bem estruturado em 4 a 5 seções curtas usando "## Subtítulo" e listas com "- " para leitura escaneável, incluindo uma seção final "## Perguntas Frequentes (FAQ)" com 2 a 3 perguntas e respostas objetivas voltadas para buscas no Google e ChatGPT, finalizando com uma chamada clara contendo o link clicável em Markdown para instalar o app na Play Store: [Instalar ${appInfo.name} no Google Play](${appInfo.playUrl}).`,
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

  // SEO & AI Search Discovery Endpoints (Googlebot, OAI-SearchBot, ChatGPT-User, PerplexityBot, ClaudeBot)
  app.get('/robots.txt', (req, res) => {
    const origin = resolveRequestOrigin(req);
    res.set('Cache-Control', 'public, max-age=3600');
    res.type('text/plain; charset=utf-8').send(buildRobotsTxt(origin));
  });

  app.get('/sitemap.xml', async (req, res) => {
    try {
      const origin = resolveRequestOrigin(req);
      const articles = await fetchCachedPublishedArticles(100);
      res.set('Cache-Control', 'public, max-age=300, stale-while-revalidate=600');
      res.type('application/xml; charset=utf-8').send(buildSitemapXml(origin, articles));
    } catch (err) {
      console.error('Error generating sitemap.xml:', err);
      res.status(502).type('text/plain').send('Error generating sitemap');
    }
  });

  app.get(['/feed.xml', '/rss.xml'], async (req, res) => {
    try {
      const origin = resolveRequestOrigin(req);
      const articles = await fetchCachedPublishedArticles(50);
      res.set('Cache-Control', 'public, max-age=300, stale-while-revalidate=600');
      res.type('application/rss+xml; charset=utf-8').send(buildRssFeedXml(origin, articles));
    } catch (err) {
      console.error('Error generating feed.xml:', err);
      res.status(502).type('text/plain').send('Error generating RSS feed');
    }
  });

  app.get('/llms.txt', async (req, res) => {
    try {
      const origin = resolveRequestOrigin(req);
      const articles = await fetchCachedPublishedArticles(50);
      res.set('Cache-Control', 'public, max-age=300, stale-while-revalidate=600');
      res.type('text/markdown; charset=utf-8').send(buildLlmsTxt(origin, articles, false));
    } catch (err) {
      console.error('Error generating llms.txt:', err);
      res.status(502).type('text/plain').send('Error generating llms.txt');
    }
  });

  app.get('/llms-full.txt', async (req, res) => {
    try {
      const origin = resolveRequestOrigin(req);
      const articles = await fetchCachedPublishedArticles(50);
      res.set('Cache-Control', 'public, max-age=300, stale-while-revalidate=600');
      res.type('text/markdown; charset=utf-8').send(buildLlmsTxt(origin, articles, true));
    } catch (err) {
      console.error('Error generating llms-full.txt:', err);
      res.status(502).type('text/plain').send('Error generating llms-full.txt');
    }
  });

  // Grounded Multilingual AI Assistant (Gemini RAG over ScienceBit apps + Firestore blog articles)
  app.post('/api/ai/assistant', async (req, res) => {
    try {
      const rawIp =
        req.get('x-forwarded-for')?.split(',')[0]?.trim() || req.ip || 'unknown';
      if (!checkAiRateLimit(rawIp)) {
        return res.status(429).json({
          error: 'Muitas perguntas em sequência. Aguarde alguns minutos e tente novamente.',
        });
      }

      const message =
        typeof req.body?.message === 'string' ? req.body.message.trim().slice(0, 600) : '';
      if (message.length < 2) {
        return res.status(400).json({ error: 'Escreva uma pergunta de pelo menos 2 caracteres.' });
      }

      const lang =
        typeof req.body?.lang === 'string' ? req.body.lang.trim().toLowerCase().slice(0, 10) : 'pt';
      const rawHistory = Array.isArray(req.body?.history) ? req.body.history.slice(-4) : [];
      const historyLines = rawHistory
        .filter(
          (h: unknown): h is { role: string; text: string } =>
            typeof h === 'object' &&
            h !== null &&
            typeof (h as { text?: unknown }).text === 'string'
        )
        .map(
          (h: { role: string; text: string }) =>
            `${h.role === 'assistant' ? 'Assistente' : 'Usuário'}: ${h.text.slice(0, 300)}`
        );

      const allArticles = await fetchCachedPublishedArticles(100).catch(() => []);
      const relevantArticles = findRelevantArticles(message, allArticles, 5);

      if (!process.env.GEMINI_API_KEY) {
        return res.json(buildDeterministicAssistantFallback(message, lang, relevantArticles));
      }

      const catalogContext = Object.values(APP_CONTEXTS)
        .filter((a) => a.id !== 'geral')
        .map(
          (a) =>
            `- id="${a.id}" | ${a.name} (${a.category}) | Play Store: ${a.playUrl} | ${a.summary}`
        )
        .join('\n');

      const articlesContext =
        relevantArticles.length > 0
          ? relevantArticles
              .map(
                (a) =>
                  `- slug="${a.slug}" | title="${a.title}" | app="${a.appName}" | summary="${a.excerpt}"`
              )
              .join('\n')
          : 'Nenhum artigo publicado carregado.';

      const systemPrompt = [
        'Você é o Assistente Oficial de IA da ScienceBit Computer (sciencebit.com.br).',
        'Responda SEMPRE no mesmo idioma da pergunta do usuário (ou no idioma preferido indicado pelo parâmetro lang).',
        'Seja claro, direto, amigável e conciso (máximo 120 palavras no campo reply).',
        'Baseie-se ESTRITAMENTE nos dados reais do catálogo de aplicativos e artigos abaixo. Nunca invente recursos ou preços inexistentes.',
        'Para aplicativos de mercado financeiro (Wall Street Scanner, Wall Street Scanner Pro+, Monitor Bolsa de Valores, Swing Trade AI, Radar Wall Street, Radar B3), mantenha tom estritamente analítico/educacional e nunca faça promessas de lucro.',
        'Sempre recomende 1 a 3 app IDs exatos da lista (ex: wallstreetscanner, wallstreetscannerpro, monitorb3, swingtradeai, climaradarpro, climaradarproplus, meudinheiro, radarwallstreet, radarb3) no array recommendedApps quando pertinente.',
        'Sugira de 0 a 3 slugs exatos dos artigos listados em suggestedSlugs quando relevantes.',
        'Responda EXCLUSIVAMENTE em JSON válido com as chaves: reply (string), recommendedApps (string[]), suggestedSlugs (string[]), followUps (string[] com 2 a 3 perguntas curtas no mesmo idioma).',
      ].join('\n');

      const userPrompt = [
        `Idioma preferido da interface: ${lang}`,
        '',
        'Catálogo oficial ScienceBit:',
        catalogContext,
        '',
        'Artigos relevantes do blog ScienceBit:',
        articlesContext,
        '',
        historyLines.length > 0 ? `Histórico recente:\n${historyLines.join('\n')}\n` : '',
        `Pergunta atual do visitante: ${message}`,
      ].join('\n');

      try {
        const result = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: userPrompt,
          config: {
            systemInstruction: systemPrompt,
            responseMimeType: 'application/json',
            temperature: 0.35,
            maxOutputTokens: 700,
          },
        });

        const text = result.text?.trim() || '';
        if (!text) {
          return res.json(buildDeterministicAssistantFallback(message, lang, relevantArticles));
        }

        const parsed = JSON.parse(text) as {
          reply?: unknown;
          recommendedApps?: unknown;
          suggestedSlugs?: unknown;
          followUps?: unknown;
        };

        const validRecommended = Array.isArray(parsed.recommendedApps)
          ? parsed.recommendedApps
              .map((id) => String(id || '').trim())
              .filter((id) => VALID_APP_IDS.has(id) && id !== 'geral')
              .slice(0, 3)
          : [];

        const validArticles = Array.isArray(parsed.suggestedSlugs)
          ? parsed.suggestedSlugs
              .map((s) => String(s || '').trim())
              .map((slug) => allArticles.find((a) => a.slug === slug))
              .filter((a): a is CachedPublishedArticle => Boolean(a))
              .slice(0, 3)
              .map((a) => ({ slug: a.slug, title: a.title, appName: a.appName }))
          : relevantArticles
              .slice(0, 2)
              .map((a) => ({ slug: a.slug, title: a.title, appName: a.appName }));

        const followUps = Array.isArray(parsed.followUps)
          ? parsed.followUps
              .map((f) => String(f || '').trim().slice(0, 90))
              .filter(Boolean)
              .slice(0, 3)
          : [];

        return res.json({
          reply: String(parsed.reply || '').trim().slice(0, 1500),
          recommendedApps: validRecommended,
          suggestedArticles: validArticles,
          followUps,
          poweredBy: 'gemini',
        });
      } catch (aiErr) {
        console.warn('Gemini assistant fallback triggered:', aiErr);
        return res.json(buildDeterministicAssistantFallback(message, lang, relevantArticles));
      }
    } catch (error) {
      console.error('Error in /api/ai/assistant:', error);
      return res.status(500).json({ error: 'Falha ao consultar o assistente de IA.' });
    }
  });

  // Server-side GCP Metadata access token cache for privileged Firestore writes (Cloud Run SA)
  let cachedMetadataToken: { token: string; expiresAt: number } | null = null;
  async function getServerGcpAccessToken(): Promise<string | null> {
    const now = Date.now();
    if (cachedMetadataToken && now < cachedMetadataToken.expiresAt) {
      return cachedMetadataToken.token;
    }
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 2500);
    try {
      const resp = await fetch(
        'http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/token',
        {
          headers: { 'Metadata-Flavor': 'Google' },
          signal: controller.signal,
        }
      );
      if (!resp.ok) return null;
      const data = (await resp.json()) as { access_token?: string; expires_in?: number };
      if (!data.access_token) return null;
      const ttlMs = Math.max(60, (data.expires_in || 3600) - 300) * 1000;
      cachedMetadataToken = { token: data.access_token, expiresAt: now + ttlMs };
      return data.access_token;
    } catch {
      return null;
    } finally {
      clearTimeout(timeout);
    }
  }

  function getFirestoreDocumentsBaseUrl(): string | null {
    const projectId = firebaseConfig.projectId;
    const databaseId = firebaseConfig.firestoreDatabaseId || '(default)';
    if (!projectId) return null;
    return `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
      projectId
    )}/databases/${encodeURIComponent(databaseId)}/documents`;
  }

  const NEWSLETTER_RATE_WINDOW_MS = 15 * 60 * 1000;
  const NEWSLETTER_RATE_MAX = 10;
  const newsletterRateMap = new Map<string, { count: number; resetAt: number }>();

  function checkNewsletterRateLimit(ip: string): boolean {
    const now = Date.now();
    if (newsletterRateMap.size > 500) {
      for (const [k, v] of newsletterRateMap.entries()) {
        if (now >= v.resetAt) newsletterRateMap.delete(k);
      }
    }
    const entry = newsletterRateMap.get(ip);
    if (!entry || now >= entry.resetAt) {
      newsletterRateMap.set(ip, { count: 1, resetAt: now + NEWSLETTER_RATE_WINDOW_MS });
      return true;
    }
    if (entry.count >= NEWSLETTER_RATE_MAX) return false;
    entry.count += 1;
    return true;
  }

  const ALLOWED_NEWSLETTER_TOPICS = new Set(['wallstreet', 'b3', 'finance', 'weather']);
  const ALLOWED_NEWSLETTER_LANGS = new Set(['pt', 'en', 'es', 'ja', 'zh', 'de', 'fr']);

  // Opt-in LGPD Newsletter subscription endpoint (writes via Cloud Run SA; collection stays Admin-only in firestore.rules)
  app.post('/api/newsletter/subscribe', async (req, res) => {
    try {
      const rawIp = req.get('x-forwarded-for')?.split(',')[0]?.trim() || req.ip || 'unknown';
      if (!checkNewsletterRateLimit(rawIp)) {
        return res.status(429).json({
          error: 'Muitas tentativas seguidas. Aguarde alguns minutos e tente novamente.',
        });
      }

      const rawEmail =
        typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
      if (
        !rawEmail ||
        rawEmail.length > 180 ||
        !/^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,24}$/i.test(rawEmail)
      ) {
        return res.status(400).json({ error: 'Informe um endereço de e-mail válido.' });
      }

      if (req.body?.consent !== true) {
        return res.status(400).json({
          error: 'É necessário marcar o consentimento LGPD para receber o boletim diário.',
        });
      }

      const name =
        typeof req.body?.name === 'string' ? req.body.name.trim().slice(0, 80) : '';
      const rawLang =
        typeof req.body?.lang === 'string' ? req.body.lang.trim().toLowerCase() : 'pt';
      const lang = ALLOWED_NEWSLETTER_LANGS.has(rawLang) ? rawLang : 'pt';

      const rawTopics = Array.isArray(req.body?.topics) ? req.body.topics : [];
      const topics = Array.from(
        new Set(
          rawTopics
            .map((t: unknown) => String(t || '').trim().toLowerCase())
            .filter((t: string) => ALLOWED_NEWSLETTER_TOPICS.has(t))
        )
      );
      const finalTopics = topics.length > 0 ? topics : ['wallstreet', 'b3', 'finance', 'weather'];

      const docsBase = getFirestoreDocumentsBaseUrl();
      const accessToken = await getServerGcpAccessToken();
      if (!docsBase || !accessToken) {
        return res.status(503).json({
          error: 'Serviço de inscrição temporariamente indisponível fora do ambiente Cloud Run.',
        });
      }

      const emailHash = crypto.createHash('sha256').update(rawEmail).digest('hex').slice(0, 32);
      const docId = `sub_${emailHash}`;
      const unsubscribeToken = crypto.randomBytes(24).toString('hex');
      const nowIso = new Date().toISOString();

      const patchUrl = `${docsBase}/newsletter_subscribers/${encodeURIComponent(docId)}`;
      const firestoreResp = await fetch(patchUrl, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
          'X-Goog-User-Project': firebaseConfig.projectId || 'agro-482723',
        },
        body: JSON.stringify({
          fields: {
            email: { stringValue: rawEmail },
            name: { stringValue: name },
            lang: { stringValue: lang },
            topics: {
              arrayValue: {
                values: finalTopics.map((t) => ({ stringValue: t })),
              },
            },
            status: { stringValue: 'active' },
            consentLgpd: { booleanValue: true },
            unsubscribeToken: { stringValue: unsubscribeToken },
            source: { stringValue: 'site_sciencebit' },
            createdAt: { timestampValue: nowIso },
            updatedAt: { timestampValue: nowIso },
          },
        }),
      });

      if (!firestoreResp.ok) {
        const errBody = await firestoreResp.text().catch(() => '');
        console.error('Newsletter Firestore write failed:', firestoreResp.status, errBody.slice(0, 300));
        return res.status(502).json({ error: 'Não foi possível salvar sua inscrição agora.' });
      }

      return res.json({
        ok: true,
        message:
          lang === 'pt'
            ? 'Inscrição confirmada! Você passará a receber o boletim diário gratuito da ScienceBit (com descadastro em 1 clique).'
            : 'Subscription confirmed! You will receive ScienceBit’s free daily digest (1-click unsubscribe anytime).',
      });
    } catch (err) {
      console.error('Error in /api/newsletter/subscribe:', err);
      return res.status(500).json({ error: 'Erro interno ao processar inscrição.' });
    }
  });

  // 1-Click LGPD Unsubscribe endpoint
  app.get('/api/newsletter/unsubscribe', async (req, res) => {
    const token = typeof req.query.token === 'string' ? req.query.token.trim().toLowerCase() : '';
    const renderHtml = (title: string, body: string, ok: boolean) =>
      res
        .status(ok ? 200 : 400)
        .type('text/html; charset=utf-8')
        .send(
          `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtmlText(
            title
          )} | ScienceBit</title></head><body style="margin:0;padding:40px 20px;background:#020617;color:#e2e8f0;font-family:system-ui,sans-serif;display:flex;justify-content:center;"><div style="max-width:520px;background:#0f172a;border:1px solid #1e293b;border-radius:20px;padding:28px;text-align:center;"><h1 style="margin:0 0 12px;font-size:22px;color:#fff;">${escapeHtmlText(
            title
          )}</h1><p style="font-size:14px;line-height:1.6;color:#cbd5e1;margin:0 0 22px;">${escapeHtmlText(
            body
          )}</p><a href="/" style="display:inline-block;padding:10px 20px;border-radius:12px;background:#2563eb;color:#fff;text-decoration:none;font-weight:700;font-size:13px;">Voltar para ScienceBit.com.br</a></div></body></html>`
        );

    if (!/^[a-f0-9]{32,64}$/.test(token)) {
      return renderHtml(
        'Link de descadastro inválido',
        'O link utilizado está incompleto ou inválido. Caso precise de ajuda, entre em contato pelo e-mail camera3.tuca@gmail.com.',
        false
      );
    }

    try {
      const runQueryUrl = getFirestoreRunQueryUrl();
      const accessToken = await getServerGcpAccessToken();
      if (!runQueryUrl || !accessToken) {
        return renderHtml(
          'Serviço temporariamente indisponível',
          'Não foi possível processar o descadastro neste momento. Tente novamente em instantes ou responda o e-mail solicitando remoção.',
          false
        );
      }

      const queryResp = await fetch(runQueryUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
          'X-Goog-User-Project': firebaseConfig.projectId || 'agro-482723',
        },
        body: JSON.stringify({
          structuredQuery: {
            from: [{ collectionId: 'newsletter_subscribers' }],
            where: {
              fieldFilter: {
                field: { fieldPath: 'unsubscribeToken' },
                op: 'EQUAL',
                value: { stringValue: token },
              },
            },
            limit: 1,
          },
        }),
      });

      const rows = (await queryResp.json()) as Array<{ document?: { name?: string } }>;
      const docName = rows.find((r) => r?.document?.name)?.document?.name;
      if (!docName) {
        return renderHtml(
          'Inscrição não encontrada ou já cancelada',
          'Este e-mail já foi removido da lista do boletim diário ScienceBit.',
          true
        );
      }

      const nowIso = new Date().toISOString();
      await fetch(
        `https://firestore.googleapis.com/v1/${docName}?updateMask.fieldPaths=status&updateMask.fieldPaths=updatedAt`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
            'X-Goog-User-Project': firebaseConfig.projectId || 'agro-482723',
          },
          body: JSON.stringify({
            fields: {
              status: { stringValue: 'unsubscribed' },
              updatedAt: { timestampValue: nowIso },
            },
          }),
        }
      );

      return renderHtml(
        'Descadastro confirmado',
        'Seu e-mail foi removido com sucesso da lista do boletim diário ScienceBit. Você não receberá mais envios automáticos.',
        true
      );
    } catch (err) {
      console.error('Error in /api/newsletter/unsubscribe:', err);
      return renderHtml(
        'Erro ao cancelar inscrição',
        'Ocorreu um erro temporário. Tente novamente ou responda ao e-mail pedindo remoção.',
        false
      );
    }
  });

  async function renderSsrPage(
    rawHtml: string,
    req: express.Request,
    slugParam?: string
  ): Promise<string> {
    const origin = resolveRequestOrigin(req);
    const slug = (slugParam || '').trim().toLowerCase();

    if (slug) {
      const fullArticle = await fetchCachedPublishedArticleBySlug(slug);
      if (fullArticle) {
        const meta: ArticleOgMetadata = {
          slug: fullArticle.slug,
          title: (fullArticle.seoTitle || fullArticle.title).slice(0, 160),
          description: (fullArticle.seoDescription || fullArticle.excerpt).slice(0, 320),
          coverImage: fullArticle.coverImage.slice(0, 1000),
        };
        return injectArticleMetaTags(rawHtml, meta, origin, fullArticle);
      }
      const fallbackMeta = await fetchPublishedArticleOgBySlug(slug);
      if (fallbackMeta) {
        return injectArticleMetaTags(rawHtml, fallbackMeta, origin, null);
      }
    }

    const articles = await fetchCachedPublishedArticles(25).catch(() => []);
    return injectHomeSsrHtml(rawHtml, articles, origin);
  }

  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });

    app.get(['/', '/artigo/:slug'], async (req, res, next) => {
      try {
        const slug =
          typeof req.params?.slug === 'string' && req.params.slug
            ? req.params.slug
            : typeof req.query.artigo === 'string'
            ? req.query.artigo
            : '';
        const rawHtml = fs.readFileSync(path.resolve(__dirname, 'index.html'), 'utf-8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, rawHtml);
        const ssrHtml = await renderSsrPage(transformed, req, slug);
        return res.status(200).set({ 'Content-Type': 'text/html; charset=utf-8' }).end(ssrHtml);
      } catch (err) {
        console.error('Error injecting dev SSR/OG tags:', err);
        return next();
      }
    });

    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    const distIndexPath = path.join(distPath, 'index.html');

    app.get(['/', '/artigo/:slug'], async (req, res, next) => {
      try {
        const slug =
          typeof req.params?.slug === 'string' && req.params.slug
            ? req.params.slug
            : typeof req.query.artigo === 'string'
            ? req.query.artigo
            : '';
        const rawHtml = fs.readFileSync(distIndexPath, 'utf-8');
        const ssrHtml = await renderSsrPage(rawHtml, req, slug);
        res.set('Cache-Control', 'public, max-age=120, stale-while-revalidate=300');
        return res.status(200).set({ 'Content-Type': 'text/html; charset=utf-8' }).end(ssrHtml);
      } catch (err) {
        console.error('Error injecting prod SSR/OG tags:', err);
        return next();
      }
    });

    app.use(
      express.static(distPath, {
        index: false,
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
      try {
        const slug = typeof req.query.artigo === 'string' ? req.query.artigo : '';
        const rawHtml = fs.readFileSync(distIndexPath, 'utf-8');
        const ssrHtml = await renderSsrPage(rawHtml, req, slug);
        return res.status(200).set({ 'Content-Type': 'text/html; charset=utf-8' }).end(ssrHtml);
      } catch (err) {
        console.error('Error injecting fallback SSR/OG tags:', err);
        return res.sendFile(distIndexPath);
      }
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
