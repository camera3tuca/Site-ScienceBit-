import React, { useEffect, useState } from 'react';
import { Article, APP_CATALOG } from '../lib/articles';
import {
  isSafeImageUrl,
  parseArticleVideoUrl,
  parseYouTubeUrl,
  type ParsedArticleVideo,
  type ParsedYouTubeVideo,
} from '../lib/media';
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
  Sparkles,
  Clock,
} from 'lucide-react';

interface ArticleReaderModalProps {
  article: Article | null;
  onClose: () => void;
}

const INLINE_IMAGE_REGEX = /^!\[([^\]]*)\]\((\S+?)(?:\s+"([^"]*)")?\)$/;
const INLINE_YOUTUBE_TAG_REGEX = /^\[youtube\]\((\S+)\)$/i;

function renderFormattedTextSegment(text: string, keyPrefix: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={`${keyPrefix}-b-${idx}`} className="font-bold text-slate-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={`${keyPrefix}-i-${idx}`} className="italic text-slate-600">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <React.Fragment key={`${keyPrefix}-t-${idx}`}>{part}</React.Fragment>;
  });
}

function renderInlineBold(text: string): React.ReactNode[] {
  const tokens = text.split(/(\[[^\]]+\]\(https?:\/\/[^\s)]+\)|https?:\/\/[^\s)]+)/g);
  const output: React.ReactNode[] = [];

  tokens.forEach((token, idx) => {
    if (!token) return;

    const mdLinkMatch = token.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
    if (mdLinkMatch) {
      const [, label, href] = mdLinkMatch;
      output.push(
        <a
          key={`link-${idx}`}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="font-bold text-emerald-700 hover:text-emerald-600 underline decoration-emerald-500/60 underline-offset-2 transition-colors"
        >
          {label}
        </a>
      );
      return;
    }

    if (/^https?:\/\/[^\s)]+$/.test(token)) {
      const cleanHref = token.replace(/[.,;:!?]+$/, '');
      const trailingPunct = token.slice(cleanHref.length);
      output.push(
        <React.Fragment key={`url-${idx}`}>
          <a
            href={cleanHref}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-blue-600 hover:text-blue-700 underline underline-offset-2 break-all transition-colors"
          >
            {cleanHref}
          </a>
          {trailingPunct}
        </React.Fragment>
      );
      return;
    }

    output.push(...renderFormattedTextSegment(token, `seg-${idx}`));
  });

  return output;
}

function renderYouTubePlayer(
  video: ParsedYouTubeVideo,
  title: string,
  key: React.Key
): React.ReactNode {
  if (video.isShorts) {
    return (
      <div
        key={key}
        className="my-4 mx-auto w-full max-w-[320px] sm:max-w-[360px] overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 shadow-sm"
      >
        <div className="relative aspect-[9/16] w-full">
          <iframe
            src={video.embedUrl}
            title={title}
            className="absolute inset-0 w-full h-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
            loading="lazy"
          />
        </div>
      </div>
    );
  }

  return (
    <div
      key={key}
      className="my-4 w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 shadow-sm"
    >
      <div className="relative aspect-video w-full">
        <iframe
          src={video.embedUrl}
          title={title}
          className="absolute inset-0 w-full h-full border-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          loading="lazy"
        />
      </div>
    </div>
  );
}

function inferVideoLanguageBadge(videoUrl: string): string {
  const lower = videoUrl.toLowerCase();
  if (lower.includes('-en.mp4') || lower.includes('_en.mp4')) {
    return 'English Video (EN)';
  }
  return 'Vídeo em Português (PT-BR)';
}

