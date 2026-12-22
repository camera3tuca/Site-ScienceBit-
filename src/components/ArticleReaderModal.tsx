import React, { useEffect, useState } from 'react';
import { Article, APP_CATALOG } from '../lib/articles';
import {
  X,
  Play,
  ExternalLink,
  MessageCircle,
  Copy,
  Check,
  Calendar,
  Tag,
  Share2,
} from 'lucide-react';

interface ArticleReaderModalProps {
  article: Article | null;
  onClose: () => void;
}

function renderInlineBold(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-bold text-slate-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={idx} className="italic text-slate-600">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function renderStructuredContent(content: string): React.ReactNode[] {
  const blocks = content.split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);

  return blocks.map((block, index) => {
    if (block.startsWith('### ')) {
      return (
        <h4 key={index} className="text-base font-bold text-slate-900 pt-2">
          {block.replace(/^###\s+/, '')}
        </h4>
      );
    }
    if (block.startsWith('## ')) {
      return (
        <h3 key={index} className="text-lg sm:text-xl font-extrabold text-slate-900 pt-3">
          {block.replace(/^##\s+/, '')}
        </h3>
      );
    }
    if (block.startsWith('# ')) {
      return (
        <h3 key={index} className="text-xl font-black text-slate-900 pt-3">
          {block.replace(/^#\s+/, '')}
        </h3>
      );
    }

    const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
    const isList = lines.every((l) => l.startsWith('- ') || l.startsWith('* ') || l.startsWith('• '));

    if (isList) {
      return (
        <ul key={index} className="space-y-2 pl-4 list-disc text-sm text-slate-700 leading-relaxed">
          {lines.map((line, liIdx) => (
            <li key={liIdx}>{renderInlineBold(line.replace(/^[-*•]\s+/, ''))}</li>
          ))}
        </ul>
      );
    }

    return (
      <p key={index} className="text-sm sm:text-[15px] text-slate-700 leading-relaxed">
        {renderInlineBold(block)}
      </p>
    );
  });
}

export const ArticleReaderModal: React.FC<ArticleReaderModalProps> = ({ article, onClose }) => {
  const [copiedKey, setCopiedKey] = useState<'link' | 'instagram' | null>(null);

  // Dynamically update document SEO title, description & Article JSON-LD while reading
  useEffect(() => {
    if (!article) return;

    const prevTitle = document.title;
    const descEl = document.querySelector('meta[name="description"]');
    const prevDesc = descEl?.getAttribute('content') || '';

    document.title = `${article.seoTitle || article.title} | ScienceBit`;
    if (descEl) {
      descEl.setAttribute('content', article.seoDescription || article.excerpt);
    }

    const jsonLdScript = document.createElement('script');
    jsonLdScript.type = 'application/ld+json';
    jsonLdScript.id = 'sciencebit-article-jsonld';
    jsonLdScript.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: article.title,
      description: article.seoDescription || article.excerpt,
      author: {
        '@type': 'Person',
        name: article.authorName || 'Wilton de Paula Soares Junior (Tuca)',
      },
      publisher: {
        '@type': 'Organization',
        name: 'ScienceBit Computer',
        url: 'https://sciencebit.com.br',
      },
      datePublished: new Date(article.createdAtMs).toISOString(),
      dateModified: new Date(article.updatedAtMs).toISOString(),
      keywords: article.tags.join(', '),
      mainEntityOfPage: `${window.location.origin}/?artigo=${article.slug}`,
    });
    document.head.appendChild(jsonLdScript);

    return () => {
      document.title = prevTitle;
      if (descEl && prevDesc) {
        descEl.setAttribute('content', prevDesc);
      }
      const existing = document.getElementById('sciencebit-article-jsonld');
      if (existing) existing.remove();
    };
  }, [article]);

  if (!article) return null;

  const appMeta = APP_CATALOG.find((a) => a.id === article.appId);
  const articleUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/?artigo=${encodeURIComponent(article.slug)}`
      : `https://sciencebit.com.br/?artigo=${encodeURIComponent(article.slug)}`;

  const formattedDate = new Date(article.createdAtMs).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(
    article.whatsappCopy
      ? `${article.whatsappCopy}\n\nLeia completo: ${articleUrl}`
      : `${article.title}\n\n${article.excerpt}\n\nLeia completo: ${articleUrl}\nGoogle Play: ${article.appPlayUrl}`
  )}`;

  const handleCopy = async (text: string, key: 'link' | 'instagram') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2200);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
      onClick={onClose}
    >
      <article
        className="bg-white text-slate-900 rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200 relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Cover Visual */}
        <div className="relative h-48 sm:h-56 bg-slate-950 overflow-hidden rounded-t-3xl">
          <img
            src={article.coverImage}
            alt={article.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/55 to-slate-950/20" />

          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-white border border-slate-700 transition-colors cursor-pointer"
            aria-label="Fechar artigo"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="absolute bottom-4 left-5 right-5 text-white space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
              <span className="font-semibold text-emerald-300">{article.category}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                {formattedDate}
              </span>
              <span aria-hidden="true">·</span>
              <span>{article.authorName}</span>
            </div>
            <h2
              className="text-xl sm:text-2xl font-black leading-tight text-white"
              style={{ textWrap: 'balance' } as React.CSSProperties}
            >
              {article.title}
            </h2>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-8 space-y-6">
          {/* App CTA Banner */}
          <div className="p-4 rounded-2xl bg-slate-950 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-slate-800">
            <div className="flex items-center gap-3 min-w-0">
              {appMeta && (
                <img
                  src={appMeta.iconUrl}
                  alt={article.appName}
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 rounded-xl object-cover border border-slate-700 shrink-0"
                />
              )}
              <div className="min-w-0">
                <div className="text-[11px] font-semibold text-emerald-400">
                  Aplicativo Oficial no Google Play
                </div>
                <div className="text-sm font-black text-white truncate">{article.appName}</div>
              </div>
            </div>

            <a
              href={article.appPlayUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs whitespace-nowrap shrink-0 transition-colors"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Baixar no Google Play</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* Structured Paragraphs */}
          <div className="space-y-4">{renderStructuredContent(article.content)}</div>

          {/* Tags as quiet inline text */}
          {article.tags.length > 0 && (
            <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <Tag className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>{article.tags.join(' · ')}</span>
            </div>
          )}

          {/* Share Bar */}
          <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={whatsappShareUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-colors whitespace-nowrap shrink-0"
              >
                <MessageCircle className="w-4 h-4 fill-current" />
                <span>Compartilhar no WhatsApp</span>
              </a>

              <button
                onClick={() => handleCopy(articleUrl, 'link')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {copiedKey === 'link' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Link Copiado</span>
                  </>
                ) : (
                  <>
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Copiar Link</span>
                  </>
                )}
              </button>

              {article.instagramCopy && (
                <button
                  onClick={() => handleCopy(article.instagramCopy, 'instagram')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  {copiedKey === 'instagram' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Legenda Copiada</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copiar p/ Instagram</span>
                    </>
                  )}
                </button>
              )}
            </div>

            <a
              href={article.appPlayUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-bold text-blue-600 hover:underline whitespace-nowrap shrink-0"
            >
              Instalar {article.appName} →
            </a>
          </div>
        </div>
      </article>
    </div>
  );
};
