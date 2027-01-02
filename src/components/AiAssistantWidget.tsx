import React, { useEffect, useRef, useState } from 'react';
import {
  Bot,
  Send,
  X,
  Sparkles,
  Play,
  ExternalLink,
  BookOpen,
  Loader2,
  MessageSquareText,
} from 'lucide-react';
import type { SiteLang } from '../lib/i18n';
import type { Article } from '../lib/articles';

interface AiAssistantWidgetProps {
  lang: SiteLang;
  articles: Article[];
  onOpenArticle?: (article: Article) => void;
  externalOpenSignal?: number;
  externalPrefill?: string;
}

interface AssistantAppCard {
  id: string;
  name: string;
  category: string;
  playUrl: string;
  iconUrl: string;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  recommendedApps?: string[];
  suggestedArticles?: Array<{ slug: string; title: string; appName: string }>;
  followUps?: string[];
}

const APP_CARDS: Record<string, AssistantAppCard> = {
  wallstreetscanner: {
    id: 'wallstreetscanner',
    name: 'Wall Street Scanner',
    category: 'NYSE & NASDAQ (US)',
    playUrl: 'https://play.google.com/store/apps/details?id=com.sciencebit.wallstreetscanner',
    iconUrl: '/playstore/wallstreetscanner-icon.png',
  },
  wallstreetscannerpro: {
    id: 'wallstreetscannerpro',
    name: 'Wall Street Scanner Pro+',
    category: 'Institucional · 320+ Ações US$',
    playUrl: 'https://play.google.com/store/apps/details?id=com.sciencebit.wallstreetscannerpro',
    iconUrl: '/playstore/wallstreetscannerpro-icon.png',
  },
  monitorb3: {
    id: 'monitorb3',
    name: 'Monitor Bolsa de Valores',
    category: 'B3 · Brasil',
    playUrl:
      'https://play.google.com/store/apps/details?id=com.sciencebit.monitorbolsadevaloresswingtrade',
    iconUrl: '/playstore/monitorb3-icon.png',
  },
  swingtradeai: {
    id: 'swingtradeai',
    name: 'Swing Trade AI',
    category: 'IA & Quantitativo',
    playUrl: 'https://play.google.com/store/apps/details?id=com.sciencebit.swingtradeai',
    iconUrl: '/playstore/swingtradeai-icon.png',
  },
  climaradarpro: {
    id: 'climaradarpro',
    name: 'Clima Pro ScienceBit',
    category: 'Clima & Radar Doppler',
    playUrl: 'https://play.google.com/store/apps/details?id=com.sciencebit.climaradarpro',
    iconUrl: '/playstore/climaradarpro-icon.png',
  },
  climaradarproplus: {
    id: 'climaradarproplus',
    name: 'Clima & Radar PRO+',
    category: 'PRO+ Sem Anúncios · AQI & METAR',
    playUrl: 'https://play.google.com/store/apps/details?id=com.sciencebit.climaradarproplus',
    iconUrl: '/playstore/climaradarproplus-icon.png',
  },
  meudinheiro: {
    id: 'meudinheiro',
    name: 'Meu Dinheiro',
    category: 'Finanças Offline-First',
    playUrl: 'https://play.google.com/store/apps/details?id=com.sciencebit.meudinheiro',
    iconUrl: '/playstore/meudinheiro-icon.png',
  },
  radarwallstreet: {
    id: 'radarwallstreet',
    name: 'Radar Wall Street ScienceBit',
    category: 'Disponível · Wall Street & WhatsApp',
    playUrl: 'https://play.google.com/store/apps/details?id=com.sciencebit.radarwallstreet',
    iconUrl: '/playstore/radar-wallstreet-icon.png',
  },
  radarb3: {
    id: 'radarb3',
    name: 'RadarB3 ScienceBit',
    category: 'Disponível · B3 & WhatsApp',
    playUrl: 'https://play.google.com/store/apps/details?id=com.sciencebit.radarb3',
    iconUrl: '/playstore/radarb3-icon.png',
  },
};

const ASSISTANT_COPY: Record<
  SiteLang,
  {
    triggerLabel: string;
    title: string;
    subtitle: string;
    welcome: string;
    placeholder: string;
    thinking: string;
    starters: string[];
    openPlay: string;
    relatedArticles: string;
    disclaimer: string;
  }
