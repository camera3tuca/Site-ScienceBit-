export type SiteLang = 'pt' | 'en' | 'es' | 'ja' | 'zh' | 'de' | 'fr';

export interface LangOption {
  code: SiteLang;
  shortLabel: string;
  label: string;
  htmlLang: string;
  locale: string;
}

export const SUPPORTED_LANGS: LangOption[] = [
  { code: 'pt', shortLabel: 'PT', label: 'Português', htmlLang: 'pt-BR', locale: 'pt-BR' },
  { code: 'en', shortLabel: 'EN', label: 'English', htmlLang: 'en-US', locale: 'en-US' },
  { code: 'es', shortLabel: 'ES', label: 'Español', htmlLang: 'es-ES', locale: 'es-ES' },
  { code: 'ja', shortLabel: 'JA', label: '日本語', htmlLang: 'ja-JP', locale: 'ja-JP' },
  { code: 'zh', shortLabel: 'ZH', label: '中文', htmlLang: 'zh-CN', locale: 'zh-CN' },
  { code: 'de', shortLabel: 'DE', label: 'Deutsch', htmlLang: 'de-DE', locale: 'de-DE' },
  { code: 'fr', shortLabel: 'FR', label: 'Français', htmlLang: 'fr-FR', locale: 'fr-FR' },
];

const VALID_CODES = new Set<SiteLang>(SUPPORTED_LANGS.map((l) => l.code));
const STORAGE_KEY = 'sciencebit_site_lang';

function normalizeToSiteLang(raw: string | null | undefined): SiteLang | null {
  if (!raw) return null;
  const lower = raw.trim().toLowerCase();
  const base = lower.split(/[-_]/)[0] as SiteLang;
  if (VALID_CODES.has(base)) return base;
  return null;
}

/**
 * Detects the best initial language automatically:
 * 1. Explicit URL parameter (?lang=en|pt|es|ja|zh|de|fr) — ideal for Google Ads landing URLs
 * 2. Saved preference in localStorage
 * 3. Browser language list (navigator.languages / navigator.language)
 * 4. Default fallback: 'en' for global visitors
 */
export function detectInitialLanguage(): SiteLang {
  if (typeof window === 'undefined') return 'pt';

  try {
    const params = new URLSearchParams(window.location.search);
    const urlLang = normalizeToSiteLang(params.get('lang'));
    if (urlLang) {
      window.localStorage.setItem(STORAGE_KEY, urlLang);
      return urlLang;
    }

    const saved = normalizeToSiteLang(window.localStorage.getItem(STORAGE_KEY));
    if (saved) return saved;

    const browserLangs =
      Array.isArray(navigator.languages) && navigator.languages.length > 0
        ? navigator.languages
        : [navigator.language];

    for (const candidate of browserLangs) {
      const matched = normalizeToSiteLang(candidate);
      if (matched) return matched;
    }
  } catch {
    // Ignore storage/navigator errors in restricted environments
  }

  return 'en';
}

export function persistLanguage(lang: SiteLang): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, lang);
    const opt = SUPPORTED_LANGS.find((l) => l.code === lang);
    if (opt) {
      document.documentElement.lang = opt.htmlLang;
    }
  } catch {
    // Ignore storage errors
  }
}

export interface AppLocalization {
  name: string;
  subtitle: string;
  category: string;
  description: string;
  highlights: [string, string, string];
}

export interface SiteStrings {
  navApps: string;
  navMedia: string;
  navBlog: string;
  navAbout: string;
  navContact: string;
  navWhatsapp: string;
  autoLangTitle: string;

  heroBadge: string;
  heroTitle: string;
  heroSubtitle: string;
  heroPrimaryCta: string;
  heroVideoCta: string;
  heroBlogCta: string;
  heroQuickAppsLabel: string;
  heroShowcaseLabel: string;
  heroShowcaseDesc: string;

  mediaEyebrow: string;
  mediaTitle: string;
  mediaSubtitle: string;
  mediaWatch16x9: string;
  mediaWatchShorts: string;
  mediaVideo1Title: string;
  mediaVideo1Desc: string;
  mediaVideo2Title: string;
  mediaVideo2Desc: string;
  mediaGalleryTitle: string;
  mediaGalleryHint: string;
  mediaInstallCta: string;

  appsEyebrow: string;
  appsTitle: string;
  appsKitBtn: string;
  appsDevPageBtn: string;
  appsDownloadBtn: string;
  appsWebVersionBtn: string;
  appsShareBtn: string;
  appsScreensLabel: string;
  appsZoomBtn: string;
  devBannerTitle: string;
  devBannerDesc: string;

  blogEyebrow: string;
  blogTitle: string;
  blogSubtitle: string;
  blogFeaturedBadge: string;
  blogFilterAll: string;
  blogPublishAi: string;
  blogReadFull: string;
  blogReadShort: string;
  blogLoadMore: string;
  blogShowLess: string;
  blogEmptyTitle: string;
  blogEmptyDesc: string;
  blogEmptyBtn: string;
  blogArticlesCount: string;

  aboutEyebrow: string;
  aboutTitle: string;
  aboutDesc: string;
  aboutGradLabel: string;
  aboutPostGradLabel: string;
  aboutWhatsappLabel: string;
  aboutCloudGuideBtn: string;

  contactEyebrow: string;
  contactSubtitle: string;
  contactFormTitle: string;
  contactNamePlaceholder: string;
  contactEmailPlaceholder: string;
  contactPhonePlaceholder: string;
  contactMsgPlaceholder: string;
  contactSendBtn: string;
  contactWhatsappBtn: string;
  contactThanksTitle: string;
  contactThanksDesc: string;
  contactSendAnother: string;

  footerPrivacy: string;
  lightboxTitle: string;
  lightboxOf: string;
  lightboxViewPlay: string;

  apps: Record<string, AppLocalization>;
}

