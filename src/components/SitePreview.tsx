import React, { useEffect, useState } from 'react';
import { SiteContent } from '../types';
import { ScienceBitLogo } from './ScienceBitLogo';
import type { Article } from '../lib/articles';
import {
  COMING_SOON_STRINGS,
  SITE_STRINGS,
  SUPPORTED_LANGS,
  detectInitialLanguage,
  persistLanguage,
  type SiteLang,
} from '../lib/i18n';
import { AiAssistantWidget } from './AiAssistantWidget';
import { FreeInvestorTools } from './FreeInvestorTools';
import {
  Phone,
  Mail,
  MapPin,
  MessageCircle,
  CheckCircle2,
  Cloud,
  TrendingUp,
  Send,
  Sparkles,
  ExternalLink,
  Instagram,
  Play,
  Smartphone,
  Share2,
  Megaphone,
  X,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ZoomIn,
  Download,
  BookOpen,
  Calendar,
  ArrowRight,
  PenSquare,
  Globe,
  Film,
  Images,
  Search,
  Bot,
  Compass,
  HelpCircle,
} from 'lucide-react';

interface SitePreviewProps {
  content: SiteContent;
  deviceView: 'desktop' | 'tablet' | 'mobile';
  articles?: Article[];
  articlesLoading?: boolean;
  onOpenArticle?: (article: Article) => void;
  onOpenContentStudio?: () => void;
  onNavigateToGuide?: () => void;
  onNavigateToDns?: () => void;
  onOpenPrivacy?: () => void;
  onOpenMarketing?: (appId?: string) => void;
}

interface PlayStoreAppDetail {
  id: string;
  marketingId: string;
  name: string;
  subtitle: string;
  packageId: string;
  category: string;
  playUrl: string;
  webUrl?: string;
  iconUrl: string;
  screenshots: string[];
  description: string;
  highlights: string[];
  whatsappShareText: string;
}

const WALL_STREET_PLAY_URL =
  'https://play.google.com/store/apps/details?id=com.sciencebit.wallstreetscanner';

const WALL_STREET_VIDEOS = {
  landscapeId: 'eXifdySx6Io',
  landscapePoster: '/playstore/wallstreet-ads/google-ads-landscape-1200x628.jpg',
  shortsId: 'BCfNxKj58Dg',
  shortsPoster: '/playstore/wallstreet-ads/google-ads-vertical-1080x1920.jpg',
};

const FEATURED_MEDIA_GALLERY = [
  {
    src: '/playstore/wallstreet-ads/google-ads-landscape-elder-1200x628.jpg',
    label: 'Elder 3-Screen & Minervini',
  },
  {
    src: '/playstore/wallstreet-ads/google-ads-square-risk-1200x1200.jpg',
    label: 'Built-In Trade Risk Simulator',
  },
  {
    src: '/playstore/wallstreet-ads/google-ads-square-sentiment-1200x1200.jpg',
    label: 'Wall Street AI & Sentiment',
  },
  {
    src: '/playstore/wallstreet-ads/google-ads-portrait-1200x1500.jpg',
    label: 'Hammer Support & Fibo 61.8%',
  },
  {
    src: '/playstore/wallstreet-ads/google-ads-portrait-global-1200x1500.jpg',
    label: '250+ US Stocks & 5 Languages',
  },
  {
    src: '/playstore/wallstreet-ads/playstore-tablet-screenshot-1920x1080.jpg',
    label: 'Tablet Dark Terminal UI',
  },
];

const PLAY_STORE_APPS: PlayStoreAppDetail[] = [
  {
    id: 'wallstreetscanner',
    marketingId: 'wallstreet',
    name: 'Wall Street Scanner',
    subtitle: 'Scanner Quantitativo S&P 500, Nasdaq 100 & ETFs (EN • PT • ES • FR • DE)',
    packageId: 'com.sciencebit.wallstreetscanner',
    category: 'Mercado EUA (US$)',
    playUrl: WALL_STREET_PLAY_URL,
    iconUrl: '/playstore/wallstreetscanner-icon.png',
    screenshots: [
      '/playstore/wallstreetscanner-screen-1.jpg',
      '/playstore/wallstreetscanner-screen-2.jpg',
      '/playstore/wallstreet-ads/playstore-tablet-screenshot-1920x1080.jpg',
      '/playstore/wallstreet-ads/playstore-feature-graphic-1024x500.png',
    ],
    description:
      'Terminal quantitativo sem anúncios e sem coleta de dados para +250 ações e ETFs dos EUA (S&P 500, Nasdaq 100, Dow Jones e Russell 2000). Comece grátis com 50 ativos e desbloqueie até 100% de Wall Street nos planos Bronze, Prata e Ouro.',
    highlights: [
      'Acesso Grátis (50 ativos) + planos Bronze, Prata e Ouro — sem anúncios',
      'RSI(14), Estocástico Lento, Triple Screen (Elder) e Trend Template (Minervini)',
      'Fibonacci Golden Zone (61,8%), Simulador de Risco e 5 idiomas',
    ],
    whatsappShareText:
      '📈 *Wall Street Scanner (NYSE & NASDAQ) no Google Play!* Comece grátis com 50 ações dos EUA (sem anúncios) e monitore S&P 500 e Nasdaq 100 com RSI(14), Triple Screen de Elder, Minervini e Fibonacci: https://play.google.com/store/apps/details?id=com.sciencebit.wallstreetscanner',
  },
  {
    id: 'wallstreetscannerpro',
    marketingId: 'wallstreet',
    name: 'Wall Street Scanner Pro+',
    subtitle: 'Edição Institucional: 320+ Ações US$, Gestão Kelly & Mesa de Opções NY',
    packageId: 'com.sciencebit.wallstreetscannerpro',
    category: 'Edição Institucional · US$',
    playUrl: 'https://play.google.com/store/apps/details?id=com.sciencebit.wallstreetscannerpro',
    iconUrl: '/playstore/wallstreetscannerpro-icon.png',
    screenshots: [
      '/playstore/wallstreetscannerpro-screen-1.jpg',
      '/playstore/wallstreetscannerpro-screen-2.jpg',
      '/playstore/wallstreetscannerpro-screen-3.jpg',
      '/playstore/wallstreetscannerpro-screen-4.jpg',
    ],
    description:
      'Edição institucional completa para operar em dólares: monitora 320+ ações, ADRs globais/brasileiras e ETFs em 8 universos (S&P 500, Nasdaq 100, NYSE, Dow 30, Russell 2000), calculadora de posição/Critério de Kelly, Mesa de Opções US & IV Rank, Elder, Minervini SEPA e Diário CSV.',
    highlights: [
      '320+ ações EUA, ADRs Globais/BR e ETFs em 8 universos institucionais',
      'Calculadora de Posição e Critério de Kelly com Stop ATR/Fibonacci e alvos 1.5R–3R',
      'Mesa de Opções NY & IV Rank (Bull Call Spread, Cash-Secured Put) + Diário CSV',
    ],
    whatsappShareText:
      '🏆 *Wall Street Scanner Pro+ (Institutional Edition) no Google Play!* Scanner de 320+ ações US$, gestão de lote/Kelly, Mesa de Opções NY & IV Rank, Elder e Minervini: https://play.google.com/store/apps/details?id=com.sciencebit.wallstreetscannerpro',
  },
  {
    id: 'climaradarproplus',
    marketingId: 'clima',
    name: 'Clima & Radar PRO+',
    subtitle: 'Suíte Completa Sem Anúncios: Doppler, AQI, METAR/Drones & Solar kWh',
    packageId: 'com.sciencebit.climaradarproplus',
    category: 'Edição PRO+ · Sem Anúncios',
    playUrl: 'https://play.google.com/store/apps/details?id=com.sciencebit.climaradarproplus',
    iconUrl: '/playstore/climaradarproplus-icon.png',
    screenshots: [
      '/playstore/climaradarproplus-screen-1.jpg',
      '/playstore/climaradarproplus-screen-2.jpg',
      '/playstore/climaradarproplus-screen-3.jpg',
      '/playstore/climaradarproplus-screen-4.jpg',
    ],
    description:
      'Edição completa e sem anúncios da plataforma meteorológica da ScienceBit com todos os módulos científicos desbloqueados: Radar Doppler ao vivo, Qualidade do Ar (US EPA AQI) e Bio-UV (Escala Fitzpatrick & Vitamina D3), Centro Aeronáutico METAR/TAF e Drones (GO/NO-GO), Simulador Solar kWh, Astronomia/Golden Hour e Rotas.',
    highlights: [
      '100% sem anúncios: Radar Doppler ao vivo, sirene de tempestade e previsão 14 dias',
      'Qualidade do Ar US EPA AQI (PM2.5/O3) + Calculadora Bio-UV (Fitzpatrick I–VI)',
      'Centro METAR/TAF, cisalhamento 100m para Drones (GO/NO-GO) e Simulador Solar kWh',
    ],
    whatsappShareText:
      '🛰️ *Clima & Radar PRO+ (Sem Anúncios) no Google Play!* Radar Doppler ao vivo, Qualidade do Ar AQI, METAR Aviação & Drones, Energia Solar kWh e Bio-UV: https://play.google.com/store/apps/details?id=com.sciencebit.climaradarproplus',
  },
  {
    id: 'monitorb3',
    marketingId: 'monitorb3',
    name: 'Monitor Bolsa de Valores',
    subtitle: 'Scanner B3, Análise Técnica & Filtros Quantitativos',
    packageId: 'com.sciencebit.monitorbolsadevaloresswingtrade',
    category: 'B3 · Ações Brasil',
    playUrl:
      'https://play.google.com/store/apps/details?id=com.sciencebit.monitorbolsadevaloresswingtrade',
    webUrl: 'https://monitor-b3.ai.studio/',
    iconUrl: '/playstore/monitorb3-icon.png',
    screenshots: [
      '/playstore/monitorb3-screen-1.jpg',
      '/playstore/monitorb3-screen-2.jpg',
      '/playstore/monitorb3-screen-3.jpg',
      '/playstore/monitorb3-screen-4.jpg',
    ],
    description:
      'Identifica em tempo real ações da B3 em sobrevenda e oportunidades de repique usando IFR/RSI, Bandas de Bollinger, Alexander Elder, Mark Minervini e IA.',
    highlights: [
      'IFR/RSI (14 e 2 períodos), Bandas de Bollinger, SMA e EMA',
      'Filtros Triple Screen (Elder) e Modelo de Mark Minervini',
      'Disponível no Google Play e em versão Web no Cloud Run',
    ],
    whatsappShareText:
      '📊 *Monitor Bolsa de Valores no Google Play!* Scanner de ações da B3 em tempo real com IFR/RSI, Bollinger, Elder e Minervini: https://play.google.com/store/apps/details?id=com.sciencebit.monitorbolsadevaloresswingtrade',
  },
  {
    id: 'swingtradeai',
    marketingId: 'swingtradeai',
    name: 'Swing Trade AI',
    subtitle: 'Inteligência Artificial & Probabilidades para Traders',
    packageId: 'com.sciencebit.swingtradeai',
    category: 'IA & Quantitativo',
    playUrl: 'https://play.google.com/store/apps/details?id=com.sciencebit.swingtradeai',
    iconUrl: '/playstore/swingtradeai-icon.png',
    screenshots: [
      '/playstore/swingtradeai-screen-1.jpg',
      '/playstore/swingtradeai-screen-2.jpg',
      '/playstore/swingtradeai-screen-3.jpg',
      '/playstore/swingtradeai-screen-4.jpg',
    ],
    description:
      'Análise quantitativa e modelos preditivos para operações de Swing Trade com cálculo automatizado de suporte, resistência, alvos e stop técnico baseado em volatilidade.',
    highlights: [
      'Probabilidades quantitativas de reversão e força relativa',
      'Cálculo automático de suporte, resistência e stop técnico',
      'Monitoramento de aceleração de volume em interface Dark Mode',
    ],
    whatsappShareText:
      '🤖 *Swing Trade AI no Google Play!* Modelos preditivos, suportes, resistências e gestão de risco para Swing Trade: https://play.google.com/store/apps/details?id=com.sciencebit.swingtradeai',
  },
  {
    id: 'climaradarpro',
    marketingId: 'clima',
    name: 'Clima Pro ScienceBit',
    subtitle: 'Central Meteorológica & Radar Doppler ao Vivo',
    packageId: 'com.sciencebit.climaradarpro',
    category: 'Clima & Meteorologia',
    playUrl: 'https://play.google.com/store/apps/details?id=com.sciencebit.climaradarpro',
    iconUrl: '/playstore/climaradarpro-icon.png',
    screenshots: [
      '/playstore/climaradarpro-screen-1.jpg',
      '/playstore/climaradarpro-screen-2.jpg',
      '/playstore/climaradarpro-screen-3.jpg',
      '/playstore/climaradarpro-screen-4.jpg',
    ],
    description:
      'Previsão do tempo hiperlocal, mapas de satélite em alta definição, radar Doppler de chuva ao vivo, alertas de tempestade e boletins prontos para WhatsApp.',
    highlights: [
      'Radar Doppler de chuva ao vivo e satélite HD',
      'Alertas inteligentes de tempestades e frentes frias',
      'Gerador de boletins meteorológicos para WhatsApp',
    ],
    whatsappShareText:
      '🌧️ *Clima Pro ScienceBit no Google Play!* Previsão hiperlocal, satélite HD, radar Doppler ao vivo e boletins para WhatsApp: https://play.google.com/store/apps/details?id=com.sciencebit.climaradarpro',
  },
  {
    id: 'meudinheiro',
    marketingId: 'dinheiro',
    name: 'Meu Dinheiro',
    subtitle: 'Controle Financeiro Pessoal 100% Seguro (Offline-First)',
    packageId: 'com.sciencebit.meudinheiro',
    category: 'Finanças & Orçamento',
    playUrl: 'https://play.google.com/store/apps/details?id=com.sciencebit.meudinheiro',
    iconUrl: '/playstore/meudinheiro-icon.png',
    screenshots: [
      '/playstore/meudinheiro-screen-1.jpg',
      '/playstore/meudinheiro-screen-2.jpg',
      '/playstore/meudinheiro-screen-3.jpg',
      '/playstore/meudinheiro-screen-4.jpg',
    ],
    description:
      'Controle financeiro pessoal simples e privado: seus dados ficam salvos diretamente no seu celular, com gestão de cartões, contas a vencer e extratos OFX/CSV.',
    highlights: [
      'Painel de receitas, despesas, saldo e patrimônio',
      'Gestão completa de cartões de crédito e faturas',
      'Importação de extratos OFX e CSV dos principais bancos',
    ],
    whatsappShareText:
      '💰 *Meu Dinheiro no Google Play!* Controle financeiro pessoal 100% seguro, cartões de crédito, metas e importação OFX/CSV: https://play.google.com/store/apps/details?id=com.sciencebit.meudinheiro',
  },
  {
    id: 'radarb3',
    marketingId: 'radarb3',
    name: 'RadarB3: Alertas B3 no WhatsApp',
    subtitle: 'Alertas de preço-alvo e oscilação da B3, Boletim no WhatsApp, Proventos e Tesouro',
    packageId: 'com.sciencebit.radarb3',
    category: 'Bolsa B3 · Alertas WhatsApp',
    playUrl: 'https://play.google.com/store/apps/details?id=com.sciencebit.radarb3',
    iconUrl: '/playstore/radarb3-icon.png',
    screenshots: [
      '/playstore/radarb3-screen-1.jpg',
      '/playstore/radarb3-screen-2.jpg',
      '/playstore/radarb3-screen-3.jpg',
      '/playstore/radarb3-screen-4.jpg',
    ],
    description:
      'Acompanhe sua carteira da B3 (Ações, FIIs, BDRs e ETFs) com foco em alertas e boletins no WhatsApp: preço-alvo (teto e piso), oscilação intradia (±1,0% a ±5,0%), agenda de dividendos e taxas do Tesouro Direto. Comece grátis com até 5 ativos ou desbloqueie o RadarB3 PRO (mensal R$ 9,90 ou vitalício R$ 39,90).',
    highlights: [
      'Alertas de preço-alvo (teto e piso) e oscilação intradia (±1,0% a ±5,0%) na B3',
      'Boletim de encerramento da B3 e resumo do ativo prontos em 1 toque no WhatsApp',
      'Grátis até 5 ativos + Agenda de Proventos e Tesouro Direto (PRO Mensal R$ 9,90 ou Vitalício R$ 39,90)',
    ],
    whatsappShareText:
      '📡 *RadarB3 grátis no Google Play!* Alertas de preço-alvo e oscilação da B3, boletim de encerramento no WhatsApp, agenda de dividendos e Tesouro Direto: https://play.google.com/store/apps/details?id=com.sciencebit.radarb3',
  },
];