> = {
  pt: {
    triggerLabel: 'Assistente IA',
    title: 'Assistente IA ScienceBit',
    subtitle: 'Tire dúvidas sobre nossos apps, indicadores técnicos e artigos',
    welcome:
      'Olá! Sou a IA da ScienceBit Computer. Pergunte sobre qualquer aplicativo (Wall Street Scanner, Monitor B3, Swing Trade AI, Clima Pro ScienceBit, Meu Dinheiro, Radar Wall Street ou Radar B3) ou sobre indicadores técnicos.',
    placeholder: 'Ex: Qual app analisa ações dos EUA com RSI e Fibonacci?',
    thinking: 'Consultando catálogo e artigos ScienceBit...',
    starters: [
      'Qual app analisa ações dos EUA (Wall Street)?',
      'Quais indicadores o Monitor B3 usa?',
      'O Meu Dinheiro funciona 100% offline?',
      'Como funciona o Clima Pro ScienceBit?',
    ],
    openPlay: 'Google Play',
    relatedArticles: 'Artigos relacionados no blog:',
    disclaimer: 'Respostas geradas por IA com base no catálogo oficial ScienceBit (caráter educacional).',
  },
  en: {
    triggerLabel: 'AI Assistant',
    title: 'ScienceBit AI Assistant',
    subtitle: 'Ask about our Android apps, technical indicators & guides',
    welcome:
      'Hi! I am the ScienceBit Computer AI Assistant. Ask me about Wall Street Scanner, Monitor B3, Swing Trade AI, Clima Pro ScienceBit, Meu Dinheiro, Radar B3, or the upcoming Radar Wall Street.',
    placeholder: 'Ask: Which app scans S&P 500 & Nasdaq stocks?',
    thinking: 'Searching ScienceBit apps & knowledge base...',
    starters: [
      'Is Wall Street Scanner free and ad-free?',
      'Which technical indicators are included?',
      'Which finance app works 100% offline?',
      'Tell me about Radar Wall Street & Radar B3',
    ],
    openPlay: 'Google Play',
    relatedArticles: 'Related blog articles:',
    disclaimer: 'AI-powered answers grounded in official ScienceBit apps (educational only).',
  },
  es: {
    triggerLabel: 'Asistente IA',
    title: 'Asistente IA ScienceBit',
    subtitle: 'Pregunta sobre nuestras apps Android, indicadores y guías',
    welcome:
      '¡Hola! Soy la IA de ScienceBit Computer. Pregunta sobre Wall Street Scanner, Monitor B3, Swing Trade AI, Clima Pro ScienceBit o Meu Dinheiro.',
    placeholder: 'Ej: ¿Qué app analiza acciones de EE. UU.?',
    thinking: 'Consultando catálogo y artículos ScienceBit...',
    starters: [
      '¿Wall Street Scanner es gratis y sin anuncios?',
      '¿Qué indicadores técnicos incluye?',
      '¿Qué app de finanzas funciona 100% offline?',
    ],
    openPlay: 'Google Play',
    relatedArticles: 'Artículos relacionados:',
    disclaimer: 'Respuestas de IA basadas en el catálogo oficial de ScienceBit (fines educativos).',
  },
  ja: {
    triggerLabel: 'AIアシスタント',
    title: 'ScienceBit AIアシスタント',
    subtitle: 'Androidアプリ・テクニカル指標・記事について質問',
    welcome:
      'こんにちは！ScienceBit ComputerのAIアシスタントです。Wall Street Scannerやテクニカル指標についてお気軽に質問してください。',
    placeholder: '例：Wall Street Scannerは無料ですか？',
    thinking: 'ScienceBitのアプリと記事を検索中...',
    starters: [
      'Wall Street Scannerは無料で使えますか？',
      'どんなテクニカル指標に対応していますか？',
      'オフラインで使える家計簿アプリは？',
    ],
    openPlay: 'Google Play',
    relatedArticles: '関連記事:',
    disclaimer: 'ScienceBit公式カタログに基づくAI回答（教育目的）。',
  },
  zh: {
    triggerLabel: 'AI 助手',
    title: 'ScienceBit AI 助手',
    subtitle: '咨询 Android 应用、技术指标与研究文章',
    welcome:
      '您好！我是 ScienceBit Computer AI 助手。欢迎咨询 Wall Street Scanner、技术指标（RSI、斐波那契、三重滤网）或我们的其他 Android 应用。',
    placeholder: '例如：Wall Street Scanner 有免费版吗？',
    thinking: '正在检索 ScienceBit 应用与文章...',
    starters: [
      'Wall Street Scanner 免费版包含哪些功能？',
      '支持哪些美股技术指标？',
      '哪款记账应用支持 100% 离线？',
    ],
    openPlay: 'Google Play',
    relatedArticles: '相关文章：',
    disclaimer: '基于 ScienceBit 官方目录的 AI 回答（仅供学习参考）。',
  },
  de: {
    triggerLabel: 'KI-Assistent',
    title: 'ScienceBit KI-Assistent',
    subtitle: 'Fragen zu Android-Apps, Indikatoren & Fachartikeln',
    welcome:
      'Hallo! Ich bin der ScienceBit Computer KI-Assistent. Fragen Sie mich zu Wall Street Scanner, technischen Indikatoren oder unseren weiteren Android-Apps.',
    placeholder: 'Z. B.: Ist Wall Street Scanner kostenlos?',
    thinking: 'Durchsuche ScienceBit-Katalog & Artikel...',
    starters: [
      'Ist Wall Street Scanner kostenlos & werbefrei?',
      'Welche Indikatoren sind enthalten?',
      'Welche Finanz-App arbeitet 100% offline?',
    ],
    openPlay: 'Google Play',
    relatedArticles: 'Passende Artikel:',
    disclaimer: 'KI-Antworten auf Basis des offiziellen ScienceBit-Katalogs (nur zu Bildungszwecken).',
  },
  fr: {
    triggerLabel: 'Assistant IA',
    title: 'Assistant IA ScienceBit',
    subtitle: 'Posez vos questions sur nos apps Android et indicateurs',
    welcome:
      'Bonjour ! Je suis l’assistant IA de ScienceBit Computer. Posez vos questions sur Wall Street Scanner, nos indicateurs techniques ou nos autres applications Android.',
    placeholder: 'Ex : Wall Street Scanner est-il gratuit ?',
    thinking: 'Recherche dans le catalogue ScienceBit...',
    starters: [
      'Wall Street Scanner est-il gratuit et sans pub ?',
      'Quels indicateurs techniques sont inclus ?',
      'Quelle app financière fonctionne 100% hors ligne ?',
    ],
    openPlay: 'Google Play',
    relatedArticles: 'Articles associés :',
    disclaimer: 'Réponses IA basées sur le catalogue officiel ScienceBit (à titre éducatif).',
  },
};

