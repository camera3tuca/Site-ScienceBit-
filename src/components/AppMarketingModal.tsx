import React, { useState } from 'react';
import { 
  X, 
  Share2, 
  QrCode, 
  Copy, 
  Check, 
  ExternalLink, 
  Play, 
  Sparkles, 
  Megaphone, 
  Users, 
  TrendingUp, 
  Search, 
  MessageCircle, 
  Linkedin, 
  Award,
  CloudSun,
  Coins,
  BarChart2,
  Download,
  Image as ImageIcon,
  FileText,
  CheckCircle2
} from 'lucide-react';

interface AppMarketingModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialAppId?: string;
}

interface AppInfo {
  id: string;
  name: string;
  packageId: string;
  category: string;
  icon: React.ElementType;
  iconUrl: string;
  color: string;
  bgGradient: string;
  playUrl: string;
  tagline: string;
  description: string;
  whatsappMessage: string;
  linkedinPost: string;
  communityPost: string;
  asoKeywords: string[];
  recommendedTitle: string;
  shortDescIdea: string;
  fullPlayStoreDescription: string;
}

const DEV_PROMO_TEXTS = [
  {
    id: 'promo-1',
    label: 'Opção 1 • Completa & Alta Conversão (Recomendada)',
    text: 'Apps Android de inteligência financeira para B3 e Wall Street (Swing Trade e IA), controle financeiro 100% seguro e radar Doppler ao vivo.',
  },
  {
    id: 'promo-2',
    label: 'Opção 2 • Foco Técnico (Scanners, IA, Finanças & Clima)',
    text: 'Scanners quantitativos B3 e NYSE/NASDAQ, modelos de Swing Trade com IA, finanças pessoais Offline-First e meteorologia com Radar Doppler.',
  },
  {
    id: 'promo-3',
    label: 'Opção 3 • Institucional & Credibilidade Acadêmica',
    text: 'Soluções Android em inteligência financeira (B3 e Wall Street), gestão de gastos e radar climático Doppler por Wilton P. Soares Jr (UFG).',
  },
];

const DEV_NAME_OPTIONS = [
  {
    id: 'name-1',
    label: 'Opção 1 • Nome Oficial + Autor (45 caracteres)',
    text: 'ScienceBit Computer - Wilton P Soares Jr',
  },
  {
    id: 'name-2',
    label: 'Opção 2 • Marca + Especialidades (46 caracteres)',
    text: 'ScienceBit Computer • Finanças, B3 & Clima',
  },
  {
    id: 'name-3',
    label: 'Opção 3 • Nome Completo Atual (47 caracteres)',
    text: 'Science Bit Computer - Wilton P Soares Jr (Tuca)',
  },
];