const EN_APPS: Record<string, AppLocalization> = {
  wallstreetscanner: {
    name: 'Wall Street: Stock Scanner',
    subtitle: 'Real-Time US Stock Scanner, Technical Analysis & Swing Trading (5 Languages)',
    category: 'US Stock Scanner (NYSE & NASDAQ)',
    description:
      'Fast, ad-free real-time US stock scanner and stock market tracker scanning 250+ NYSE, NASDAQ, S&P 500 & Nasdaq-100 equities and ETFs. Start free with 50 assets, zero personal data collection, and optional Bronze, Silver & Gold plans.',
    highlights: [
      'Free Access (50 US stocks) + Bronze, Silver & Gold plans — 100% Ad-Free',
      'RSI(14), MACD, Slow Stochastic, Elder Triple Screen & Minervini Trend Template',
      'Auto Fibonacci Golden Zone (61.8%), Trade Risk Simulator & 5 languages',
    ],
  },
  wallstreetscannerpro: {
    name: 'Wall Street Scanner Pro+',
    subtitle: 'Institutional 320+ US Stock Scanner, Half-Kelly Position Sizing & Options Desk',
    category: 'Institutional Edition · US$',
    description:
      'Complete institutional quantitative terminal covering 320+ US equities across 8 universes (S&P 500, Nasdaq 100, NYSE, Dow 30, Russell 2000, Global/BR ADRs & Thematic ETFs), Half-Kelly position sizing, US Options & IV Rank desk, Elder Triple Screen, Minervini SEPA & CSV trade journal.',
    highlights: [
      '320+ US stocks, Global ADRs & ETFs across 8 institutional universes',
      'Half-Kelly position sizing calculator with ATR/Fibonacci stops & 1.5R–3R targets',
      'US Options & IV Rank desk (Bull Call Spread, Cash-Secured Put, Delta 0.65) + CSV journal',
    ],
  },
  climaradarproplus: {
    name: 'Weather & Radar PRO+',
    subtitle: 'Complete Ad-Free Doppler Radar, US EPA AQI, Aviation METAR/Drone & Solar kWh',
    category: 'PRO+ Weather Telemetry',
    description:
      'Complete, 100% ad-free scientific weather intelligence suite unlocked out of the box: live Doppler radar, US EPA Air Quality (AQI) & Bio-UV Fitzpatrick timer, decoded aviation METAR/TAF & drone GO/NO-GO checklist, solar PV kWh yield simulator, astronomy/Golden Hour, highway routes & 8 languages.',
    highlights: [
      '100% ad-free live Doppler radar, storm siren & 14-day hyperlocal outlook',
      'US EPA AQI (PM2.5/O3) + Bio-UV Fitzpatrick skin timer & Vitamin D3 window',
      'Aviation METAR/TAF, 100m drone wind shear GO/NO-GO & Solar PV kWh simulator',
    ],
  },
  climaradarpro: {
    name: 'Clima PRO: Weather Radar',
    subtitle: 'Live Doppler Weather Radar, HD Satellite Maps & 14-Day Forecast',
    category: 'Live Weather Radar',
    description:
      'Fast, simple live weather radar and Doppler rain forecast app with HD orbital satellite maps, wind speed & direction overlays, severe storm alerts, and one-tap WhatsApp bulletins.',
    highlights: [
      'Live Doppler weather radar & HD orbital satellite layers',
      'Early severe storm, wind & lightning strike alerts',
      '14-day outlook & instant shareable WhatsApp bulletins',
    ],
  },
  meudinheiro: {
    name: 'Meu Dinheiro: Expense Tracker',
    subtitle: '100% Offline Expense Tracker, Credit Cards & OFX/CSV Imports',
    category: 'Offline Expense Tracker',
    description:
      'Private, 100% offline expense tracker and personal finance budget manager: your records never leave your phone, with credit card tracking, category limits, and fast OFX/CSV bank statement imports.',
    highlights: [
      '100% offline expense tracker — zero cloud lock-in or bank logins',
      'Full credit card statement, installments & due-date control',
      'Fast OFX & CSV bank statement import from major banks',
    ],
  },
  monitorb3: {
    name: 'Monitor B3: Stock Tracker',
    subtitle: 'Real-Time B3 Brazil Stock Tracker, RSI & Swing Trading Analysis',
    category: 'B3 · Brazil Stock Tracker',
    description:
      'Fast, simple stock tracker and technical analysis scanner for Brazilian B3 stocks & FIIs using RSI (14 & 2), Bollinger Bands, Alexander Elder Triple Screen, Mark Minervini & market sentiment.',
    highlights: [
      'RSI (14 & 2 periods), Bollinger Bands, SMA & EMA crossovers',
      'Alexander Elder Triple Screen & Mark Minervini swing trading filters',
      'Available on Google Play & Cloud Run Web version',
    ],
  },
  swingtradeai: {
    name: 'Swing Trade AI: Swing Trading',
    subtitle: 'AI Swing Trading Stock Screener, Market Scanner & Risk Terminal',
    category: 'AI Stock Screener',
    description:
      'Fast swing trading stock screener and technical analysis market scanner for NYSE & NASDAQ with automated support/resistance zones, institutional volume profiling, ATR stop-loss calculation, and Trader Academy.',
    highlights: [
      'AI swing trading stock screener & daily market drops radar',
      'Automated support, resistance & ATR technical stops',
      'Institutional volume profiling & sector heatmap in dark mode',
    ],
  },
  radarb3: {
    name: 'RadarB3 ScienceBit',
    subtitle: 'Live B3 Quotes, Target-Price & Intraday Alerts, Dividends, Tesouro Direto & WhatsApp Bulletins',
    category: 'B3 · WhatsApp Alerts',
    description:
      'Monitor your Brazilian B3 portfolio (Stocks, FIIs, BDRs & ETFs) with target-price alerts, intraday swing alerts (±1% to ±5%), dividend calendar, Tesouro Direto rates and 1-tap closing bulletins for WhatsApp. Start free with up to 5 assets or unlock RadarB3 PRO (monthly or lifetime).',
    highlights: [
      'Target-price alerts (ceiling & floor) + intraday swing monitor (±1.0% to ±5.0%)',
      '1-tap B3 closing bulletin & asset summary formatted directly for WhatsApp',
      'Free up to 5 B3 assets, dividends calendar & Tesouro Direto — PRO Monthly or Lifetime',
    ],
  },
  radarwallstreet: {
    name: 'Radar Wall Street ScienceBit',
    subtitle: 'NYSE & NASDAQ Target-Price Alerts, US Dividends, Treasuries & 1-Tap WhatsApp Closing Bell',
    category: 'Wall Street · WhatsApp Alerts',
    description:
      'Track your US stock portfolio (NYSE & NASDAQ stocks, ETFs, REITs & ADRs) with ceiling/floor target-price alerts, intraday volatility triggers (±1% to ±5%), US dividend calendar, 2Y–30Y Treasury yield curve, and 1-tap WhatsApp closing bell bulletins. Start free up to 5 US tickers or go PRO ($2.99/mo or $9.99 Lifetime, zero ads).',
    highlights: [
      'Ceiling, floor & intraday volatility alerts (±1.0% to ±5.0%) for US stocks, ETFs & REITs',
      '1-tap Wall Street Closing Bell (16:00 ET) portfolio bulletin formatted for WhatsApp',
      'Free up to 5 US tickers + Dividends & US Treasury Curve — PRO $2.99/mo or $9.99 Lifetime',
    ],
  },
};

const PT_APPS: Record<string, AppLocalization> = {
  wallstreetscanner: {
    name: 'Wall Street Scanner',
    subtitle: 'Scanner Quantitativo S&P 500, Nasdaq 100 & ETFs (5 Idiomas)',
    category: 'Mercado EUA (US$)',
    description:
      'Terminal quantitativo sem anúncios e sem coleta de dados para +250 ações e ETFs dos EUA (S&P 500, Nasdaq 100, Dow Jones e Russell 2000). Comece grátis com 50 ativos e desbloqueie até 100% de Wall Street nos planos Bronze, Prata e Ouro.',
    highlights: [
      'Acesso Grátis (50 ativos) + planos Bronze, Prata e Ouro — sem anúncios',
      'RSI(14), Estocástico Lento, Triple Screen (Elder) e Trend Template (Minervini)',
      'Fibonacci Golden Zone (61,8%), Simulador de Risco e 5 idiomas',
    ],
  },
  wallstreetscannerpro: {
    name: 'Wall Street Scanner Pro+',
    subtitle: 'Edição Institucional: 320+ Ações US$, Gestão Kelly & Mesa de Opções NY',
    category: 'Edição Institucional · US$',
    description:
      'Edição institucional completa para operar em dólares: monitora 320+ ações, ADRs globais/brasileiras e ETFs em 8 universos (S&P 500, Nasdaq 100, NYSE, Dow 30, Russell 2000), calculadora de lote e Critério de Kelly, Mesa de Opções US & IV Rank, Elder, Minervini SEPA e Diário CSV.',
    highlights: [
      '320+ ações EUA, ADRs Globais/BR e ETFs em 8 universos institucionais',
      'Calculadora de Posição e Critério de Kelly com Stop ATR/Fibonacci e alvos 1.5R–3R',
      'Mesa de Opções NY & IV Rank (Bull Call Spread, Cash-Secured Put) + Diário CSV',
    ],
  },
  climaradarproplus: {
    name: 'Clima & Radar PRO+',
    subtitle: 'Suíte Meteorológica Completa Sem Anúncios: Doppler, AQI, METAR/Drones & Solar kWh',
    category: 'Edição PRO+ · Sem Anúncios',
    description:
      'Edição completa e sem anúncios com todos os módulos científicos desbloqueados: Radar Doppler ao vivo, Qualidade do Ar (US EPA AQI) e Bio-UV (Escala Fitzpatrick & Vitamina D3), Centro Aeronáutico METAR/TAF e checklist GO/NO-GO para Drones, Simulador Solar kWh, Astronomia/Golden Hour e Rotas.',
    highlights: [
      '100% sem anúncios: Radar Doppler ao vivo, sirene de tempestades e previsão de 14 dias',
      'Qualidade do Ar US EPA AQI (PM2.5/O3) + Calculadora Bio-UV (Fitzpatrick I–VI)',
      'Centro METAR/TAF, cisalhamento 100m para Drones (GO/NO-GO) e Simulador Solar kWh',
    ],
  },
  climaradarpro: {
    name: 'Clima Pro ScienceBit',
    subtitle: 'Central Meteorológica & Radar Doppler ao Vivo',
    category: 'Clima & Meteorologia',
    description:
      'Previsão do tempo hiperlocal, mapas de satélite em alta definição, radar Doppler de chuva ao vivo, alertas de tempestade e boletins prontos para WhatsApp.',
    highlights: [
      'Radar Doppler de chuva ao vivo e satélite HD',
      'Alertas inteligentes de tempestades e frentes frias',
      'Gerador de boletins meteorológicos para WhatsApp',
    ],
  },
  meudinheiro: {
    name: 'Meu Dinheiro',
    subtitle: 'Controle Financeiro Pessoal 100% Seguro (Offline-First)',
    category: 'Finanças & Orçamento',
    description:
      'Controle financeiro pessoal simples e privado: seus dados ficam salvos diretamente no seu celular, com gestão de cartões, contas a vencer e extratos OFX/CSV.',
    highlights: [
      'Painel de receitas, despesas, saldo e patrimônio',
      'Gestão completa de cartões de crédito e faturas',
      'Importação de extratos OFX e CSV dos principais bancos',
    ],
  },
  monitorb3: {
    name: 'Monitor Bolsa de Valores',
    subtitle: 'Scanner B3, Análise Técnica & Filtros Quantitativos',
    category: 'B3 · Ações Brasil',
    description:
      'Identifica em tempo real ações da B3 em sobrevenda e regiões de suporte usando IFR/RSI, Bandas de Bollinger, Alexander Elder, Mark Minervini e sentimento de notícias.',
    highlights: [
      'IFR/RSI (14 e 2 períodos), Bandas de Bollinger, SMA e EMA',
      'Filtros Triple Screen (Elder) e Modelo de Mark Minervini',
      'Disponível no Google Play e em versão Web no Cloud Run',
    ],
  },
  swingtradeai: {
    name: 'Swing Trade AI',
    subtitle: 'Inteligência Artificial & Probabilidades para Traders',
    category: 'IA & Quantitativo',
    description:
      'Análise quantitativa e modelos preditivos para operações de Swing Trade com cálculo automatizado de suporte, resistência, alvos e stop técnico baseado em volatilidade.',
    highlights: [
      'Probabilidades quantitativas de reversão e força relativa',
      'Cálculo automático de suporte, resistência e stop técnico',
      'Monitoramento de aceleração de volume em interface Dark Mode',
    ],
  },
  radarb3: {
    name: 'RadarB3 ScienceBit',
    subtitle: 'Alertas de preço-alvo e oscilação da B3, Boletim no WhatsApp, Proventos e Tesouro',
    category: 'Bolsa B3 · Alertas WhatsApp',
    description:
      'Acompanhe sua carteira da B3 (Ações, FIIs, BDRs e ETFs) com foco em alertas e boletins no WhatsApp: preço-alvo (teto e piso), oscilação intradia (±1,0% a ±5,0%), agenda de dividendos e taxas do Tesouro Direto. Comece grátis com até 5 ativos ou desbloqueie o RadarB3 PRO (mensal R$ 9,90 ou vitalício R$ 39,90).',
    highlights: [
      'Alertas de preço-alvo (teto e piso) e oscilação intradia (±1,0% a ±5,0%) na B3',
      'Boletim de encerramento da B3 e resumo do ativo prontos em 1 toque no WhatsApp',
      'Grátis até 5 ativos + Agenda de Proventos e Tesouro Direto (PRO Mensal R$ 9,90 ou Vitalício R$ 39,90)',
    ],
  },
  radarwallstreet: {
    name: 'Radar Wall Street ScienceBit',
    subtitle: 'Alertas de Preço-Alvo NYSE & NASDAQ, Dividendos em Dólar, US Treasuries e WhatsApp',
    category: 'Wall Street · Alertas WhatsApp',
    description:
      'Acompanhe sua carteira americana (ações NYSE e NASDAQ, ETFs, REITs e ADRs) com alertas de preço-teto, preço-piso, volatilidade intradiária (±1% a ±5%), agenda de dividendos em dólar, curva de juros US Treasuries (2Y a 30Y) e boletim de fechamento em 1 toque no WhatsApp. Grátis até 5 ativos ou PRO sem anúncios (US$ 2,99/mês ou US$ 9,99 vitalício).',
    highlights: [
      'Alertas de preço-teto, piso e volatilidade intradiária (±1,0% a ±5,0%) na NYSE e NASDAQ',
      'Boletim de fechamento de Wall Street (16h ET) pronto em 1 toque no WhatsApp',
      'Grátis até 5 ativos + Dividendos em US$ e US Treasuries (PRO US$ 2,99/mês ou US$ 9,99 vitalício)',
    ],
  },
};