export const AiAssistantWidget: React.FC<AiAssistantWidgetProps> = ({
  lang,
  articles,
  onOpenArticle,
  externalOpenSignal = 0,
  externalPrefill = '',
}) => {
  const copy = ASSISTANT_COPY[lang] || ASSISTANT_COPY.en;
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (externalOpenSignal > 0) {
      setIsOpen(true);
      if (externalPrefill) {
        void sendQuestion(externalPrefill);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalOpenSignal]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading, isOpen]);

  const sendQuestion = async (rawText: string) => {
    const question = rawText.trim();
    if (!question || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: question,
    };

    const nextHistory = [...messages, userMsg].slice(-6);
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const resp = await fetch('/api/ai/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: question,
          lang,
          history: nextHistory.map((m) => ({ role: m.role, text: m.text })),
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data?.error || 'Erro ao consultar assistente');
      }

      const botMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: data.reply || copy.welcome,
        recommendedApps: Array.isArray(data.recommendedApps) ? data.recommendedApps : [],
        suggestedArticles: Array.isArray(data.suggestedArticles) ? data.suggestedArticles : [],
        followUps: Array.isArray(data.followUps) ? data.followUps : [],
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch (err) {
      const errText =
        err instanceof Error
          ? err.message
          : 'Não foi possível responder agora. Tente novamente em instantes.';
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          text: errText,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenSuggestedArticle = (slug: string) => {
    const match = articles.find((a) => a.slug === slug);
    if (match && onOpenArticle) {
      onOpenArticle(match);
      setIsOpen(false);
    } else if (typeof window !== 'undefined') {
      window.location.href = `/artigo/${encodeURIComponent(slug)}`;
    }
  };

  return (
    <>
      {/* Floating AI Assistant Trigger (bottom-left so it never overlaps right-side controls) */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="fixed bottom-4 left-4 z-40 inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white font-extrabold text-xs shadow-2xl border border-cyan-300/40 transition-all hover:scale-105 cursor-pointer"
          title={copy.title}
        >
          <Sparkles className="w-4 h-4 text-cyan-200" />
          <span>{copy.triggerLabel}</span>
          <span className="px-1.5 py-0.5 rounded-full bg-white/20 text-[10px] font-black">AI</span>
        </button>
      )}

      {/* Slide-up AI Chat Panel */}
      {isOpen && (
        <div className="fixed bottom-4 left-4 right-4 sm:right-auto sm:w-[400px] z-50 bg-slate-950 text-white rounded-3xl border border-blue-500/40 shadow-2xl flex flex-col max-h-[80vh] overflow-hidden">
          {/* Header */}
          <div className="px-4 py-3.5 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border-b border-slate-800 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center shrink-0 shadow-md">
                <Bot className="w-5 h-5 text-slate-950" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-black text-white flex items-center gap-1.5 truncate">
                  <span>{copy.title}</span>
                  <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[9px] font-bold">
                    LIVE
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 truncate">{copy.subtitle}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
              aria-label="Close AI Assistant"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="p-4 space-y-3.5 overflow-y-auto flex-1 min-h-[260px]">
            {/* Welcome bubble */}
            <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800 text-xs text-slate-200 leading-relaxed space-y-2.5">
              <p>{copy.welcome}</p>
              {messages.length === 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {copy.starters.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => void sendQuestion(q)}
                      className="text-left text-[11px] font-semibold px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-blue-600/30 border border-slate-700 hover:border-blue-400/50 text-blue-200 transition-colors cursor-pointer"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col gap-2 ${
                  msg.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[92%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed whitespace-pre-line ${
                    msg.role === 'user'
                      ? 'bg-blue-600 text-white font-medium rounded-br-md'
                      : 'bg-slate-900 border border-slate-800 text-slate-200 rounded-bl-md'
                  }`}
                >
                  {msg.text}
                </div>

                {/* Recommended App Cards */}
                {msg.recommendedApps && msg.recommendedApps.length > 0 && (
                  <div className="w-full space-y-1.5">
                    {msg.recommendedApps
                      .map((id) => APP_CARDS[id])
                      .filter(Boolean)
                      .map((app) => (
                        <a
                          key={app.id}
                          href={app.playUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-between gap-2.5 p-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-emerald-500/30 hover:border-emerald-400 transition-colors"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <img
                              src={app.iconUrl}
                              alt={app.name}
                              className="w-8 h-8 rounded-lg object-cover border border-slate-700 shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="text-[11px] font-extrabold text-white truncate">
                                {app.name}
                              </div>
                              <div className="text-[10px] text-emerald-300 truncate">
                                {app.category}
                              </div>
                            </div>
                          </div>
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[10px] font-bold shrink-0">
                            <Play className="w-2.5 h-2.5 fill-current" />
                            <span>{copy.openPlay}</span>
                            <ExternalLink className="w-2.5 h-2.5" />
                          </span>
                        </a>
                      ))}
                  </div>
                )}

                {/* Suggested Blog Articles */}
                {msg.suggestedArticles && msg.suggestedArticles.length > 0 && (
                  <div className="w-full space-y-1">
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wide flex items-center gap-1">
                      <BookOpen className="w-3 h-3 text-blue-400" />
                      <span>{copy.relatedArticles}</span>
                    </div>
                    {msg.suggestedArticles.map((art) => (
                      <button
                        key={art.slug}
                        type="button"
                        onClick={() => handleOpenSuggestedArticle(art.slug)}
                        className="w-full text-left px-2.5 py-1.5 rounded-lg bg-slate-900/80 hover:bg-slate-800 border border-slate-800 hover:border-blue-500/40 text-[11px] text-blue-300 hover:text-blue-200 transition-colors cursor-pointer truncate block"
                      >
                        → {art.title}
                      </button>
                    ))}
                  </div>
                )}

                {/* Follow-up chips */}
                {msg.followUps && msg.followUps.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {msg.followUps.map((fq) => (
                      <button
                        key={fq}
                        type="button"
                        onClick={() => void sendQuestion(fq)}
                        className="text-left text-[10px] font-semibold px-2.5 py-1 rounded-full bg-slate-900 hover:bg-blue-600/30 border border-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
                      >
                        <MessageSquareText className="w-2.5 h-2.5 inline mr-1 text-cyan-400" />
                        {fq}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="inline-flex items-center gap-2 px-3 py-2 rounded-2xl bg-slate-900 border border-slate-800 text-xs text-cyan-300">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>{copy.thinking}</span>
              </div>
            )}
          </div>

          {/* Input form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendQuestion(input);
            }}
            className="p-3 border-t border-slate-800 bg-slate-900/80 space-y-2"
          >
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={copy.placeholder}
                maxLength={500}
                className="flex-1 bg-slate-950 border border-slate-700 focus:border-blue-500 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 outline-none"
              />
              <button
                type="submit"
                disabled={loading || input.trim().length < 2}
                className="p-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white transition-colors cursor-pointer shrink-0"
                aria-label="Send message"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[10px] text-slate-500 text-center leading-tight">
              {copy.disclaimer}
            </p>
          </form>
        </div>
      )}
    </>
  );
};