export const AppMarketingModal: React.FC<AppMarketingModalProps> = ({
  isOpen,
  onClose,
  initialAppId = 'clima'
}) => {
  const [selectedAppId, setSelectedAppId] = useState<string>(
    initialAppId === 'devpage' ? 'clima' : initialAppId
  );
  const [copiedType, setCopiedType] = useState<string | null>(null);
  const [downloadingFile, setDownloadingFile] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'devpage' | 'share' | 'copywriting' | 'aso' | 'testers'>(
    initialAppId === 'devpage' ? 'devpage' : 'devpage'
  );

  if (!isOpen) return null;

  const apps: AppInfo[] = [
    {
      id: 'clima',
      name: 'Clima Pro ScienceBit',
      packageId: 'com.sciencebit.climaradarpro',
      category: 'Clima & Meteorologia',
      icon: CloudSun,
      iconUrl: '/playstore/climaradarpro-icon.png',
      color: 'text-sky-400',
      bgGradient: 'from-sky-500 to-blue-600',
      playUrl: 'https://play.google.com/store/apps/details?id=com.sciencebit.climaradarpro',
      tagline: 'Central meteorológica com Radar Doppler, mapas de satélite HD e boletins para WhatsApp',
      description: 'Acompanhe a previsão do tempo com precisão hiperlocal, mapas de satélite em alta definição, radar Doppler de chuva ao vivo, alertas de tempestade e gere boletins prontos para compartilhar no WhatsApp.',
      whatsappMessage: '🌧️ *Clima Pro ScienceBit no Google Play!*\n\nAcompanhe a previsão do tempo hiperlocal, mapas de satélite em alta definição, radar Doppler de chuva ao vivo e alertas inteligentes antes das tempestades chegarem. Gere também boletins prontos para o WhatsApp!\n\n📲 *Baixe grátis no Google Play:*\nhttps://play.google.com/store/apps/details?id=com.sciencebit.climaradarpro',
      linkedinPost: '🚀 Apresento o aplicativo **Clima Pro ScienceBit**, disponível na Google Play Store!\n\nDesenvolvido pela ScienceBit Computer, o app entrega previsão hiperlocal, mapas de satélite em alta definição, radar Doppler de chuva ao vivo, gráficos detalhados de temperatura/umidade/vento/pressão e gerador de boletins climáticos para WhatsApp.\n\nConfira na Play Store: https://play.google.com/store/apps/details?id=com.sciencebit.climaradarpro\n\n#Android #GooglePlay #SoftwareEngineering #Meteorologia #RadarDoppler #ScienceBit',
      communityPost: 'Fala pessoal! Desenvolvi um app Android completo de previsão do tempo com radar Doppler ao vivo, satélite HD e gerador de boletins para WhatsApp (Clima Pro ScienceBit).\n\nQuem puder testar e avaliar na Play Store: https://play.google.com/store/apps/details?id=com.sciencebit.climaradarpro',
      asoKeywords: ['radar meteorologico tempo', 'previsao do tempo chuva', 'radar de chuva brasil', 'alerta tempestade', 'satelite meteorologico', 'radar doppler'],
      recommendedTitle: 'Clima Pro ScienceBit: Chuva Ao Vivo',
      shortDescIdea: 'Radar Doppler de chuva ao vivo, satélite HD, alertas e boletins para WhatsApp.',
      fullPlayStoreDescription: `Clima Pro ScienceBit é a sua central meteorológica completa no Android, desenvolvida pela ScienceBit Computer para entregar previsão do tempo hiperlocal, radar Doppler em tempo real e alertas antecipados de tempestades.

🌧️ PRINCIPAIS RECURSOS:
• Radar Doppler de Chuva Ao Vivo: acompanhe o deslocamento de nuvens carregadas, células de tempestade e intensidade de precipitação em tempo real no mapa interativo.
• Mapas de Satélite em Alta Definição (HD): visualização infravermelha e cobertura de nuvens atualizada sobre todo o território brasileiro e América do Sul.
• Alertas Inteligentes de Tempestade: saiba com antecedência sobre mudanças bruscas de tempo, rajadas de vento forte, risco de granizo e frentes frias.
• Gerador de Boletins para WhatsApp: crie relatórios meteorológicos completos e formatados em 1 clique para enviar para sua família, equipe de campo, agronegócio ou grupos no WhatsApp.
• Painel Técnico Completo: gráficos horários e diários de temperatura, sensação térmica, umidade relativa do ar, velocidade e direção do vento, pressão atmosférica (hPa) e Índice UV.

⚡ LEVE, RÁPIDO E PRECISO:
Projetado com interface em modo escuro de alto contraste para leitura clara sob qualquer condição de iluminação. Ideal para o dia a dia urbano, viagens, agricultura, aviação, pesca e atividades ao ar livre.

🔒 PRIVACIDADE E SEGURANÇA:
Desenvolvido por ScienceBit Computer (sciencebit.com.br). Seus dados de localização são utilizados exclusivamente para exibir a previsão meteorológica local com precisão.`
    },
    {
      id: 'dinheiro',
      name: 'Meu Dinheiro',
      packageId: 'com.sciencebit.meudinheiro',
      category: 'Finanças Pessoais',
      icon: Coins,
      iconUrl: '/playstore/meudinheiro-icon.png',
      color: 'text-amber-400',
      bgGradient: 'from-amber-500 to-emerald-600',
      playUrl: 'https://play.google.com/store/apps/details?id=com.sciencebit.meudinheiro',
      tagline: 'Controle financeiro pessoal Offline-First, cartões, metas e importação OFX/CSV',
      description: 'Controle financeiro pessoal 100% privado (salvo no seu aparelho). Gestão de receitas/despesas, cartões de crédito e faturas, alertas de contas a vencer em 7 dias, metas de economia e importação OFX/CSV de qualquer banco.',
      whatsappMessage: '💰 *Quer organizar suas finanças com privacidade total?*\n\nConheça o aplicativo *Meu Dinheiro* no Google Play! Controle receitas, despesas, cartões de crédito, contas a vencer, metas de economia e importe extratos OFX/CSV (Nubank, Itaú, Bradesco, Inter, BB) com 100% de segurança no seu celular.\n\n📲 *Instale no Google Play:*\nhttps://play.google.com/store/apps/details?id=com.sciencebit.meudinheiro',
      linkedinPost: '💡 Apresento o aplicativo **Meu Dinheiro**, desenvolvido pela ScienceBit Computer e disponível no Google Play!\n\nCom arquitetura Offline-First (privacidade total para o usuário), o app oferece painel inteligente de patrimônio, gestão de cartões e faturas, alertas de contas a vencer, metas de poupança e importação automatizada de extratos OFX e CSV.\n\nConfira no Google Play: https://play.google.com/store/apps/details?id=com.sciencebit.meudinheiro\n\n#FinançasPessoais #GooglePlay #Android #ControleFinanceiro #ScienceBit',
      communityPost: 'Criei um app Android de controle financeiro pessoal 100% focado em privacidade (Offline-First, sem vender seus dados): "Meu Dinheiro". Tem controle de cartões, metas e importa OFX/CSV do Nubank, Itaú, Inter, BB, etc.\n\nLink no Google Play: https://play.google.com/store/apps/details?id=com.sciencebit.meudinheiro',
      asoKeywords: ['controle financeiro pessoal', 'gerenciador de gastos offline', 'importar extrato ofx csv', 'controle cartao de credito', 'meu dinheiro app', 'orcamento mensal'],
      recommendedTitle: 'Meu Dinheiro: Gastos e Finanças',
      shortDescIdea: 'Controle financeiro 100% seguro, cartões, metas e importação de extratos OFX/CSV.',
      fullPlayStoreDescription: `Meu Dinheiro é o aplicativo definitivo de controle financeiro pessoal para quem busca organização completa, rapidez e 100% de privacidade (arquitetura Offline-First: seus dados financeiros ficam salvos exclusivamente no seu dispositivo).

💰 PRINCIPAIS FUNCIONALIDADES:
• Painel Geral Inteligente: acompanhe receitas, despesas, saldo do mês e evolução do seu patrimônio líquido com gráficos claros por categoria.
• Gestão de Cartões de Crédito e Faturas: controle limites disponíveis, compras parceladas, datas de fechamento e vencimento de todos os seus cartões.
• Radar de Contas a Vencer (Próximos 7 Dias): nunca mais pague juros por atraso. Visualize compromissos próximos e dê baixa rápida em 1 clique.
• Importação Automática de Extratos (OFX e CSV): importe facilmente arquivos dos principais bancos (Nubank, Itaú, Bradesco, Banco Inter, Santander, Caixa e Banco do Brasil).
• Metas de Economia e Orçamento Mensal: defina tetos de gastos por categoria e acompanhe o progresso das suas reservas financeiras.

🔒 PRIVACIDADE TOTAL (OFFLINE-FIRST):
Ao contrário de outros aplicativos financeiros, o Meu Dinheiro não exige senhas bancárias e não envia suas movimentações para servidores externos. Você tem controle absoluto e backup local dos seus dados.

Desenvolvido por ScienceBit Computer (sciencebit.com.br).`
    },
    {
      id: 'wallstreet',
      name: 'Wall Street Scanner',
      packageId: 'com.sciencebit.wallstreetscanner',
      category: 'NYSE & NASDAQ (US$)',
      icon: TrendingUp,
      iconUrl: '/playstore/wallstreetscanner-icon.png',
      color: 'text-purple-400',
      bgGradient: 'from-purple-600 to-indigo-600',
      playUrl: 'https://play.google.com/store/apps/details?id=com.sciencebit.wallstreetscanner',
      tagline: 'Real-time US stock scanner (S&P 500 & Nasdaq) — 50 stocks free, ad-free, 5 languages',
      description: 'Terminal quantitativo sem anúncios para +250 ações e ETFs dos EUA (S&P 500, Nasdaq 100, Dow Jones e Russell 2000). Comece grátis com 50 ativos ou desbloqueie até 100% de Wall Street nos planos Bronze, Prata e Ouro.',
      whatsappMessage: '📈 *Wall Street Scanner (NYSE & NASDAQ) no Google Play!*\n\nComece grátis com 50 ações dos EUA (sem anúncios) e monitore S&P 500, Nasdaq 100 e Dow Jones em tempo real: RSI(14), Triple Screen de Elder, Mark Minervini e Fibonacci 61,8%. Planos Bronze, Prata e Ouro disponíveis.\n\n📲 *Baixe no Google Play:*\nhttps://play.google.com/store/apps/details?id=com.sciencebit.wallstreetscanner',
      linkedinPost: '📊 Atualização v2.0 do **Wall Street Scanner**, disponível no Google Play!\n\nAgora com Acesso Grátis para 50 ativos americanos (100% sem anúncios e sem coleta de dados) e planos Bronze, Prata e Ouro para liberar +250 ações e ETFs do S&P 500, Nasdaq 100, Dow Jones e Russell 2000, com RSI(14), Triple Screen de Alexander Elder, Trend Template de Mark Minervini e Fibonacci Golden Zone — em 5 idiomas.\n\nGoogle Play: https://play.google.com/store/apps/details?id=com.sciencebit.wallstreetscanner\n\n#WallStreet #NYSE #NASDAQ #SwingTrade #QuantitativeAnalysis #GooglePlay #ScienceBit',
      communityPost: 'For anyone tracking US equities (S&P 500 & Nasdaq 100): Wall Street Scanner v2.0 is live on Google Play — ad-free, zero data collection, 50 US stocks free to start, with RSI(14), Elder Triple Screen, Minervini Trend Template & auto Fibonacci 61.8%.\n\nGoogle Play: https://play.google.com/store/apps/details?id=com.sciencebit.wallstreetscanner',
      asoKeywords: ['us stock oversold scanner', 'sp500 nasdaq stock screener', 'swing trade wall street', 'elder triple screen app', 'minervini trend template', 'fibonacci stock scanner', 'scanner acoes eua'],
      recommendedTitle: 'Wall Street Scanner: US Stocks',
      shortDescIdea: 'Ad-free US stock scanner: 50 stocks free, RSI(14), Elder, Minervini & Fibonacci.',
      fullPlayStoreDescription: `Wall Street Scanner is an ad-free, privacy-first quantitative market scanner built by ScienceBit Computer for real-time technical analysis of 250+ US stocks and ETFs across the S&P 500, Nasdaq 100, Dow Jones, and Russell 2000.

🚀 START FREE & SCALE FLEXIBLY (GOOGLE PLAY PLANS):
• Free Access: Scan 50 leading US stocks and ETFs with zero ads.
• Bronze Plan: Unlock 1/3 of all Wall Street assets.
• Silver Plan: Unlock 2/3 of all Wall Street assets.
• Gold Plan: Unlock 100% of Wall Street coverage (250+ US stocks & ETFs).

📈 INSTITUTIONAL TECHNICAL & QUANTITATIVE TOOLS:
• Automated Oversold Scanner: Spot statistically stretched US equities using RSI(14), Slow Stochastic (14, 3), Bollinger Bands, MACD, and EMA 9/21/50/200 alignment.
• Dr. Alexander Elder's Triple Screen System: Multi-timeframe alignment combining Weekly Tide (EMA), Daily Wave oscillators, and technical breakout triggers.
• Mark Minervini Trend Template: Automated Stage 2 uptrend checklist verifying moving average alignment and relative strength.
• Automatic Fibonacci Golden Zone (38.2%, 50%, 61.8%): Instant support mapping plus Hammer & Pinbar candlestick confirmation alerts.
• Integrated Trade Risk Simulator: Visualize technical entry zones, stop-loss levels, EMA 21 targets, and Risk/Reward payoff ratios.
• Real-Time Wall Street News & Sentiment: Track corporate catalysts and market sentiment feeds.

🌐 BUILT FOR GLOBAL TRADERS:
• Ultra-fast Dark Terminal UI optimized for phones and tablets.
• Seamless 5-language support: English, Portuguese, Spanish, French, and German.
• Privacy-First: Zero ads, zero data collection, and zero third-party data sharing.

⚠️ DISCLAIMER: Wall Street Scanner is strictly an educational and analytical tool designed to assist with technical market research. It does not provide personalized investment advice, brokerage services, or guarantee financial returns. Always manage risk responsibly.`
    },
    {
      id: 'monitorb3',
      name: 'Monitor Bolsa de Valores',
      packageId: 'com.sciencebit.monitorbolsadevaloresswingtrade',
      category: 'Ações B3 & Swing Trade',
      icon: BarChart2,
      iconUrl: '/playstore/monitorb3-icon.png',
      color: 'text-cyan-400',
      bgGradient: 'from-blue-600 to-cyan-500',
      playUrl: 'https://play.google.com/store/apps/details?id=com.sciencebit.monitorbolsadevaloresswingtrade',
      tagline: 'Scanner B3 em tempo real, IFR/RSI, Bollinger, Elder, Minervini e IA preditiva',
      description: 'Ferramenta analítica para a bolsa brasileira (B3): scanner de ações em sobrevenda, IFR/RSI (14 e 2 períodos), Bandas de Bollinger, filtros de Alexander Elder e Mark Minervini, sentimento de notícias e IA.',
      whatsappMessage: '📊 *Monitor Bolsa de Valores (B3 & Swing Trade) no Google Play!*\n\nIdentifique ações em sobrevenda e oportunidades na B3 em tempo real com IFR/RSI, Bandas de Bollinger, estratégias de Alexander Elder e Mark Minervini e modelos preditivos com IA.\n\n📲 *Acesse no Google Play:*\nhttps://play.google.com/store/apps/details?id=com.sciencebit.monitorbolsadevaloresswingtrade',
      linkedinPost: '🏛️ Apresento o **Monitor Bolsa de Valores**, aplicativo Android desenvolvido pela ScienceBit Computer para análise técnica e quantitativa de ativos da B3!\n\nConta com scanner de sobrevenda em tempo real, indicadores IFR/RSI (14 e 2 períodos), Bandas de Bollinger, filtros estratégicos de Alexander Elder e Mark Minervini, além de análise de sentimento de notícias.\n\nVeja no Google Play: https://play.google.com/store/apps/details?id=com.sciencebit.monitorbolsadevaloresswingtrade\n\n#B3 #Ibovespa #SwingTrade #MercadoFinanceiro #DataAnalytics #GooglePlay',
      communityPost: 'Pessoal, publiquei o app "Monitor Bolsa de Valores" na Google Play Store para quem acompanha a B3. Tem scanner de sobrevenda (IFR 14 e 2), Bandas de Bollinger, filtros de Elder e Minervini e radar de notícias.\n\nLink no Play Store: https://play.google.com/store/apps/details?id=com.sciencebit.monitorbolsadevaloresswingtrade',
      asoKeywords: ['monitor bolsa de valores b3', 'scanner acoes b3 swing trade', 'ifr rsi bollinger b3', 'alexander elder minervini', 'ibovespa tempo real', 'analise tecnica acoes'],
      recommendedTitle: 'Monitor Bolsa de Valores: B3',
      shortDescIdea: 'Scanner de quedas na B3, análise técnica (RSI, Bollinger, Elder) e swing trade.',
      fullPlayStoreDescription: `Monitor Bolsa de Valores (B3 & Swing Trade) é a ferramenta de apoio analítico e educacional desenvolvida pela ScienceBit Computer para investidores e traders do mercado brasileiro.

📊 RECURSOS DE ANÁLISE TÉCNICA E QUANTITATIVA:
• Scanner de Quedas e Sobrevenda na B3: varredura automática das ações do Ibovespa, Small Caps e FIIs para localizar ativos esticados ou em regiões de suporte técnico.
• Indicadores Clássicos em Tempo Real: IFR/RSI (14 períodos e IFR2 de curto prazo), Bandas de Bollinger, Médias Móveis (SMA/EMA) e variação de volume financeiro.
• Filtros Estratégicos Consagrados: aplicação prática do sistema Triple Screen de Alexander Elder e do Template de Tendência de Mark Minervini.
• Radar de Notícias e Sentimento de Mercado: acompanhe os fatos relevantes e o termômetro quantitativo de cada ativo listado na B3.
• Modelos Preditivos de Suporte e Resistência: cálculo automatizado de zonas de repique e gestão de risco para operações de Swing Trade.

⚠️ AVISO LEGAL: Aplicativo de finalidade informativa, estatística e educacional. Não realiza recomendações de investimento.`
    },
    {
      id: 'swingtradeai',
      name: 'Swing Trade AI',
      packageId: 'com.sciencebit.swingtradeai',
      category: 'IA & Análise Preditiva',
      icon: Sparkles,
      iconUrl: '/playstore/swingtradeai-icon.png',
      color: 'text-emerald-400',
      bgGradient: 'from-emerald-600 to-teal-600',
      playUrl: 'https://play.google.com/store/apps/details?id=com.sciencebit.swingtradeai',
      tagline: 'Inteligência artificial e probabilidades quantitativas para operações de Swing Trade',
      description: 'Estimativas probabilísticas de suporte, resistência, probabilidade de reversão, stops técnicos automatizados e análise quantitativa para traders.',
      whatsappMessage: '🤖 *Swing Trade AI no Google Play!*\n\nAplicativo com modelos preditivos e inteligência quantitativa para Swing Trade: estimativas de suporte, resistência, probabilidade de reversão e gestão de risco automatizada.\n\n📲 *Baixe no Google Play:*\nhttps://play.google.com/store/apps/details?id=com.sciencebit.swingtradeai',
      linkedinPost: '🤖 Lançamento no Google Play: **Swing Trade AI**, desenvolvido pela ScienceBit Computer!\n\nUma ferramenta focada em modelos preditivos, cálculo automatizado de suportes, resistências, probabilidades de repique e gestão disciplinada de risco para operações de Swing Trade.\n\nConfira no Google Play: https://play.google.com/store/apps/details?id=com.sciencebit.swingtradeai\n\n#SwingTrade #AI #QuantitativeFinance #Android #GooglePlay #ScienceBit',
      communityPost: 'Desenvolvi o app "Swing Trade AI" no Google Play, focado em análise quantitativa, cálculo de suporte/resistência e gestão de risco para swing trade.\n\nLink direto: https://play.google.com/store/apps/details?id=com.sciencebit.swingtradeai',
      asoKeywords: ['swing trade ai', 'inteligencia artificial bolsa', 'sinais quantitativos acoes', 'suporte e resistencia app', 'calculadora swing trade', 'gestao de risco trader'],
      recommendedTitle: 'Swing Trade AI: Análise & Risco',
      shortDescIdea: 'Modelos preditivos com IA, suportes, resistências e gestão de risco para Swing Trade.',
      fullPlayStoreDescription: `Swing Trade AI une análise técnica quantitativa e modelos estatísticos preditivos para auxiliar traders e investidores na tomada de decisão disciplinada.

🤖 PRINCIPAIS RECURSOS DO SWING TRADE AI:
• Probabilidades Quantitativas de Reversão: algoritmos que avaliam força relativa, exaustão de movimento e zonas de repique estatístico.
• Cálculo Automatizado de Risco/Retorno: definição clara de pontos de suporte, resistência, alvos parciais e stop técnico baseado em volatilidade (ATR).
• Monitoramento de Volume e Fluxo Atípico: destaque para ativos com aceleração anormal de volume frente à média histórica.
• Interface Dark Mode Ergonômica: consulta instantânea de indicadores técnicos com leitura limpa e objetiva no celular.

Desenvolvido por ScienceBit Computer (sciencebit.com.br). Ferramenta analítica e educacional de apoio ao investidor.`
    }
  ];

  const currentApp = apps.find((a) => a.id === selectedAppId) || apps[0];
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(currentApp.playUrl)}&bgcolor=ffffff&color=0f172a&margin=10`;

  const copyToClipboard = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    setCopiedType(type);
    setTimeout(() => setCopiedType(null), 2500);
  };

  const handleDownloadFile = async (url: string, filename: string) => {
    setDownloadingFile(filename);
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => window.URL.revokeObjectURL(blobUrl), 1500);
    } catch {
      window.open(url, '_blank');
    } finally {
      setTimeout(() => setDownloadingFile(null), 1000);
    }
  };

  const shareViaWhatsApp = (message: string) => {
    const url = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in overflow-y-auto">
      <div className="bg-slate-900 text-white rounded-3xl max-w-5xl w-full p-6 sm:p-8 shadow-2xl border border-slate-800 relative my-8 max-h-[92vh] overflow-y-auto">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="mb-6 space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-400/30 text-emerald-300 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>Kit Oficial Google Play Console • Ícone 512x512, Capa 4096x2304 &amp; Textos ASO</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Página Oficial do Desenvolvedor &amp; Divulgação
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-3xl">
            Baixe o novo ícone oficial (<code>512 × 512 px</code>) e a nova imagem de cabeçalho (<code>4.096 × 2.304 px</code>) nas medidas exatas do Google Play Console, além dos novos textos promocionais e descrições otimizadas.
          </p>
        </div>

        {/* Action Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-3 mb-6">
          <button
            onClick={() => setActiveTab('devpage')}
            className={`px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'devpage'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>1. Novo Ícone (512px), Capa (4096px) &amp; Textos do Perfil</span>
          </button>

          <button
            onClick={() => setActiveTab('aso')}
            className={`px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'aso'
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>2. Textos &amp; Descrições Melhoradas dos Apps</span>
          </button>

          <button
            onClick={() => setActiveTab('share')}
            className={`px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'share'
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>3. QR Codes &amp; Links</span>
          </button>

          <button
            onClick={() => setActiveTab('copywriting')}
            className={`px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'copywriting'
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>4. Posts para WhatsApp &amp; LinkedIn</span>
          </button>
        </div>

        {/* TAB 1: NOVO ÍCONE 512x512, CAPA 4096x2304 & TEXTOS DA PÁGINA DO DESENVOLVEDOR */}
        {activeTab === 'devpage' && (
          <div className="space-y-6">
            {/* Visual Assets Grid: 512x512 Icon + 4096x2304 Header */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Left 5 cols: Novo Ícone Oficial 512 x 512 px */}
              <div className="lg:col-span-5 bg-slate-950 p-5 rounded-2xl border border-slate-800 flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                      1. Ícone Oficial do Desenvolvedor
                    </span>
                    <span className="text-[11px] font-mono bg-blue-500/20 text-blue-300 px-2.5 py-0.5 rounded-md border border-blue-500/30">
                      512 × 512 px • PNG 24-bit
                    </span>
                  </div>

                  <p className="text-xs text-slate-400">
                    Logomarca oficial <strong>ScienceBit — COMPUTER —</strong> em fundo escuro radial com contraste limpo para Google Play Console.
                  </p>

                  <div className="flex items-center justify-center gap-4 py-3">
                    <div className="text-center space-y-1.5">
                      <img
                        src="/icone-desenvolvedor-512x512.png"
                        alt="Ícone Oficial ScienceBit 512x512"
                        referrerPolicy="no-referrer"
                        className="w-32 h-32 rounded-3xl object-cover border-2 border-emerald-500/50 shadow-xl mx-auto"
                      />
                      <span className="block text-[11px] font-bold text-emerald-300">
                        Logomarca Oficial (31 KB)
                      </span>
                    </div>

                    <div className="text-center space-y-1.5">
                      <img
                        src="/icone-desenvolvedor-512x512-white.png"
                        alt="Ícone Fundo Claro ScienceBit 512x512"
                        referrerPolicy="no-referrer"
                        className="w-24 h-24 rounded-2xl object-cover border border-slate-700 bg-white mx-auto"
                      />
                      <span className="block text-[10px] text-slate-400">
                        Opção 2: Fundo Claro
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 pt-3 border-t border-slate-800">
                  <button
                    onClick={() =>
                      handleDownloadFile(
                        '/icone-desenvolvedor-512x512.png',
                        'sciencebit-icone-desenvolvedor-512x512.png'
                      )
                    }
                    className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition-colors cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>
                      {downloadingFile === 'sciencebit-icone-desenvolvedor-512x512.png'
                        ? 'Baixando Ícone 512x512...'
                        : 'Baixar Ícone Oficial 512 × 512 px (PNG)'}
                    </span>
                  </button>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() =>
                        handleDownloadFile(
                          '/icone-desenvolvedor-512x512.jpg',
                          'sciencebit-icone-desenvolvedor-512x512.jpg'
                        )
                      }
                      className="py-2 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 font-semibold text-[11px] flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Versão JPG (29 KB)</span>
                    </button>

                    <button
                      onClick={() =>
                        handleDownloadFile(
                          '/icone-desenvolvedor-512x512-white.png',
                          'sciencebit-icone-claro-512x512.png'
                        )
                      }
                      className="py-2 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 font-semibold text-[11px] flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Fundo Claro</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Right 7 cols: Imagem de Cabeçalho 4.096 x 2.304 px */}
              <div className="lg:col-span-7 bg-slate-950 p-5 rounded-2xl border border-slate-800 flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-blue-400 uppercase tracking-wider">
                      2. Imagem de Cabeçalho Oficial (4K)
                    </span>
                    <span className="text-[11px] font-mono bg-emerald-500/20 text-emerald-300 px-2.5 py-0.5 rounded-md border border-emerald-500/30">
                      4.096 × 2.304 px • JPG • 128 KB (&lt; 1 MB)
                    </span>
                  </div>

                  <p className="text-xs text-slate-400">
                    Banner widescreen 16:9 oficial com a logomarca <strong>ScienceBit — COMPUTER —</strong> centralizada na área segura do Google Play Console.
                  </p>

                  <div className="relative rounded-2xl overflow-hidden border border-slate-700 aspect-[16/9] bg-slate-900 shadow-xl">
                    <img
                      src="/cabecalho-desenvolvedor-4096x2304.jpg"
                      alt="Imagem de Cabeçalho 4096x2304 ScienceBit"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between text-[11px] text-white bg-slate-950/85 backdrop-blur-sm px-3 py-1.5 rounded-xl border border-slate-800">
                      <span className="font-semibold text-emerald-300">
                        Dimensão Exata Google Play: 4.096 × 2.304 px
                      </span>
                      <span className="font-mono text-slate-300">128 KB (Abaixo do limite de 1 MB)</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 pt-3 border-t border-slate-800">
                  <button
                    onClick={() =>
                      handleDownloadFile(
                        '/cabecalho-desenvolvedor-4096x2304.jpg',
                        'sciencebit-cabecalho-4096x2304.jpg'
                      )
                    }
                    className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition-colors cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>
                      {downloadingFile === 'sciencebit-cabecalho-4096x2304.jpg'
                        ? 'Baixando Cabeçalho 4096x2304...'
                        : 'Baixar Capa Oficial 4.096 × 2.304 px (JPG • 128 KB)'}
                    </span>
                  </button>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() =>
                        handleDownloadFile(
                          '/cabecalho-desenvolvedor-4096x2304.png',
                          'sciencebit-cabecalho-4096x2304.png'
                        )
                      }
                      className="py-2 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 font-semibold text-[11px] flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Versão PNG (553 KB)</span>
                    </button>

                    <a
                      href="/cabecalho-desenvolvedor-4096x2304.jpg"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-2 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 font-semibold text-[11px] flex items-center justify-center gap-1.5"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Abrir em Tela Cheia</span>
                    </a>
                  </div>
                </div>
              </div>

            </div>

            {/* Textos Otimizados para a Página Oficial do Desenvolvedor no Google Play Console */}
            <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 space-y-5">
              <div className="border-b border-slate-800 pb-3">
                <div className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                  3. Textos Prontos para Colar na "Página do Desenvolvedor" (Google Play Console)
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  Substitua o texto atual <em>"Desenvolvimento de aplicativos."</em> por uma das opções abaixo (respeitando o limite exato de <strong>140 caracteres</strong> do Google Play Console):
                </p>
              </div>

              {/* Texto Promocional (Até 140 caracteres) */}
              <div className="space-y-3">
                <div className="text-xs font-bold text-white">
                  Campo: Texto promocional * (Máximo de 140 caracteres)
                </div>
                <div className="grid grid-cols-1 gap-3">
                  {DEV_PROMO_TEXTS.map((item) => (
                    <div
                      key={item.id}
                      className="bg-slate-900 p-4 rounded-xl border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-emerald-300">{item.label}</span>
                          <span className="text-[10px] font-mono bg-slate-800 text-slate-300 px-2 py-0.5 rounded">
                            {item.text.length}/140 caracteres
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm font-mono text-white select-all">
                          {item.text}
                        </p>
                      </div>
                      <button
                        onClick={() => copyToClipboard(item.text, item.id)}
                        className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
                      >
                        {copiedType === item.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedType === item.id ? 'Copiado!' : 'Copiar Texto'}</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Nome do Desenvolvedor (Até 50 caracteres) & Site Oficial */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 space-y-2.5">
                  <div className="text-xs font-bold text-white">
                    Campo: Nome do desenvolvedor (Até 50 caracteres)
                  </div>
                  {DEV_NAME_OPTIONS.map((opt) => (
                    <div key={opt.id} className="flex items-center justify-between gap-2 bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                      <div className="min-w-0">
                        <div className="text-[10px] text-slate-400">{opt.label}</div>
                        <div className="text-xs font-mono text-emerald-300 truncate select-all">{opt.text}</div>
                      </div>
                      <button
                        onClick={() => copyToClipboard(opt.text, opt.id)}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-[11px] font-bold shrink-0 cursor-pointer"
                      >
                        {copiedType === opt.id ? 'Copiado!' : 'Copiar'}
                      </button>
                    </div>
                  ))}
                </div>

                <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 space-y-3 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="text-xs font-bold text-white">
                      Campo: Endereço do site &amp; App em Destaque
                    </div>
                    <div className="flex items-center justify-between gap-2 bg-slate-950 p-3 rounded-lg border border-slate-800">
                      <div>
                        <div className="text-[10px] text-slate-400">Endereço do site oficial (URL):</div>
                        <div className="text-xs font-mono text-blue-300 select-all">https://sciencebit.com.br</div>
                      </div>
                      <button
                        onClick={() => copyToClipboard('https://sciencebit.com.br', 'dev-site-url')}
                        className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-bold shrink-0 cursor-pointer"
                      >
                        {copiedType === 'dev-site-url' ? 'Copiado!' : 'Copiar URL'}
                      </button>
                    </div>
                  </div>

                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-xs text-slate-300 space-y-1">
                    <div className="font-bold text-emerald-400 flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Dica para o campo "App em destaque":</span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      Selecione <strong>Clima &amp; Radar PRO</strong> (para atrair público geral) ou <strong>Monitor Bolsa de Valores</strong> (para investidores B3). Você pode alternar quando quiser!
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* App Selector Cards (Shown on tabs 2, 3, and 4) */}
        {activeTab !== 'devpage' && (
          <div className="mb-6">
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Selecione um dos Aplicativos Publicados:
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {apps.map((app) => {
                const isSelected = app.id === currentApp.id;
                return (
                  <button
                    key={app.id}
                    onClick={() => setSelectedAppId(app.id)}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                      isSelected
                        ? 'bg-slate-800/90 border-emerald-500 shadow-md shadow-emerald-500/10 ring-1 ring-emerald-500/50'
                        : 'bg-slate-950/70 border-slate-800 hover:bg-slate-800/50 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <img
                        src={app.iconUrl}
                        alt={app.name}
                        referrerPolicy="no-referrer"
                        className="w-9 h-9 rounded-xl object-cover border border-slate-700"
                      />
                      {isSelected && (
                        <span className="text-[10px] font-bold text-emerald-400">Selecionado</span>
                      )}
                    </div>
                    <div>
                      <div className="font-bold text-xs text-white truncate">{app.name}</div>
                      <div className="text-[10px] text-slate-400 truncate">{app.category}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 2: Textos & Descrições Melhoradas dos 5 Apps (ASO Play Console) */}
        {activeTab === 'aso' && (
          <div className="space-y-4">
            <div className="bg-slate-950/90 p-5 rounded-2xl border border-slate-800 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                <div className="flex items-center gap-3">
                  <img
                    src={currentApp.iconUrl}
                    alt={currentApp.name}
                    referrerPolicy="no-referrer"
                    className="w-11 h-11 rounded-xl object-cover border border-slate-700"
                  />
                  <div>
                    <div className="text-xs font-bold text-emerald-400">
                      Ficha Oficial da Loja no Google Play Console
                    </div>
                    <h3 className="text-lg font-black text-white">{currentApp.name}</h3>
                  </div>
                </div>
                <span className="text-xs font-mono text-slate-400">{currentApp.packageId}</span>
              </div>

              {/* Título (Até 30 caracteres) & Breve Descrição (Até 80 caracteres) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white">
                      Nome do app (Até 30 caracteres):
                    </span>
                    <button
                      onClick={() => copyToClipboard(currentApp.recommendedTitle, 'app-title')}
                      className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-white flex items-center gap-1 cursor-pointer"
                    >
                      {copiedType === 'app-title' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedType === 'app-title' ? 'Copiado!' : 'Copiar'}</span>
                    </button>
                  </div>
                  <div className="p-2.5 bg-slate-950 rounded-lg border border-slate-800 font-mono text-xs text-emerald-300 select-all">
                    {currentApp.recommendedTitle}
                  </div>
                  <div className="text-[10px] text-slate-400">
                    {currentApp.recommendedTitle.length}/30 caracteres
                  </div>
                </div>

                <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white">
                      Breve descrição (Até 80 caracteres):
                    </span>
                    <button
                      onClick={() => copyToClipboard(currentApp.shortDescIdea, 'short-desc')}
                      className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-white flex items-center gap-1 cursor-pointer"
                    >
                      {copiedType === 'short-desc' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedType === 'short-desc' ? 'Copiado!' : 'Copiar'}</span>
                    </button>
                  </div>
                  <div className="p-2.5 bg-slate-950 rounded-lg border border-slate-800 font-mono text-xs text-amber-300 select-all">
                    {currentApp.shortDescIdea}
                  </div>
                  <div className="text-[10px] text-slate-400">
                    {currentApp.shortDescIdea.length}/80 caracteres
                  </div>
                </div>
              </div>

              {/* Descrição Completa (Até 4.000 caracteres) */}
              <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-white">
                      Descrição completa otimizada (Pronta para colar no Google Play Console):
                    </span>
                    <span className="ml-2 text-[10px] font-mono text-slate-400">
                      ({currentApp.fullPlayStoreDescription.length}/4000 caracteres)
                    </span>
                  </div>
                  <button
                    onClick={() => copyToClipboard(currentApp.fullPlayStoreDescription, 'full-desc')}
                    className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer"
                  >
                    {copiedType === 'full-desc' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedType === 'full-desc' ? 'Descrição Copiada!' : 'Copiar Descrição Completa'}</span>
                  </button>
                </div>
                <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 font-mono text-xs text-slate-200 whitespace-pre-wrap leading-relaxed max-h-64 overflow-y-auto select-all">
                  {currentApp.fullPlayStoreDescription}
                </div>
              </div>

              {/* Palavras-chave */}
              <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 space-y-2">
                <div className="text-xs font-bold text-white">
                  Palavras-chave de alto volume incluídas no texto:
                </div>
                <div className="flex flex-wrap gap-2">
                  {currentApp.asoKeywords.map((kw, idx) => (
                    <span key={idx} className="bg-slate-950 text-emerald-300 border border-slate-700 px-3 py-1 rounded-xl text-xs font-mono">
                      {kw}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: Share & QR Code */}
        {activeTab === 'share' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center bg-slate-950/70 p-6 rounded-2xl border border-slate-800">
              
              {/* QR Code Container */}
              <div className="md:col-span-5 flex flex-col items-center text-center space-y-3">
                <div className="p-3 bg-white rounded-2xl shadow-xl border border-slate-200 inline-block">
                  <img 
                    src={qrCodeUrl} 
                    alt={`QR Code para ${currentApp.name}`}
                    referrerPolicy="no-referrer"
                    className="w-40 h-40 sm:w-44 sm:h-44 object-contain"
                  />
                </div>
                <div className="space-y-1">
                  <div className="text-xs font-bold text-white flex items-center justify-center gap-1.5">
                    <QrCode className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Escanear com a Câmera</span>
                  </div>
                  <p className="text-[11px] text-slate-400 max-w-xs">
                    Aponte a câmera do celular para abrir direto no Google Play Store.
                  </p>
                </div>
              </div>

              {/* Action Buttons & Link Details */}
              <div className="md:col-span-7 space-y-4">
                <div className="flex items-center gap-3">
                  <img
                    src={currentApp.iconUrl}
                    alt={currentApp.name}
                    referrerPolicy="no-referrer"
                    className="w-14 h-14 rounded-2xl object-cover border border-slate-700 shrink-0"
                  />
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">{currentApp.category}</span>
                      <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded font-mono">{currentApp.packageId}</span>
                    </div>
                    <h3 className="text-xl font-bold text-white">{currentApp.name}</h3>
                  </div>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{currentApp.description}</p>

                {/* Direct Link Box */}
                <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 space-y-2">
                  <div className="text-[11px] font-semibold text-slate-400 uppercase">Link Oficial no Google Play:</div>
                  <div className="flex items-center gap-2">
                    <input 
                      type="text" 
                      readOnly 
                      value={currentApp.playUrl}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs font-mono text-emerald-400 select-all"
                    />
                    <button
                      onClick={() => copyToClipboard(currentApp.playUrl, 'link')}
                      className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
                    >
                      {copiedType === 'link' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedType === 'link' ? 'Copiado!' : 'Copiar'}</span>
                    </button>
                  </div>
                </div>

                {/* Quick Share Buttons */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  <button
                    onClick={() => shareViaWhatsApp(currentApp.whatsappMessage)}
                    className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 transition-all cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4 fill-current" />
                    <span>Enviar pelo WhatsApp</span>
                  </button>

                  <a
                    href={currentApp.playUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs flex items-center justify-center gap-2 border border-slate-700 transition-all"
                  >
                    <Play className="w-4 h-4 fill-current text-emerald-400" />
                    <span>Abrir na Play Store</span>
                    <ExternalLink className="w-3 h-3 text-slate-400" />
                  </a>
                </div>

              </div>

            </div>

            {/* Banner de Página Geral de Desenvolvedor */}
            <div className="bg-slate-950/80 p-4 rounded-2xl border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-bold text-white">Quer divulgar TODOS os aplicativos de uma só vez?</div>
                  <div className="text-slate-400 text-[11px]">Página oficial do desenvolvedor: <code>play.google.com/store/apps/dev?id=7167093111467129927</code></div>
                </div>
              </div>
              <button
                onClick={() => copyToClipboard('https://play.google.com/store/apps/dev?id=7167093111467129927', 'dev-link')}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
              >
                {copiedType === 'dev-link' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedType === 'dev-link' ? 'Link Copiado!' : 'Copiar Link do Perfil'}</span>
              </button>
            </div>
          </div>
        )}

        {/* TAB 4: Copywritings & Ready Posts */}
        {activeTab === 'copywriting' && (
          <div className="space-y-4">
            <div className="bg-slate-950/80 rounded-2xl p-5 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-400">
                  <MessageCircle className="w-4 h-4 fill-current" />
                  <span>Mensagem para WhatsApp (Grupos, Amigos e Clientes)</span>
                </div>
                <button
                  onClick={() => copyToClipboard(currentApp.whatsappMessage, 'wa-text')}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  {copiedType === 'wa-text' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedType === 'wa-text' ? 'Texto Copiado!' : 'Copiar Mensagem'}</span>
                </button>
              </div>
              <div className="bg-slate-900 p-3.5 rounded-xl font-mono text-xs text-slate-200 whitespace-pre-wrap leading-relaxed border border-slate-800">
                {currentApp.whatsappMessage}
              </div>
            </div>

            <div className="bg-slate-950/80 rounded-2xl p-5 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold text-blue-400">
                  <Linkedin className="w-4 h-4" />
                  <span>Post Profissional para o LinkedIn</span>
                </div>
                <button
                  onClick={() => copyToClipboard(currentApp.linkedinPost, 'li-text')}
                  className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  {copiedType === 'li-text' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedType === 'li-text' ? 'Post Copiado!' : 'Copiar Post'}</span>
                </button>
              </div>
              <div className="bg-slate-900 p-3.5 rounded-xl font-mono text-xs text-slate-200 whitespace-pre-wrap leading-relaxed border border-slate-800">
                {currentApp.linkedinPost}
              </div>
            </div>

            <div className="bg-slate-950/80 rounded-2xl p-5 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold text-orange-400">
                  <Megaphone className="w-4 h-4" />
                  <span>Texto para Comunidades e Fóruns de Investidores / Tecnologia</span>
                </div>
                <button
                  onClick={() => copyToClipboard(currentApp.communityPost, 'com-text')}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  {copiedType === 'com-text' ? <Check className="w-3.5 h-3.5 text-orange-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedType === 'com-text' ? 'Texto Copiado!' : 'Copiar Texto'}</span>
                </button>
              </div>
              <div className="bg-slate-900 p-3.5 rounded-xl font-mono text-xs text-slate-200 whitespace-pre-wrap leading-relaxed border border-slate-800">
                {currentApp.communityPost}
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
