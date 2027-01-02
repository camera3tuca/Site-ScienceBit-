import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from './firebase';
import { parseArticleVideoUrl } from './media';

export type AppCatalogId =
  | 'climaradarpro'
  | 'climaradarproplus'
  | 'meudinheiro'
  | 'wallstreetscanner'
  | 'wallstreetscannerpro'
  | 'monitorb3'
  | 'swingtradeai'
  | 'radarwallstreet'
  | 'radarb3'
  | 'geral';

export interface AppCatalogItem {
  id: AppCatalogId;
  name: string;
  shortName: string;
  category: string;
  playUrl: string;
  iconUrl: string;
  coverImage: string;
  suggestedTopics: string[];
}

export const APP_CATALOG: AppCatalogItem[] = [
  {
    id: 'climaradarpro',
    name: 'Clima & Radar PRO',
    shortName: 'Clima & Radar',
    category: 'Clima & Meteorologia',
    playUrl: 'https://play.google.com/store/apps/details?id=com.sciencebit.climaradarpro',
    iconUrl: '/playstore/climaradarpro-icon.png',
    coverImage: '/assets/images/clima_radar_doppler_satellite_1796913806074.jpg',
    suggestedTopics: [
      'Como acompanhar frentes frias e tempestades ao vivo com Radar Doppler no celular',
      'Como gerar e enviar boletins meteorológicos prontos no WhatsApp',
      'Por que a previsão hiperlocal ajuda no planejamento de viagens e lavouras',
    ],
  },
  {
    id: 'climaradarproplus',
    name: 'Clima & Radar PRO+',
    shortName: 'Clima PRO+',
    category: 'Clima & Telemetria PRO+',
    playUrl: 'https://play.google.com/store/apps/details?id=com.sciencebit.climaradarproplus',
    iconUrl: '/playstore/climaradarproplus-icon.png',
    coverImage: '/playstore/climaradarproplus-banner.jpg',
    suggestedTopics: [
      'Como usar boletins METAR/TAF e checklist GO/NO-GO para voos de drones no Clima & Radar PRO+',
      'Qualidade do Ar (US EPA AQI), Bio-UV Escala Fitzpatrick e síntese de Vitamina D3 no celular',
      'Como simular a geração diária de energia solar fotovoltaica em kWh com previsão meteorológica',
    ],
  },
  {
    id: 'meudinheiro',
    name: 'Meu Dinheiro',
    shortName: 'Meu Dinheiro',
    category: 'Finanças Pessoais',
    playUrl: 'https://play.google.com/store/apps/details?id=com.sciencebit.meudinheiro',
    iconUrl: '/playstore/meudinheiro-icon.png',
    coverImage: '/assets/images/sciencebit_playstore_hero_showcase_1796913807036.jpg',
    suggestedTopics: [
      'Como controlar cartões de crédito e faturas sem depender de nuvem de terceiros',
      'Passo a passo para importar extratos OFX e CSV de bancos brasileiros no celular',
      'Vantagens de um app financeiro Offline-First para a privacidade do seu dinheiro',
    ],
  },
  {
    id: 'wallstreetscanner',
    name: 'Wall Street Scanner Pro',
    shortName: 'Wall Street',
    category: 'Mercado EUA (US$)',
    playUrl: 'https://play.google.com/store/apps/details?id=com.sciencebit.wallstreetscanner',
    iconUrl: '/playstore/wallstreetscanner-icon.png',
    coverImage: '/assets/images/monitor_b3_trading_desk_banner_1796913805276.jpg',
    suggestedTopics: [
      'Como identificar ações sobrevendidas no S&P 500 e Nasdaq 100 usando RSI(14)',
      'Aplicando a estratégia Triple Screen de Alexander Elder em ações americanas',
      'Entendendo a Golden Zone de Fibonacci no monitoramento de ETFs dos EUA',
    ],
  },
  {
    id: 'wallstreetscannerpro',
    name: 'Wall Street Scanner Pro+',
    shortName: 'Wall Street Pro+',
    category: 'Institucional EUA (US$)',
    playUrl: 'https://play.google.com/store/apps/details?id=com.sciencebit.wallstreetscannerpro',
    iconUrl: '/playstore/wallstreetscannerpro-icon.png',
    coverImage: '/playstore/wallstreetscannerpro-banner.jpg',
    suggestedTopics: [
      'Como calcular tamanho de posição em dólares usando Critério de Kelly e Stop ATR no Wall Street Scanner Pro+',
      'Mesa de Opções US e IV Rank: entendendo Bull Call Spread e Cash-Secured Put no suporte 61,8% de Fibonacci',
      'Monitorando 320+ ações dos EUA, Russell 2000 e ADRs globais em 8 universos institucionais',
    ],
  },
  {
    id: 'monitorb3',
    name: 'Monitor Bolsa de Valores',
    shortName: 'Monitor B3',
    category: 'B3 · Ações Brasil',
    playUrl:
      'https://play.google.com/store/apps/details?id=com.sciencebit.monitorbolsadevaloresswingtrade',
    iconUrl: '/playstore/monitorb3-icon.png',
    coverImage: '/assets/images/monitor_b3_trading_desk_banner_1796913805276.jpg',
    suggestedTopics: [
      'Como usar IFR/RSI e Bandas de Bollinger para analisar ações da B3',
      'Filtros de Mark Minervini e Alexander Elder explicados para swing trade na B3',
      'Como montar uma rotina diária de análise técnica nas ações brasileiras pelo celular',
    ],
  },
  {
    id: 'swingtradeai',
    name: 'Swing Trade AI',
    shortName: 'Swing Trade AI',
    category: 'IA & Quantitativo',
    playUrl: 'https://play.google.com/store/apps/details?id=com.sciencebit.swingtradeai',
    iconUrl: '/playstore/swingtradeai-icon.png',
    coverImage: '/assets/images/monitor_b3_trading_desk_banner_1796913805276.jpg',
    suggestedTopics: [
      'Como a inteligência artificial apoia o cálculo de suporte, resistência e stops técnicos',
      'Gestão de risco e relação Risco/Retorno com modelos preditivos no celular',
      'Identificando alertas de volume atípico e força relativa setorial no swing trade',
    ],
  },
  {
    id: 'radarwallstreet',
    name: 'Radar Wall Street ScienceBit',
    shortName: 'Radar Wall St.',
    category: 'NYSE & NASDAQ · Alertas WhatsApp',
    playUrl: 'https://play.google.com/store/apps/details?id=com.sciencebit.radarwallstreet',
    iconUrl: '/playstore/radar-wallstreet-icon.png',
    coverImage: '/playstore/radar-wallstreet-banner.jpg',
    suggestedTopics: [
      'Como configurar alertas de preço-teto, piso e volatilidade na NYSE e NASDAQ pelo celular',
      'Boletim de fechamento de Wall Street em 1 toque no WhatsApp para sua carteira em dólar',
      'Como acompanhar dividendos em dólar, REITs e a curva de US Treasuries no Radar Wall Street ScienceBit',
    ],
  },
  {
    id: 'radarb3',
    name: 'RadarB3 ScienceBit',
    shortName: 'RadarB3',
    category: 'Bolsa B3 · Alertas WhatsApp',
    playUrl: 'https://play.google.com/store/apps/details?id=com.sciencebit.radarb3',
    iconUrl: '/playstore/radarb3-icon.png',
    coverImage: '/playstore/radarb3-banner.jpg',
    suggestedTopics: [
      'Como configurar alertas de preço-alvo e oscilação da B3 no WhatsApp com o RadarB3',
      'Boletim de encerramento da sua carteira de Ações, FIIs, BDRs e ETFs no WhatsApp',
      'Agenda de dividendos, JCP e rendimentos de FIIs + taxas do Tesouro Direto no RadarB3',
    ],
  },
  {
    id: 'geral',
    name: 'Apps ScienceBit Computer',
    shortName: 'ScienceBit Geral',
    category: 'Ecossistema ScienceBit',
    playUrl: 'https://play.google.com/store/apps/dev?id=7167093111467129927',
    iconUrl: '/icone-desenvolvedor-512x512.png',
    coverImage: '/cabecalho-desenvolvedor-4096x2304.jpg',
    suggestedTopics: [
      'Conheça os aplicativos Android da ScienceBit para clima, finanças e bolsa de valores',
      'Privacidade e tecnologia brasileira nos aplicativos da ScienceBit no Google Play',
    ],
  },
];