export const SITE_STRINGS: Record<SiteLang, SiteStrings> = {
  pt: {
    navApps: 'Apps Google Play',
    navMedia: 'Vídeos & Galeria',
    navBlog: 'Blog Técnico',
    navAbout: 'Sobre',
    navContact: 'Contato',
    navWhatsapp: 'WhatsApp',
    autoLangTitle: 'Idioma automático (clique para trocar)',

    heroBadge: 'ScienceBit Computer · 5 Aplicativos Oficiais Android',
    heroTitle: 'Inteligência Quantitativa para Wall Street, B3, Finanças & Clima',
    heroSubtitle:
      'Desenvolvemos aplicativos Android rápidos, sem anúncios invasivos e focados em dados reais — destaque para o Wall Street Scanner (50 ações dos EUA grátis, RSI 14, Elder, Minervini e Fibonacci).',
    heroPrimaryCta: 'Baixar Wall Street Scanner',
    heroVideoCta: 'Assistir Vídeos Demo',
    heroBlogCta: 'Ler o Blog Técnico',
    heroQuickAppsLabel: 'Acesso rápido aos aplicativos oficiais publicados no Google Play:',
    heroShowcaseLabel: 'Conta Oficial Google Play Store',
    heroShowcaseDesc:
      'Scanners quantitativos para Wall Street e B3, controle financeiro Offline-First e radar climático Doppler.',

    mediaEyebrow: 'Vídeos Oficiais & Galeria Visual · Wall Street Scanner v2.0',
    mediaTitle: 'Veja o Wall Street Scanner em Ação',
    mediaSubtitle:
      'Assista às demonstrações em 16:9 e Shorts 9:16 e explore os painéis de Sobrevenda RSI(14), Elder 3-Screen, Mark Minervini, Fibonacci 61,8% e Simulador de Risco.',
    mediaWatch16x9: 'Assistir Demo 16:9 (HD)',
    mediaWatchShorts: 'Assistir Shorts 9:16',
    mediaVideo1Title: 'Apresentação Oficial 16:9 (HD)',
    mediaVideo1Desc: 'Scanner S&P 500 & Nasdaq, Elder, Minervini e Fibonacci 61,8% em 16 segundos.',
    mediaVideo2Title: 'Demo Mobile Shorts 9:16',
    mediaVideo2Desc: '50 ações dos EUA grátis, sem anúncios e planos Bronze, Prata e Ouro.',
    mediaGalleryTitle: 'Galeria de Recursos & Telas do App (clique para ampliar)',
    mediaGalleryHint: 'Ampliar galeria',
    mediaInstallCta: 'Instalar Grátis (50 Ativos EUA)',

    appsEyebrow: 'Google Play Store · ID: 7167093111467129927',
    appsTitle: 'Aplicativos Android Publicados no Google Play',
    appsKitBtn: 'QR Codes & Kit Play Console',
    appsDevPageBtn: 'Página do Desenvolvedor',
    appsDownloadBtn: 'Baixar no Google Play',
    appsWebVersionBtn: 'Versão Web',
    appsShareBtn: 'Compartilhar',
    appsScreensLabel: 'Capturas de tela oficiais do aplicativo (clique para ampliar):',
    appsZoomBtn: 'Ampliar',
    devBannerTitle: 'Página Oficial do Desenvolvedor · ScienceBit Computer',
    devBannerDesc: 'Verificação Google Play & AdMob ativa em sciencebit.com.br (app-ads.txt e Privacidade).',

    blogEyebrow: 'Blog Técnico, Guias de Swing Trade & Novidades',
    blogTitle: 'Blog ScienceBit — Análises, Tutoriais & Atualizações',
    blogSubtitle:
      'Estudos práticos sobre RSI(14), Triple Screen de Alexander Elder, Trend Template de Mark Minervini, Fibonacci Golden Zone e novidades dos nossos apps.',
    blogFeaturedBadge: 'Artigo em Destaque',
    blogFilterAll: 'Todos',
    blogPublishAi: 'Publicar com IA',
    blogReadFull: 'Ler artigo completo',
    blogReadShort: 'Ler artigo',
    blogLoadMore: 'Carregar mais artigos',
    blogShowLess: 'Mostrar menos',
    blogEmptyTitle: 'Central de Artigos pronta para publicar',
    blogEmptyDesc:
      'Use o Estúdio de IA para gerar guias de SEO, atualizações dos apps e conteúdos técnicos em um clique.',
    blogEmptyBtn: 'Gerar & Publicar Artigo',
    blogArticlesCount: 'artigos publicados',

    aboutEyebrow: 'Formação Acadêmica & Engenharia de Software',
    aboutTitle: 'Sobre a ScienceBit Computer',
    aboutDesc:
      'Liderada por Wilton de Paula Soares Junior (Tuca), graduado pela Universidade Federal de Goiás (UFG) e pós-graduado pelo EAD Senac. Engenharia de software focada em análise quantitativa, aplicativos Android de alta performance e infraestrutura em nuvem.',
    aboutGradLabel: 'Graduação',
    aboutPostGradLabel: 'Pós-Graduação',
    aboutWhatsappLabel: 'WhatsApp Direto',
    aboutCloudGuideBtn: 'Ver Guia de Hospedagem Google Cloud',

    contactEyebrow: 'Atendimento Direto',
    contactSubtitle:
      'Dúvidas sobre os aplicativos do Google Play, assinaturas ou projetos sob medida? Fale direto com Wilton Soares Jr.',
    contactFormTitle: 'Envie uma Mensagem Rápida',
    contactNamePlaceholder: 'Seu Nome *',
    contactEmailPlaceholder: 'Seu E-mail *',
    contactPhonePlaceholder: 'WhatsApp / Telefone',
    contactMsgPlaceholder: 'Como podemos ajudar com nossos aplicativos ou projetos? *',
    contactSendBtn: 'Enviar Mensagem',
    contactWhatsappBtn: 'Chamar no WhatsApp',
    contactThanksTitle: 'Mensagem Recebida!',
    contactThanksDesc: 'Obrigado pelo contato. Se preferir resposta imediata, abra uma conversa no WhatsApp.',
    contactSendAnother: 'Enviar outra',

    footerPrivacy: 'Política de Privacidade',
    lightboxTitle: 'Galeria Oficial ScienceBit',
    lightboxOf: 'de',
    lightboxViewPlay: 'Ver no Google Play',

    apps: PT_APPS,
  },

  en: {
    navApps: 'Google Play Apps',
    navMedia: 'Videos & Gallery',
    navBlog: 'Tech Blog',
    navAbout: 'About',
    navContact: 'Contact',
    navWhatsapp: 'WhatsApp',
    autoLangTitle: 'Auto-detected language (click to switch)',

    heroBadge: 'ScienceBit Computer · 5 Official Android Apps on Google Play',
    heroTitle: 'Quantitative Intelligence for Wall Street, Global Equities & Weather',
    heroSubtitle:
      'Fast, ad-free, privacy-first Android tools engineered for real market data — featuring Wall Street Scanner (50 US stocks free, RSI 14, Elder Triple Screen, Minervini & Auto Fibonacci 61.8%).',
    heroPrimaryCta: 'Get Wall Street Scanner',
    heroVideoCta: 'Watch Demo Videos',
    heroBlogCta: 'Read the Tech Blog',
    heroQuickAppsLabel: 'Quick access to official Android apps published on Google Play:',
    heroShowcaseLabel: 'Official Google Play Developer Account',
    heroShowcaseDesc:
      'Quantitative scanners for Wall Street (NYSE & NASDAQ) and B3, Offline-First personal finance, and live Doppler weather radar.',

    mediaEyebrow: 'Official Videos & Visual Gallery · Wall Street Scanner v2.0',
    mediaTitle: 'See Wall Street Scanner in Action',
    mediaSubtitle:
      'Watch our 16:9 HD presentation & 9:16 mobile Shorts demo, and explore real panels for RSI(14) Oversold, Elder 3-Screen, Mark Minervini, Fibonacci 61.8% & Built-In Risk Simulator.',
    mediaWatch16x9: 'Watch 16:9 HD Demo',
    mediaWatchShorts: 'Watch 9:16 Shorts',
    mediaVideo1Title: 'Official 16:9 HD Presentation',
    mediaVideo1Desc: 'S&P 500 & Nasdaq 100 scanner, Elder, Minervini & Fibonacci 61.8% in 16 seconds.',
    mediaVideo2Title: '9:16 Mobile Shorts Demo',
    mediaVideo2Desc: 'Start free with 50 US stocks, ad-free, with Bronze, Silver & Gold plans.',
    mediaGalleryTitle: 'Feature Gallery & Terminal Views (click to zoom)',
    mediaGalleryHint: 'Open gallery',
    mediaInstallCta: 'Install Free (50 US Stocks)',

    appsEyebrow: 'Google Play Store · Developer ID: 7167093111467129927',
    appsTitle: 'Official Android Apps on Google Play',
    appsKitBtn: 'QR Codes & Marketing Kit',
    appsDevPageBtn: 'Developer Page',
    appsDownloadBtn: 'Get it on Google Play',
    appsWebVersionBtn: 'Web Version',
    appsShareBtn: 'Share',
    appsScreensLabel: 'Official app screens & visual previews (click to zoom):',
    appsZoomBtn: 'Zoom',
    devBannerTitle: 'Official Developer Page · ScienceBit Computer',
    devBannerDesc: 'Verified Google Play & AdMob publisher domain at sciencebit.com.br (app-ads.txt & Privacy Policy).',

    blogEyebrow: 'Technical Blog, Swing Trade Guides & Product Updates',
    blogTitle: 'ScienceBit Blog — Quantitative Guides & Market Research',
    blogSubtitle:
      'In-depth educational articles covering RSI(14) oversold screening, Dr. Alexander Elder Triple Screen, Mark Minervini Trend Template, Fibonacci Golden Zone & app releases.',
    blogFeaturedBadge: 'Featured Article',
    blogFilterAll: 'All',
    blogPublishAi: 'Publish with AI',
    blogReadFull: 'Read full article',
    blogReadShort: 'Read article',
    blogLoadMore: 'Load more articles',
    blogShowLess: 'Show less',
    blogEmptyTitle: 'Article Hub Ready to Publish',
    blogEmptyDesc: 'Use AI Content Studio to publish technical trading guides and app release notes in one click.',
    blogEmptyBtn: 'Generate & Publish Article',
    blogArticlesCount: 'published articles',

    aboutEyebrow: 'Academic Background & Software Engineering',
    aboutTitle: 'About ScienceBit Computer',
    aboutDesc:
      'Founded by Wilton de Paula Soares Junior (Tuca), Computer Science / Engineering graduate from Federal University of Goiás (UFG) and Postgraduate from Senac. Focused on quantitative market software, ultra-fast Android apps, and Google Cloud architecture.',
    aboutGradLabel: 'Bachelor Degree',
    aboutPostGradLabel: 'Postgraduate',
    aboutWhatsappLabel: 'Direct WhatsApp',
    aboutCloudGuideBtn: 'View Google Cloud Hosting Guide',

    contactEyebrow: 'Direct Support',
    contactSubtitle:
      'Questions about our Google Play apps, Bronze/Silver/Gold subscriptions, or custom software? Reach Wilton Soares Jr directly.',
    contactFormTitle: 'Send a Quick Message',
    contactNamePlaceholder: 'Your Name *',
    contactEmailPlaceholder: 'Your Email *',
    contactPhonePlaceholder: 'WhatsApp / Phone',
    contactMsgPlaceholder: 'How can we help with our apps or projects? *',
    contactSendBtn: 'Send Message',
    contactWhatsappBtn: 'Chat on WhatsApp',
    contactThanksTitle: 'Message Received!',
    contactThanksDesc: 'Thank you for reaching out. For an instant reply, start a chat on WhatsApp.',
    contactSendAnother: 'Send another',

    footerPrivacy: 'Privacy Policy',
    lightboxTitle: 'Official ScienceBit Gallery',
    lightboxOf: 'of',
    lightboxViewPlay: 'View on Google Play',

    apps: EN_APPS,
  },

  es: {
    navApps: 'Apps Google Play',
    navMedia: 'Videos y Galería',
    navBlog: 'Blog Técnico',
    navAbout: 'Nosotros',
    navContact: 'Contacto',
    navWhatsapp: 'WhatsApp',
    autoLangTitle: 'Idioma automático (clic para cambiar)',

    heroBadge: 'ScienceBit Computer · 5 Aplicaciones Oficiales en Google Play',
    heroTitle: 'Inteligencia Cuantitativa para Wall Street, Bolsas y Clima',
    heroSubtitle:
      'Apps Android rápidas, sin anuncios invasivos y enfocadas en datos reales — destacado: Wall Street Scanner (50 acciones de EEUU gratis, RSI 14, Elder, Minervini y Fibonacci 61,8%).',
    heroPrimaryCta: 'Descargar Wall Street Scanner',
    heroVideoCta: 'Ver Videos Demo',
    heroBlogCta: 'Leer Blog Técnico',
    heroQuickAppsLabel: 'Acceso rápido a las apps oficiales publicadas en Google Play:',
    heroShowcaseLabel: 'Cuenta Oficial de Google Play Store',
    heroShowcaseDesc:
      'Escáneres cuantitativos para Wall Street y B3, finanzas personales Offline-First y radar Doppler en vivo.',

    mediaEyebrow: 'Videos Oficiales y Galería Visual · Wall Street Scanner v2.0',
    mediaTitle: 'Mira Wall Street Scanner en Acción',
    mediaSubtitle:
      'Mira las demos en 16:9 HD y Shorts 9:16 y explora los paneles de RSI(14), Elder 3-Screen, Mark Minervini, Fibonacci 61,8% y Simulador de Riesgo.',
    mediaWatch16x9: 'Ver Demo 16:9 (HD)',
    mediaWatchShorts: 'Ver Shorts 9:16',
    mediaVideo1Title: 'Presentación Oficial 16:9 (HD)',
    mediaVideo1Desc: 'Escáner S&P 500 y Nasdaq 100, Elder, Minervini y Fibonacci en 16 segundos.',
    mediaVideo2Title: 'Demo Móvil Shorts 9:16',
    mediaVideo2Desc: '50 acciones de EEUU gratis, sin anuncios y planes Bronce, Plata y Oro.',
    mediaGalleryTitle: 'Galería de Funciones y Pantallas (clic para ampliar)',
    mediaGalleryHint: 'Ampliar galería',
    mediaInstallCta: 'Instalar Gratis (50 Acciones EEUU)',

    appsEyebrow: 'Google Play Store · ID: 7167093111467129927',
    appsTitle: 'Apps Android Publicadas en Google Play',
    appsKitBtn: 'Códigos QR y Kit',
    appsDevPageBtn: 'Página del Desarrollador',
    appsDownloadBtn: 'Descargar en Google Play',
    appsWebVersionBtn: 'Versión Web',
    appsShareBtn: 'Compartir',
    appsScreensLabel: 'Capturas oficiales de la aplicación (clic para ampliar):',
    appsZoomBtn: 'Ampliar',
    devBannerTitle: 'Página Oficial del Desarrollador · ScienceBit Computer',
    devBannerDesc: 'Dominio verificado en Google Play y AdMob en sciencebit.com.br (app-ads.txt y Privacidad).',

    blogEyebrow: 'Blog Técnico, Guías de Swing Trade y Novedades',
    blogTitle: 'Blog ScienceBit — Análisis, Guías y Actualizaciones',
    blogSubtitle:
      'Artículos educativos sobre RSI(14), Triple Pantalla de Alexander Elder, plantilla de Mark Minervini, Fibonacci Golden Zone y lanzamientos.',
    blogFeaturedBadge: 'Artículo Destacado',
    blogFilterAll: 'Todos',
    blogPublishAi: 'Publicar con IA',
    blogReadFull: 'Leer artículo completo',
    blogReadShort: 'Leer artículo',
    blogLoadMore: 'Cargar más artículos',
    blogShowLess: 'Mostrar menos',
    blogEmptyTitle: 'Centro de Artículos listo para publicar',
    blogEmptyDesc: 'Usa el Estudio de IA para publicar guías técnicas y novedades en un clic.',
    blogEmptyBtn: 'Generar y Publicar Artículo',
    blogArticlesCount: 'artículos publicados',

    aboutEyebrow: 'Formación Académica e Ingeniería de Software',
    aboutTitle: 'Sobre ScienceBit Computer',
    aboutDesc:
      'Dirigida por Wilton de Paula Soares Junior (Tuca), graduado por la Universidad Federal de Goiás (UFG) y posgraduado por Senac. Software cuantitativo, apps Android de alto rendimiento y Google Cloud.',
    aboutGradLabel: 'Grado Universitario',
    aboutPostGradLabel: 'Posgrado',
    aboutWhatsappLabel: 'WhatsApp Directo',
    aboutCloudGuideBtn: 'Ver Guía de Hosting Google Cloud',

    contactEyebrow: 'Soporte Directo',
    contactSubtitle: '¿Dudas sobre nuestras apps de Google Play o suscripciones? Habla directamente con Wilton Soares Jr.',
    contactFormTitle: 'Envía un Mensaje Rápido',
    contactNamePlaceholder: 'Tu Nombre *',
    contactEmailPlaceholder: 'Tu Correo *',
    contactPhonePlaceholder: 'WhatsApp / Teléfono',
    contactMsgPlaceholder: '¿Cómo podemos ayudarte con nuestras apps o proyectos? *',
    contactSendBtn: 'Enviar Mensaje',
    contactWhatsappBtn: 'Chatear en WhatsApp',
    contactThanksTitle: '¡Mensaje Recibido!',
    contactThanksDesc: 'Gracias por escribirnos. Para respuesta inmediata, abre un chat en WhatsApp.',
    contactSendAnother: 'Enviar otro',

    footerPrivacy: 'Política de Privacidad',
    lightboxTitle: 'Galería Oficial ScienceBit',
    lightboxOf: 'de',
    lightboxViewPlay: 'Ver en Google Play',

    apps: EN_APPS,
  },

  ja: {
    navApps: 'Google Playアプリ',
    navMedia: '動画・ギャラリー',
    navBlog: '技術ブログ',
    navAbout: '概要',
    navContact: 'お問い合わせ',
    navWhatsapp: 'WhatsApp',
    autoLangTitle: '自動言語切替（クリックで変更）',

    heroBadge: 'ScienceBit Computer · Google Play公式Androidアプリ5選',
    heroTitle: '米国株・マーケット分析・気象レーダーのためのクオンツアプリ',
    heroSubtitle:
      '広告なし・プライバシー重視の高速Androidツールを開発。Wall Street Scannerでは米国株50銘柄を無料でリアルタイム分析（RSI 14・エルダー・ミネルヴィニ・フィボナッチ対応）。',
    heroPrimaryCta: 'Wall Street Scannerを入手',
    heroVideoCta: 'デモ動画を見る',
    heroBlogCta: '技術ブログを読む',
    heroQuickAppsLabel: 'Google Play公開中の公式Androidアプリ一覧:',
    heroShowcaseLabel: 'Google Play公式デベロッパーアカウント',
    heroShowcaseDesc: '米国株（NYSE・NASDAQ）およびB3向け定量スキャナー、オフライン家計簿、気象ドップラーレーダー。',

    mediaEyebrow: '公式プロモ動画＆ビジュアルギャラリー · Wall Street Scanner v2.0',
    mediaTitle: 'Wall Street Scannerの操作画面を見る',
    mediaSubtitle:
      '16:9 HD紹介動画と9:16ショート動画をご覧いただけます。RSI(14)・エルダー3画面・ミネルヴィニ・フィボナッチ61.8%・リスクシミュレーターを搭載。',
    mediaWatch16x9: '16:9 HDデモを再生',
    mediaWatchShorts: '9:16 ショートを再生',
    mediaVideo1Title: '公式 16:9 HD紹介動画',
    mediaVideo1Desc: 'S&P 500 & Nasdaq 100スキャナー、エルダー、ミネルヴィニを16秒で紹介。',
    mediaVideo2Title: '9:16 モバイルショート動画',
    mediaVideo2Desc: '米国株50銘柄無料・広告なし・ブロンズ/シルバー/ゴールドプラン対応。',
    mediaGalleryTitle: '機能＆スクリーンショット一覧（クリックで拡大）',
    mediaGalleryHint: 'ギャラリーを拡大',
    mediaInstallCta: '無料で始める（米国株50銘柄）',

    appsEyebrow: 'Google Play Store · 開発者ID: 7167093111467129927',
    appsTitle: 'Google Play公開中の公式Androidアプリ',
    appsKitBtn: 'QRコード＆キット',
    appsDevPageBtn: '開発者ページ',
    appsDownloadBtn: 'Google Playで入手',
    appsWebVersionBtn: 'Web版を開く',
    appsShareBtn: '共有',
    appsScreensLabel: 'アプリ公式スクリーンショット（クリックで拡大）:',
    appsZoomBtn: '拡大',
    devBannerTitle: '公式デベロッパーページ · ScienceBit Computer',
    devBannerDesc: 'sciencebit.com.br にてGoogle PlayおよびAdMob認証済み。',

    blogEyebrow: '技術ブログ・スイングトレード解説・最新情報',
    blogTitle: 'ScienceBit ブログ — テクニカル分析ガイド＆アップデート',
    blogSubtitle: 'RSI(14)、エルダーのトリプルスクリーン、ミネルヴィニ基準、フィボナッチ61.8%に関する実践ガイド。',
    blogFeaturedBadge: '注目記事',
    blogFilterAll: 'すべて',
    blogPublishAi: 'AIで記事作成',
    blogReadFull: '記事をすべて読む',
    blogReadShort: '記事を読む',
    blogLoadMore: 'さらに読み込む',
    blogShowLess: '折りたたむ',
    blogEmptyTitle: '記事ハブ準備完了',
    blogEmptyDesc: 'AIスタジオからテクニカルガイドやアップデート記事をワンクリックで公開できます。',
    blogEmptyBtn: '記事を作成・公開',
    blogArticlesCount: '件の公開記事',

    aboutEyebrow: '経歴＆ソフトウェアエンジニアリング',
    aboutTitle: 'ScienceBit Computerについて',
    aboutDesc:
      'ゴイアス連邦大学（UFG）卒業・Senac大学院修了のWilton de Paula Soares Junior（Tuca）が設立。クオンツ分析ツールと高速Androidアプリを開発しています。',
    aboutGradLabel: '学士号',
    aboutPostGradLabel: '大学院',
    aboutWhatsappLabel: '公式WhatsApp',
    aboutCloudGuideBtn: 'Google Cloudガイドを見る',

    contactEyebrow: 'ダイレクトサポート',
    contactSubtitle: 'Google Playアプリやサブスクリプションについてのご質問は直接お問い合わせください。',
    contactFormTitle: 'クイックメッセージを送る',
    contactNamePlaceholder: 'お名前 *',
    contactEmailPlaceholder: 'メールアドレス *',
    contactPhonePlaceholder: 'WhatsApp / 電話番号',
    contactMsgPlaceholder: 'お問い合わせ内容をご記入ください *',
    contactSendBtn: '送信する',
    contactWhatsappBtn: 'WhatsAppで相談',
    contactThanksTitle: '送信完了しました！',
    contactThanksDesc: 'お問い合わせありがとうございます。お急ぎの場合はWhatsAppからご連絡ください。',
    contactSendAnother: '別のメッセージを送る',

    footerPrivacy: 'プライバシーポリシー',
    lightboxTitle: 'ScienceBit公式ギャラリー',
    lightboxOf: '/',
    lightboxViewPlay: 'Google Playで見る',

    apps: EN_APPS,
  },

  zh: {
    navApps: 'Google Play 应用',
    navMedia: '视频与图集',
    navBlog: '技术博客',
    navAbout: '关于我们',
    navContact: '联系我们',
    navWhatsapp: 'WhatsApp',
    autoLangTitle: '自动检测语言（点击切换）',

    heroBadge: 'ScienceBit Computer · 5 款 Google Play 官方安卓应用',
    heroTitle: '面向美股、量化分析、个人理财与气象雷达的智能工具',
    heroSubtitle:
      '极速、无广告、零数据追踪的安卓专业应用 — 重点推荐 Wall Street Scanner（免费扫描 50 只美股，支持 RSI 14、埃尔德三重滤网、米勒维尼模板与 61.8% 斐波那契）。',
    heroPrimaryCta: '下载 Wall Street Scanner',
    heroVideoCta: '观看演示视频',
    heroBlogCta: '阅读技术博客',
    heroQuickAppsLabel: '快速访问 Google Play 官方发布的安卓应用：',
    heroShowcaseLabel: 'Google Play 官方开发者主页',
    heroShowcaseDesc: '美股（NYSE & NASDAQ）与巴西 B3 量化扫描器、离线个人记账与实时多普勒气象雷达。',

    mediaEyebrow: '官方宣传视频与视觉图集 · Wall Street Scanner v2.0',
    mediaTitle: '抢先体验 Wall Street Scanner 实战界面',
    mediaSubtitle:
      '观看 16:9 高清演示与 9:16 竖屏短视频，浏览 RSI(14) 超卖扫描、埃尔德三重滤网、米勒维尼趋势模板与内置交易风险模拟器。',
    mediaWatch16x9: '观看 16:9 高清演示',
    mediaWatchShorts: '观看 9:16 竖屏演示',
    mediaVideo1Title: '官方 16:9 高清介绍视频',
    mediaVideo1Desc: '16 秒纵览标普 500 与纳斯达克 100 扫描器、埃尔德与斐波那契 61.8%。',
    mediaVideo2Title: '9:16 移动端竖屏演示',
    mediaVideo2Desc: '免费体验 50 只美股，无广告，支持青铜、白银与黄金订阅方案。',
    mediaGalleryTitle: '核心功能与终端界面图集（点击放大）',
    mediaGalleryHint: '查看大图',
    mediaInstallCta: '免费安装（50 只美股）',

    appsEyebrow: 'Google Play 商店 · 开发者 ID: 7167093111467129927',
    appsTitle: 'Google Play 官方发布的安卓应用',
    appsKitBtn: '二维码与推广工具包',
    appsDevPageBtn: '开发者主页',
    appsDownloadBtn: '前往 Google Play 下载',
    appsWebVersionBtn: '网页版',
    appsShareBtn: '分享',
    appsScreensLabel: '应用官方界面截图（点击放大）：',
    appsZoomBtn: '放大',
    devBannerTitle: '官方开发者页面 · ScienceBit Computer',
    devBannerDesc: 'sciencebit.com.br 已完成 Google Play 与 AdMob 域名验证。',

    blogEyebrow: '技术博客、波段交易指南与产品动态',
    blogTitle: 'ScienceBit 博客 — 量化分析指南与版本更新',
    blogSubtitle: '深入解析 RSI(14) 超卖筛选、埃尔德三重滤网、米勒维尼趋势模板与斐波那契黄金支撑位。',
    blogFeaturedBadge: '精选文章',
    blogFilterAll: '全部',
    blogPublishAi: 'AI 发布文章',
    blogReadFull: '阅读全文',
    blogReadShort: '阅读文章',
    blogLoadMore: '加载更多文章',
    blogShowLess: '收起',
    blogEmptyTitle: '文章中心已就绪',
    blogEmptyDesc: '使用 AI 内容工作室一键生成技术分析指南与应用更新公告。',
    blogEmptyBtn: '生成并发布文章',
    blogArticlesCount: '篇已发布文章',

    aboutEyebrow: '学术背景与软件工程',
    aboutTitle: '关于 ScienceBit Computer',
    aboutDesc:
      '由巴西戈亚斯联邦大学（UFG）学士、Senac 研究生 Wilton de Paula Soares Junior（Tuca）创立，专注量化金融工具、高性能安卓应用与 Google Cloud 架构。',
    aboutGradLabel: '本科院校',
    aboutPostGradLabel: '研究生院校',
    aboutWhatsappLabel: '直连 WhatsApp',
    aboutCloudGuideBtn: '查看 Google Cloud 部署指南',

    contactEyebrow: '直接支持',
    contactSubtitle: '对我们的 Google Play 应用或订阅方案有任何疑问？欢迎直接联系 Wilton Soares Jr。',
    contactFormTitle: '发送快速消息',
    contactNamePlaceholder: '您的姓名 *',
    contactEmailPlaceholder: '您的邮箱 *',
    contactPhonePlaceholder: 'WhatsApp / 电话',
    contactMsgPlaceholder: '请告诉我们如何为您提供帮助 *',
    contactSendBtn: '发送消息',
    contactWhatsappBtn: '通过 WhatsApp 联系',
    contactThanksTitle: '消息已收到！',
    contactThanksDesc: '感谢联系，如需即时回复请直接打开 WhatsApp 对话。',
    contactSendAnother: '再发一条',

    footerPrivacy: '隐私政策',
    lightboxTitle: 'ScienceBit 官方图集',
    lightboxOf: '/',
    lightboxViewPlay: '前往 Google Play 查看',

    apps: EN_APPS,
  },

  de: {
    navApps: 'Google Play Apps',
    navMedia: 'Videos & Galerie',
    navBlog: 'Tech-Blog',
    navAbout: 'Über uns',
    navContact: 'Kontakt',
    navWhatsapp: 'WhatsApp',
    autoLangTitle: 'Automatische Sprache (zum Wechseln klicken)',

    heroBadge: 'ScienceBit Computer · 5 Offizielle Android-Apps bei Google Play',
    heroTitle: 'Quantitative Analyse für Wall Street, Börsen & Wetterradar',
    heroSubtitle:
      'Schnelle, werbefreie Android-Tools mit Fokus auf echte Marktdaten — Highlight: Wall Street Scanner (50 US-Aktien gratis, RSI 14, Elder Triple Screen, Minervini & Fibonacci 61,8%).',
    heroPrimaryCta: 'Wall Street Scanner laden',
    heroVideoCta: 'Demo-Videos ansehen',
    heroBlogCta: 'Tech-Blog lesen',
    heroQuickAppsLabel: 'Schnellzugriff auf unsere offiziellen Android-Apps bei Google Play:',
    heroShowcaseLabel: 'Offizielles Google Play Entwicklerkonto',
    heroShowcaseDesc: 'Quantitative Scanner für Wall Street & B3, Offline-First-Finanzen und Live-Doppler-Wetterradar.',

    mediaEyebrow: 'Offizielle Videos & Galerie · Wall Street Scanner v2.0',
    mediaTitle: 'Wall Street Scanner in Aktion erleben',
    mediaSubtitle:
      'Sieh dir die 16:9 HD-Präsentation & 9:16 Shorts-Demo an und entdecke RSI(14), Elder 3-Screen, Mark Minervini, Fibonacci 61,8% & Risiko-Simulator.',
    mediaWatch16x9: '16:9 HD-Demo ansehen',
    mediaWatchShorts: '9:16 Shorts ansehen',
    mediaVideo1Title: 'Offizielle 16:9 HD-Präsentation',
    mediaVideo1Desc: 'S&P 500 & Nasdaq 100 Scanner, Elder, Minervini & Fibonacci in 16 Sekunden.',
    mediaVideo2Title: '9:16 Mobile Shorts Demo',
    mediaVideo2Desc: '50 US-Aktien gratis, werbefrei, mit Bronze-, Silber- & Gold-Abo.',
    mediaGalleryTitle: 'Funktions- & Screenshot-Galerie (zum Vergrößern klicken)',
    mediaGalleryHint: 'Galerie öffnen',
    mediaInstallCta: 'Gratis installieren (50 US-Aktien)',

    appsEyebrow: 'Google Play Store · Entwickler-ID: 7167093111467129927',
    appsTitle: 'Offizielle Android-Apps im Google Play Store',
    appsKitBtn: 'QR-Codes & Kit',
    appsDevPageBtn: 'Entwicklerseite',
    appsDownloadBtn: 'Bei Google Play laden',
    appsWebVersionBtn: 'Web-Version',
    appsShareBtn: 'Teilen',
    appsScreensLabel: 'Offizielle App-Screenshots (zum Vergrößern klicken):',
    appsZoomBtn: 'Vergrößern',
    devBannerTitle: 'Offizielle Entwicklerseite · ScienceBit Computer',
    devBannerDesc: 'Verifizierte Google Play & AdMob Domain auf sciencebit.com.br.',

    blogEyebrow: 'Tech-Blog, Swing-Trade-Guides & Updates',
    blogTitle: 'ScienceBit Blog — Analysen, Guides & Neuigkeiten',
    blogSubtitle: 'Praxisnahe Leitfäden zu RSI(14), Elder Triple Screen, Mark Minervini Trend Template & Fibonacci 61,8%.',
    blogFeaturedBadge: 'Empfohlener Artikel',
    blogFilterAll: 'Alle',
    blogPublishAi: 'Mit KI veröffentlichen',
    blogReadFull: 'Vollständigen Artikel lesen',
    blogReadShort: 'Artikel lesen',
    blogLoadMore: 'Mehr Artikel laden',
    blogShowLess: 'Weniger anzeigen',
    blogEmptyTitle: 'Artikel-Hub bereit',
    blogEmptyDesc: 'Erstelle mit dem KI-Studio technische Guides und App-Updates mit einem Klick.',
    blogEmptyBtn: 'Artikel erstellen',
    blogArticlesCount: 'veröffentlichte Artikel',

    aboutEyebrow: 'Akademischer Hintergrund & Softwareentwicklung',
    aboutTitle: 'Über ScienceBit Computer',
    aboutDesc:
      'Gegründet von Wilton de Paula Soares Junior (Tuca), Absolvent der Bundesuniversität Goiás (UFG) und Postgraduierter am Senac. Fokus auf quantitative Marktsoftware und schnelle Android-Apps.',
    aboutGradLabel: 'Studium',
    aboutPostGradLabel: 'Postgraduiert',
    aboutWhatsappLabel: 'Direkt-WhatsApp',
    aboutCloudGuideBtn: 'Google Cloud Guide ansehen',

    contactEyebrow: 'Direkter Support',
    contactSubtitle: 'Fragen zu unseren Google Play Apps oder Abos? Schreib Wilton Soares Jr direkt.',
    contactFormTitle: 'Schnelle Nachricht senden',
    contactNamePlaceholder: 'Dein Name *',
    contactEmailPlaceholder: 'Deine E-Mail *',
    contactPhonePlaceholder: 'WhatsApp / Telefon',
    contactMsgPlaceholder: 'Wie können wir dir helfen? *',
    contactSendBtn: 'Nachricht senden',
    contactWhatsappBtn: 'Per WhatsApp schreiben',
    contactThanksTitle: 'Nachricht erhalten!',
    contactThanksDesc: 'Vielen Dank. Für eine sofortige Antwort nutze gerne WhatsApp.',
    contactSendAnother: 'Weitere senden',

    footerPrivacy: 'Datenschutzerklärung',
    lightboxTitle: 'Offizielle ScienceBit Galerie',
    lightboxOf: 'von',
    lightboxViewPlay: 'Bei Google Play ansehen',

    apps: EN_APPS,
  },

  fr: {
    navApps: 'Apps Google Play',
    navMedia: 'Vidéos & Galerie',
    navBlog: 'Blog Technique',
    navAbout: 'À propos',
    navContact: 'Contact',
    navWhatsapp: 'WhatsApp',
    autoLangTitle: 'Langue automatique (cliquer pour changer)',

    heroBadge: 'ScienceBit Computer · 5 Applications Android Officielles sur Google Play',
    heroTitle: 'Intelligence Quantitative pour Wall Street, Bourses & Météo',
    heroSubtitle:
      'Applications Android rapides, sans publicité et respectueuses de la vie privée — à la une : Wall Street Scanner (50 actions US gratuites, RSI 14, Elder, Minervini & Fibonacci 61,8%).',
    heroPrimaryCta: 'Télécharger Wall Street Scanner',
    heroVideoCta: 'Voir les Vidéos Démo',
    heroBlogCta: 'Lire le Blog Technique',
    heroQuickAppsLabel: 'Accès rapide à nos applications officielles sur Google Play :',
    heroShowcaseLabel: 'Compte Développeur Officiel Google Play',
    heroShowcaseDesc: 'Scanners quantitatifs Wall Street & B3, finances personnelles hors-ligne et radar Doppler en direct.',

    mediaEyebrow: 'Vidéos Officielles & Galerie Visuelle · Wall Street Scanner v2.0',
    mediaTitle: 'Découvrez Wall Street Scanner en Action',
    mediaSubtitle:
      'Regardez nos démos 16:9 HD et Shorts 9:16 et explorez les écrans RSI(14), Triple Écran Elder, Mark Minervini, Fibonacci 61,8% & Simulateur de Risque.',
    mediaWatch16x9: 'Voir la Démo 16:9 (HD)',
    mediaWatchShorts: 'Voir le Shorts 9:16',
    mediaVideo1Title: 'Présentation Officielle 16:9 (HD)',
    mediaVideo1Desc: 'Scanner S&P 500 & Nasdaq 100, Elder, Minervini et Fibonacci en 16 secondes.',
    mediaVideo2Title: 'Démo Mobile Shorts 9:16',
    mediaVideo2Desc: '50 actions US gratuites, sans pub, forfaits Bronze, Argent et Or.',
    mediaGalleryTitle: 'Galerie des Fonctionnalités & Écrans (cliquer pour zoomer)',
    mediaGalleryHint: 'Ouvrir la galerie',
    mediaInstallCta: 'Installer Gratuitement (50 Actions US)',

    appsEyebrow: 'Google Play Store · ID Développeur : 7167093111467129927',
    appsTitle: 'Applications Android Officielles sur Google Play',
    appsKitBtn: 'QR Codes & Kit',
    appsDevPageBtn: 'Page Développeur',
    appsDownloadBtn: 'Télécharger sur Google Play',
    appsWebVersionBtn: 'Version Web',
    appsShareBtn: 'Partager',
    appsScreensLabel: 'Captures officielles de l’application (cliquer pour agrandir) :',
    appsZoomBtn: 'Agrandir',
    devBannerTitle: 'Page Officielle Développeur · ScienceBit Computer',
    devBannerDesc: 'Domaine vérifié Google Play & AdMob sur sciencebit.com.br.',

    blogEyebrow: 'Blog Technique, Guides Swing Trade & Nouveautés',
    blogTitle: 'Blog ScienceBit — Analyses, Guides & Mises à jour',
    blogSubtitle: 'Guides éducatifs sur le RSI(14), Triple Écran d’Elder, modèle Mark Minervini et retracements Fibonacci.',
    blogFeaturedBadge: 'Article à la Une',
    blogFilterAll: 'Tous',
    blogPublishAi: 'Publier avec IA',
    blogReadFull: 'Lire l’article complet',
    blogReadShort: 'Lire l’article',
    blogLoadMore: 'Charger plus d’articles',
    blogShowLess: 'Afficher moins',
    blogEmptyTitle: 'Centre d’Articles prêt à publier',
    blogEmptyDesc: 'Utilisez le Studio IA pour publier des guides techniques et actualités en un clic.',
    blogEmptyBtn: 'Générer & Publier un Article',
    blogArticlesCount: 'articles publiés',

    aboutEyebrow: 'Parcours Académique & Ingénierie Logicielle',
    aboutTitle: 'À propos de ScienceBit Computer',
    aboutDesc:
      'Fondée par Wilton de Paula Soares Junior (Tuca), diplômé de l’Université Fédérale de Goiás (UFG) et post-gradué du Senac. Logiciels quantitatifs et applications Android ultra-rapides.',
    aboutGradLabel: 'Diplôme',
    aboutPostGradLabel: 'Post-graduation',
    aboutWhatsappLabel: 'WhatsApp Direct',
    aboutCloudGuideBtn: 'Voir le Guide Google Cloud',

    contactEyebrow: 'Support Direct',
    contactSubtitle: 'Des questions sur nos apps Google Play ou abonnements ? Contactez Wilton Soares Jr directement.',
    contactFormTitle: 'Envoyer un Message Rapide',
    contactNamePlaceholder: 'Votre Nom *',
    contactEmailPlaceholder: 'Votre E-mail *',
    contactPhonePlaceholder: 'WhatsApp / Téléphone',
    contactMsgPlaceholder: 'Comment pouvons-nous vous aider ? *',
    contactSendBtn: 'Envoyer le Message',
    contactWhatsappBtn: 'Contacter sur WhatsApp',
    contactThanksTitle: 'Message Reçu !',
    contactThanksDesc: 'Merci pour votre message. Pour une réponse immédiate, ouvrez WhatsApp.',
    contactSendAnother: 'Envoyer un autre',

    footerPrivacy: 'Politique de Confidentialité',
    lightboxTitle: 'Galerie Officielle ScienceBit',
    lightboxOf: 'sur',
    lightboxViewPlay: 'Voir sur Google Play',

    apps: EN_APPS,
  },
};