export const SitePreview: React.FC<SitePreviewProps> = ({
  content,
  deviceView,
  articles = [],
  articlesLoading = false,
  onOpenArticle,
  onOpenContentStudio,
  onNavigateToGuide,
  onOpenPrivacy,
  onOpenMarketing,
}) => {
  const [lang, setLang] = useState<SiteLang>(() => detectInitialLanguage());
  const [selectedAppId, setSelectedAppId] = useState<string>('wallstreetscanner');
  const [playingLandscape, setPlayingLandscape] = useState<boolean>(false);
  const [playingShorts, setPlayingShorts] = useState<boolean>(false);
  const [articleAppFilter, setArticleAppFilter] = useState<string>('all');
  const [blogSearchQuery, setBlogSearchQuery] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const q = new URLSearchParams(window.location.search).get('busca');
      return q ? q.trim().slice(0, 120) : '';
    }
    return '';
  });
  const [recommenderGoal, setRecommenderGoal] = useState<'us' | 'b3' | 'radarb3' | 'finance' | 'weather'>('us');
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [aiOpenSignal, setAiOpenSignal] = useState<number>(0);
  const [aiPrefill, setAiPrefill] = useState<string>('');
  const [newsletterEmail, setNewsletterEmail] = useState<string>('');
  const [newsletterName, setNewsletterName] = useState<string>('');
  const [newsletterTopics, setNewsletterTopics] = useState<string[]>([
    'wallstreet',
    'b3',
    'finance',
    'weather',
  ]);
  const [newsletterConsent, setNewsletterConsent] = useState<boolean>(true);
  const [newsletterStatus, setNewsletterStatus] = useState<'idle' | 'loading' | 'success' | 'error'>(
    'idle'
  );
  const [newsletterFeedback, setNewsletterFeedback] = useState<string>('');
  const [visibleArticleCount, setVisibleArticleCount] = useState<number>(7);

  const toggleNewsletterTopic = (topicId: string) => {
    setNewsletterTopics((prev) =>
      prev.includes(topicId)
        ? prev.length > 1
          ? prev.filter((item) => item !== topicId)
          : prev
        : [...prev, topicId]
    );
  };

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim() || newsletterStatus === 'loading') return;
    setNewsletterStatus('loading');
    setNewsletterFeedback('');
    try {
      const resp = await fetch('/api/newsletter/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: newsletterEmail.trim(),
          name: newsletterName.trim(),
          topics: newsletterTopics,
          consent: newsletterConsent,
          lang,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data?.error || 'Falha ao confirmar inscrição.');
      }
      setNewsletterStatus('success');
      setNewsletterFeedback(data.message || 'Inscrição confirmada!');
      setNewsletterEmail('');
      setNewsletterName('');
    } catch (err) {
      setNewsletterStatus('error');
      setNewsletterFeedback(
        err instanceof Error ? err.message : 'Não foi possível concluir a inscrição agora.'
      );
    }
  };
  const [formSent, setFormSent] = useState(false);
  const [formData, setFormData] = useState({
    nome: '',
    email: '',
    telefone: '',
    mensagem: '',
  });
  const [lightboxData, setLightboxData] = useState<{
    appTitle: string;
    playUrl: string;
    images: string[];
    currentIndex: number;
  } | null>(null);

  const openAiWithPrompt = (prefill = '') => {
    setAiPrefill(prefill);
    setAiOpenSignal((prev) => prev + 1);
  };

  useEffect(() => {
    persistLanguage(lang);
  }, [lang]);

  const handleLanguageChange = (newLang: SiteLang) => {
    setLang(newLang);
    persistLanguage(newLang);
    if (typeof window !== 'undefined' && window.history.replaceState) {
      const url = new URL(window.location.href);
      url.searchParams.set('lang', newLang);
      window.history.replaceState(null, '', url.toString());
    }
  };

  const t = SITE_STRINGS[lang];
  const activeLocale =
    SUPPORTED_LANGS.find((item) => item.code === lang)?.locale || 'en-US';

  const localizedApps = PLAY_STORE_APPS.map((app) => {
    const loc = t.apps[app.id];
    if (!loc) return app;
    return {
      ...app,
      name: loc.name,
      subtitle: loc.subtitle,
      category: loc.category,
      description: loc.description,
      highlights: loc.highlights,
    };
  });

  const activeApp =
    localizedApps.find((a) => a.id === selectedAppId) || localizedApps[0];

  const normalizedBlogQuery = blogSearchQuery
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  const filteredArticles = articles.filter((a) => {
    if (articleAppFilter !== 'all' && a.appId !== articleAppFilter) return false;
    if (!normalizedBlogQuery) return true;
    const hay = `${a.title} ${a.excerpt} ${a.appName} ${a.category} ${a.tags.join(' ')} ${a.content.slice(0, 800)}`
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
    return normalizedBlogQuery
      .split(/\s+/)
      .filter(Boolean)
      .every((tok) => hay.includes(tok));
  });

  const featuredArticle =
    filteredArticles.length > 0 ? filteredArticles[0] : null;
  const gridArticles = filteredArticles.slice(1, visibleArticleCount);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nome || !formData.email) return;
    setFormSent(true);
  };

  const getContainerWidth = () => {
    switch (deviceView) {
      case 'mobile':
        return 'max-w-[390px] shadow-2xl border-x border-slate-300 rounded-3xl overflow-hidden';
      case 'tablet':
        return 'max-w-[768px] shadow-2xl border-x border-slate-300 rounded-2xl overflow-hidden';
      default:
        return 'w-full';
    }
  };

  const cleanWhatsappNumber = (content.contactWhatsapp || '5562942632021').replace(/\D/g, '');
  const whatsappGreeting =
    lang === 'pt'
      ? `Olá Wilton! Vi os aplicativos da ScienceBit no site (${content.domainName || 'sciencebit.com.br'}) e no Google Play e gostaria de conversar.`
      : `Hello Wilton! I saw the ScienceBit apps on ${content.domainName || 'sciencebit.com.br'} and Google Play and would like to get in touch.`;
  const whatsappUrl = `https://wa.me/${cleanWhatsappNumber}?text=${encodeURIComponent(
    whatsappGreeting
  )}`;

  return (
    <div
      id="site-live-preview-container"
      className={`mx-auto bg-white text-slate-900 transition-all duration-300 font-sans ${getContainerWidth()}`}
    >
      {/* Top Bar: Logo + Navigation + Auto Language Switcher + WhatsApp */}
      <header className="sticky top-0 z-30 bg-slate-950/95 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          <a href="#" className="shrink-0" aria-label="ScienceBit Computer">
            <ScienceBitLogo variant="dark" size="sm" showSubtitle={true} />
          </a>

          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-300">
            <a
              href="#midia"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              {t.navMedia}
            </a>
            <a
              href="#google-play"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              {t.navApps}
            </a>
            <a
              href="#ferramentas"
              className="hover:text-emerald-300 text-cyan-300 font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              {lang === 'pt' ? 'Calculadoras' : 'Calculators'}
            </a>
            <a
              href="#artigos"
              className="inline-flex items-center gap-1.5 text-emerald-300 hover:text-emerald-200 font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>{t.navBlog}</span>
            </a>
            <a
              href="#sobre"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              {t.navAbout}
            </a>
            <a
              href="#contato"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              {t.navContact}
            </a>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            {/* Automatic Language Switcher */}
            <label
              className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-bold transition-colors cursor-pointer"
              title={t.autoLangTitle}
            >
              <Globe className="w-3.5 h-3.5 text-blue-400 shrink-0" />
              <select
                aria-label="Language"
                value={lang}
                onChange={(e) => handleLanguageChange(e.target.value as SiteLang)}
                className="bg-transparent text-slate-100 text-xs font-bold focus:outline-none cursor-pointer pr-1"
              >
                {SUPPORTED_LANGS.map((opt) => (
                  <option
                    key={opt.code}
                    value={opt.code}
                    className="bg-slate-900 text-white"
                  >
                    {opt.shortLabel} · {opt.label}
                  </option>
                ))}
              </select>
            </label>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm shadow-sm transition-colors whitespace-nowrap shrink-0"
              title="WhatsApp +55 62 94263-2021"
            >
              <MessageCircle className="w-4 h-4 fill-current" />
              <span className="hidden sm:inline">{t.navWhatsapp}</span>
              <span className="hidden xl:inline text-emerald-100 font-semibold">· +55 62 94263-2021</span>
            </a>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-slate-950 text-white py-8 sm:py-12 px-4 sm:px-6 border-b border-slate-800">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* Left Column */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-5">
            <div className="space-y-3.5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{t.heroBadge}</span>
              </div>

              <h1
                className="text-2xl sm:text-4xl font-black tracking-tight text-white leading-tight max-w-2xl"
                style={{ textWrap: 'balance' } as React.CSSProperties}
              >
                {t.heroTitle}
              </h1>

              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl">
                {t.heroSubtitle}
              </p>

              {/* High-Conversion Action Row */}
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <a
                  href={WALL_STREET_PLAY_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm shadow-lg shadow-emerald-950/50 transition-colors whitespace-nowrap shrink-0"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>{t.heroPrimaryCta}</span>
                </a>

                <a
                  href="#midia"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-bold text-xs sm:text-sm transition-colors whitespace-nowrap shrink-0"
                >
                  <Film className="w-4 h-4 text-blue-400" />
                  <span>{t.heroVideoCta}</span>
                </a>

                <a
                  href="#artigos"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600/15 hover:bg-blue-600/25 border border-blue-500/40 text-blue-200 font-bold text-xs sm:text-sm transition-colors whitespace-nowrap shrink-0"
                >
                  <BookOpen className="w-4 h-4 text-blue-400" />
                  <span>{t.heroBlogCta}</span>
                  {articles.length > 0 && (
                    <span className="px-1.5 py-0.5 rounded-md bg-blue-500/30 text-[10px] text-white font-black">
                      {articles.length}
                    </span>
                  )}
                </a>
              </div>
            </div>

            {/* Compact Strip of Official Google Play App Icons */}
            <div className="p-3 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
              <div className="text-[11px] font-semibold text-slate-400">
                {t.heroQuickAppsLabel}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {localizedApps.map((app) => (
                  <a
                    key={app.id}
                    href={app.playUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 p-1.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800/90 transition-colors group"
                  >
                    <img
                      src={app.iconUrl}
                      alt={app.name}
                      referrerPolicy="no-referrer"
                      className="w-8 h-8 rounded-lg object-cover shrink-0 border border-slate-700"
                    />
                    <div className="min-w-0">
                      <div className="text-[11px] font-bold text-white truncate group-hover:text-blue-400 transition-colors">
                        {app.name}
                      </div>
                      <div className="text-[10px] text-emerald-400 font-medium truncate">
                        Google Play
                      </div>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Featured Wall Street Scanner Visual + Quick Video Trigger */}
          <div className="lg:col-span-5 flex flex-col">
            <a
              href="#midia"
              onClick={() => setPlayingLandscape(true)}
              className="group relative h-full min-h-[240px] rounded-2xl overflow-hidden border border-slate-800 hover:border-emerald-500/60 bg-slate-900 shadow-2xl flex flex-col justify-end transition-all"
            >
              <img
                src="/playstore/wallstreet-ads/playstore-feature-graphic-1024x500.png"
                alt="Wall Street Scanner — ScienceBit Computer"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/50 to-slate-950/15" />

              <div className="absolute top-3.5 right-3.5 z-10 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-950/85 border border-emerald-400/40 text-emerald-300 text-[11px] font-bold backdrop-blur-sm group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{t.mediaWatch16x9}</span>
              </div>

              <div className="relative z-10 p-4 sm:p-5 space-y-2">
                <div className="flex items-center gap-3">
                  <img
                    src="/playstore/dev-avatar.png"
                    alt="Science Bit Computer"
                    referrerPolicy="no-referrer"
                    className="w-10 h-10 rounded-xl object-cover border border-white/20 shadow-md shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="text-[11px] font-medium text-emerald-300">
                      {t.heroShowcaseLabel}
                    </div>
                    <div className="text-sm font-black text-white truncate">
                      ScienceBit Computer · Wilton P Soares Jr (Tuca)
                    </div>
                  </div>
                </div>
                <p className="text-xs text-slate-200 leading-relaxed">
                  {t.heroShowcaseDesc}
                </p>
              </div>
            </a>
          </div>
        </div>
      </section>

      {/* SECTION 0.5: Vídeos Oficiais & Galeria Visual (Wall Street Scanner) */}
      <section
        id="midia"
        className="py-10 sm:py-12 px-4 sm:px-6 bg-slate-950 text-white border-b border-slate-800"
      >
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1 max-w-3xl">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-400">
                <Film className="w-3.5 h-3.5" />
                <span>{t.mediaEyebrow}</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                {t.mediaTitle}
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {t.mediaSubtitle}
              </p>
            </div>

            <a
              href={WALL_STREET_PLAY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-md transition-colors whitespace-nowrap shrink-0 self-start md:self-auto"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>{t.mediaInstallCta}</span>
              <ExternalLink className="w-3.5 h-3.5 text-emerald-100" />
            </a>
          </div>

          {/* 2 Official YouTube Videos Grid: 16:9 HD + 9:16 Shorts */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* 16:9 HD Official Video */}
            <div className="lg:col-span-8 bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden flex flex-col shadow-xl">
              <div className="relative aspect-video bg-slate-950">
                {playingLandscape ? (
                  <iframe
                    src={`https://www.youtube.com/embed/${WALL_STREET_VIDEOS.landscapeId}?autoplay=1&rel=0`}
                    title={t.mediaVideo1Title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="absolute inset-0 w-full h-full border-0"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => setPlayingLandscape(true)}
                    className="group relative w-full h-full block text-left cursor-pointer"
                    aria-label={t.mediaWatch16x9}
                  >
                    <img
                      src={WALL_STREET_VIDEOS.landscapePoster}
                      alt={t.mediaVideo1Title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-slate-950/35 group-hover:bg-slate-950/20 transition-colors flex items-center justify-center">
                      <span className="w-16 h-16 rounded-full bg-emerald-600 group-hover:bg-emerald-500 text-white flex items-center justify-center shadow-2xl ring-4 ring-emerald-500/30 group-hover:scale-110 transition-all">
                        <Play className="w-7 h-7 fill-current ml-0.5" />
                      </span>
                    </div>
                  </button>
                )}
              </div>
              <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-slate-900/95">
                <div>
                  <h3 className="text-sm font-black text-white">{t.mediaVideo1Title}</h3>
                  <p className="text-xs text-slate-400">{t.mediaVideo1Desc}</p>
                </div>
                <a
                  href={`https://youtu.be/${WALL_STREET_VIDEOS.landscapeId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-400 hover:text-blue-300 whitespace-nowrap shrink-0"
                >
                  <span>YouTube</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            {/* 9:16 Shorts Video */}
            <div className="lg:col-span-4 bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden flex flex-col shadow-xl">
              <div className="relative flex-1 min-h-[300px] lg:min-h-0 bg-slate-950">
                {playingShorts ? (
                  <iframe
                    src={`https://www.youtube.com/embed/${WALL_STREET_VIDEOS.shortsId}?autoplay=1&rel=0`}
                    title={t.mediaVideo2Title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="absolute inset-0 w-full h-full border-0"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => setPlayingShorts(true)}
                    className="group relative w-full h-full block text-left cursor-pointer"
                    aria-label={t.mediaWatchShorts}
                  >
                    <img
                      src={WALL_STREET_VIDEOS.shortsPoster}
                      alt={t.mediaVideo2Title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-slate-950/35 group-hover:bg-slate-950/20 transition-colors flex items-center justify-center">
                      <span className="w-14 h-14 rounded-full bg-blue-600 group-hover:bg-blue-500 text-white flex items-center justify-center shadow-2xl ring-4 ring-blue-500/30 group-hover:scale-110 transition-all">
                        <Play className="w-6 h-6 fill-current ml-0.5" />
                      </span>
                    </div>
                  </button>
                )}
              </div>
              <div className="p-4 flex items-center justify-between gap-2 bg-slate-900/95">
                <div className="min-w-0">
                  <h3 className="text-sm font-black text-white truncate">{t.mediaVideo2Title}</h3>
                  <p className="text-xs text-slate-400 line-clamp-1">{t.mediaVideo2Desc}</p>
                </div>
                <a
                  href={`https://youtube.com/shorts/${WALL_STREET_VIDEOS.shortsId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-bold text-emerald-400 hover:text-emerald-300 whitespace-nowrap shrink-0"
                >
                  <span>Shorts</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>

          {/* Curated Creative Visual Gallery */}
          <div className="space-y-3 pt-1">
            <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
              <div className="inline-flex items-center gap-1.5 font-semibold text-slate-300">
                <Images className="w-4 h-4 text-emerald-400" />
                <span>{t.mediaGalleryTitle}</span>
              </div>
              <button
                type="button"
                onClick={() =>
                  setLightboxData({
                    appTitle: 'Wall Street Scanner — Visual Showcase',
                    playUrl: WALL_STREET_PLAY_URL,
                    images: FEATURED_MEDIA_GALLERY.map((item) => item.src),
                    currentIndex: 0,
                  })
                }
                className="inline-flex items-center gap-1 text-blue-400 hover:text-blue-300 font-bold cursor-pointer whitespace-nowrap shrink-0"
              >
                <ZoomIn className="w-3.5 h-3.5" />
                <span>{t.mediaGalleryHint}</span>
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {FEATURED_MEDIA_GALLERY.map((item, idx) => (
                <button
                  key={item.src}
                  type="button"
                  onClick={() =>
                    setLightboxData({
                      appTitle: 'Wall Street Scanner — Visual Showcase',
                      playUrl: WALL_STREET_PLAY_URL,
                      images: FEATURED_MEDIA_GALLERY.map((g) => g.src),
                      currentIndex: idx,
                    })
                  }
                  className="group relative aspect-[4/3] rounded-xl overflow-hidden border border-slate-800 hover:border-emerald-400 bg-slate-900 shadow-md transition-all cursor-pointer text-left"
                >
                  <img
                    src={item.src}
                    alt={item.label}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/10 to-transparent flex items-end p-2">
                    <span className="text-[10px] font-bold text-slate-100 leading-tight line-clamp-2">
                      {item.label}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 1: Aplicativos Oficiais no Google Play */}
      <section
        id="google-play"
        className="py-10 sm:py-12 px-4 sm:px-6 bg-slate-900 text-white border-b border-slate-800"
      >
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs font-semibold text-emerald-400">{t.appsEyebrow}</div>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                {t.appsTitle}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                onClick={() => onOpenMarketing?.('devpage')}
                className="inline-flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 font-bold text-xs px-3.5 py-2.5 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Megaphone className="w-3.5 h-3.5 text-emerald-400" />
                <span>{t.appsKitBtn}</span>
              </button>

              <a
                href="https://play.google.com/store/apps/dev?id=7167093111467129927"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-md transition-colors whitespace-nowrap shrink-0"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{t.appsDevPageBtn}</span>
                <ExternalLink className="w-3.5 h-3.5 text-emerald-100" />
              </a>
            </div>
          </div>

          {/* Interactive App Selector Bar + Direct Play Store Details Link on Every App */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
            {localizedApps.map((app) => {
              const isSelected = app.id === activeApp.id;
              return (
                <div
                  key={app.id}
                  className={`flex flex-col justify-between gap-2 p-2.5 rounded-xl border transition-all ${
                    isSelected
                      ? 'bg-slate-950 border-emerald-500 ring-1 ring-emerald-500/40 shadow-md'
                      : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 hover:bg-slate-950'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedAppId(app.id)}
                    className="flex items-center gap-2.5 text-left cursor-pointer w-full"
                  >
                    <img
                      src={app.iconUrl}
                      alt={app.name}
                      referrerPolicy="no-referrer"
                      className="w-10 h-10 rounded-xl object-cover shrink-0 border border-slate-700"
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white truncate">{app.name}</div>
                      <div className="text-[10px] text-slate-400 truncate">{app.category}</div>
                    </div>
                  </button>

                  <a
                    href={app.playUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 w-full py-1.5 px-2.5 rounded-lg bg-emerald-600/15 hover:bg-emerald-600 text-emerald-300 hover:text-white border border-emerald-500/30 font-bold text-[11px] transition-colors"
                    title={`${app.name} — Google Play`}
                  >
                    <Play className="w-3 h-3 fill-current shrink-0" />
                    <span className="truncate">Google Play</span>
                    <ExternalLink className="w-3 h-3 shrink-0" />
                  </a>
                </div>
              );
            })}
          </div>

          {/* Active App Spotlight Card */}
          <div className="bg-slate-950 rounded-2xl border border-slate-800 p-5 sm:p-6 shadow-xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-5 space-y-4">
              <div className="flex items-start gap-3.5">
                <img
                  src={activeApp.iconUrl}
                  alt={activeApp.name}
                  referrerPolicy="no-referrer"
                  className="w-16 h-16 rounded-2xl object-cover border border-slate-700 shadow-md shrink-0"
                />
                <div className="min-w-0 space-y-0.5">
                  <div className="text-[11px] font-semibold text-emerald-400">
                    {activeApp.category}
                  </div>
                  <h3 className="text-xl font-black text-white leading-snug">
                    {activeApp.name}
                  </h3>
                  <p className="text-xs font-medium text-blue-300">{activeApp.subtitle}</p>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {activeApp.description}
              </p>

              <ul className="space-y-1.5">
                {activeApp.highlights.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-xs text-slate-300">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-2 border-t border-slate-800 flex flex-wrap items-center gap-2">
                <a
                  href={activeApp.playUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-sm transition-colors whitespace-nowrap shrink-0"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>{t.appsDownloadBtn}</span>
                </a>

                {activeApp.webUrl && (
                  <a
                    href={activeApp.webUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs px-3.5 py-2.5 rounded-xl transition-colors whitespace-nowrap shrink-0"
                  >
                    <TrendingUp className="w-3.5 h-3.5" />
                    <span>{t.appsWebVersionBtn}</span>
                  </a>
                )}

                <a
                  href={`https://wa.me/?text=${encodeURIComponent(activeApp.whatsappShareText)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-emerald-300 border border-slate-700 font-semibold text-xs px-3 py-2.5 rounded-xl transition-colors whitespace-nowrap shrink-0"
                >
                  <MessageCircle className="w-3.5 h-3.5 fill-current" />
                  <span>{t.appsShareBtn}</span>
                </a>

                <button
                  onClick={() => onOpenMarketing?.(activeApp.marketingId)}
                  className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 font-semibold text-xs px-3 py-2.5 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Share2 className="w-3.5 h-3.5 text-blue-400" />
                  <span>QR Code</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-2.5">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>{t.appsScreensLabel}</span>
                <button
                  onClick={() =>
                    setLightboxData({
                      appTitle: activeApp.name,
                      playUrl: activeApp.playUrl,
                      images: activeApp.screenshots,
                      currentIndex: 0,
                    })
                  }
                  className="inline-flex items-center gap-1 text-blue-400 hover:text-blue-300 font-semibold cursor-pointer whitespace-nowrap shrink-0"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                  <span>{t.appsZoomBtn}</span>
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {activeApp.screenshots.map((screenUrl, sIdx) => (
                  <button
                    key={sIdx}
                    onClick={() =>
                      setLightboxData({
                        appTitle: activeApp.name,
                        playUrl: activeApp.playUrl,
                        images: activeApp.screenshots,
                        currentIndex: sIdx,
                      })
                    }
                    className="group relative aspect-[9/16] rounded-xl overflow-hidden border border-slate-800 hover:border-blue-500 bg-slate-900 shadow-sm transition-all cursor-pointer"
                    title={`${activeApp.name} #${sIdx + 1}`}
                  >
                    <img
                      src={screenUrl}
                      alt={`${activeApp.name} - ${sIdx + 1}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-slate-950/0 group-hover:bg-slate-950/35 transition-colors flex items-center justify-center">
                      <span className="opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900/90 text-white p-1.5 rounded-full border border-slate-700">
                        <ZoomIn className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Upcoming Release: Radar Wall Street (Final Production) */}
          <div className="bg-slate-950/90 rounded-2xl p-5 sm:p-6 border border-blue-500/30 shadow-xl space-y-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-400">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{COMING_SOON_STRINGS[lang].eyebrow}</span>
              </div>
              <h3 className="text-lg sm:text-xl font-black text-white">
                {COMING_SOON_STRINGS[lang].title}
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed max-w-3xl">
                {COMING_SOON_STRINGS[lang].subtitle}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {[
                {
                  key: 'radarwallstreet',
                  copy: COMING_SOON_STRINGS[lang].radarWallStreet,
                  iconUrl: '/playstore/radar-wallstreet-icon.png',
                },
              ].map((item) => {
                const notifyUrl = `https://wa.me/${cleanWhatsappNumber}?text=${encodeURIComponent(
                  lang === 'pt'
                    ? `Olá Wilton! Quero ser avisado no lançamento do aplicativo ${item.copy.name} na Google Play Store.`
                    : `Hello Wilton! Please notify me when ${item.copy.name} launches on Google Play Store.`
                )}`;
                return (
                  <div
                    key={item.key}
                    className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-blue-500/50 transition-all flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-start gap-3">
                        <img
                          src={item.iconUrl}
                          alt={item.copy.name}
                          referrerPolicy="no-referrer"
                          className="w-14 h-14 rounded-2xl object-cover border border-slate-700 shadow-md shrink-0"
                        />
                        <div className="min-w-0 space-y-0.5">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-blue-500/15 border border-blue-400/30 text-blue-300 text-[10px] font-bold">
                            {item.copy.badge}
                          </span>
                          <h4 className="text-base font-black text-white">{item.copy.name}</h4>
                          <p className="text-[11px] font-medium text-emerald-300">
                            {item.copy.subtitle}
                          </p>
                        </div>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {item.copy.description}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800">
                      <a
                        href={notifyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-colors whitespace-nowrap shrink-0"
                      >
                        <MessageCircle className="w-3.5 h-3.5 fill-current" />
                        <span>{item.copy.ctaNotify}</span>
                      </a>
                      <a
                        href="https://play.google.com/store/apps/dev?id=7167093111467129927"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-xs transition-colors whitespace-nowrap shrink-0"
                      >
                        <Play className="w-3 h-3 fill-current text-emerald-400" />
                        <span>{item.copy.ctaDevPage}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Interactive 3-Click Smart App Recommender + AI Assistant CTA */}
          {(() => {
            const isPt = lang === 'pt';
            const goals: Array<{
              id: 'us' | 'b3' | 'radarb3' | 'finance' | 'weather';
              label: string;
              appId: string;
              reason: string;
              aiQuestion: string;
            }> = [
              {
                id: 'us',
                label: isPt ? '📈 Ações EUA (NYSE / NASDAQ)' : '📈 US Stocks (NYSE / NASDAQ)',
                appId: 'wallstreetscanner',
                reason: isPt
                  ? 'Comece grátis com 50 ativos sem anúncios (RSI, Triple Screen de Elder, Minervini e Fibonacci 61,8%) ou acompanhe o pré-lançamento do Radar Wall Street.'
                  : 'Start free with 50 ad-free US stocks (RSI, Elder Triple Screen, Minervini & Fibo 61.8%), or follow the upcoming Radar Wall Street release.',
                aiQuestion: isPt
                  ? 'Como o Wall Street Scanner analisa ações dos EUA?'
                  : 'How does Wall Street Scanner scan US stocks?',
              },
              {
                id: 'b3',
                label: isPt ? '🇧🇷 Scanner Técnico B3' : '🇧🇷 B3 Technical Scanner',
                appId: 'monitorb3',
                reason: isPt
                  ? 'Monitore sobrevenda na B3 em tempo real com IFR/RSI, Bollinger, Elder e Minervini, além do Swing Trade AI.'
                  : 'Scan oversold B3 Brazilian stocks in real time with RSI, Bollinger Bands, Elder & Minervini, plus Swing Trade AI.',
                aiQuestion: isPt
                  ? 'Qual a diferença entre Monitor B3 e RadarB3?'
                  : 'What is the difference between Monitor B3 and RadarB3?',
              },
              {
                id: 'radarb3',
                label: isPt ? '📡 Alertas B3 & Boletim WhatsApp' : '📡 B3 Alerts & WhatsApp Bulletins',
                appId: 'radarb3',
                reason: isPt
                  ? 'Diferente do Monitor B3 (scanner técnico), o RadarB3 acompanha sua carteira na B3 (Ações, FIIs, BDRs e ETFs) com alertas de preço-alvo/oscilação, agenda de proventos, Tesouro Direto e boletim pronto para WhatsApp — grátis até 5 ativos (PRO Mensal R$ 9,90 ou Vitalício R$ 39,90).'
                  : 'Unlike Monitor B3 (technical scanner), RadarB3 tracks your B3 portfolio (Stocks, FIIs, BDRs & ETFs) with target-price/swing alerts, dividend calendar, Tesouro Direto rates and 1-tap WhatsApp bulletins — free up to 5 assets (PRO Monthly or Lifetime).',
                aiQuestion: isPt
                  ? 'Qual a diferença entre o RadarB3 (alertas WhatsApp) e o Monitor B3?'
                  : 'What is the difference between RadarB3 (WhatsApp alerts) and Monitor B3?',
              },
              {
                id: 'finance',
                label: isPt ? '💰 Finanças Offline (Sem Nuvem)' : '💰 100% Offline Personal Finance',
                appId: 'meudinheiro',
                reason: isPt
                  ? 'Seus gastos, cartões e extratos OFX/CSV ficam 100% privados apenas no seu aparelho Android, sem envio a terceiros.'
                  : 'Your expenses, credit cards, and OFX/CSV bank statements stay 100% private on your Android device — zero cloud lock-in.',
                aiQuestion: isPt
                  ? 'O Meu Dinheiro funciona 100% offline e importa OFX?'
                  : 'Does Meu Dinheiro work 100% offline and import OFX?',
              },
              {
                id: 'weather',
                label: isPt ? '🌧️ Clima & Radar Doppler' : '🌧️ Live Doppler Weather Radar',
                appId: 'climaradarpro',
                reason: isPt
                  ? 'Acompanhe chuva ao vivo no Radar Doppler, satélite orbital HD, alertas de tempestades severas e gere boletins para WhatsApp.'
                  : 'Track live Doppler rain radar, HD orbital satellite maps, severe storm alerts, and shareable weather bulletins.',
                aiQuestion: isPt
                  ? 'Quais recursos o Clima Pro ScienceBit oferece?'
                  : 'What features does Clima Pro ScienceBit include?',
              },
            ];
            const chosenGoal = goals.find((g) => g.id === recommenderGoal) || goals[0];
            const chosenApp =
              localizedApps.find((a) => a.id === chosenGoal.appId) || localizedApps[0];

            return (
              <div className="bg-gradient-to-r from-indigo-950/90 via-slate-950 to-slate-950 rounded-2xl p-5 border border-indigo-500/35 shadow-xl space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-cyan-300">
                      <Compass className="w-3.5 h-3.5" />
                      <span>
                        {isPt
                          ? 'Recomendador Inteligente ScienceBit'
                          : 'ScienceBit Smart App Finder'}
                      </span>
                    </div>
                    <h3 className="text-base sm:text-lg font-black text-white">
                      {isPt
                        ? 'Qual aplicativo ScienceBit combina com o seu objetivo?'
                        : 'Which ScienceBit app fits your goal best?'}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => openAiWithPrompt(chosenGoal.aiQuestion)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white font-bold text-xs shadow-md transition-all cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Bot className="w-3.5 h-3.5" />
                    <span>{isPt ? 'Perguntar à IA agora' : 'Ask ScienceBit AI'}</span>
                  </button>
                </div>

                <div className="flex flex-wrap gap-2">
                  {goals.map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => {
                        setRecommenderGoal(g.id);
                        setSelectedAppId(g.appId);
                      }}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        recommenderGoal === g.id
                          ? 'bg-emerald-600 text-white border-emerald-400 shadow-md'
                          : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-500 hover:text-white'
                      }`}
                    >
                      {g.label}
                    </button>
                  ))}
                </div>

                <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-start gap-3 min-w-0">
                    <img
                      src={chosenApp.iconUrl}
                      alt={chosenApp.name}
                      className="w-12 h-12 rounded-xl object-cover border border-slate-700 shrink-0"
                    />
                    <div className="min-w-0 space-y-1">
                      <div className="text-sm font-black text-white flex flex-wrap items-center gap-2">
                        <span>{chosenApp.name}</span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                          {chosenApp.category}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed">{chosenGoal.reason}</p>
                    </div>
                  </div>

                  <a
                    href={chosenApp.playUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-colors whitespace-nowrap shrink-0"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>{t.appsDownloadBtn}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            );
          })()}

          {/* Free Interactive Investor Calculators (Graham & Dividends/FIIs) */}
          <FreeInvestorTools lang={lang} />

          {/* Slim Official Developer Banner & Asset Download Bar */}
          <div className="bg-slate-950 rounded-2xl p-4 sm:p-5 border border-slate-800 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
            <div className="lg:col-span-4 flex items-center gap-3">
              <div className="w-28 sm:w-32 aspect-[16/9] rounded-xl overflow-hidden border border-slate-800 shrink-0 bg-slate-900">
                <img
                  src="/cabecalho-desenvolvedor-4096x2304.jpg"
                  alt="ScienceBit Computer Official Header"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <img
                src="/icone-desenvolvedor-512x512.png"
                alt="ScienceBit Computer Official Icon"
                referrerPolicy="no-referrer"
                className="w-12 h-12 rounded-xl object-cover border border-emerald-500/50 shrink-0"
              />
            </div>

            <div className="lg:col-span-8 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-sm font-black text-white">{t.devBannerTitle}</div>
                <p className="text-xs text-slate-400">{t.devBannerDesc}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  onClick={() => onOpenMarketing?.('devpage')}
                  className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs px-3.5 py-2 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{t.appsKitBtn}</span>
                </button>
                <a
                  href="/icone-desenvolvedor-512x512.png"
                  download="sciencebit-icone-desenvolvedor-512x512.png"
                  className="inline-flex items-center gap-1 bg-slate-900 hover:bg-slate-800 text-emerald-300 border border-slate-700 font-semibold text-xs px-3 py-2 rounded-xl transition-colors whitespace-nowrap shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>512px</span>
                </a>
                <a
                  href="/cabecalho-desenvolvedor-4096x2304.jpg"
                  download="sciencebit-cabecalho-4096x2304.jpg"
                  className="inline-flex items-center gap-1 bg-slate-900 hover:bg-slate-800 text-blue-300 border border-slate-700 font-semibold text-xs px-3 py-2 rounded-xl transition-colors whitespace-nowrap shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>4K</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: Destaque para o Blog Técnico & Artigos SEO */}
      <section
        id="artigos"
        className="py-12 sm:py-14 px-4 sm:px-6 bg-gradient-to-b from-slate-50 via-white to-slate-50 border-b border-slate-200"
      >
        <div className="max-w-7xl mx-auto space-y-7">
          {/* Editorial Blog Header */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-slate-200">
            <div className="space-y-1.5 max-w-3xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-600/10 border border-blue-600/20 text-blue-700 text-xs font-extrabold">
                <BookOpen className="w-3.5 h-3.5" />
                <span>{t.blogEyebrow}</span>
                {articles.length > 0 && (
                  <span className="text-blue-600/80 font-bold">
                    · {articles.length} {t.blogArticlesCount}
                  </span>
                )}
              </div>
              <h2 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
                {t.blogTitle}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {t.blogSubtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {articles.length > 1 && (
                <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200">
                  <button
                    onClick={() => {
                      setArticleAppFilter('all');
                      setVisibleArticleCount(7);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      articleAppFilter === 'all'
                        ? 'bg-slate-900 text-white shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {t.blogFilterAll}
                  </button>
                  {[
                    ...localizedApps.map((a) => ({ id: a.id, name: a.name })),
                    { id: 'radarwallstreet', name: 'Radar Wall Street' },
                    { id: 'radarb3', name: 'Radar B3' },
                  ]
                    .filter((app) => articles.some((a) => a.appId === app.id))
                    .map((app) => (
                      <button
                        key={app.id}
                        onClick={() => {
                          setArticleAppFilter(app.id);
                          setVisibleArticleCount(7);
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                          articleAppFilter === app.id
                            ? 'bg-blue-600 text-white shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {app.name}
                      </button>
                    ))}
                </div>
              )}

              {onOpenContentStudio && (
                <button
                  onClick={onOpenContentStudio}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <PenSquare className="w-3.5 h-3.5 text-blue-400" />
                  <span>{t.blogPublishAi}</span>
                </button>
              )}
            </div>
          </div>

          {/* Smart Search Bar + Quick Technical Topic Chips */}
          {articles.length > 0 && (
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-slate-200 shadow-sm">
              <div className="relative flex-1 max-w-xl">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={blogSearchQuery}
                  onChange={(e) => {
                    setBlogSearchQuery(e.target.value);
                    setVisibleArticleCount(7);
                  }}
                  placeholder={
                    lang === 'pt'
                      ? 'Buscar artigos por tema ou indicador (ex: RSI, Fibonacci, Triple Screen, B3, Doppler, OFX)...'
                      : 'Search guides by topic or indicator (e.g. RSI, Fibonacci, Triple Screen, Doppler, OFX)...'
                  }
                  className="w-full pl-9 pr-8 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:border-blue-500 focus:bg-white text-xs text-slate-900 outline-none transition-colors"
                />
                {blogSearchQuery && (
                  <button
                    type="button"
                    onClick={() => setBlogSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                    aria-label="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {['RSI', 'Fibonacci', 'Triple Screen', 'B3', 'Doppler', 'OFX'].map((chip) => {
                  const active = blogSearchQuery.toLowerCase() === chip.toLowerCase();
                  return (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => {
                        setBlogSearchQuery(active ? '' : chip);
                        setVisibleArticleCount(7);
                      }}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition-colors cursor-pointer ${
                        active
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-slate-100 hover:bg-blue-50 text-slate-700 border-slate-200 hover:border-blue-300'
                      }`}
                    >
                      {chip}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() =>
                    openAiWithPrompt(
                      blogSearchQuery
                        ? lang === 'pt'
                          ? `Explique sobre "${blogSearchQuery}" nos aplicativos ScienceBit`
                          : `Explain "${blogSearchQuery}" across ScienceBit apps`
                        : ''
                    )
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-bold transition-colors cursor-pointer"
                >
                  <Sparkles className="w-3 h-3" />
                  <span>{lang === 'pt' ? 'Perguntar à IA' : 'Ask AI'}</span>
                </button>
              </div>
            </div>
          )}

          {articlesLoading ? (
            <div className="space-y-4">
              <div className="h-64 rounded-3xl bg-slate-100 border border-slate-200 animate-pulse" />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="h-56 rounded-2xl bg-slate-100 border border-slate-200 animate-pulse"
                  />
                ))}
              </div>
            </div>
          ) : !featuredArticle ? (
            <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">{t.blogEmptyTitle}</h3>
                  <p className="text-xs sm:text-sm text-slate-600 mt-0.5">{t.blogEmptyDesc}</p>
                </div>
              </div>
              {onOpenContentStudio && (
                <button
                  onClick={onOpenContentStudio}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{t.blogEmptyBtn}</span>
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              {/* Featured Lead Article Magazine Hero Card */}
              <article className="group bg-slate-950 text-white rounded-3xl border border-slate-800 hover:border-blue-500/70 overflow-hidden shadow-xl grid grid-cols-1 lg:grid-cols-12 transition-all">
                <button
                  type="button"
                  onClick={() => onOpenArticle?.(featuredArticle)}
                  className="lg:col-span-6 relative aspect-[16/10] lg:aspect-auto min-h-[240px] bg-slate-900 overflow-hidden text-left cursor-pointer"
                >
                  <img
                    src={featuredArticle.coverImage}
                    alt={featuredArticle.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
                  <div className="absolute top-4 left-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500 text-slate-950 text-[11px] font-black shadow-md">
                    <Sparkles className="w-3 h-3" />
                    <span>{t.blogFeaturedBadge}</span>
                  </div>
                  <div className="absolute bottom-3 left-4 right-4 text-xs font-bold text-emerald-300 truncate">
                    {featuredArticle.appName}
                  </div>
                </button>

                <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-5">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                      <span className="px-2.5 py-0.5 rounded-md bg-blue-500/20 text-blue-300 font-bold">
                        {featuredArticle.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {new Date(featuredArticle.createdAtMs).toLocaleDateString(activeLocale)}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenArticle?.(featuredArticle)}
                      className="block text-left cursor-pointer"
                    >
                      <h3 className="text-xl sm:text-2xl font-black text-white group-hover:text-blue-300 transition-colors leading-snug">
                        {featuredArticle.title}
                      </h3>
                    </button>

                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed line-clamp-3">
                      {featuredArticle.excerpt}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-800">
                    <button
                      type="button"
                      onClick={() => onOpenArticle?.(featuredArticle)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs sm:text-sm shadow-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <span>{t.blogReadFull}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>

                    <div className="flex items-center gap-3">
                      <a
                        href={featuredArticle.appPlayUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 hover:text-emerald-300 whitespace-nowrap shrink-0"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>Google Play</span>
                      </a>
                      <a
                        href={`https://wa.me/?text=${encodeURIComponent(
                          `${featuredArticle.whatsappCopy || featuredArticle.title}\n\n${
                            typeof window !== 'undefined'
                              ? window.location.origin
                              : 'https://sciencebit.com.br'
                          }/?artigo=${featuredArticle.slug}`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-bold text-slate-300 hover:text-white whitespace-nowrap shrink-0"
                      >
                        <MessageCircle className="w-3.5 h-3.5 fill-current text-emerald-400" />
                        <span>WhatsApp</span>
                      </a>
                    </div>
                  </div>
                </div>
              </article>

              {/* Grid of Additional Published Articles */}
              {gridArticles.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {gridArticles.map((art) => (
                    <article
                      key={art.id}
                      className="group bg-white rounded-2xl border border-slate-200 hover:border-blue-400 shadow-sm hover:shadow-md overflow-hidden flex flex-col justify-between transition-all"
                    >
                      <div>
                        <button
                          type="button"
                          onClick={() => onOpenArticle?.(art)}
                          className="block w-full text-left cursor-pointer"
                        >
                          <div className="relative aspect-[16/9] bg-slate-950 overflow-hidden">
                            <img
                              src={art.coverImage}
                              alt={art.title}
                              loading="lazy"
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />
                            <div className="absolute bottom-2.5 left-3 right-3 text-[11px] font-bold text-emerald-300 truncate">
                              {art.appName}
                            </div>
                          </div>
                        </button>

                        <div className="p-4 space-y-2">
                          <div className="flex items-center gap-2 text-[11px] text-slate-500">
                            <span className="font-semibold text-blue-600 truncate">
                              {art.category}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1 shrink-0">
                              <Calendar className="w-3 h-3" />
                              {new Date(art.createdAtMs).toLocaleDateString(activeLocale)}
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => onOpenArticle?.(art)}
                            className="block text-left cursor-pointer"
                          >
                            <h3 className="text-sm font-extrabold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-2 leading-snug">
                              {art.title}
                            </h3>
                          </button>

                          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                            {art.excerpt}
                          </p>
                        </div>
                      </div>

                      <div className="px-4 py-3 border-t border-slate-200/80 flex items-center justify-between gap-2 bg-slate-50/70">
                        <button
                          type="button"
                          onClick={() => onOpenArticle?.(art)}
                          className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-700 cursor-pointer whitespace-nowrap shrink-0"
                        >
                          <span>{t.blogReadShort}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>

                        <div className="flex items-center gap-3 shrink-0">
                          <a
                            href={art.appPlayUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-700 hover:text-blue-600 whitespace-nowrap shrink-0"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            <span>Google Play</span>
                          </a>

                          <a
                            href={`https://wa.me/?text=${encodeURIComponent(
                              `${art.whatsappCopy || art.title}\n\n${
                                typeof window !== 'undefined'
                                  ? window.location.origin
                                  : 'https://sciencebit.com.br'
                              }/?artigo=${art.slug}`
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 hover:text-emerald-600 whitespace-nowrap shrink-0"
                          >
                            <MessageCircle className="w-3.5 h-3.5 fill-current" />
                            <span>WhatsApp</span>
                          </a>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}

              {filteredArticles.length > 7 && (
                <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                  {visibleArticleCount < filteredArticles.length && (
                    <button
                      onClick={() => setVisibleArticleCount((prev) => prev + 9)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-colors cursor-pointer"
                    >
                      <span>
                        {t.blogLoadMore} ({Math.min(visibleArticleCount, filteredArticles.length)}{' '}
                        {t.lightboxOf} {filteredArticles.length})
                      </span>
                    </button>
                  )}
                  {visibleArticleCount > 7 && (
                    <button
                      onClick={() => setVisibleArticleCount(7)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs transition-colors cursor-pointer"
                    >
                      <span>{t.blogShowLess}</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* SECTION 2B: Boletim Diário ScienceBit (Newsletter Opt-in LGPD) */}
      <section
        id="newsletter"
        className="py-10 px-4 sm:px-6 bg-slate-950 text-white border-b border-slate-800"
      >
        <div className="max-w-5xl mx-auto">
          <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950/70 to-slate-900 border border-blue-500/35 p-6 sm:p-8 shadow-2xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-6 space-y-3">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-extrabold">
                <Mail className="w-3.5 h-3.5" />
                <span>
                  {lang === 'pt'
                    ? 'Boletim Diário Gratuito · Opt-in LGPD'
                    : 'Free Daily Digest · Privacy-First'}
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-white leading-tight">
                {lang === 'pt'
                  ? 'Receba os novos artigos técnicos e vídeos da ScienceBit no seu e-mail'
                  : 'Get daily ScienceBit technical guides & videos straight to your inbox'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {lang === 'pt'
                  ? 'Um único resumo diário às 08h com estudos educacionais sobre Wall Street, B3, finanças pessoais Offline-First e Radar Doppler. Sem spam e com descadastro em 1 clique.'
                  : 'One concise daily digest covering US stocks (Wall Street), B3 Brazil, 100% offline personal finance, and Doppler weather radar. Zero spam, 1-click unsubscribe.'}
              </p>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {[
                  { id: 'wallstreet', label: lang === 'pt' ? '📈 Wall Street (EUA)' : '📈 Wall Street (US)' },
                  { id: 'b3', label: lang === 'pt' ? '🇧🇷 B3 (Brasil)' : '🇧🇷 B3 Brazil' },
                  { id: 'finance', label: lang === 'pt' ? '💰 Finanças Offline' : '💰 Offline Finance' },
                  { id: 'weather', label: lang === 'pt' ? '🌧️ Clima & Radar' : '🌧️ Weather Radar' },
                ].map((topic) => {
                  const selected = newsletterTopics.includes(topic.id);
                  return (
                    <button
                      key={topic.id}
                      type="button"
                      onClick={() => toggleNewsletterTopic(topic.id)}
                      className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border transition-all cursor-pointer ${
                        selected
                          ? 'bg-blue-600/30 text-blue-200 border-blue-400/60'
                          : 'bg-slate-900/80 text-slate-400 border-slate-700 hover:text-white'
                      }`}
                    >
                      {selected ? '✓ ' : '+ '}
                      {topic.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-6">
              {newsletterStatus === 'success' ? (
                <div className="p-5 rounded-2xl bg-emerald-950/60 border border-emerald-500/40 text-center space-y-2">
                  <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
                  <div className="text-sm font-black text-white">
                    {lang === 'pt' ? 'Inscrição confirmada!' : 'You’re subscribed!'}
                  </div>
                  <p className="text-xs text-emerald-200 leading-relaxed">{newsletterFeedback}</p>
                  <button
                    type="button"
                    onClick={() => setNewsletterStatus('idle')}
                    className="text-xs font-bold text-blue-300 hover:underline pt-1 cursor-pointer"
                  >
                    {lang === 'pt' ? 'Cadastrar outro e-mail' : 'Subscribe another email'}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleNewsletterSubmit} className="space-y-3 bg-slate-950/80 p-4 sm:p-5 rounded-2xl border border-slate-800">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      value={newsletterName}
                      onChange={(e) => setNewsletterName(e.target.value)}
                      placeholder={lang === 'pt' ? 'Seu nome (opcional)' : 'Your name (optional)'}
                      maxLength={80}
                      className="w-full text-xs bg-slate-900 border border-slate-700 focus:border-blue-500 rounded-xl px-3 py-2.5 text-white placeholder-slate-500 outline-none"
                    />
                    <input
                      type="email"
                      required
                      value={newsletterEmail}
                      onChange={(e) => setNewsletterEmail(e.target.value)}
                      placeholder={lang === 'pt' ? 'Seu melhor e-mail *' : 'Your email address *'}
                      maxLength={180}
                      className="w-full text-xs bg-slate-900 border border-slate-700 focus:border-blue-500 rounded-xl px-3 py-2.5 text-white placeholder-slate-500 outline-none"
                    />
                  </div>

                  <label className="flex items-start gap-2 text-[11px] text-slate-300 cursor-pointer leading-snug">
                    <input
                      type="checkbox"
                      checked={newsletterConsent}
                      onChange={(e) => setNewsletterConsent(e.target.checked)}
                      required
                      className="mt-0.5 rounded border-slate-600 accent-emerald-500"
                    />
                    <span>
                      {lang === 'pt'
                        ? 'Autorizo receber o boletim diário gratuito da ScienceBit Computer por e-mail (LGPD), sabendo que posso cancelar em 1 clique a qualquer momento.'
                        : 'I agree to receive ScienceBit Computer’s free daily digest via email, with 1-click unsubscribe anytime.'}
                    </span>
                  </label>

                  {newsletterStatus === 'error' && newsletterFeedback && (
                    <div className="text-xs font-semibold text-rose-300 bg-rose-950/60 border border-rose-500/40 rounded-xl px-3 py-2">
                      {newsletterFeedback}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={newsletterStatus === 'loading' || !newsletterConsent}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-extrabold text-xs shadow-lg transition-colors cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>
                      {newsletterStatus === 'loading'
                        ? lang === 'pt'
                          ? 'Confirmando...'
                          : 'Subscribing...'
                        : lang === 'pt'
                        ? 'Receber Boletim Diário Grátis'
                        : 'Subscribe to Free Daily Digest'}
                    </span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: Sobre, Especialidades & Formação */}
      <section
        id="sobre"
        className="py-10 sm:py-12 px-4 sm:px-6 bg-slate-50 border-b border-slate-200"
      >
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-5">
            <div className="space-y-2">
              <div className="text-xs font-bold text-blue-600">{t.aboutEyebrow}</div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                {t.aboutTitle}
              </h2>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{t.aboutDesc}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {(content.skills || []).map((skillGroup, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-xl p-3.5 border border-slate-200 space-y-2"
                >
                  <div className="flex items-center gap-2 text-slate-900 font-bold text-xs">
                    {idx === 0 ? (
                      <Smartphone className="w-4 h-4 text-blue-600 shrink-0" />
                    ) : idx === 1 ? (
                      <Cloud className="w-4 h-4 text-blue-600 shrink-0" />
                    ) : (
                      <TrendingUp className="w-4 h-4 text-emerald-600 shrink-0" />
                    )}
                    <span>{skillGroup.category}</span>
                  </div>
                  <ul className="space-y-1">
                    {skillGroup.items.slice(0, 3).map((item, itemIdx) => (
                      <li key={itemIdx} className="text-[11px] text-slate-600 leading-snug">
                        · {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            {onNavigateToGuide && (
              <div>
                <button
                  onClick={onNavigateToGuide}
                  className="inline-flex items-center gap-2 text-xs font-bold text-blue-700 bg-blue-100/80 hover:bg-blue-200 px-3.5 py-2 rounded-xl transition-colors cursor-pointer"
                >
                  <Cloud className="w-3.5 h-3.5" />
                  <span>{t.aboutCloudGuideBtn}</span>
                </button>
              </div>
            )}
          </div>

          <div className="lg:col-span-5 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center gap-3.5 pb-3 border-b border-slate-100">
              <img
                src="/playstore/dev-avatar.png"
                alt="Wilton de Paula Soares Junior - Science Bit Computer"
                referrerPolicy="no-referrer"
                className="w-16 h-16 rounded-2xl object-cover shadow-sm border border-slate-200 shrink-0"
              />
              <div className="min-w-0">
                <h3 className="font-extrabold text-base text-slate-900 leading-tight">
                  Wilton de Paula Soares Junior (Tuca)
                </h3>
                <p className="text-xs text-blue-600 font-semibold mt-0.5">
                  ScienceBit Computer · {content.domainName || 'sciencebit.com.br'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                <div className="text-[11px] text-slate-500">{t.aboutGradLabel}</div>
                <div className="font-bold text-slate-900">Univ. Federal de Goiás (UFG)</div>
              </div>
              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                <div className="text-[11px] text-slate-500">{t.aboutPostGradLabel}</div>
                <div className="font-bold text-slate-900">EAD Senac</div>
              </div>
              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                <div className="text-[11px] text-slate-500">{t.aboutWhatsappLabel}</div>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-emerald-700 hover:underline"
                >
                  +55 62 94263-2021
                </a>
              </div>
              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                <div className="text-[11px] text-slate-500">Instagram</div>
                <a
                  href="https://instagram.com/camera3.tuca"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-pink-600 hover:underline"
                >
                  @camera3.tuca
                </a>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5 fill-current" />
                <span>WhatsApp</span>
              </a>
              <a
                href="https://play.google.com/store/apps/dev?id=7167093111467129927"
                target="_blank"
                rel="noopener noreferrer"
                className="py-2 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
              >
                <Play className="w-3.5 h-3.5 fill-current text-emerald-400" />
                <span>Google Play</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: Contato & WhatsApp */}
      <section id="contato" className="py-10 sm:py-12 px-4 sm:px-6 bg-white">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
          <div className="md:col-span-5 flex flex-col justify-between gap-3">
            <div className="p-5 bg-emerald-950 text-white rounded-2xl border border-emerald-800 space-y-3 shadow-md">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-300 shrink-0">
                  <MessageCircle className="w-5 h-5 fill-current" />
                </div>
                <div>
                  <div className="text-[11px] font-semibold text-emerald-300">
                    {t.contactEyebrow}
                  </div>
                  <h2 className="font-black text-base text-white">WhatsApp ScienceBit</h2>
                </div>
              </div>
              <p className="text-xs text-emerald-100/90 leading-relaxed">{t.contactSubtitle}</p>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs sm:text-sm transition-colors"
              >
                <MessageCircle className="w-4 h-4 fill-current" />
                <span>{t.contactWhatsappBtn} · +55 62 94263-2021</span>
              </a>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <div className="flex items-center gap-2 text-slate-700 min-w-0">
                <Mail className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                <a
                  href={`mailto:${content.contactEmail}`}
                  className="hover:text-blue-600 font-medium truncate"
                >
                  {content.contactEmail}
                </a>
              </div>
              <div className="flex items-center gap-2 text-slate-700">
                <Phone className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-emerald-700 font-semibold"
                >
                  +55 62 94263-2021
                </a>
              </div>
              <div className="flex items-center gap-2 text-slate-700">
                <Instagram className="w-3.5 h-3.5 text-pink-600 shrink-0" />
                <a
                  href="https://instagram.com/camera3.tuca"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-pink-600 font-medium"
                >
                  @camera3.tuca
                </a>
              </div>
              <div className="flex items-center gap-2 text-slate-700">
                <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                <span>Goiânia - GO, Brasil</span>
              </div>
            </div>
          </div>

          <div className="md:col-span-7 bg-slate-50 p-5 sm:p-6 rounded-2xl border border-slate-200 flex flex-col justify-center">
            {formSent ? (
              <div className="py-6 text-center space-y-3">
                <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-slate-900 text-base">{t.contactThanksTitle}</h4>
                <p className="text-xs text-slate-600 max-w-sm mx-auto">{t.contactThanksDesc}</p>
                <div className="flex justify-center gap-3 pt-1">
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs"
                  >
                    <MessageCircle className="w-3.5 h-3.5 fill-current" />
                    <span>{t.contactWhatsappBtn}</span>
                  </a>
                  <button
                    onClick={() => {
                      setFormSent(false);
                      setFormData({ nome: '', email: '', telefone: '', mensagem: '' });
                    }}
                    className="text-xs text-slate-600 hover:underline font-semibold px-3 py-2 cursor-pointer"
                  >
                    {t.contactSendAnother}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleFormSubmit} className="space-y-3">
                <h3 className="font-bold text-slate-900 text-sm">{t.contactFormTitle}</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    required
                    value={formData.nome}
                    onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                    placeholder={t.contactNamePlaceholder}
                    className="w-full text-xs bg-white border border-slate-300 rounded-xl px-3 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder={t.contactEmailPlaceholder}
                    className="w-full text-xs bg-white border border-slate-300 rounded-xl px-3 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="tel"
                    value={formData.telefone}
                    onChange={(e) => setFormData({ ...formData, telefone: e.target.value })}
                    placeholder={t.contactPhonePlaceholder}
                    className="w-full text-xs bg-white border border-slate-300 rounded-xl px-3 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <textarea
                  rows={2}
                  required
                  value={formData.mensagem}
                  onChange={(e) => setFormData({ ...formData, mensagem: e.target.value })}
                  placeholder={t.contactMsgPlaceholder}
                  className="w-full text-xs bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition-colors shadow-sm cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{t.contactSendBtn}</span>
                  </button>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-colors shadow-sm"
                  >
                    <MessageCircle className="w-3.5 h-3.5 fill-current" />
                    <span>{t.contactWhatsappBtn}</span>
                  </a>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* SECTION 4B: Perguntas Frequentes (FAQ — Google AI Overviews & ChatGPT GEO) */}
      <section
        id="faq"
        className="py-10 sm:py-12 px-4 sm:px-6 bg-slate-900 text-white border-t border-slate-800"
      >
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-cyan-400">
                <HelpCircle className="w-3.5 h-3.5" />
                <span>{lang === 'pt' ? 'Perguntas Frequentes (FAQ)' : 'Frequently Asked Questions'}</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                {lang === 'pt'
                  ? 'Dúvidas comuns sobre os aplicativos ScienceBit'
                  : 'Common questions about ScienceBit Android apps'}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => openAiWithPrompt('')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-indigo-600 text-cyan-300 hover:text-white border border-slate-700 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Bot className="w-3.5 h-3.5" />
              <span>{lang === 'pt' ? 'Tirar outra dúvida com IA' : 'Ask another question via AI'}</span>
            </button>
          </div>

          <div className="space-y-2.5">
            {(lang === 'pt'
              ? [
                  {
                    q: 'O aplicativo Wall Street Scanner é gratuito?',
                    a: 'Sim. O Wall Street Scanner oferece acesso gratuito a 50 ativos norte-americanos sem anúncios e sem coleta de dados pessoais, com assinaturas opcionais no Google Play (Bronze, Prata e Ouro) para desbloquear até 100% dos mais de 250 ativos de NYSE e NASDAQ.',
                  },
                  {
                    q: 'Quais indicadores técnicos o Wall Street Scanner e o Monitor Bolsa de Valores (B3) utilizam?',
                    a: 'Os scanners quantitativos da ScienceBit combinam RSI/IFR (14 e 2), Estocástico Lento, Bandas de Bollinger, médias SMA/EMA, Triple Screen de Alexander Elder, Trend Template de Mark Minervini, retrações de Fibonacci (Golden Zone 61,8%) e simulador de risco.',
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
                    q: 'O Radar B3 já está disponível e qual a diferença para o Monitor B3?',
                    a: 'Sim! O RadarB3 já está disponível gratuitamente na Google Play Store (https://play.google.com/store/apps/details?id=com.sciencebit.radarb3). Enquanto o Monitor B3 é um scanner técnico para estudos de Swing Trade, o RadarB3 é focado na sua carteira da B3 (Ações, FIIs, BDRs e ETFs) e em alertas e boletins no WhatsApp: preço-alvo (teto e piso), oscilação intradia (±1% a ±5%), agenda de dividendos e taxas do Tesouro Direto — grátis até 5 ativos, com PRO Mensal (R$ 9,90/mês) ou Vitalício (R$ 39,90).',
                  },
                ]
              : [
                  {
                    q: 'Is Wall Street Scanner free to use?',
                    a: 'Yes. Wall Street Scanner offers free, ad-free access to 50 US stocks with zero personal data collection, plus optional Google Play subscriptions (Bronze, Silver & Gold) to unlock up to 100% of 250+ NYSE & NASDAQ stocks and ETFs.',
                  },
                  {
                    q: 'Which technical indicators are built into Wall Street Scanner & Monitor B3?',
                    a: 'ScienceBit quantitative scanners include RSI (14 & 2), Slow Stochastic, Bollinger Bands, SMA/EMA, Alexander Elder Triple Screen, Mark Minervini Trend Template, auto Fibonacci Golden Zone (61.8%), and a Trade Risk Simulator.',
                  },
                  {
                    q: 'Does Meu Dinheiro upload my bank statements to the cloud?',
                    a: 'No. Meu Dinheiro is 100% Offline-First: all budgets, credit cards, and imported OFX/CSV statements remain exclusively on your Android device with zero third-party cloud storage.',
                  },
                  {
                    q: 'Does Clima Pro ScienceBit include live Doppler rain radar?',
                    a: 'Yes. Clima Pro ScienceBit combines live Doppler rain radar, HD orbital satellite maps, severe storm alerts, 14-day outlooks, and shareable WhatsApp weather bulletins.',
                  },
                  {
                    q: 'Is Radar B3 available, and how is it different from Monitor B3?',
                    a: 'Yes! RadarB3 is available free on Google Play (https://play.google.com/store/apps/details?id=com.sciencebit.radarb3). While Monitor B3 is a technical Swing Trade scanner, RadarB3 is focused on your B3 portfolio (Stocks, FIIs, BDRs & ETFs) and WhatsApp alerts & closing bulletins — target price (ceiling/floor), intraday swings (±1% to ±5%), dividend calendar and Tesouro Direto rates (free up to 5 assets, plus PRO Monthly or Lifetime).',
                  },
                ]
            ).map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div
                  key={item.q}
                  className="rounded-2xl bg-slate-950/90 border border-slate-800 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    className="w-full px-4 py-3.5 text-left flex items-center justify-between gap-3 cursor-pointer hover:bg-slate-900/60 transition-colors"
                    aria-expanded={isOpen}
                  >
                    <span className="text-xs sm:text-sm font-bold text-white">{item.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                        isOpen ? 'rotate-180 text-cyan-400' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-4 pb-4 text-xs sm:text-sm text-slate-300 leading-relaxed border-t border-slate-800/70 pt-3">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-950 text-slate-400 py-7 px-4 sm:px-6 border-t border-slate-800 text-xs">
        <div className="max-w-7xl mx-auto space-y-5">
          {/* Direct Links to Each App Details Page on Google Play */}
          <div className="flex flex-wrap items-center justify-center md:justify-between gap-2 pb-4 border-b border-slate-800/80">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Google Play Store:
            </span>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {localizedApps.map((app) => (
                <a
                  key={app.id}
                  href={app.playUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-emerald-500/50 text-slate-200 hover:text-emerald-300 font-semibold transition-colors"
                >
                  <img
                    src={app.iconUrl}
                    alt={app.name}
                    referrerPolicy="no-referrer"
                    className="w-4 h-4 rounded object-cover"
                  />
                  <span>{app.name}</span>
                  <ExternalLink className="w-3 h-3 text-slate-500" />
                </a>
              ))}
            </div>
          </div>

          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
            <div className="flex flex-col sm:flex-row items-center gap-2.5">
              <ScienceBitLogo variant="dark" size="sm" showSubtitle={false} />
              <span className="hidden sm:inline text-slate-700">·</span>
              <p className="text-slate-400">{content.footerText}</p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 text-slate-400">
              <a
                href="https://play.google.com/store/apps/dev?id=7167093111467129927"
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-400 hover:text-emerald-300 font-semibold transition-colors"
              >
                Google Play Store
              </a>
              <span className="text-slate-700">·</span>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-400 hover:text-emerald-300 font-semibold transition-colors"
              >
                WhatsApp +55 62 94263-2021
              </a>
              <span className="text-slate-700">·</span>
              <a
                href="/llms.txt"
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-400 hover:text-cyan-300 transition-colors"
              >
                llms.txt
              </a>
              <span className="text-slate-700">·</span>
              <a
                href="/feed.xml"
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-400 hover:text-cyan-300 transition-colors"
              >
                RSS
              </a>
              <span className="text-slate-700">·</span>
              <a
                href="/politica-de-privacidade.html"
                onClick={(e) => {
                  if (onOpenPrivacy) {
                    e.preventDefault();
                    onOpenPrivacy();
                  }
                }}
                className="text-slate-300 hover:text-white underline underline-offset-4 transition-colors font-medium cursor-pointer"
              >
                {t.footerPrivacy}
              </a>
            </div>
          </div>
        </div>
      </footer>

      {/* Grounded Multilingual AI Assistant Widget (Gemini RAG) */}
      <AiAssistantWidget
        lang={lang}
        articles={articles}
        onOpenArticle={onOpenArticle}
        externalOpenSignal={aiOpenSignal}
        externalPrefill={aiPrefill}
      />

      {/* Interactive Lightbox Modal */}
      {lightboxData && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setLightboxData(null)}
        >
          <div
            className="bg-slate-900 border border-slate-800 rounded-3xl max-w-3xl w-full p-5 sm:p-6 space-y-4 shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <div className="text-xs text-emerald-400 font-semibold">
                  {t.lightboxTitle} ({lightboxData.currentIndex + 1} {t.lightboxOf}{' '}
                  {lightboxData.images.length})
                </div>
                <h4 className="text-lg font-bold text-white">{lightboxData.appTitle}</h4>
              </div>
              <button
                onClick={() => setLightboxData(null)}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative flex items-center justify-center bg-slate-950 rounded-2xl p-4 border border-slate-800 max-h-[68vh] overflow-hidden">
              <button
                onClick={() =>
                  setLightboxData((prev) =>
                    prev
                      ? {
                          ...prev,
                          currentIndex:
                            (prev.currentIndex - 1 + prev.images.length) % prev.images.length,
                        }
                      : null
                  )
                }
                className="absolute left-3 z-10 p-2.5 rounded-full bg-slate-900/90 hover:bg-slate-800 text-white border border-slate-700 shadow-lg cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <img
                src={lightboxData.images[lightboxData.currentIndex]}
                alt={lightboxData.appTitle}
                referrerPolicy="no-referrer"
                className="max-h-[62vh] w-auto object-contain rounded-xl shadow-2xl"
              />

              <button
                onClick={() =>
                  setLightboxData((prev) =>
                    prev
                      ? {
                          ...prev,
                          currentIndex: (prev.currentIndex + 1) % prev.images.length,
                        }
                      : null
                  )
                }
                className="absolute right-3 z-10 p-2.5 rounded-full bg-slate-900/90 hover:bg-slate-800 text-white border border-slate-700 shadow-lg cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex items-center gap-2 overflow-x-auto">
                {lightboxData.images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() =>
                      setLightboxData((prev) => (prev ? { ...prev, currentIndex: i } : null))
                    }
                    className={`w-12 h-12 rounded-lg overflow-hidden border-2 transition-all cursor-pointer shrink-0 ${
                      i === lightboxData.currentIndex
                        ? 'border-emerald-400 scale-105'
                        : 'border-slate-700 opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={img}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>

              <a
                href={lightboxData.playUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-md transition-colors"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{t.lightboxViewPlay}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