export interface Article {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  appId: AppCatalogId;
  appName: string;
  appPlayUrl: string;
  category: string;
  tags: string[];
  seoTitle: string;
  seoDescription: string;
  whatsappCopy: string;
  instagramCopy: string;
  coverImage: string;
  videoUrl?: string;
  status: 'draft' | 'published';
  authorId: string;
  authorName: string;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface ArticleDraftInput {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  appId: AppCatalogId;
  appName: string;
  appPlayUrl: string;
  category: string;
  tags: string[];
  seoTitle: string;
  seoDescription: string;
  whatsappCopy: string;
  instagramCopy: string;
  coverImage: string;
  videoUrl?: string;
  status: 'draft' | 'published';
}

const SLUG_REGEX = /^[a-z0-9-]+$/;
const PLAY_URL_REGEX = /^https:\/\/play\.google\.com\/store\/apps\/.*$/;
const COVER_REGEX = /^(\/[a-zA-Z0-9_./-]+|https:\/\/.*)$/;
const VALID_APP_IDS: AppCatalogId[] = [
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
];

export function slugifyText(input: string): string {
  const clean = input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
  return clean.length >= 3 ? clean : `artigo-sciencebit-${Date.now()}`;
}

export function sanitizeArticleDraft(input: ArticleDraftInput): ArticleDraftInput {
  const appId: AppCatalogId = VALID_APP_IDS.includes(input.appId) ? input.appId : 'geral';
  const catalogItem = APP_CATALOG.find((c) => c.id === appId) || APP_CATALOG[APP_CATALOG.length - 1];

  const title = input.title.trim().slice(0, 160);
  const rawSlug = slugifyText(input.slug || title);
  const slug = SLUG_REGEX.test(rawSlug) ? rawSlug.slice(0, 140) : `artigo-${Date.now()}`;
  const excerpt = input.excerpt.trim().slice(0, 320);
  const content = input.content.trim().slice(0, 20000);
  const appName = (input.appName || catalogItem.name).trim().slice(0, 80);
  const candidateUrl = (input.appPlayUrl || catalogItem.playUrl).trim().slice(0, 300);
  const appPlayUrl = PLAY_URL_REGEX.test(candidateUrl) ? candidateUrl : catalogItem.playUrl;
  const category = (input.category || catalogItem.category).trim().slice(0, 60);
  const tags = (input.tags || [])
    .map((t) => t.trim().slice(0, 40))
    .filter((t) => t.length >= 1)
    .slice(0, 8);
  const seoTitle = (input.seoTitle || title).trim().slice(0, 90);
  const seoDescription = (input.seoDescription || excerpt).trim().slice(0, 180);
  const whatsappCopy = (
    input.whatsappCopy ||
    `${title}\n\n${excerpt}\n\nBaixe no Google Play: ${appPlayUrl}`
  )
    .trim()
    .slice(0, 1200);
  const instagramCopy = (
    input.instagramCopy ||
    `${title}\n\n${excerpt}\n\nLink no Google Play: ${appPlayUrl}\n\n#ScienceBit #GooglePlay #Android`
  )
    .trim()
    .slice(0, 1800);
  const candidateCover = (input.coverImage || '').trim().slice(0, 1000);
  let coverImage = catalogItem.coverImage;
  if (candidateCover) {
    if (!COVER_REGEX.test(candidateCover)) {
      throw new Error(
        'A URL da imagem de capa deve começar com https:// (ou deixe vazio para usar a imagem padrão do app).'
      );
    }
    coverImage = candidateCover;
  }

  const rawVideoUrl = (input.videoUrl || '').trim();
  let videoUrl = '';
  if (rawVideoUrl) {
    const parsedVideo = parseArticleVideoUrl(rawVideoUrl);
    if (!parsedVideo) {
      throw new Error(
        'Link de vídeo inválido. Cole um link do YouTube (youtube.com/watch?v=..., youtu.be ou Shorts) ou vídeo MP4 do Firebase Storage.'
      );
    }
    videoUrl = parsedVideo.canonicalUrl.slice(0, 600);
  }

  const status = input.status === 'draft' ? 'draft' : 'published';

  if (title.length < 5) {
    throw new Error('O título precisa ter pelo menos 5 caracteres.');
  }
  if (excerpt.length < 10) {
    throw new Error('O resumo precisa ter pelo menos 10 caracteres.');
  }
  if (content.length < 40) {
    throw new Error('O conteúdo do artigo precisa ter pelo menos 40 caracteres.');
  }

  return {
    title,
    slug,
    excerpt,
    content,
    appId,
    appName,
    appPlayUrl,
    category,
    tags: tags.length > 0 ? tags : [category.slice(0, 40)],
    seoTitle: seoTitle.length >= 5 ? seoTitle : title.slice(0, 90),
    seoDescription: seoDescription.length >= 10 ? seoDescription : excerpt.slice(0, 180),
    whatsappCopy: whatsappCopy.length >= 10 ? whatsappCopy : `${title} - ${appPlayUrl}`,
    instagramCopy: instagramCopy.length >= 10 ? instagramCopy : `${title} - ${appPlayUrl}`,
    coverImage,
    videoUrl,
    status,
  };
}

function mapDocToArticle(id: string, data: Record<string, unknown>): Article {
  const created = data.createdAt instanceof Timestamp ? data.createdAt.toMillis() : Date.now();
  const updated = data.updatedAt instanceof Timestamp ? data.updatedAt.toMillis() : created;

  return {
    id,
    title: String(data.title || ''),
    slug: String(data.slug || id),
    excerpt: String(data.excerpt || ''),
    content: String(data.content || ''),
    appId: (VALID_APP_IDS.includes(data.appId as AppCatalogId)
      ? data.appId
      : 'geral') as AppCatalogId,
    appName: String(data.appName || 'ScienceBit Computer'),
    appPlayUrl: String(
      data.appPlayUrl || 'https://play.google.com/store/apps/dev?id=7167093111467129927'
    ),
    category: String(data.category || 'Novidades'),
    tags: Array.isArray(data.tags) ? data.tags.map((t) => String(t)) : [],
    seoTitle: String(data.seoTitle || data.title || ''),
    seoDescription: String(data.seoDescription || data.excerpt || ''),
    whatsappCopy: String(data.whatsappCopy || ''),
    instagramCopy: String(data.instagramCopy || ''),
    coverImage: String(data.coverImage || '/cabecalho-desenvolvedor-4096x2304.jpg'),
    videoUrl: typeof data.videoUrl === 'string' ? data.videoUrl : '',
    status: data.status === 'draft' ? 'draft' : 'published',
    authorId: String(data.authorId || ''),
    authorName: String(data.authorName || 'Wilton P. Soares Jr (Tuca)'),
    createdAtMs: created,
    updatedAtMs: updated,
  };
}

const PUBLISHED_CACHE_KEY = 'sciencebit_published_articles_v1';
const PUBLISHED_CACHE_TTL_MS = 5 * 60 * 1000;

interface CachedArticlesPayload {
  expiresAt: number;
  articles: Article[];
}

function readCachedPublishedArticles(): Article[] | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(PUBLISHED_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedArticlesPayload;
    if (!parsed || !Array.isArray(parsed.articles) || Date.now() >= parsed.expiresAt) {
      window.sessionStorage.removeItem(PUBLISHED_CACHE_KEY);
      return null;
    }
    return parsed.articles;
  } catch {
    return null;
  }
}