export interface ComingSoonAppCopy {
  name: string;
  badge: string;
  subtitle: string;
  description: string;
  ctaNotify: string;
  ctaDevPage: string;
}

export interface ComingSoonSectionCopy {
  eyebrow: string;
  title: string;
  subtitle: string;
  radarWallStreet: ComingSoonAppCopy;
  radarB3: ComingSoonAppCopy;
}

export const COMING_SOON_STRINGS: Record<SiteLang, ComingSoonSectionCopy> = {
  pt: {
    eyebrow: 'Em Breve no Google Play · Fase Final de Produção',
    title: 'Próximo Lançamento: Radar Wall Street',
    subtitle:
      'Um novo aplicativo focado em alertas automáticos e monitoramento rápido do mercado americano já está nos ajustes finais. Entre na lista de aviso pelo WhatsApp (+55 62 94263-2021) para receber o link assim que forem liberados.',
    radarWallStreet: {
      name: 'Radar Wall Street',
      badge: 'Fase Final · Mercado EUA',
      subtitle: 'Monitoramento contínuo NYSE & NASDAQ com alertas rápidos e WhatsApp',
      description:
        'Acompanhe variações relevantes, níveis técnicos e destaques das principais ações e ETFs norte-americanos em tempo real com notificações diretas e compartilhamento instantâneo.',
      ctaNotify: 'Avisar no WhatsApp',
      ctaDevPage: 'Acompanhar no Google Play',
    },
    radarB3: {
      name: 'Radar B3',
      badge: 'Fase Final · Bolsa Brasil (B3)',
      subtitle: 'Radar técnico em tempo real para ações do Ibovespa, Small Caps e FIIs',
      description:
        'Rastreamento ágil de tendências, zonas de sobrevenda, rompimentos e movimentações de volume na bolsa brasileira (B3) em uma interface limpa e focada em agilidade.',
      ctaNotify: 'Avisar no WhatsApp',
      ctaDevPage: 'Acompanhar no Google Play',
    },
  },
  en: {
    eyebrow: 'Coming Soon to Google Play · Final Production Stage',
    title: 'Upcoming Release: Radar Wall Street',
    subtitle:
      'A new Android app focused on real-time US market alerts and fast technical screening is in final production. Join our WhatsApp launch alert (+55 62 94263-2021) to get notified the moment they go live.',
    radarWallStreet: {
      name: 'Radar Wall Street',
      badge: 'Final Production · US Markets',
      subtitle: 'Continuous NYSE & NASDAQ monitoring with instant alerts & sharing',
      description:
        'Track key price swings, technical levels, and highlights across top US stocks & ETFs in real time with streamlined alerts and one-tap sharing.',
      ctaNotify: 'Notify Me on WhatsApp',
      ctaDevPage: 'Follow on Google Play',
    },
    radarB3: {
      name: 'Radar B3',
      badge: 'Final Production · Brazil B3',
      subtitle: 'Real-time technical radar for Brazilian equities, Small Caps & REITs',
      description:
        'Fast scanning of trend shifts, oversold setups, breakouts, and volume spikes on Brazil’s B3 exchange inside a clean dark mobile interface.',
      ctaNotify: 'Notify Me on WhatsApp',
      ctaDevPage: 'Follow on Google Play',
    },
  },
  es: {
    eyebrow: 'Próximamente en Google Play · Fase Final de Producción',
    title: 'Próximo Lanzamiento: Radar Wall Street',
    subtitle:
      'Una nueva app Android enfocada en alertas rápidas y monitoreo del mercado estadounidense está en fase final. Solicita aviso por WhatsApp (+55 62 94263-2021) para recibir el enlace al lanzamiento.',
    radarWallStreet: {
      name: 'Radar Wall Street',
      badge: 'Fase Final · Mercado EEUU',
      subtitle: 'Monitoreo continuo NYSE y NASDAQ con alertas rápidas y WhatsApp',
      description:
        'Sigue movimientos clave, niveles técnicos y acciones líderes de EEUU en tiempo real con alertas ágiles.',
      ctaNotify: 'Avísame por WhatsApp',
      ctaDevPage: 'Seguir en Google Play',
    },
    radarB3: {
      name: 'Radar B3',
      badge: 'Fase Final · Bolsa B3 Brasil',
      subtitle: 'Radar técnico en tiempo real para acciones brasileñas y FIIs',
      description:
        'Rastreo rápido de tendencias, sobreventa y volumen atípico en la bolsa brasileña (B3) desde el móvil.',
      ctaNotify: 'Avísame por WhatsApp',
      ctaDevPage: 'Seguir en Google Play',
    },
  },
  ja: {
    eyebrow: 'Google Play 近日公開 · 最終開発フェーズ',
    title: '近日リリース予定：Radar Wall Street',
    subtitle:
      'リアルタイムの米国市場アラートと高速テクニカル監視に特化した新アプリが最終調整中です。WhatsApp（+55 62 94263-2021）で公開通知を受け取れます。',
    radarWallStreet: {
      name: 'Radar Wall Street',
      badge: '最終調整中 · 米国株',
      subtitle: 'NYSE・NASDAQの重要シグナル監視と即時アラート',
      description:
        '米国主要株・ETFの価格変動やテクニカル水準をリアルタイム監視し、素早く共有できる新アプリ。',
      ctaNotify: 'WhatsAppで公開通知',
      ctaDevPage: 'Google Playで確認',
    },
    radarB3: {
      name: 'Radar B3',
      badge: '最終調整中 · ブラジルB3',
      subtitle: 'ブラジルB3株式・FII向けリアルタイムレーダー',
      description:
        'トレンド変化、売られ過ぎ水準、出来高急増を高速スキャンするB3専用テクニカルレーダー。',
      ctaNotify: 'WhatsAppで公開通知',
      ctaDevPage: 'Google Playで確認',
    },
  },
  zh: {
    eyebrow: '即将上线 Google Play · 最终打磨阶段',
    title: '即将发布：Radar Wall Street',
    subtitle:
      '一款专注于美股实时行情提醒与高速技术监测的全新安卓应用已进入最终生产阶段。通过 WhatsApp（+55 62 94263-2021）预约上线通知。',
    radarWallStreet: {
      name: 'Radar Wall Street',
      badge: '即将上线 · 美股市场',
      subtitle: '持续监测 NYSE 与 NASDAQ 关键异动并支持快速提醒',
      description: '实时跟踪美股热门个股与 ETF 的技术位与波动亮点，一键分享研究动态。',
      ctaNotify: 'WhatsApp 上线提醒',
      ctaDevPage: '关注 Google Play',
    },
    radarB3: {
      name: 'Radar B3',
      badge: '即将上线 · 巴西 B3',
      subtitle: '面向巴西 B3 股票与 FIIs 的实时技术雷达',
      description: '快速筛选巴西 B3 交易所趋势突破、超卖区间与成交量异动。',
      ctaNotify: 'WhatsApp 上线提醒',
      ctaDevPage: '关注 Google Play',
    },
  },
  de: {
    eyebrow: 'Bald bei Google Play · Finale Produktionsphase',
    title: 'Kommender Release: Radar Wall Street',
    subtitle:
      'Eine neue Android-App für schnelle US-Markt-Alerts und technisches Monitoring befindet sich im Feinschliff. Lass dich per WhatsApp (+55 62 94263-2021) zum Start benachrichtigen.',
    radarWallStreet: {
      name: 'Radar Wall Street',
      badge: 'Finale Phase · US-Märkte',
      subtitle: 'Echtzeit-Monitoring für NYSE & NASDAQ mit schnellen Alerts',
      description: 'Verfolge wichtige Kursbewegungen und technische Marken führender US-Aktien & ETFs in Echtzeit.',
      ctaNotify: 'Per WhatsApp benachrichtigen',
      ctaDevPage: 'Auf Google Play folgen',
    },
    radarB3: {
      name: 'Radar B3',
      badge: 'Finale Phase · B3 Brasilien',
      subtitle: 'Echtzeit-Technikradar für brasilianische Aktien & FIIs',
      description: 'Schnelles Screening von Trends, überverkauften Zonen und Volumenimpulsen an der B3.',
      ctaNotify: 'Per WhatsApp benachrichtigen',
      ctaDevPage: 'Auf Google Play folgen',
    },
  },
  fr: {
    eyebrow: 'Bientôt sur Google Play · Phase Finale de Production',
    title: 'Prochaine Sortie : Radar Wall Street',
    subtitle:
      'Une nouvelle application Android dédiée aux alertes du marché américain en temps réel est en phase finale. Recevez le lien de lancement sur WhatsApp (+55 62 94263-2021).',
    radarWallStreet: {
      name: 'Radar Wall Street',
      badge: 'Phase Finale · Marchés US',
      subtitle: 'Suivi continu NYSE & NASDAQ avec alertes rapides et partage',
      description: 'Suivez les mouvements clés et niveaux techniques des actions et ETFs américains en direct.',
      ctaNotify: 'M’avertir sur WhatsApp',
      ctaDevPage: 'Suivre sur Google Play',
    },
    radarB3: {
      name: 'Radar B3',
      badge: 'Phase Finale · Bourse B3',
      subtitle: 'Radar technique en temps réel pour actions brésiliennes et FIIs',
      description: 'Détection rapide des tendances, zones de survente et pics de volume sur la bourse B3.',
      ctaNotify: 'M’avertir sur WhatsApp',
      ctaDevPage: 'Suivre sur Google Play',
    },
  },
};
