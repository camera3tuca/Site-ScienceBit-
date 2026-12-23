import React, { useState } from 'react';
import { SiteContent } from '../types';
import { ScienceBitLogo } from './ScienceBitLogo';
import type { Article } from '../lib/articles';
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
  ZoomIn,
  Download,
  BookOpen,
  Calendar,
  ArrowRight,
  PenSquare,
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

const PLAY_STORE_APPS: PlayStoreAppDetail[] = [
  {
    id: 'climaradarpro',
    marketingId: 'clima',
    name: 'Clima & Radar PRO',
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
      '🌧️ *Clima & Radar PRO no Google Play!* Previsão hiperlocal, satélite HD, radar Doppler ao vivo e boletins para WhatsApp: https://play.google.com/store/apps/details?id=com.sciencebit.climaradarpro',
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
    id: 'wallstreetscanner',
    marketingId: 'wallstreet',
    name: 'Wall Street Scanner Pro',
    subtitle: 'Scanner Quantitativo S&P 500, Nasdaq 100 & Dow Jones',
    packageId: 'com.sciencebit.wallstreetscanner',
    category: 'Mercado EUA (US$)',
    playUrl: 'https://play.google.com/store/apps/details?id=com.sciencebit.wallstreetscanner',
    iconUrl: '/playstore/wallstreetscanner-icon.png',
    screenshots: [
      '/playstore/wallstreetscanner-screen-1.jpg',
      '/playstore/wallstreetscanner-screen-2.jpg',
      '/playstore/wallstreetscanner-screen-3.jpg',
      '/playstore/wallstreetscanner-screen-4.jpg',
    ],
    description:
      'Escaneamento quantitativo de mais de 250 ações e ETFs norte-americanos em tempo real com RSI(14), Triple Screen de Alexander Elder e zonas de Fibonacci.',
    highlights: [
      'Scanner automático de sobrevenda (RSI 14 e Estocástico)',
      'Estratégia Triple Screen de Alexander Elder',
      'Retração de Fibonacci Golden Zone e stops técnicos',
    ],
    whatsappShareText:
      '📈 *Wall Street Scanner Pro no Google Play!* Scanner quantitativo de +250 ações e ETFs dos EUA (S&P 500 e Nasdaq 100): https://play.google.com/store/apps/details?id=com.sciencebit.wallstreetscanner',
  },
  {
    id: 'monitorb3',
    marketingId: 'monitorb3',
    name: 'Monitor Bolsa de Valores',
    subtitle: 'Scanner B3, Análise Técnica & Sinais Quantitativos',
    packageId: 'com.sciencebit.monitorbolsadevaloresswingtrade',
    category: 'B3 · Ações Brasil',
    playUrl: 'https://play.google.com/store/apps/details?id=com.sciencebit.monitorbolsadevaloresswingtrade',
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
      'Modelos preditivos com inteligência artificial aplicada ao Swing Trade: probabilidades de repique, zonas de suporte/resistência e gestão de risco automatizada.',
    highlights: [
      'Algoritmos preditivos de reversão e força relativa',
      'Cálculo automatizado de Risco/Retorno e stops técnicos',
      'Monitoramento de volume atípico em modo escuro',
    ],
    whatsappShareText:
      '🤖 *Swing Trade AI no Google Play!* Modelos preditivos com IA, suportes, resistências e gestão de risco para traders: https://play.google.com/store/apps/details?id=com.sciencebit.swingtradeai',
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
  const [selectedAppId, setSelectedAppId] = useState<string>(PLAY_STORE_APPS[0].id);
  const [articleAppFilter, setArticleAppFilter] = useState<string>('all');
  const [visibleArticleCount, setVisibleArticleCount] = useState<number>(3);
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

  const activeApp =
    PLAY_STORE_APPS.find((a) => a.id === selectedAppId) || PLAY_STORE_APPS[0];

  const filteredArticles =
    articleAppFilter === 'all'
      ? articles
      : articles.filter((a) => a.appId === articleAppFilter);
  const visibleArticles = filteredArticles.slice(0, visibleArticleCount);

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

  const cleanWhatsappNumber = (content.contactWhatsapp || '5562999755774').replace(/\D/g, '');
  const whatsappUrl = `https://wa.me/${cleanWhatsappNumber}?text=${encodeURIComponent(
    `Olá Wilton! Vi os aplicativos da ScienceBit no site (${content.domainName || 'sciencebit.com.br'}) e no Google Play e gostaria de conversar.`
  )}`;

  return (
    <div
      id="site-live-preview-container"
      className={`mx-auto bg-white text-slate-900 transition-all duration-300 font-sans ${getContainerWidth()}`}
    >
      {/* Top Bar: Clean 3-Zone Contract with Official ScienceBit Logo */}
      <header className="sticky top-0 z-30 bg-slate-950/95 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-8">
          <a href="#" className="shrink-0" aria-label="ScienceBit Computer">
            <ScienceBitLogo variant="dark" size="sm" showSubtitle={true} />
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300">
            <a
              href="#google-play"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Apps Google Play
            </a>
            <a
              href="#artigos"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Artigos
            </a>
            <a
              href="#sobre"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Sobre &amp; Formação
            </a>
            <a
              href="#contato"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Contato
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm shadow-sm transition-colors whitespace-nowrap shrink-0"
            >
              <MessageCircle className="w-4 h-4 fill-current" />
              <span>Falar no WhatsApp</span>
            </a>
          </div>
        </div>
      </header>

      {/* Compact Hero Section */}
      <section className="relative overflow-hidden bg-slate-950 text-white py-8 sm:py-10 px-4 sm:px-6 border-b border-slate-800">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* Left Column */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-400 font-medium">
                <span>Wilton P. Soares Jr (Tuca)</span>
                <span aria-hidden="true">·</span>
                <span>Graduação UFG</span>
                <span aria-hidden="true">·</span>
                <span>Pós-Graduação EAD Senac</span>
                <span aria-hidden="true">·</span>
                <span>{content.domainName || 'sciencebit.com.br'}</span>
              </div>

              <h1
                className="text-2xl sm:text-4xl font-black tracking-tight text-white leading-tight max-w-2xl"
                style={{ textWrap: 'balance' } as React.CSSProperties}
              >
                {content.heroTitle}
              </h1>

              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl">
                {content.heroSubtitle}
              </p>
            </div>

            {/* Compact Strip of Official Google Play App Icons */}
            <div className="p-3 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
              <div className="text-[11px] font-semibold text-slate-400">
                Acesso rápido aos aplicativos oficiais publicados no Google Play:
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {PLAY_STORE_APPS.map((app) => (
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

          {/* Right Column: Compact Visual Showcase */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="relative h-full min-h-[220px] rounded-2xl overflow-hidden border border-slate-800 bg-slate-900 shadow-xl flex flex-col justify-end">
              <img
                src="/assets/images/sciencebit_playstore_hero_showcase_1796913807036.jpg"
                alt="Ecossistema de Aplicativos Android ScienceBit no Google Play"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/55 to-transparent" />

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
                      Conta Oficial Google Play Store
                    </div>
                    <div className="text-sm font-black text-white truncate">
                      ScienceBit Computer - Wilton P Soares Jr (Tuca)
                    </div>
                  </div>
                </div>
                <p className="text-xs text-slate-200 leading-relaxed">
                  Clima com Radar Doppler, finanças pessoais Offline-First e scanners quantitativos para B3 e Wall Street.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 1: Aplicativos Oficiais no Google Play (Compact Interactive Showcase) */}
      <section
        id="google-play"
        className="py-10 sm:py-12 px-4 sm:px-6 bg-slate-900 text-white border-b border-slate-800"
      >
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Header Row */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs font-semibold text-emerald-400">
                Google Play Store · ID: 7167093111467129927
              </div>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                Aplicativos Android Publicados no Google Play
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                onClick={() => onOpenMarketing?.('devpage')}
                className="inline-flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 font-bold text-xs px-3.5 py-2.5 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Megaphone className="w-3.5 h-3.5 text-emerald-400" />
                <span>QR Codes &amp; Kit Play Console</span>
              </button>

              <a
                href="https://play.google.com/store/apps/dev?id=7167093111467129927"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-md transition-colors whitespace-nowrap shrink-0"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Página do Desenvolvedor</span>
                <ExternalLink className="w-3.5 h-3.5 text-emerald-100" />
              </a>
            </div>
          </div>

          {/* Interactive App Selector Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
            {PLAY_STORE_APPS.map((app) => {
              const isSelected = app.id === activeApp.id;
              return (
                <button
                  key={app.id}
                  onClick={() => setSelectedAppId(app.id)}
                  className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-slate-950 border-emerald-500 ring-1 ring-emerald-500/40 shadow-md'
                      : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 hover:bg-slate-950'
                  }`}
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
              );
            })}
          </div>

          {/* Active App Spotlight Card (compact 2-column with 4 real clickable screenshots) */}
          <div className="bg-slate-950 rounded-2xl border border-slate-800 p-5 sm:p-6 shadow-xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* Left 5 cols: Active App Info */}
            <div className="lg:col-span-5 space-y-4">
              <div className="flex items-start gap-3.5">
                <img
                  src={activeApp.iconUrl}
                  alt={`Ícone oficial ${activeApp.name}`}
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
                  <span>Baixar no Google Play</span>
                </a>

                {activeApp.webUrl && (
                  <a
                    href={activeApp.webUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs px-3.5 py-2.5 rounded-xl transition-colors whitespace-nowrap shrink-0"
                  >
                    <TrendingUp className="w-3.5 h-3.5" />
                    <span>Versão Web</span>
                  </a>
                )}

                <a
                  href={`https://wa.me/?text=${encodeURIComponent(activeApp.whatsappShareText)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-emerald-300 border border-slate-700 font-semibold text-xs px-3 py-2.5 rounded-xl transition-colors whitespace-nowrap shrink-0"
                >
                  <MessageCircle className="w-3.5 h-3.5 fill-current" />
                  <span>Compartilhar</span>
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

            {/* Right 7 cols: 4 Real Screenshots from Play Store */}
            <div className="lg:col-span-7 space-y-2.5">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Capturas de tela reais do aplicativo (clique para ampliar):</span>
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
                  <span>Ampliar</span>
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
                    title={`Ampliar tela ${sIdx + 1} de ${activeApp.name}`}
                  >
                    <img
                      src={screenUrl}
                      alt={`${activeApp.name} - Tela ${sIdx + 1}`}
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

          {/* Slim Official Developer Banner & Asset Download Bar */}
          <div className="bg-slate-950 rounded-2xl p-4 sm:p-5 border border-slate-800 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
            <div className="lg:col-span-4 flex items-center gap-3">
              <div className="w-28 sm:w-32 aspect-[16/9] rounded-xl overflow-hidden border border-slate-800 shrink-0 bg-slate-900">
                <img
                  src="/cabecalho-desenvolvedor-4096x2304.jpg"
                  alt="Capa Oficial 4096x2304 ScienceBit Computer"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <img
                src="/icone-desenvolvedor-512x512.png"
                alt="Ícone Oficial Desenvolvedor ScienceBit 512x512"
                referrerPolicy="no-referrer"
                className="w-12 h-12 rounded-xl object-cover border border-emerald-500/50 shrink-0"
              />
            </div>

            <div className="lg:col-span-8 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-sm font-black text-white">
                  Página Oficial do Desenvolvedor · ScienceBit Computer
                </div>
                <p className="text-xs text-slate-400">
                  Verificação Google Play &amp; AdMob ativa em <code>sciencebit.com.br</code> (<code>app-ads.txt</code> e Privacidade).
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  onClick={() => onOpenMarketing?.('devpage')}
                  className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs px-3.5 py-2 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Kit Play Console</span>
                </button>
                <a
                  href="/icone-desenvolvedor-512x512.png"
                  download="sciencebit-icone-desenvolvedor-512x512.png"
                  className="inline-flex items-center gap-1 bg-slate-900 hover:bg-slate-800 text-emerald-300 border border-slate-700 font-semibold text-xs px-3 py-2 rounded-xl transition-colors whitespace-nowrap shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Ícone 512px</span>
                </a>
                <a
                  href="/cabecalho-desenvolvedor-4096x2304.jpg"
                  download="sciencebit-cabecalho-4096x2304.jpg"
                  className="inline-flex items-center gap-1 bg-slate-900 hover:bg-slate-800 text-blue-300 border border-slate-700 font-semibold text-xs px-3 py-2 rounded-xl transition-colors whitespace-nowrap shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Capa 4K</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 1.5: Novidades & Artigos SEO dos Apps (Compact Hub) */}
      <section
        id="artigos"
        className="py-9 sm:py-11 px-4 sm:px-6 bg-white border-b border-slate-200"
      >
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs font-bold text-blue-600">
                Novidades, Guias &amp; Divulgação SEO
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                Artigos &amp; Conteúdos dos Apps
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {articles.length > 1 && (
                <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200">
                  <button
                    onClick={() => {
                      setArticleAppFilter('all');
                      setVisibleArticleCount(3);
                    }}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      articleAppFilter === 'all'
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Todos
                  </button>
                  {PLAY_STORE_APPS.filter((app) =>
                    articles.some((a) => a.appId === app.id)
                  ).map((app) => (
                    <button
                      key={app.id}
                      onClick={() => {
                        setArticleAppFilter(app.id);
                        setVisibleArticleCount(3);
                      }}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        articleAppFilter === app.id
                          ? 'bg-blue-600 text-white'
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
                  <span>Publicar com IA</span>
                </button>
              )}
            </div>
          </div>

          {articlesLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-56 rounded-2xl bg-slate-100 border border-slate-200 animate-pulse"
                />
              ))}
            </div>
          ) : visibleArticles.length === 0 ? (
            <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Central de Artigos pronta para publicar
                  </h3>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Use o Estúdio de IA para gerar guias de SEO, atualizações dos apps e mensagens prontas para WhatsApp e Instagram em um clique.
                  </p>
                </div>
              </div>
              {onOpenContentStudio && (
                <button
                  onClick={onOpenContentStudio}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Gerar &amp; Publicar Artigo</span>
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {visibleArticles.map((art) => (
                  <article
                    key={art.id}
                    className="group bg-slate-50 rounded-2xl border border-slate-200 hover:border-blue-400 overflow-hidden flex flex-col justify-between transition-all"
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
                            {new Date(art.createdAtMs).toLocaleDateString('pt-BR')}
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

                    <div className="px-4 py-3 border-t border-slate-200/80 flex items-center justify-between gap-2 bg-white">
                      <button
                        type="button"
                        onClick={() => onOpenArticle?.(art)}
                        className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-700 cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <span>Ler artigo</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>

                      <div className="flex items-center gap-3 shrink-0">
                        <a
                          href={art.appPlayUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-700 hover:text-blue-600 whitespace-nowrap shrink-0"
                          title={`Instalar ${art.appName} no Google Play`}
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>Google Play</span>
                        </a>

                        <a
                          href={`https://wa.me/?text=${encodeURIComponent(
                            `${art.whatsappCopy || art.title}\n\nLeia completo: ${
                              typeof window !== 'undefined' ? window.location.origin : 'https://sciencebit.com.br'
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

              {filteredArticles.length > 3 && (
                <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                  {visibleArticleCount < filteredArticles.length && (
                    <button
                      onClick={() => setVisibleArticleCount((prev) => prev + 9)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition-colors cursor-pointer"
                    >
                      <span>
                        Carregar mais artigos ({visibleArticles.length} de {filteredArticles.length})
                      </span>
                    </button>
                  )}
                  {visibleArticleCount > 3 && (
                    <button
                      onClick={() => setVisibleArticleCount(3)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs transition-colors cursor-pointer"
                    >
                      <span>Mostrar menos</span>
                    </button>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* SECTION 2: Sobre, Especialidades & Formação (Unified Compact Section) */}
      <section
        id="sobre"
        className="py-10 sm:py-12 px-4 sm:px-6 bg-slate-50 border-b border-slate-200"
      >
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 7 cols: Bio + 3 Compact Engineering Pillars */}
          <div className="lg:col-span-7 space-y-5">
            <div className="space-y-2">
              <div className="text-xs font-bold text-blue-600">
                Formação Acadêmica &amp; Engenharia de Software
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                {content.aboutTitle}
              </h2>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                {content.aboutDescription}
              </p>
            </div>

            {/* Compact 3-Column Specialties */}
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
                  <span>Ver Guia de Hospedagem Google Cloud</span>
                </button>
              </div>
            )}
          </div>

          {/* Right 5 cols: Compact Developer Profile Card */}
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
                <div className="text-[11px] text-slate-500">Graduação</div>
                <div className="font-bold text-slate-900">Univ. Federal de Goiás (UFG)</div>
              </div>
              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                <div className="text-[11px] text-slate-500">Pós-Graduação</div>
                <div className="font-bold text-slate-900">EAD Senac</div>
              </div>
              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                <div className="text-[11px] text-slate-500">WhatsApp Direto</div>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-emerald-700 hover:underline"
                >
                  +55 (62) 99975-5774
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

      {/* SECTION 3: Compact Contato & WhatsApp */}
      <section id="contato" className="py-10 sm:py-12 px-4 sm:px-6 bg-white">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
          {/* Left 5 cols: Direct WhatsApp + Contact Channels */}
          <div className="md:col-span-5 flex flex-col justify-between gap-3">
            <div className="p-5 bg-emerald-950 text-white rounded-2xl border border-emerald-800 space-y-3 shadow-md">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-300 shrink-0">
                  <MessageCircle className="w-5 h-5 fill-current" />
                </div>
                <div>
                  <div className="text-[11px] font-semibold text-emerald-300">
                    Atendimento Direto
                  </div>
                  <h2 className="font-black text-base text-white">WhatsApp ScienceBit</h2>
                </div>
              </div>
              <p className="text-xs text-emerald-100/90 leading-relaxed">
                Dúvidas sobre os aplicativos do Google Play, sugestões ou projetos sob medida? Fale direto com Wilton Soares Jr.
              </p>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs sm:text-sm transition-colors"
              >
                <MessageCircle className="w-4 h-4 fill-current" />
                <span>Chamar no WhatsApp · (62) 99975-5774</span>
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
                  (62) 99975-5774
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

          {/* Right 7 cols: Compact Contact Form */}
          <div className="md:col-span-7 bg-slate-50 p-5 sm:p-6 rounded-2xl border border-slate-200 flex flex-col justify-center">
            {formSent ? (
              <div className="py-6 text-center space-y-3">
                <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-slate-900 text-base">Mensagem Recebida!</h4>
                <p className="text-xs text-slate-600 max-w-sm mx-auto">
                  Obrigado pelo contato. Se preferir resposta imediata, abra uma conversa no WhatsApp.
                </p>
                <div className="flex justify-center gap-3 pt-1">
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs"
                  >
                    <MessageCircle className="w-3.5 h-3.5 fill-current" />
                    <span>Abrir WhatsApp</span>
                  </a>
                  <button
                    onClick={() => {
                      setFormSent(false);
                      setFormData({ nome: '', email: '', telefone: '', mensagem: '' });
                    }}
                    className="text-xs text-slate-600 hover:underline font-semibold px-3 py-2 cursor-pointer"
                  >
                    Enviar outra
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleFormSubmit} className="space-y-3">
                <h3 className="font-bold text-slate-900 text-sm">
                  Envie uma Mensagem Rápida
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    required
                    value={formData.nome}
                    onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                    placeholder="Seu Nome *"
                    className="w-full text-xs bg-white border border-slate-300 rounded-xl px-3 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="Seu E-mail *"
                    className="w-full text-xs bg-white border border-slate-300 rounded-xl px-3 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="tel"
                    value={formData.telefone}
                    onChange={(e) => setFormData({ ...formData, telefone: e.target.value })}
                    placeholder="WhatsApp / Telefone"
                    className="w-full text-xs bg-white border border-slate-300 rounded-xl px-3 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <textarea
                  rows={2}
                  required
                  value={formData.mensagem}
                  onChange={(e) => setFormData({ ...formData, mensagem: e.target.value })}
                  placeholder="Como podemos ajudar com nossos aplicativos ou projetos? *"
                  className="w-full text-xs bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition-colors shadow-sm cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Enviar Mensagem</span>
                  </button>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-colors shadow-sm"
                  >
                    <MessageCircle className="w-3.5 h-3.5 fill-current" />
                    <span>Chamar no WhatsApp</span>
                  </a>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Quiet Compact Footer */}
      <footer className="bg-slate-950 text-slate-400 py-6 px-4 sm:px-6 border-t border-slate-800 text-xs">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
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
              WhatsApp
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
              Política de Privacidade
            </a>
          </div>
        </div>
      </footer>

      {/* Interactive Lightbox Modal for App Screenshots */}
      {lightboxData && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setLightboxData(null)}
        >
          <div
            className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full p-5 sm:p-6 space-y-4 shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <div className="text-xs text-emerald-400 font-semibold">
                  Captura de Tela Oficial Google Play ({lightboxData.currentIndex + 1} de{' '}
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
                title="Tela anterior"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <img
                src={lightboxData.images[lightboxData.currentIndex]}
                alt={`${lightboxData.appTitle} tela ampliada`}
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
                title="Próxima tela"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex items-center gap-2">
                {lightboxData.images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() =>
                      setLightboxData((prev) => (prev ? { ...prev, currentIndex: i } : null))
                    }
                    className={`w-10 h-14 rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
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
                <span>Ver no Google Play</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