function renderMp4VideoPlayer(
  videoUrl: string,
  posterUrl: string | undefined,
  title: string,
  key: React.Key
): React.ReactNode {
  const langLabel = inferVideoLanguageBadge(videoUrl);
  return (
    <div
      key={key}
      className="my-4 w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 shadow-sm"
    >
      <div className="flex items-center justify-between gap-2 px-4 py-2 bg-slate-900 border-b border-slate-800 text-xs">
        <span className="font-bold text-emerald-400">{langLabel}</span>
        <a
          href={videoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-slate-300 hover:text-white font-semibold underline underline-offset-2"
        >
          MP4
        </a>
      </div>
      <video
        src={videoUrl}
        poster={posterUrl}
        title={title}
        controls
        playsInline
        preload="metadata"
        className="w-full max-h-[540px] block mx-auto bg-slate-950"
      />
    </div>
  );
}

function renderArticleVideoPlayer(
  video: ParsedArticleVideo,
  title: string,
  key: React.Key,
  posterUrl?: string
): React.ReactNode {
  if (video.kind === 'youtube') {
    return renderYouTubePlayer(video.youtube, title, key);
  }
  return renderMp4VideoPlayer(video.canonicalUrl, posterUrl, title, key);
}

const INLINE_VIDEO_TAG_REGEX = /^\[video\]\((\S+)\)$/i;

function parseSingleMediaLine(line: string, key: React.Key, articleTitle: string): React.ReactNode | null {
  const trimmed = line.trim();
  if (!trimmed) return null;

  const imgMatch = trimmed.match(INLINE_IMAGE_REGEX);
  if (imgMatch) {
    const [, rawAlt, rawUrl, rawCaption] = imgMatch;
    if (isSafeImageUrl(rawUrl)) {
      const altText = rawAlt.trim() || articleTitle || 'Imagem do artigo ScienceBit';
      const caption = (rawCaption || '').trim();
      return (
        <figure key={key} className="my-4 space-y-2">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
            <img
              src={rawUrl}
              alt={altText}
              loading="lazy"
              referrerPolicy="no-referrer"
              className="w-full h-auto max-h-[540px] object-contain mx-auto block"
            />
          </div>
          {caption && (
            <figcaption className="text-center text-xs text-slate-500 leading-relaxed px-2">
              {caption}
            </figcaption>
          )}
        </figure>
      );
    }
  }

  const ytTagMatch = trimmed.match(INLINE_YOUTUBE_TAG_REGEX);
  if (ytTagMatch) {
    const parsed = parseYouTubeUrl(ytTagMatch[1]);
    if (parsed) {
      return renderYouTubePlayer(parsed, `Vídeo: ${articleTitle}`, key);
    }
  }

  const videoTagMatch = trimmed.match(INLINE_VIDEO_TAG_REGEX);
  if (videoTagMatch) {
    const parsed = parseArticleVideoUrl(videoTagMatch[1]);
    if (parsed) {
      return renderArticleVideoPlayer(parsed, `Vídeo: ${articleTitle}`, key);
    }
  }

  // Also support a standalone YouTube or Storage MP4 URL placed on its own line
  if (/^https?:\/\/\S+$/i.test(trimmed)) {
    const parsed = parseArticleVideoUrl(trimmed);
    if (parsed) {
      return renderArticleVideoPlayer(parsed, `Vídeo: ${articleTitle}`, key);
    }
  }

  return null;
}

function renderStructuredContent(content: string, articleTitle: string): React.ReactNode[] {
  const blocks = content.split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
  const nodes: React.ReactNode[] = [];

  blocks.forEach((block, index) => {
    const singleBlockMedia = parseSingleMediaLine(block, `media-${index}`, articleTitle);
    if (singleBlockMedia) {
      nodes.push(singleBlockMedia);
      return;
    }

    if (block.startsWith('### ')) {
      nodes.push(
        <h4 key={index} className="text-base font-bold text-slate-900 pt-2">
          {block.replace(/^###\s+/, '')}
        </h4>
      );
      return;
    }
    if (block.startsWith('## ')) {
      nodes.push(
        <h3 key={index} className="text-lg sm:text-xl font-extrabold text-slate-900 pt-3">
          {block.replace(/^##\s+/, '')}
        </h3>
      );
      return;
    }
    if (block.startsWith('# ')) {
      nodes.push(
        <h3 key={index} className="text-xl font-black text-slate-900 pt-3">
          {block.replace(/^#\s+/, '')}
        </h3>
      );
      return;
    }

    const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
    const isList = lines.every((l) => l.startsWith('- ') || l.startsWith('* ') || l.startsWith('• '));

    if (isList) {
      nodes.push(
        <ul key={index} className="space-y-2 pl-4 list-disc text-sm text-slate-700 leading-relaxed">
          {lines.map((line, liIdx) => (
            <li key={liIdx}>{renderInlineBold(line.replace(/^[-*•]\s+/, ''))}</li>
          ))}
        </ul>
      );
      return;
    }

    // Handle blocks where media lines were inserted with single newlines alongside text
    const hasEmbeddedMediaLine =
      lines.length > 1 && lines.some((l) => parseSingleMediaLine(l, 'check', articleTitle) !== null);

    if (hasEmbeddedMediaLine) {
      let textBuffer: string[] = [];
      const flushTextBuffer = (subIdx: number) => {
        if (textBuffer.length === 0) return;
        nodes.push(
          <p key={`${index}-p-${subIdx}`} className="text-sm sm:text-[15px] text-slate-700 leading-relaxed">
            {renderInlineBold(textBuffer.join(' '))}
          </p>
        );
        textBuffer = [];
      };

      lines.forEach((line, lineIdx) => {
        const mediaEl = parseSingleMediaLine(line, `${index}-m-${lineIdx}`, articleTitle);
        if (mediaEl) {
          flushTextBuffer(lineIdx);
          nodes.push(mediaEl);
        } else {
          textBuffer.push(line);
        }
      });
      flushTextBuffer(lines.length);
      return;
    }

    nodes.push(
      <p key={index} className="text-sm sm:text-[15px] text-slate-700 leading-relaxed">
        {renderInlineBold(block)}
      </p>
    );
  });

  return nodes;
}

export const ArticleReaderModal: React.FC<ArticleReaderModalProps> = ({ article, onClose }) => {
  const [copiedKey, setCopiedKey] = useState<'link' | 'instagram' | null>(null);

  // Dynamically update document SEO, Open Graph, Twitter cards & Article JSON-LD while reading
  useEffect(() => {
    if (!article) return;

    const prevTitle = document.title;
    const articleFullTitle = `${article.seoTitle || article.title} | ScienceBit`;
    const articleDesc = article.seoDescription || article.excerpt;
    const articleCanonicalUrl = `${window.location.origin}/artigo/${encodeURIComponent(article.slug)}`;
    const absoluteCoverUrl = /^https?:\/\//i.test(article.coverImage)
      ? article.coverImage
      : `${window.location.origin}${article.coverImage.startsWith('/') ? '' : '/'}${article.coverImage}`;

    const metaUpdates: Array<{ selector: string; nextValue: string; prevValue: string | null }> = [
      { selector: 'meta[name="description"]', nextValue: articleDesc, prevValue: null },
      { selector: 'meta[property="og:type"]', nextValue: 'article', prevValue: null },
      { selector: 'meta[property="og:url"]', nextValue: articleCanonicalUrl, prevValue: null },
      { selector: 'meta[property="og:title"]', nextValue: articleFullTitle, prevValue: null },
      { selector: 'meta[property="og:description"]', nextValue: articleDesc, prevValue: null },
      { selector: 'meta[property="og:image"]', nextValue: absoluteCoverUrl, prevValue: null },
      { selector: 'meta[name="twitter:title"]', nextValue: articleFullTitle, prevValue: null },
      { selector: 'meta[name="twitter:description"]', nextValue: articleDesc, prevValue: null },
      { selector: 'meta[name="twitter:image"]', nextValue: absoluteCoverUrl, prevValue: null },
    ];

    document.title = articleFullTitle;
    metaUpdates.forEach((item) => {
      const el = document.querySelector(item.selector);
      if (el) {
        item.prevValue = el.getAttribute('content');
        el.setAttribute('content', item.nextValue);
      }
    });

    const jsonLdScript = document.createElement('script');
    jsonLdScript.type = 'application/ld+json';
    jsonLdScript.id = 'sciencebit-article-jsonld';
    jsonLdScript.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: article.title,
      description: articleDesc,
      image: absoluteCoverUrl,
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
      mainEntityOfPage: articleCanonicalUrl,
    });
    document.head.appendChild(jsonLdScript);

    return () => {
      document.title = prevTitle;
      metaUpdates.forEach((item) => {
        const el = document.querySelector(item.selector);
        if (el && item.prevValue !== null) {
          el.setAttribute('content', item.prevValue);
        }
      });
      const existing = document.getElementById('sciencebit-article-jsonld');
      if (existing) existing.remove();
    };
  }, [article]);

  if (!article) return null;

  const appMeta = APP_CATALOG.find((a) => a.id === article.appId);
  const featuredVideo = parseArticleVideoUrl(article.videoUrl || '');
  const articleUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/artigo/${encodeURIComponent(article.slug)}`
      : `https://sciencebit.com.br/artigo/${encodeURIComponent(article.slug)}`;

  const wordCount = (article.content || '').trim().split(/\s+/).filter(Boolean).length;
  const readingMinutes = Math.max(1, Math.round(wordCount / 190));

  const aiStudyPrompt = `Resuma e explique os principais pontos técnicos deste artigo oficial da ScienceBit Computer sobre ${article.appName}: ${articleUrl}`;
  const chatGptStudyUrl = `https://chatgpt.com/?q=${encodeURIComponent(aiStudyPrompt)}`;
  const perplexityStudyUrl = `https://www.perplexity.ai/search?q=${encodeURIComponent(aiStudyPrompt)}`;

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

          {/* TL;DR Summary + Ask ChatGPT / Perplexity GEO Box */}
          <div className="p-4 rounded-2xl bg-blue-50/90 border border-blue-200/80 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-blue-800">
                <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                <span>Resumo Rápido (TL;DR)</span>
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600">
                <Clock className="w-3 h-3" />
                <span>Leitura: ~{readingMinutes} min</span>
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-medium">
              {article.excerpt}
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <a
                href={chatGptStudyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold transition-colors"
              >
                <Sparkles className="w-3 h-3 text-emerald-400" />
                <span>Resumir no ChatGPT</span>
                <ExternalLink className="w-3 h-3 text-slate-400" />
              </a>
              <a
                href={perplexityStudyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 text-[11px] font-bold transition-colors"
              >
                <Sparkles className="w-3 h-3 text-blue-600" />
                <span>Explorar no Perplexity</span>
                <ExternalLink className="w-3 h-3 text-slate-400" />
              </a>
            </div>
          </div>

          {/* Optional Featured Video (YouTube or Storage MP4) */}
          {featuredVideo &&
            renderArticleVideoPlayer(
              featuredVideo,
              `Vídeo do artigo: ${article.title}`,
              'featured-video',
              article.coverImage
            )}

          {/* Structured Paragraphs, Inline Images & Inline Videos */}
          <div className="space-y-4">{renderStructuredContent(article.content, article.title)}</div>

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