function writeCachedPublishedArticles(articles: Article[]): void {
  if (typeof window === 'undefined') return;
  try {
    const payload: CachedArticlesPayload = {
      expiresAt: Date.now() + PUBLISHED_CACHE_TTL_MS,
      articles,
    };
    window.sessionStorage.setItem(PUBLISHED_CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
}

export function clearPublishedArticlesCache(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(PUBLISHED_CACHE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export async function fetchPublishedArticles(
  maxItems = 100,
  options?: { bypassCache?: boolean }
): Promise<Article[]> {
  if (!options?.bypassCache) {
    const cached = readCachedPublishedArticles();
    if (cached && cached.length > 0) {
      return cached.slice(0, maxItems);
    }

    if (typeof window !== 'undefined') {
      try {
        const res = await fetch(`/api/articles/published?limit=${encodeURIComponent(String(maxItems))}`, {
          headers: { Accept: 'application/json' },
        });
        if (res.ok) {
          const data = (await res.json()) as { articles?: Article[] };
          if (Array.isArray(data.articles)) {
            writeCachedPublishedArticles(data.articles);
            return data.articles.slice(0, maxItems);
          }
        }
      } catch {
        // Fall back directly to Firestore if the API route is unavailable
      }
    }
  }

  const path = 'articles';
  try {
    const q = query(
      collection(db, path),
      where('status', '==', 'published'),
      orderBy('createdAt', 'desc'),
      limit(maxItems)
    );
    const snapshot = await getDocs(q);
    const articles = snapshot.docs
      .map((d) => mapDocToArticle(d.id, d.data() as Record<string, unknown>))
      .sort((a, b) => b.createdAtMs - a.createdAtMs);
    writeCachedPublishedArticles(articles);
    return articles;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchPublishedArticleBySlug(slug: string): Promise<Article | null> {
  const cleanSlug = slug.trim().toLowerCase();
  if (!SLUG_REGEX.test(cleanSlug)) return null;

  const cached = readCachedPublishedArticles();
  const cachedMatch = cached?.find((a) => a.slug === cleanSlug);
  if (cachedMatch) return cachedMatch;

  if (typeof window !== 'undefined') {
    try {
      const res = await fetch(`/api/articles/by-slug/${encodeURIComponent(cleanSlug)}`, {
        headers: { Accept: 'application/json' },
      });
      if (res.ok) {
        const data = (await res.json()) as { article?: Article | null };
        if (data.article) return data.article;
      } else if (res.status === 404) {
        return null;
      }
    } catch {
      // Fall back directly to Firestore
    }
  }

  const path = 'articles';
  try {
    const q = query(
      collection(db, path),
      where('status', '==', 'published'),
      where('slug', '==', cleanSlug),
      limit(1)
    );
    const snapshot = await getDocs(q);
    const first = snapshot.docs[0];
    return first ? mapDocToArticle(first.id, first.data() as Record<string, unknown>) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllArticlesForAdmin(maxItems = 200): Promise<Article[]> {
  const path = 'articles';
  try {
    const q = query(
      collection(db, path),
      orderBy('updatedAt', 'desc'),
      limit(maxItems)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs
      .map((d) => mapDocToArticle(d.id, d.data() as Record<string, unknown>))
      .sort((a, b) => b.updatedAtMs - a.updatedAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createArticle(
  input: ArticleDraftInput,
  user: User
): Promise<string> {
  const clean = sanitizeArticleDraft(input);
  const articleId = `${clean.slug.slice(0, 80)}-${Date.now().toString(36)}`.replace(
    /[^a-zA-Z0-9_-]/g,
    ''
  );
  const docPath = `articles/${articleId}`;

  try {
    await setDoc(doc(db, 'articles', articleId), {
      ...clean,
      authorId: user.uid,
      authorName: user.displayName?.trim().slice(0, 100) || 'Wilton P. Soares Jr (Tuca)',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    clearPublishedArticlesCache();
    return articleId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }
}

export async function updateArticle(
  articleId: string,
  input: ArticleDraftInput
): Promise<void> {
  const clean = sanitizeArticleDraft(input);
  const docPath = `articles/${articleId}`;

  try {
    await updateDoc(doc(db, 'articles', articleId), {
      ...clean,
      updatedAt: serverTimestamp(),
    });
    clearPublishedArticlesCache();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, docPath);
  }
}

export async function deleteArticleById(articleId: string): Promise<void> {
  const docPath = `articles/${articleId}`;
  try {
    await deleteDoc(doc(db, 'articles', articleId));
    clearPublishedArticlesCache();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}

export const STARTER_ARTICLES: ArticleDraftInput[] = [
  {
    title: 'Como acompanhar chuvas e tempestades ao vivo com o Clima & Radar PRO',
    slug: 'acompanhar-chuvas-radar-doppler-clima-radar-pro',
    excerpt:
      'Veja como usar mapas de satélite HD, radar Doppler em tempo real e boletins prontos para WhatsApp no seu Android.',
    content: `## Previsão hiperlocal na palma da mão

Mudanças bruscas no tempo podem atrapalhar viagens, compromissos ao ar livre e o planejamento diário. O **Clima & Radar PRO**, desenvolvido pela ScienceBit Computer, reúne dados meteorológicos precisos com visualização em tempo real diretamente no seu smartphone Android.

## Principais recursos para o seu dia a dia

- **Radar Doppler de chuva ao vivo**: acompanhe o deslocamento de nuvens carregadas e frentes frias em tempo real sobre a sua região.
- **Mapas de satélite em alta definição**: visualize sistemas meteorológicos com clareza para antecipar mudanças no clima.
- **Alertas inteligentes**: receba avisos antes da chegada de tempestades fortes e rajadas de vento.
- **Boletins prontos para WhatsApp**: gere e compartilhe resumos completos do tempo com familiares, grupos de trabalho ou equipe de campo em um toque.

## Instale gratuitamente no Google Play

O Clima & Radar PRO já está disponível na Google Play Store. Baixe agora mesmo e tenha uma central meteorológica completa sempre no bolso.`,
    appId: 'climaradarpro',
    appName: 'Clima & Radar PRO',
    appPlayUrl: 'https://play.google.com/store/apps/details?id=com.sciencebit.climaradarpro',
    category: 'Clima & Meteorologia',
    tags: ['Clima', 'Radar Doppler', 'Previsão do Tempo', 'Android', 'ScienceBit'],
    seoTitle: 'Clima & Radar PRO: Radar Doppler e Previsão no Android',
    seoDescription:
      'Acompanhe chuvas ao vivo com Radar Doppler, satélite HD e gere boletins meteorológicos para WhatsApp com o Clima & Radar PRO.',
    whatsappCopy:
      '🌧️ *Acompanhe a chuva ao vivo no seu celular!*\n\nConfira no site da ScienceBit como usar o Radar Doppler, mapas de satélite HD e gerar boletins prontos para WhatsApp com o *Clima & Radar PRO*.\n\n📲 Baixe no Google Play: https://play.google.com/store/apps/details?id=com.sciencebit.climaradarpro',
    instagramCopy:
      '🌧️ Não seja pego de surpresa pela chuva!\n\nCom o Clima & Radar PRO você acompanha o Radar Doppler ao vivo, confere imagens de satélite em alta definição e ainda gera boletins prontos para enviar no WhatsApp.\n\n📲 Baixe agora no Google Play (link na bio / sciencebit.com.br).\n\n#ClimaERadarPRO #RadarDoppler #PrevisaoDoTempo #ScienceBit #AppAndroid #Meteorologia',
    coverImage: '/assets/images/clima_radar_doppler_satellite_1796913806074.jpg',
    status: 'published',
  },
  {
    title: 'Controle financeiro pessoal 100% privado e Offline-First com o app Meu Dinheiro',
    slug: 'controle-financeiro-pessoal-offline-first-meu-dinheiro',
    excerpt:
      'Organize receitas, despesas, cartões de crédito e extratos OFX/CSV mantendo todos os seus dados salvos apenas no seu aparelho.',
    content: `## Por que a privacidade importa nas finanças pessoais

Muitos aplicativos financeiros exigem senhas bancárias ou armazenam seu histórico completo em servidores externos. O **Meu Dinheiro**, da ScienceBit Computer, foi criado com arquitetura **Offline-First**: suas informações permanecem salvas localmente no seu dispositivo.

## Recursos que simplificam sua rotina financeira

- **Painel Geral Inteligente**: acompanhe receitas, despesas, saldo disponível e evolução do patrimônio em segundos.
- **Cartões de Crédito e Faturas**: controle limites, datas de fechamento e vencimentos para evitar juros desnecessários.
- **Contas a Vencer**: visualize compromissos dos próximos 7 dias com baixa rápida em um clique.
- **Importação de Extratos OFX e CSV**: importe lançamentos de bancos como Nubank, Itaú, Bradesco, Inter, Caixa e Banco do Brasil sem redigitação manual.

## Comece a organizar suas contas hoje

Baixe o aplicativo **Meu Dinheiro** na Google Play Store e assuma o controle total do seu orçamento com tranquilidade e segurança.`,
    appId: 'meudinheiro',
    appName: 'Meu Dinheiro',
    appPlayUrl: 'https://play.google.com/store/apps/details?id=com.sciencebit.meudinheiro',
    category: 'Finanças Pessoais',
    tags: ['Finanças Pessoais', 'Orçamento', 'OFX', 'Privacidade', 'Meu Dinheiro'],
    seoTitle: 'Meu Dinheiro: Controle Financeiro Seguro e Offline no Android',
    seoDescription:
      'Organize faturas, contas a vencer e importe extratos OFX/CSV com privacidade total no aplicativo Meu Dinheiro da ScienceBit.',
    whatsappCopy:
      '💰 *Organize suas finanças com 100% de privacidade!*\n\nO app *Meu Dinheiro* salva seus dados apenas no seu celular, controla cartões de crédito, contas a vencer e importa extratos OFX/CSV.\n\n📲 Baixe no Google Play: https://play.google.com/store/apps/details?id=com.sciencebit.meudinheiro',
    instagramCopy:
      '💰 Controle financeiro simples, inteligente e 100% privado.\n\nNo app Meu Dinheiro seus dados ficam no seu aparelho, você controla faturas de cartão e ainda importa extratos OFX e CSV dos principais bancos.\n\n📲 Baixe no Google Play ou acesse sciencebit.com.br!\n\n#MeuDinheiro #FinancasPessoais #EducacaoFinanceira #ControleFinanceiro #ScienceBit #GooglePlay',
    coverImage: '/assets/images/sciencebit_playstore_hero_showcase_1796913807036.jpg',
    status: 'published',
  },
  {
    title: 'Análise Técnica na B3: como usar IFR/RSI, Alexander Elder e Mark Minervini no celular',
    slug: 'analise-tecnica-b3-ifr-rsi-elder-minervini-monitor-bolsa',
    excerpt:
      'Descubra como o Monitor Bolsa de Valores agiliza o rastreamento de ações brasileiras em sobrevenda com filtros quantitativos.',
    content: `## Escaneamento quantitativo para estudos na B3

Analisar dezenas de ativos da bolsa brasileira manualmente consome horas preciosas todos os dias. O **Monitor Bolsa de Valores**, da ScienceBit Computer, foi desenvolvido como ferramenta de apoio analítico e educacional para filtrar rapidamente ações com sinais técnicos relevantes.

## Indicadores e estratégias clássicas integradas

- **IFR/RSI (14 e 2 períodos) e Bandas de Bollinger**: identifique ativos em condição técnica de sobrevenda e possíveis zonas de repique.
- **Triple Screen de Alexander Elder**: combine tendência maior, oscilador diário e ponto técnico de acompanhamento.
- **Template de Mark Minervini**: acompanhe o alinhamento de médias móveis e força relativa dos papéis.
- **Modelos Preditivos e Radar de Notícias**: consulte estimativas de suporte, resistência e contexto de mercado em um só painel.

## Disponível no Google Play e na Web

Experimente o **Monitor Bolsa de Valores** diretamente no seu smartphone Android baixando pela Google Play Store. *Conteúdo de caráter exclusivamente analítico e educacional — não constitui recomendação de investimento.*`,
    appId: 'monitorb3',
    appName: 'Monitor Bolsa de Valores',
    appPlayUrl:
      'https://play.google.com/store/apps/details?id=com.sciencebit.monitorbolsadevaloresswingtrade',
    category: 'B3 · Ações Brasil',
    tags: ['B3', 'Swing Trade', 'Análise Técnica', 'IFR', 'Monitor Bolsa'],
    seoTitle: 'Monitor Bolsa de Valores: Scanner Técnico da B3 no Android',
    seoDescription:
      'Rastreie ações da B3 com IFR/RSI, Bollinger, Triple Screen de Elder e Mark Minervini no app Monitor Bolsa de Valores.',
    whatsappCopy:
      '📊 *Analise ações da B3 direto pelo celular!*\n\nO *Monitor Bolsa de Valores* aplica IFR/RSI, Bandas de Bollinger, Triple Screen de Elder e filtro de Mark Minervini em tempo real.\n\n📲 Baixe no Google Play: https://play.google.com/store/apps/details?id=com.sciencebit.monitorbolsadevaloresswingtrade',
    instagramCopy:
      '📊 Economize horas no estudo gráfico da B3!\n\nO app Monitor Bolsa de Valores identifica ações em sobrevenda com IFR/RSI, Bandas de Bollinger, Alexander Elder e Mark Minervini direto no Android.\n\n📲 Baixe no Google Play (link em sciencebit.com.br).\n\n#BolsaDeValores #B3 #SwingTrade #AnaliseTecnica #AcoesBrasileiras #ScienceBit',
    coverImage: '/assets/images/monitor_b3_trading_desk_banner_1796913805276.jpg',
    status: 'published',
  },
  {
    title: 'RadarB3: alertas de preço-alvo, oscilação da B3 e boletim da carteira no WhatsApp',
    slug: 'radarb3-acoes-b3-fiis-dividendos-tesouro-direto-celular',
    excerpt:
      'Conheça o RadarB3 na Google Play Store: focado em alertas da sua carteira na B3 (Ações, FIIs, BDRs e ETFs), boletim de encerramento no WhatsApp, agenda de proventos e Tesouro Direto.',
    content: `## Alertas da Bolsa Brasileira e Boletim da Carteira no WhatsApp

Enquanto o **Monitor B3** é focado em análise técnica e scanner de Swing Trade, o **RadarB3**, da ScienceBit Computer, foi criado para acompanhar de perto a **sua carteira da B3** (Ações, FIIs, BDRs e ETFs) com foco em **alertas de preço-alvo, oscilação intradia e boletins prontos para WhatsApp**.

## O que você encontra no RadarB3

- **Alertas de Preço-Alvo (Teto e Piso) e Oscilação Intradia**: defina metas por ativo e sensibilidade de variação diária (±1,0% a ±5,0%) para não perder movimentos relevantes do pregão.
- **Boletim de Encerramento no WhatsApp**: gere e envie em 1 toque o resumo formatado da sua carteira B3 (e o Raio-X individual do ativo) direto no WhatsApp.
- **Agenda de Proventos & Tesouro Direto**: consulte datas-com, pagamentos de dividendos, JCP e rendimentos de FIIs, além das taxas atualizadas do Tesouro Selic, Prefixado e IPCA+.
- **Painel B3 ao vivo**: acompanhe cotações de Ações B3, FIIs, BDRs e ETFs em uma interface rápida e organizada no Android.

## Comece grátis e escolha o PRO do seu jeito

Você pode baixar o **RadarB3 gratuitamente** na Google Play Store e monitorar até **5 ativos** sem custo. Quando quiser liberar ativos ilimitados na carteira, alertas personalizados de teto/piso e envio em 1 toque no WhatsApp, escolha entre **RadarB3 PRO Mensal (R$ 9,90/mês)** ou **PRO Vitalício (pagamento único de R$ 39,90)** direto pelo Google Play Billing.

*Aviso: Conteúdo exclusivamente analítico e educacional sobre mercado financeiro — não constitui recomendação de compra ou venda de ativos.*`,
    appId: 'radarb3',
    appName: 'RadarB3',
    appPlayUrl: 'https://play.google.com/store/apps/details?id=com.sciencebit.radarb3',
    category: 'Bolsa B3 · Alertas WhatsApp',
    tags: ['RadarB3', 'B3', 'WhatsApp', 'Alertas B3', 'FIIs', 'Dividendos', 'Tesouro Direto'],
    seoTitle: 'RadarB3: Alertas da B3, FIIs e Boletim da Carteira no WhatsApp',
    seoDescription:
      'Acompanhe sua carteira da B3 com alertas de preço-alvo, oscilação intradia, agenda de dividendos, Tesouro Direto e boletim no WhatsApp.',
    whatsappCopy:
      '📡 *RadarB3 grátis na Google Play Store!*\n\nAcompanhe sua carteira na B3 (Ações, FIIs, BDRs e ETFs) com alertas de preço-alvo, oscilação intradia, agenda de dividendos, Tesouro Direto e boletim de encerramento pronto para WhatsApp.\n\n📲 Baixe grátis no Google Play: https://play.google.com/store/apps/details?id=com.sciencebit.radarb3',
    instagramCopy:
      '📡 Alertas da sua carteira da B3 e boletim de encerramento direto no WhatsApp!\n\nCom o RadarB3 você acompanha Ações B3, FIIs, BDRs e ETFs, configura alertas de preço-alvo e oscilação intradia, consulta a agenda de dividendos e o Tesouro Direto e envia o boletim no WhatsApp em 1 toque.\n\n📲 Comece grátis na Google Play Store (link em sciencebit.com.br).\n\n#RadarB3 #BolsaDeValores #B3 #WhatsApp #FIIs #Dividendos #TesouroDireto #ScienceBit',
    coverImage: '/playstore/radarb3-banner.jpg',
    status: 'published',
  },
];
