import React, { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { SiteContent } from './types';
import { TEMPLATE_PRESETS } from './data/templates';
import { SitePreview } from './components/SitePreview';
import { SiteEditor } from './components/SiteEditor';
import { GcpHostingGuide } from './components/GcpHostingGuide';
import { DeployConfigGenerator } from './components/DeployConfigGenerator';
import { GcpCostCalculator } from './components/GcpCostCalculator';
import { ExportModal } from './components/ExportModal';
import { PrivacyPolicyModal } from './components/PrivacyPolicyModal';
import { PrivacyPolicyPage } from './components/PrivacyPolicyPage';
import { PlayStoreGuide } from './components/PlayStoreGuide';
import { ScienceBitLogo } from './components/ScienceBitLogo';
import { AppMarketingModal } from './components/AppMarketingModal';
import { ContentStudioModal } from './components/ContentStudioModal';
import { ArticleReaderModal } from './components/ArticleReaderModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { auth } from './lib/firebase';
import {
  fetchPublishedArticleBySlug,
  fetchPublishedArticles,
  type Article,
} from './lib/articles';
import {
  Cloud,
  Settings,
  Globe,
  FileCode,
  Download,
  CheckCircle2,
  Radio,
  Sliders,
  Play,
  Megaphone,
  MessageCircle,
  Sparkles,
} from 'lucide-react';

function AppInner() {
  const [content, setContent] = useState<SiteContent>(TEMPLATE_PRESETS.sciencebit);
  const [activeTab, setActiveTab] = useState<
    'editor' | 'preview' | 'gcp-guide' | 'deploy-files' | 'cost-calc' | 'play-store'
  >('preview');
  const [isExportOpen, setIsExportOpen] = useState<boolean>(false);
  const [isPrivacyOpen, setIsPrivacyOpen] = useState<boolean>(false);
  const [isMarketingOpen, setIsMarketingOpen] = useState<boolean>(false);
  const [isContentStudioOpen, setIsContentStudioOpen] = useState<boolean>(false);
  const [marketingAppId, setMarketingAppId] = useState<string>('clima');
  const [showAdminPanel, setShowAdminPanel] = useState<boolean>(false);

  // Firebase Auth & Published Articles State
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [publishedArticles, setPublishedArticles] = useState<Article[]>([]);
  const [articlesLoading, setArticlesLoading] = useState<boolean>(true);
  const [readingArticle, setReadingArticle] = useState<Article | null>(null);

  const [currentRoute, setCurrentRoute] = useState<'home' | 'privacy'>(() => {
    if (typeof window !== 'undefined') {
      const p = window.location.pathname.toLowerCase();
      const h = window.location.hash.toLowerCase();
      if (
        p.includes('privacidade') ||
        p.includes('privacy') ||
        h.includes('privacidade') ||
        h.includes('privacy')
      ) {
        return 'privacy';
      }
    }
    return 'home';
  });

  // Subscribe to Firebase Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  // Load published articles (served from 5-min browser/server cache with Firestore fallback)
  const loadPublishedArticles = useCallback(async (bypassCache = false) => {
    setArticlesLoading(true);
    try {
      const items = await fetchPublishedArticles(100, { bypassCache });
      setPublishedArticles(items);

      // Open article automatically if /artigo/<slug> or ?artigo=<slug> is present in URL
      if (typeof window !== 'undefined') {
        const params = new URLSearchParams(window.location.search);
        const pathMatch = window.location.pathname.match(/^\/artigo\/([a-z0-9-]+)\/?$/i);
        const slugParam = (pathMatch?.[1] || params.get('artigo') || '').trim().toLowerCase();
        if (slugParam) {
          const match =
            items.find((a) => a.slug === slugParam) ??
            (await fetchPublishedArticleBySlug(slugParam));
          if (match) {
            setReadingArticle(match);
          }
        }
      }
    } catch (error) {
      console.error('Failed to load published articles:', error);
    } finally {
      setArticlesLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPublishedArticles(false);
  }, [loadPublishedArticles]);

  useEffect(() => {
    const handleUrlChange = () => {
      const p = window.location.pathname.toLowerCase();
      const h = window.location.hash.toLowerCase();
      if (
        p.includes('privacidade') ||
        p.includes('privacy') ||
        h.includes('privacidade') ||
        h.includes('privacy')
      ) {
        setCurrentRoute('privacy');
      } else {
        setCurrentRoute('home');
      }
    };
    window.addEventListener('popstate', handleUrlChange);
    window.addEventListener('hashchange', handleUrlChange);
    return () => {
      window.removeEventListener('popstate', handleUrlChange);
      window.removeEventListener('hashchange', handleUrlChange);
    };
  }, []);

  const handleOpenArticle = (article: Article) => {
    setReadingArticle(article);
    if (typeof window !== 'undefined' && window.history.replaceState) {
      const url = new URL(window.location.href);
      url.pathname = `/artigo/${encodeURIComponent(article.slug)}`;
      url.searchParams.delete('artigo');
      window.history.replaceState(null, '', url.toString());
    }
  };

  const handleCloseArticle = () => {
    setReadingArticle(null);
    if (typeof window !== 'undefined' && window.history.replaceState) {
      const url = new URL(window.location.href);
      if (url.pathname.startsWith('/artigo/')) {
        url.pathname = '/';
      }
      url.searchParams.delete('artigo');
      window.history.replaceState(null, '', url.toString());
    }
  };

  // Rota de Política de Privacidade
  if (currentRoute === 'privacy') {
    return (
      <PrivacyPolicyPage
        onBackToHome={() => {
          setCurrentRoute('home');
          if (window.history.pushState) {
            window.history.pushState(null, '', '/');
          }
        }}
        brandName="ScienceBit COMPUTER"
        domainName="sciencebit.com.br"
        contactEmail="camera3.tuca@gmail.com"
      />
    );
  }

  // Site Público Oficial em Tela Cheia
  if (!showAdminPanel && activeTab === 'preview') {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col font-sans text-slate-900 selection:bg-blue-600 selection:text-white">
        <SitePreview
          content={content}
          deviceView="desktop"
          articles={publishedArticles}
          articlesLoading={articlesLoading}
          onOpenArticle={handleOpenArticle}
          onOpenContentStudio={() => setIsContentStudioOpen(true)}
          onOpenPrivacy={() => {
            setCurrentRoute('privacy');
            if (window.history.pushState) {
              window.history.pushState(null, '', '/politica-de-privacidade');
            }
          }}
          onOpenMarketing={(appId) => {
            setMarketingAppId(appId || 'clima');
            setIsMarketingOpen(true);
          }}
        />

        {/* Botões flutuantes discretos no canto inferior */}
        <div className="fixed bottom-4 right-4 z-40 flex flex-wrap items-center justify-end gap-2">
          <button
            onClick={() => setIsContentStudioOpen(true)}
            className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2.5 rounded-full border border-blue-400 shadow-xl backdrop-blur-md text-xs font-bold transition-all hover:scale-105 cursor-pointer"
            title="Gerar e Publicar Artigos com IA"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Publicar com IA</span>
          </button>

          <a
            href={`https://wa.me/${(content.contactWhatsapp || '5562942632021').replace(
              /\D/g,
              ''
            )}?text=${encodeURIComponent(
              'Olá Wilton! Vi o site da ScienceBit e os aplicativos no Google Play e gostaria de conversar.'
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2.5 rounded-full border border-emerald-400 shadow-xl backdrop-blur-md text-xs font-bold transition-all hover:scale-105"
            title="Chamar no WhatsApp +55 62 94263-2021"
          >
            <MessageCircle className="w-4 h-4 fill-current" />
            <span>WhatsApp · +55 62 94263-2021</span>
          </a>

          <button
            onClick={() => {
              setMarketingAppId('clima');
              setIsMarketingOpen(true);
            }}
            className="flex items-center gap-1.5 bg-slate-900/90 hover:bg-slate-800 text-emerald-300 px-3.5 py-2.5 rounded-full border border-emerald-500/40 shadow-xl backdrop-blur-md text-xs font-bold transition-all hover:scale-105 cursor-pointer"
            title="Central de Divulgação & QR Codes"
          >
            <Megaphone className="w-3.5 h-3.5 text-emerald-400" />
            <span>Divulgar Apps</span>
          </button>

          <button
            onClick={() => setShowAdminPanel(true)}
            className="flex items-center gap-2 bg-slate-900/90 hover:bg-slate-800 text-slate-300 hover:text-white px-4 py-2.5 rounded-full border border-slate-700 shadow-xl backdrop-blur-md text-xs font-semibold transition-all hover:scale-105 cursor-pointer"
            title="Abrir Painel de Gestão e DNS"
          >
            <Sliders className="w-4 h-4 text-blue-400" />
            <span>Painel</span>
          </button>
        </div>

        {/* Content Studio Modal (AI Generator + Firestore Publishing) */}
        <ContentStudioModal
          isOpen={isContentStudioOpen}
          onClose={() => setIsContentStudioOpen(false)}
          user={user}
          authReady={authReady}
          onArticlesChanged={() => loadPublishedArticles(true)}
          onPreviewArticle={(art) => {
            setIsContentStudioOpen(false);
            handleOpenArticle(art);
          }}
        />

        {/* Article Reader Modal */}
        <ArticleReaderModal article={readingArticle} onClose={handleCloseArticle} />

        {/* Marketing & Share Modal */}
        <AppMarketingModal
          isOpen={isMarketingOpen}
          onClose={() => setIsMarketingOpen(false)}
          initialAppId={marketingAppId}
        />

        {/* Export Modal */}
        <ExportModal
          isOpen={isExportOpen}
          onClose={() => setIsExportOpen(false)}
          content={content}
        />

        {/* Privacy Policy Modal */}
        <PrivacyPolicyModal
          isOpen={isPrivacyOpen}
          onClose={() => {
            setIsPrivacyOpen(false);
            if (
              window.location.hash === '#privacidade' ||
              window.location.hash === '#politica-de-privacidade' ||
              window.location.hash === '#privacy'
            ) {
              window.history.replaceState(null, '', window.location.pathname);
            }
          }}
          brandName={content.brandName}
          domainName={content.domainName || 'sciencebit.com.br'}
          contactEmail={content.contactEmail}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      {/* Top Navbar do Painel Administrativo */}
      <header className="sticky top-0 z-50 bg-slate-900 text-white border-b border-slate-800 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <ScienceBitLogo variant="dark" size="sm" showSubtitle={true} />
              <div className="hidden sm:flex items-center space-x-2 border-l border-slate-800 pl-3">
                <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {content.domainName || 'sciencebit.com.br'}
                </span>
              </div>
            </div>

            <nav className="flex items-center space-x-1 bg-slate-800/80 p-1 rounded-xl border border-slate-700">
              <button
                onClick={() => {
                  setActiveTab('preview');
                  setShowAdminPanel(false);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold bg-blue-600 hover:bg-blue-500 text-white shadow-sm transition-all cursor-pointer"
              >
                <Globe className="w-4 h-4" />
                <span>Ver Site</span>
              </button>

              <button
                onClick={() => setIsContentStudioOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold bg-emerald-600 hover:bg-emerald-500 text-white transition-all cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Publicar com IA</span>
              </button>

              <button
                onClick={() => setActiveTab('editor')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                  activeTab === 'editor'
                    ? 'bg-slate-700 text-white'
                    : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
                }`}
              >
                <Settings className="w-4 h-4" />
                <span>Editor</span>
              </button>

              <button
                onClick={() => setActiveTab('gcp-guide')}
                className={`hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                  activeTab === 'gcp-guide'
                    ? 'bg-slate-700 text-white'
                    : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
                }`}
              >
                <Radio className="w-4 h-4" />
                <span>DNS / GCP</span>
              </button>

              <button
                onClick={() => setActiveTab('deploy-files')}
                className={`hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                  activeTab === 'deploy-files'
                    ? 'bg-slate-700 text-white'
                    : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
                }`}
              >
                <FileCode className="w-4 h-4" />
                <span>Deploy</span>
              </button>

              <button
                onClick={() => setActiveTab('play-store')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                  activeTab === 'play-store'
                    ? 'bg-emerald-700 text-white font-bold'
                    : 'text-emerald-300 hover:text-white hover:bg-slate-700/50'
                }`}
              >
                <Play className="w-3.5 h-3.5 fill-current text-emerald-400" />
                <span>Play Store</span>
              </button>

              <button
                onClick={() => setIsExportOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold bg-slate-700 hover:bg-slate-600 text-white transition-all ml-1 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Exportar</span>
              </button>
            </nav>
          </div>
        </div>
      </header>

      <main className="flex-1 py-6 px-3 sm:px-6 lg:px-8 max-w-7xl w-full mx-auto">
        <div className="mb-4 bg-white p-3.5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between text-xs">
          <div className="flex items-center space-x-2 text-slate-600">
            <span className="font-semibold text-slate-800">Painel de Gestão ScienceBit</span>
            <span className="hidden sm:inline text-slate-400">
              · Artigos publicados: {publishedArticles.length}
            </span>
          </div>
          <button
            onClick={() => setShowAdminPanel(false)}
            className="font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>Voltar para o Site Oficial</span>
          </button>
        </div>

        {activeTab === 'editor' && (
          <SiteEditor
            content={content}
            setContent={setContent}
            onViewPreview={() => {
              setActiveTab('preview');
              setShowAdminPanel(false);
            }}
            onNavigateToDns={() => setActiveTab('gcp-guide')}
          />
        )}

        {activeTab === 'preview' && (
          <div className="rounded-3xl border border-slate-300 shadow-xl overflow-hidden bg-white">
            <SitePreview
              content={content}
              deviceView="desktop"
              articles={publishedArticles}
              articlesLoading={articlesLoading}
              onOpenArticle={handleOpenArticle}
              onOpenContentStudio={() => setIsContentStudioOpen(true)}
              onNavigateToGuide={() => setActiveTab('gcp-guide')}
              onNavigateToDns={() => setActiveTab('gcp-guide')}
              onOpenPrivacy={() => setIsPrivacyOpen(true)}
              onOpenMarketing={(appId) => {
                setMarketingAppId(appId || 'clima');
                setIsMarketingOpen(true);
              }}
            />
          </div>
        )}

        {activeTab === 'gcp-guide' && <GcpHostingGuide />}
        {activeTab === 'deploy-files' && <DeployConfigGenerator />}
        {activeTab === 'cost-calc' && <GcpCostCalculator />}
        {activeTab === 'play-store' && (
          <PlayStoreGuide
            onOpenPrivacyModal={() => setIsPrivacyOpen(true)}
            domainName={content.domainName || 'sciencebit.com.br'}
          />
        )}
      </main>

      <ContentStudioModal
        isOpen={isContentStudioOpen}
        onClose={() => setIsContentStudioOpen(false)}
        user={user}
        authReady={authReady}
        onArticlesChanged={() => loadPublishedArticles(true)}
        onPreviewArticle={(art) => {
          setIsContentStudioOpen(false);
          handleOpenArticle(art);
        }}
      />

      <ArticleReaderModal article={readingArticle} onClose={handleCloseArticle} />

      <AppMarketingModal
        isOpen={isMarketingOpen}
        onClose={() => setIsMarketingOpen(false)}
        initialAppId={marketingAppId}
      />

      <ExportModal
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        content={content}
      />

      <PrivacyPolicyModal
        isOpen={isPrivacyOpen}
        onClose={() => {
          setIsPrivacyOpen(false);
          if (
            window.location.hash === '#privacidade' ||
            window.location.hash === '#politica-de-privacidade' ||
            window.location.hash === '#privacy'
          ) {
            window.history.replaceState(null, '', window.location.pathname);
          }
        }}
        brandName={content.brandName}
        domainName={content.domainName || 'sciencebit.com.br'}
        contactEmail={content.contactEmail}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppInner />
    </ErrorBoundary>
  );
}
