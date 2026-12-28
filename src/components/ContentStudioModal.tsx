import React, { useEffect, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  APP_CATALOG,
  type AppCatalogId,
  type Article,
  type ArticleDraftInput,
  createArticle,
  deleteArticleById,
  fetchAllArticlesForAdmin,
  slugifyText,
  STARTER_ARTICLES,
  updateArticle,
} from '../lib/articles';
import {
  ADMIN_EMAIL,
  isAdminUser,
  signInWithGoogle,
  signOutUser,
} from '../lib/firebase';
import {
  buildInlineImageMarkdown,
  buildInlineYouTubeMarkdown,
  isSafeImageUrl,
  parseYouTubeUrl,
  uploadArticleImage,
} from '../lib/media';
import {
  X,
  Sparkles,
  Loader2,
  Send,
  Save,
  Trash2,
  Edit3,
  Eye,
  MessageCircle,
  Copy,
  Check,
  LogIn,
  LogOut,
  FileText,
  Plus,
  Globe,
  CheckCircle2,
  AlertCircle,
  Lock,
  Image as ImageIcon,
  Upload,
  Video,
  RotateCcw,
} from 'lucide-react';

interface ContentStudioModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
  authReady: boolean;
  onArticlesChanged: () => void;
  onPreviewArticle: (article: Article) => void;
}

const CONTENT_TYPES = [
  'Artigo SEO e Guia Prático',
  'Novidade e Atualização do App',
  'Dica Rápida e Tutorial',
  'Comparativo e Benefícios',
];

const EMPTY_FORM: ArticleDraftInput = {
  title: '',
  slug: '',
  excerpt: '',
  content: '',
  appId: 'climaradarpro',
  appName: 'Clima Pro ScienceBit',
  appPlayUrl: 'https://play.google.com/store/apps/details?id=com.sciencebit.climaradarpro',
  category: 'Clima & Meteorologia',
  tags: ['Clima', 'Radar Doppler', 'ScienceBit'],
  seoTitle: '',
  seoDescription: '',
  whatsappCopy: '',
  instagramCopy: '',
  coverImage: '',
  videoUrl: '',
  status: 'published',
};

export const ContentStudioModal: React.FC<ContentStudioModalProps> = ({
  isOpen,
  onClose,
  user,
  authReady,
  onArticlesChanged,
  onPreviewArticle,
}) => {
  const [studioTab, setStudioTab] = useState<'create' | 'manage'>('create');
  const [selectedAppId, setSelectedAppId] = useState<AppCatalogId>('climaradarpro');
  const [contentType, setContentType] = useState<string>(CONTENT_TYPES[0]);
  const [topicInput, setTopicInput] = useState<string>('');
  const [form, setForm] = useState<ArticleDraftInput>(EMPTY_FORM);
  const [tagsText, setTagsText] = useState<string>('Clima, Radar Doppler, ScienceBit');
  const [editingId, setEditingId] = useState<string | null>(null);

  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [isSeeding, setIsSeeding] = useState<boolean>(false);
  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(false);
  const [adminArticles, setAdminArticles] = useState<Article[]>([]);
  const [loadingList, setLoadingList] = useState<boolean>(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Media upload & inline insertion states
  const [isUploadingCover, setIsUploadingCover] = useState<boolean>(false);
  const [coverPreviewError, setCoverPreviewError] = useState<boolean>(false);
  const [inlinePanel, setInlinePanel] = useState<'none' | 'image' | 'video'>('none');
  const [inlineImageUrl, setInlineImageUrl] = useState<string>('');
  const [inlineImageAlt, setInlineImageAlt] = useState<string>('');
  const [inlineImageCaption, setInlineImageCaption] = useState<string>('');
  const [isUploadingInline, setIsUploadingInline] = useState<boolean>(false);
  const [inlineVideoUrl, setInlineVideoUrl] = useState<string>('');
  const [inlineMediaError, setInlineMediaError] = useState<string | null>(null);

  const coverFileInputRef = useRef<HTMLInputElement | null>(null);
  const inlineFileInputRef = useRef<HTMLInputElement | null>(null);
  const contentTextareaRef = useRef<HTMLTextAreaElement | null>(null);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successBanner, setSuccessBanner] = useState<{
    message: string;
    whatsappCopy?: string;
    instagramCopy?: string;
    slug?: string;
  } | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const userIsAdmin = isAdminUser(user);
  const selectedApp =
    APP_CATALOG.find((a) => a.id === selectedAppId) || APP_CATALOG[0];

  const trimmedCoverInput = (form.coverImage || '').trim();
  const effectiveCoverPreview = trimmedCoverInput || selectedApp.coverImage;
  const isCustomCover =
    Boolean(trimmedCoverInput) && trimmedCoverInput !== selectedApp.coverImage;
  const parsedFeaturedVideo = parseYouTubeUrl(form.videoUrl || '');
  const hasInvalidFeaturedVideo = Boolean((form.videoUrl || '').trim()) && !parsedFeaturedVideo;
  const parsedInlineVideo = parseYouTubeUrl(inlineVideoUrl);

  const loadAdminArticles = async () => {
    if (!userIsAdmin) return;
    setLoadingList(true);
    setErrorMsg(null);
    try {
      const list = await fetchAllArticlesForAdmin();
      setAdminArticles(list);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Erro ao carregar os artigos do banco de dados.'
      );
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    if (isOpen && authReady && userIsAdmin) {
      loadAdminArticles();
    }
  }, [isOpen, authReady, userIsAdmin]);

  if (!isOpen) return null;

  const handleSelectApp = (appId: AppCatalogId) => {
    const appItem = APP_CATALOG.find((a) => a.id === appId) || APP_CATALOG[0];
    setSelectedAppId(appId);
    setCoverPreviewError(false);
    setForm((prev) => {
      const currentCover = (prev.coverImage || '').trim();
      const isDefaultCatalogCover =
        !currentCover || APP_CATALOG.some((c) => c.coverImage === currentCover);
      return {
        ...prev,
        appId: appItem.id,
        appName: appItem.name,
        appPlayUrl: appItem.playUrl,
        category: appItem.category,
        coverImage: isDefaultCatalogCover ? '' : prev.coverImage,
      };
    });
  };

  const handleCoverFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setIsUploadingCover(true);
    setErrorMsg(null);
    setCoverPreviewError(false);
    try {
      const downloadUrl = await uploadArticleImage(file, 'covers');
      setForm((prev) => ({ ...prev, coverImage: downloadUrl }));
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Erro ao enviar imagem de capa.'
      );
    } finally {
      setIsUploadingCover(false);
    }
  };

  const handleInlineImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setIsUploadingInline(true);
    setInlineMediaError(null);
    try {
      const downloadUrl = await uploadArticleImage(file, 'inline');
      setInlineImageUrl(downloadUrl);
    } catch (err) {
      setInlineMediaError(
        err instanceof Error ? err.message : 'Erro ao enviar imagem do artigo.'
      );
    } finally {
      setIsUploadingInline(false);
    }
  };

  const insertSnippetAtCursor = (snippet: string) => {
    const textarea = contentTextareaRef.current;
    setForm((prev) => {
      const current = prev.content || '';
      if (!textarea) {
        const sep = current.trim().length > 0 ? '\n\n' : '';
        return { ...prev, content: `${current.trimEnd()}${sep}${snippet}\n\n` };
      }

      const start = textarea.selectionStart ?? current.length;
      const end = textarea.selectionEnd ?? current.length;
      const before = current.slice(0, start);
      const after = current.slice(end);
      const prefix = before.length === 0 ? '' : before.endsWith('\n\n') ? '' : before.endsWith('\n') ? '\n' : '\n\n';
      const suffix = after.length === 0 ? '\n' : after.startsWith('\n\n') ? '' : after.startsWith('\n') ? '\n' : '\n\n';
      const updated = `${before}${prefix}${snippet}${suffix}${after}`;

      requestAnimationFrame(() => {
        const nextPos = before.length + prefix.length + snippet.length + suffix.length;
        textarea.focus();
        textarea.setSelectionRange(nextPos, nextPos);
      });

      return { ...prev, content: updated };
    });
  };

  const handleInsertInlineImage = () => {
    const cleanUrl = inlineImageUrl.trim();
    if (!cleanUrl || !isSafeImageUrl(cleanUrl)) {
      setInlineMediaError('Envie uma imagem ou informe uma URL válida começando com https://');
      return;
    }

    const markdown = buildInlineImageMarkdown(
      cleanUrl,
      inlineImageAlt.trim() || form.title || selectedApp.name,
      inlineImageCaption.trim()
    );
    insertSnippetAtCursor(markdown);
    setInlineImageUrl('');
    setInlineImageAlt('');
    setInlineImageCaption('');
    setInlineMediaError(null);
    setInlinePanel('none');
  };

  const handleInsertInlineVideo = () => {
    const parsed = parseYouTubeUrl(inlineVideoUrl);
    if (!parsed) {
      setInlineMediaError(
        'Link do YouTube inválido. Cole um link normal (youtube.com/watch?v=...), youtu.be ou Shorts.'
      );
      return;
    }

    const markdown = buildInlineYouTubeMarkdown(parsed.canonicalUrl);
    insertSnippetAtCursor(markdown);
    setInlineVideoUrl('');
    setInlineMediaError(null);
    setInlinePanel('none');
  };

  const handleSignIn = async () => {
    setIsAuthLoading(true);
    setErrorMsg(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Não foi possível concluir o login com o Google.'
      );
    } finally {
      setIsAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOutUser();
      setAdminArticles([]);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro ao sair da conta.');
    }
  };

  const handleGenerateWithAI = async () => {
    setIsGenerating(true);
    setErrorMsg(null);
    setSuccessBanner(null);

    try {
      const response = await fetch('/api/content/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          appId: selectedAppId,
          topic: topicInput.trim(),
          contentType,
          tone: 'Profissional, claro, prático e persuasivo',
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'Falha ao gerar conteúdo com IA.');
      }

      const generatedTags: string[] = Array.isArray(data.tags) ? data.tags : [selectedApp.category];
      setForm((prev) => ({
        title: data.title || '',
        slug: data.slug || slugifyText(data.title || selectedApp.name),
        excerpt: data.excerpt || '',
        content: data.content || '',
        appId: selectedApp.id,
        appName: data.appName || selectedApp.name,
        appPlayUrl: data.appPlayUrl || selectedApp.playUrl,
        category: data.category || selectedApp.category,
        tags: generatedTags,
        seoTitle: data.seoTitle || data.title || '',
        seoDescription: data.seoDescription || data.excerpt || '',
        whatsappCopy: data.whatsappCopy || '',
        instagramCopy: data.instagramCopy || '',
        coverImage:
          prev.coverImage && !APP_CATALOG.some((c) => c.coverImage === prev.coverImage)
            ? prev.coverImage
            : '',
        videoUrl: prev.videoUrl || '',
        status: 'published',
      }));
      setCoverPreviewError(false);
      setTagsText(generatedTags.join(', '));
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Não foi possível gerar o conteúdo agora. Tente novamente.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveArticle = async (targetStatus: 'published' | 'draft') => {
    if (!user || !userIsAdmin) {
      setErrorMsg(`Faça login com a conta administradora (${ADMIN_EMAIL}) para publicar.`);
      return;
    }

    setIsSaving(true);
    setErrorMsg(null);
    setSuccessBanner(null);

    try {
      const parsedTags = tagsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean)
        .slice(0, 8);

      const payload: ArticleDraftInput = {
        ...form,
        slug: form.slug.trim() ? slugifyText(form.slug) : slugifyText(form.title),
        tags: parsedTags.length > 0 ? parsedTags : [form.category],
        coverImage: (form.coverImage || '').trim(),
        videoUrl: (form.videoUrl || '').trim(),
        status: targetStatus,
      };

      const wasEditing = Boolean(editingId);
      if (editingId) {
        await updateArticle(editingId, payload);
      } else {
        const createdId = await createArticle(payload, user);
        setEditingId(createdId);
      }

      setForm((prev) => ({
        ...prev,
        slug: payload.slug,
        status: targetStatus,
      }));

      setSuccessBanner({
        message:
          targetStatus === 'published'
            ? wasEditing
              ? 'Artigo atualizado e publicado no site!'
              : 'Artigo publicado no site com sucesso!'
            : wasEditing
            ? 'Alterações salvas como rascunho!'
            : 'Rascunho salvo com sucesso!',
        whatsappCopy: payload.whatsappCopy,
        instagramCopy: payload.instagramCopy,
        slug: payload.slug,
      });

      await loadAdminArticles();
      onArticlesChanged();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro ao salvar o artigo.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleEditExisting = (article: Article) => {
    const appMeta = APP_CATALOG.find((c) => c.id === article.appId);
    const isUsingDefaultCover = appMeta && article.coverImage === appMeta.coverImage;
    setEditingId(article.id);
    setSelectedAppId(article.appId);
    setForm({
      title: article.title,
      slug: article.slug,
      excerpt: article.excerpt,
      content: article.content,
      appId: article.appId,
      appName: article.appName,
      appPlayUrl: article.appPlayUrl,
      category: article.category,
      tags: article.tags,
      seoTitle: article.seoTitle,
      seoDescription: article.seoDescription,
      whatsappCopy: article.whatsappCopy,
      instagramCopy: article.instagramCopy,
      coverImage: isUsingDefaultCover ? '' : article.coverImage,
      videoUrl: article.videoUrl || '',
      status: article.status,
    });
    setCoverPreviewError(false);
    setInlinePanel('none');
    setInlineMediaError(null);
    setTagsText(article.tags.join(', '));
    setSuccessBanner(null);
    setErrorMsg(null);
    setStudioTab('create');
  };

  const handleToggleStatus = async (article: Article) => {
    setErrorMsg(null);
    try {
      const nextStatus = article.status === 'published' ? 'draft' : 'published';
      await updateArticle(article.id, {
        title: article.title,
        slug: article.slug,
        excerpt: article.excerpt,
        content: article.content,
        appId: article.appId,
        appName: article.appName,
        appPlayUrl: article.appPlayUrl,
        category: article.category,
        tags: article.tags,
        seoTitle: article.seoTitle,
        seoDescription: article.seoDescription,
        whatsappCopy: article.whatsappCopy,
        instagramCopy: article.instagramCopy,
        coverImage: article.coverImage,
        videoUrl: article.videoUrl || '',
        status: nextStatus,
      });
      await loadAdminArticles();
      onArticlesChanged();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro ao alterar o status do artigo.');
    }
  };

  const handleDelete = async (articleId: string) => {
    setErrorMsg(null);
    try {
      await deleteArticleById(articleId);
      setConfirmDeleteId(null);
      await loadAdminArticles();
      onArticlesChanged();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro ao excluir o artigo.');
    }
  };

  const handleSeedStarterArticles = async () => {
    if (!user || !userIsAdmin) return;
    setIsSeeding(true);
    setErrorMsg(null);
    try {
      for (const starter of STARTER_ARTICLES) {
        await createArticle(starter, user);
      }
      await loadAdminArticles();
      onArticlesChanged();
      setSuccessBanner({
        message: '3 artigos iniciais de SEO foram publicados no site com sucesso!',
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro ao publicar artigos iniciais.');
    } finally {
      setIsSeeding(false);
    }
  };

  const handleCopyText = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(key);
      setTimeout(() => setCopiedField(null), 2200);
    } catch {
      // Ignore clipboard failures
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setTopicInput('');
    setForm({
      ...EMPTY_FORM,
      appId: selectedApp.id,
      appName: selectedApp.name,
      appPlayUrl: selectedApp.playUrl,
      category: selectedApp.category,
      coverImage: '',
      videoUrl: '',
    });
    setCoverPreviewError(false);
    setInlinePanel('none');
    setInlineImageUrl('');
    setInlineImageAlt('');
    setInlineImageCaption('');
    setInlineVideoUrl('');
    setInlineMediaError(null);
    setTagsText(selectedApp.category);
    setSuccessBanner(null);
    setErrorMsg(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-slate-900 text-white border border-slate-800 rounded-3xl max-w-5xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-5 py-4 bg-slate-950 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600/20 border border-blue-500/40 flex items-center justify-center text-blue-400 shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-white leading-tight">
                Estúdio de Publicação &amp; SEO dos Apps
              </h2>
              <p className="text-xs text-slate-400">
                Gere artigos otimizados com IA, publique no sciencebit.com.br e compartilhe no WhatsApp e Instagram.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {user && (
              <div className="hidden sm:flex items-center gap-2 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-xl text-xs">
                <span className="text-slate-300 truncate max-w-[180px]">{user.email}</span>
                <button
                  onClick={handleSignOut}
                  className="text-slate-400 hover:text-white cursor-pointer"
                  title="Sair da conta"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
              aria-label="Fechar estúdio"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Auth Gate */}
        {!authReady ? (
          <div className="p-12 flex items-center justify-center gap-3 text-slate-300 text-sm">
            <Loader2 className="w-5 h-5 animate-spin text-blue-400" />
            <span>Verificando sessão...</span>
          </div>
        ) : !userIsAdmin ? (
          <div className="p-8 sm:p-12 text-center space-y-5 max-w-md mx-auto">
            <div className="w-14 h-14 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center mx-auto text-blue-400">
              <Lock className="w-7 h-7" />
            </div>
            <div className="space-y-2">
              <h3 className="text-lg font-black text-white">
                Acesso Exclusivo do Administrador
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Entre com sua conta Google administradora (<strong>{ADMIN_EMAIL}</strong>) para gerar conteúdos com IA e publicar artigos no site oficial.
              </p>
            </div>

            {user && !userIsAdmin && (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs">
                Você entrou como <strong>{user.email}</strong>, mas apenas <strong>{ADMIN_EMAIL}</strong> tem permissão para publicar.
              </div>
            )}

            {errorMsg && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs">
                {errorMsg}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
              <button
                onClick={handleSignIn}
                disabled={isAuthLoading}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs sm:text-sm shadow-lg transition-colors cursor-pointer disabled:opacity-60"
              >
                {isAuthLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <LogIn className="w-4 h-4" />
                )}
                <span>Entrar com Google</span>
              </button>

              {user && (
                <button
                  onClick={handleSignOut}
                  className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Trocar conta</span>
                </button>
              )}
            </div>
          </div>
        ) : (
          <>
            {/* Navigation Tabs inside Studio */}
            <div className="px-5 py-3 bg-slate-900 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800">
                <button
                  onClick={() => setStudioTab('create')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    studioTab === 'create'
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{editingId ? 'Editando Artigo' : 'Gerar & Publicar'}</span>
                </button>
                <button
                  onClick={() => {
                    setStudioTab('manage');
                    loadAdminArticles();
                  }}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    studioTab === 'manage'
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Artigos Salvos ({adminArticles.length})</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                {adminArticles.length === 0 && !loadingList && (
                  <button
                    onClick={handleSeedStarterArticles}
                    disabled={isSeeding}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 font-bold text-xs transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {isSeeding ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Globe className="w-3.5 h-3.5" />
                    )}
                    <span>Publicar 3 Artigos Iniciais</span>
                  </button>
                )}

                {editingId && (
                  <button
                    onClick={resetForm}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Novo Artigo</span>
                  </button>
                )}
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {errorMsg && (
                <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {successBanner && (
                <div className="p-4 rounded-2xl bg-emerald-950/70 border border-emerald-500/40 text-emerald-200 space-y-3">
                  <div className="flex items-center gap-2 text-sm font-bold text-emerald-300">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{successBanner.message}</span>
                  </div>
                  {(successBanner.whatsappCopy || successBanner.instagramCopy) && (
                    <div className="flex flex-wrap items-center gap-2">
                      {successBanner.whatsappCopy && (
                        <a
                          href={`https://wa.me/?text=${encodeURIComponent(
                            `${successBanner.whatsappCopy}${
                              successBanner.slug
                                ? `\n\nLeia no site: ${window.location.origin}/?artigo=${successBanner.slug}`
                                : ''
                            }`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs"
                        >
                          <MessageCircle className="w-3.5 h-3.5 fill-current" />
                          <span>Divulgar no WhatsApp</span>
                        </a>
                      )}
                      {successBanner.instagramCopy && (
                        <button
                          onClick={() =>
                            handleCopyText(successBanner.instagramCopy || '', 'banner-ig')
                          }
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white border border-slate-700 font-semibold text-xs cursor-pointer"
                        >
                          {copiedField === 'banner-ig' ? (
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                          <span>
                            {copiedField === 'banner-ig'
                              ? 'Legenda Copiada!'
                              : 'Copiar Legenda Instagram'}
                          </span>
                        </button>
                      )}
                      {successBanner.slug && (
                        <button
                          onClick={() =>
                            handleCopyText(
                              `${window.location.origin}/?artigo=${successBanner.slug}`,
                              'banner-link'
                            )
                          }
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white border border-slate-700 font-semibold text-xs cursor-pointer"
                        >
                          {copiedField === 'banner-link' ? (
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                          <span>
                            {copiedField === 'banner-link' ? 'Link Copiado!' : 'Copiar Link'}
                          </span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}

              {studioTab === 'create' ? (
                <div className="space-y-5">
                  {/* Step 1: AI Generator Card */}
                  <div className="bg-slate-950 rounded-2xl border border-slate-800 p-4 sm:p-5 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-black text-white">
                          1. Gerador Automático de Conteúdo SEO &amp; Redes Sociais
                        </h3>
                        <p className="text-xs text-slate-400">
                          Escolha o aplicativo e gere o artigo completo + SEO + mensagens prontas para WhatsApp e Instagram.
                        </p>
                      </div>
                    </div>

                    {/* App Picker */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                      {APP_CATALOG.map((item) => {
                        const active = item.id === selectedAppId;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => handleSelectApp(item.id)}
                            className={`flex items-center gap-2 p-2 rounded-xl border text-left transition-all cursor-pointer ${
                              active
                                ? 'bg-blue-600/20 border-blue-500 text-white'
                                : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
                            }`}
                          >
                            <img
                              src={item.iconUrl}
                              alt={item.name}
                              referrerPolicy="no-referrer"
                              className="w-7 h-7 rounded-lg object-cover shrink-0"
                            />
                            <span className="text-[11px] font-bold truncate">{item.shortName}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Content Type + Custom Topic */}
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                      <div className="md:col-span-4">
                        <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                          Formato do Conteúdo
                        </label>
                        <select
                          value={contentType}
                          onChange={(e) => setContentType(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          {CONTENT_TYPES.map((ct) => (
                            <option key={ct} value={ct}>
                              {ct}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="md:col-span-5">
                        <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                          Tema ou Assunto (opcional)
                        </label>
                        <input
                          type="text"
                          value={topicInput}
                          onChange={(e) => setTopicInput(e.target.value)}
                          placeholder="Deixe vazio para a IA sugerir ou digite o tema..."
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>

                      <div className="md:col-span-3 flex items-end">
                        <button
                          type="button"
                          onClick={handleGenerateWithAI}
                          disabled={isGenerating}
                          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-md transition-colors cursor-pointer disabled:opacity-60"
                        >
                          {isGenerating ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin" />
                              <span>Gerando...</span>
                            </>
                          ) : (
                            <>
                              <Sparkles className="w-4 h-4" />
                              <span>Gerar com IA</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Clickable Topic Suggestions */}
                    <div className="space-y-1.5">
                      <div className="text-[11px] text-slate-400">
                        Sugestões rápidas para <strong>{selectedApp.name}</strong>:
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedApp.suggestedTopics.map((suggestion, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setTopicInput(suggestion)}
                            className="text-[11px] text-left px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white transition-colors cursor-pointer"
                          >
                            {suggestion}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Step 2: Review & Publish Editor */}
                  <div className="bg-slate-950 rounded-2xl border border-slate-800 p-4 sm:p-5 space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-black text-white">
                        2. Revisão &amp; Publicação no Site
                      </h3>
                      <span className="text-[11px] text-slate-400">
                        App vinculado: <strong className="text-emerald-400">{form.appName}</strong>
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                      <div className="md:col-span-8">
                        <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                          Título do Artigo *
                        </label>
                        <input
                          type="text"
                          maxLength={160}
                          value={form.title}
                          onChange={(e) => {
                            const val = e.target.value;
                            setForm((prev) => ({
                              ...prev,
                              title: val,
                              slug: editingId ? prev.slug : slugifyText(val),
                            }));
                          }}
                          placeholder="Ex: Como acompanhar chuvas ao vivo com o Clima Pro ScienceBit"
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>

                      <div className="md:col-span-4">
                        <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                          Categoria *
                        </label>
                        <input
                          type="text"
                          maxLength={60}
                          value={form.category}
                          onChange={(e) => setForm({ ...form, category: e.target.value })}
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                      <div className="md:col-span-7">
                        <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                          Resumo Curto (Card do Site) *
                        </label>
                        <input
                          type="text"
                          maxLength={320}
                          value={form.excerpt}
                          onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
                          placeholder="Resumo em 1 a 2 frases..."
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div className="md:col-span-5">
                        <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                          Tags SEO (separadas por vírgula)
                        </label>
                        <input
                          type="text"
                          value={tagsText}
                          onChange={(e) => setTagsText(e.target.value)}
                          placeholder="Clima, Radar Doppler, Android"
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>

                    {/* Cover Image & Featured Video Section */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 pt-2 border-t border-slate-800">
                      {/* Cover Image Field */}
                      <div className="lg:col-span-7 space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <label className="text-[11px] font-semibold text-slate-300 flex items-center gap-1.5">
                            <ImageIcon className="w-3.5 h-3.5 text-blue-400" />
                            <span>Imagem de capa</span>
                          </label>
                          <div className="flex items-center gap-1.5">
                            <input
                              ref={coverFileInputRef}
                              type="file"
                              accept="image/jpeg,image/png,image/webp,image/gif"
                              onChange={handleCoverFileChange}
                              className="hidden"
                            />
                            <button
                              type="button"
                              onClick={() => coverFileInputRef.current?.click()}
                              disabled={isUploadingCover}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/40 text-blue-300 text-[11px] font-bold transition-colors cursor-pointer disabled:opacity-50"
                            >
                              {isUploadingCover ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                              ) : (
                                <Upload className="w-3 h-3" />
                              )}
                              <span>
                                {isUploadingCover ? 'Enviando...' : 'Enviar do computador'}
                              </span>
                            </button>
                            {isCustomCover && (
                              <button
                                type="button"
                                onClick={() => {
                                  setForm((prev) => ({ ...prev, coverImage: '' }));
                                  setCoverPreviewError(false);
                                }}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-semibold transition-colors cursor-pointer"
                                title="Voltar para a imagem padrão do app"
                              >
                                <RotateCcw className="w-3 h-3" />
                                <span>Usar padrão</span>
                              </button>
                            )}
                          </div>
                        </div>

                        <input
                          type="url"
                          maxLength={1000}
                          value={form.coverImage}
                          onChange={(e) => {
                            setCoverPreviewError(false);
                            setForm((prev) => ({ ...prev, coverImage: e.target.value }));
                          }}
                          placeholder="Cole uma URL https:// ou deixe vazio para usar a imagem padrão do app"
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />

                        {/* Live Cover Preview */}
                        <div className="rounded-xl overflow-hidden border border-slate-800 bg-slate-900">
                          <div className="relative aspect-[16/7] bg-slate-950 overflow-hidden">
                            {!coverPreviewError ? (
                              <img
                                src={effectiveCoverPreview}
                                alt={form.title || 'Pré-visualização da imagem de capa'}
                                referrerPolicy="no-referrer"
                                onError={() => setCoverPreviewError(true)}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex flex-col items-center justify-center gap-1.5 text-amber-300 px-4 text-center">
                                <AlertCircle className="w-5 h-5" />
                                <span className="text-[11px]">
                                  Não foi possível carregar essa URL. Verifique o endereço ou envie a imagem do computador.
                                </span>
                              </div>
                            )}
                          </div>
                          <div className="px-3 py-1.5 flex items-center justify-between text-[10px] text-slate-400 border-t border-slate-800">
                            <span>
                              {isCustomCover
                                ? 'Prévia da capa personalizada (usada no card e no compartilhamento)'
                                : `Usando imagem padrão de ${selectedApp.shortName}`}
                            </span>
                            <span className="text-slate-500">JPG, PNG, WebP até 5 MB</span>
                          </div>
                        </div>
                      </div>

                      {/* Optional YouTube Video Field */}
                      <div className="lg:col-span-5 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <label className="text-[11px] font-semibold text-slate-300 flex items-center gap-1.5">
                            <Video className="w-3.5 h-3.5 text-red-400" />
                            <span>Vídeo (YouTube opcional)</span>
                          </label>
                          {form.videoUrl && (
                            <button
                              type="button"
                              onClick={() => setForm((prev) => ({ ...prev, videoUrl: '' }))}
                              className="text-[11px] text-slate-400 hover:text-white cursor-pointer"
                            >
                              Remover vídeo
                            </button>
                          )}
                        </div>

                        <input
                          type="url"
                          maxLength={300}
                          value={form.videoUrl || ''}
                          onChange={(e) => setForm((prev) => ({ ...prev, videoUrl: e.target.value }))}
                          placeholder="youtube.com/watch?v=..., youtu.be/... ou Shorts"
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />

                        {hasInvalidFeaturedVideo ? (
                          <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[11px] flex items-start gap-2">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                            <span>
                              Link inválido. Aceita links do YouTube normal, youtu.be ou YouTube Shorts.
                            </span>
                          </div>
                        ) : parsedFeaturedVideo ? (
                          <div className="rounded-xl overflow-hidden border border-slate-800 bg-slate-950">
                            <div className="relative aspect-video w-full">
                              <iframe
                                src={parsedFeaturedVideo.embedUrl}
                                title="Prévia do vídeo do YouTube"
                                className="w-full h-full border-0"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                                loading="lazy"
                              />
                            </div>
                            <div className="px-3 py-1.5 text-[10px] text-emerald-400 border-t border-slate-800 flex items-center justify-between">
                              <span>
                                {parsedFeaturedVideo.isShorts
                                  ? 'YouTube Shorts válido pronto para incorporar'
                                  : 'Vídeo do YouTube válido pronto para incorporar'}
                              </span>
                            </div>
                          </div>
                        ) : (
                          <div className="rounded-xl border border-dashed border-slate-800 bg-slate-900/50 p-3.5 text-[11px] text-slate-400 leading-relaxed">
                            Cole um link do YouTube (vídeo normal, <code>youtu.be</code> ou{' '}
                            <code>Shorts</code>) para exibir o player incorporado no topo do artigo. Deixe em branco se não houver vídeo.
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Article Body + Inline Media Insertion Toolbar */}
                    <div className="space-y-2.5 pt-2 border-t border-slate-800">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <label className="text-[11px] font-semibold text-slate-300">
                          Conteúdo Completo do Artigo (suporta ## subtítulos, listas com -, imagens e vídeos) *
                        </label>

                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setInlineMediaError(null);
                              setInlinePanel((prev) => (prev === 'image' ? 'none' : 'image'));
                            }}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                              inlinePanel === 'image'
                                ? 'bg-blue-600 text-white border-blue-500'
                                : 'bg-slate-900 hover:bg-slate-800 text-blue-300 border-slate-700'
                            }`}
                          >
                            <ImageIcon className="w-3.5 h-3.5" />
                            <span>Inserir imagem no texto</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setInlineMediaError(null);
                              setInlinePanel((prev) => (prev === 'video' ? 'none' : 'video'));
                            }}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                              inlinePanel === 'video'
                                ? 'bg-red-600 text-white border-red-500'
                                : 'bg-slate-900 hover:bg-slate-800 text-red-300 border-slate-700'
                            }`}
                          >
                            <Video className="w-3.5 h-3.5" />
                            <span>Inserir vídeo no texto</span>
                          </button>
                        </div>
                      </div>

                      {/* Inline Image Insert Panel */}
                      {inlinePanel === 'image' && (
                        <div className="p-3.5 rounded-xl bg-slate-900 border border-blue-500/40 space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-bold text-white">
                              Inserir imagem no meio do artigo
                            </span>
                            <div className="flex items-center gap-2">
                              <input
                                ref={inlineFileInputRef}
                                type="file"
                                accept="image/jpeg,image/png,image/webp,image/gif"
                                onChange={handleInlineImageUpload}
                                className="hidden"
                              />
                              <button
                                type="button"
                                onClick={() => inlineFileInputRef.current?.click()}
                                disabled={isUploadingInline}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-bold transition-colors cursor-pointer disabled:opacity-50"
                              >
                                {isUploadingInline ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                  <Upload className="w-3.5 h-3.5" />
                                )}
                                <span>
                                  {isUploadingInline ? 'Enviando...' : 'Enviar do computador'}
                                </span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setInlinePanel('none')}
                                className="p-1 text-slate-400 hover:text-white cursor-pointer"
                                aria-label="Fechar painel de imagem"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
                            <div className="md:col-span-5">
                              <label className="block text-[10px] font-semibold text-slate-400 mb-1">
                                URL da imagem (ou envie acima) *
                              </label>
                              <input
                                type="url"
                                value={inlineImageUrl}
                                onChange={(e) => {
                                  setInlineMediaError(null);
                                  setInlineImageUrl(e.target.value);
                                }}
                                placeholder="https://..."
                                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                              />
                            </div>
                            <div className="md:col-span-4">
                              <label className="block text-[10px] font-semibold text-slate-400 mb-1">
                                Texto alternativo (SEO)
                              </label>
                              <input
                                type="text"
                                maxLength={160}
                                value={inlineImageAlt}
                                onChange={(e) => setInlineImageAlt(e.target.value)}
                                placeholder="Ex: Mapa do radar Doppler ao vivo"
                                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                              />
                            </div>
                            <div className="md:col-span-3">
                              <label className="block text-[10px] font-semibold text-slate-400 mb-1">
                                Legenda (opcional)
                              </label>
                              <input
                                type="text"
                                maxLength={200}
                                value={inlineImageCaption}
                                onChange={(e) => setInlineImageCaption(e.target.value)}
                                placeholder="Ex: Tela do aplicativo"
                                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                              />
                            </div>
                          </div>

                          {inlineImageUrl.trim() && isSafeImageUrl(inlineImageUrl) && (
                            <div className="flex items-center gap-3 p-2 rounded-lg bg-slate-950 border border-slate-800">
                              <img
                                src={inlineImageUrl.trim()}
                                alt={inlineImageAlt || 'Prévia'}
                                referrerPolicy="no-referrer"
                                className="w-16 h-12 rounded-md object-cover shrink-0 bg-slate-900"
                              />
                              <div className="min-w-0 flex-1 text-[11px] text-slate-300 truncate">
                                {inlineImageCaption || inlineImageAlt || 'Pronta para inserir no texto'}
                              </div>
                            </div>
                          )}

                          {inlineMediaError && (
                            <p className="text-[11px] text-amber-300">{inlineMediaError}</p>
                          )}

                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setInlinePanel('none')}
                              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold cursor-pointer"
                            >
                              Cancelar
                            </button>
                            <button
                              type="button"
                              onClick={handleInsertInlineImage}
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <span>Inserir na posição do cursor</span>
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Inline YouTube Video Insert Panel */}
                      {inlinePanel === 'video' && (
                        <div className="p-3.5 rounded-xl bg-slate-900 border border-red-500/40 space-y-3">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-white">
                              Inserir vídeo do YouTube no meio do texto
                            </span>
                            <button
                              type="button"
                              onClick={() => setInlinePanel('none')}
                              className="p-1 text-slate-400 hover:text-white cursor-pointer"
                              aria-label="Fechar painel de vídeo"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="flex flex-col sm:flex-row gap-2">
                            <input
                              type="url"
                              value={inlineVideoUrl}
                              onChange={(e) => {
                                setInlineMediaError(null);
                                setInlineVideoUrl(e.target.value);
                              }}
                              placeholder="Cole o link do YouTube (normal, youtu.be ou Shorts)..."
                              className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-red-500"
                            />
                            <button
                              type="button"
                              onClick={handleInsertInlineVideo}
                              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <span>Inserir vídeo</span>
                            </button>
                          </div>

                          {parsedInlineVideo && (
                            <p className="text-[11px] text-emerald-400">
                              {parsedInlineVideo.isShorts
                                ? 'YouTube Shorts reconhecido — será inserido como player responsivo no ponto do cursor.'
                                : 'Vídeo do YouTube reconhecido — será inserido como player responsivo no ponto do cursor.'}
                            </p>
                          )}

                          {inlineMediaError && (
                            <p className="text-[11px] text-amber-300">{inlineMediaError}</p>
                          )}
                        </div>
                      )}

                      <textarea
                        ref={contentTextareaRef}
                        rows={8}
                        maxLength={20000}
                        value={form.content}
                        onChange={(e) => setForm({ ...form, content: e.target.value })}
                        placeholder="Clique em 'Gerar com IA' acima ou escreva seu artigo aqui..."
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-white leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    {/* SEO & Social Copies Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-slate-800">
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="text-[11px] font-semibold text-emerald-400">
                            Texto Pronto para WhatsApp
                          </label>
                          {form.whatsappCopy && (
                            <button
                              type="button"
                              onClick={() => handleCopyText(form.whatsappCopy, 'wa')}
                              className="text-[11px] text-slate-400 hover:text-white cursor-pointer"
                            >
                              {copiedField === 'wa' ? 'Copiado!' : 'Copiar'}
                            </button>
                          )}
                        </div>
                        <textarea
                          rows={3}
                          maxLength={1200}
                          value={form.whatsappCopy}
                          onChange={(e) => setForm({ ...form, whatsappCopy: e.target.value })}
                          placeholder="Mensagem pronta com link do Google Play para enviar em grupos e listas..."
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="text-[11px] font-semibold text-pink-400">
                            Legenda Pronta para Instagram / Redes
                          </label>
                          {form.instagramCopy && (
                            <button
                              type="button"
                              onClick={() => handleCopyText(form.instagramCopy, 'ig')}
                              className="text-[11px] text-slate-400 hover:text-white cursor-pointer"
                            >
                              {copiedField === 'ig' ? 'Copiado!' : 'Copiar'}
                            </button>
                          )}
                        </div>
                        <textarea
                          rows={3}
                          maxLength={1800}
                          value={form.instagramCopy}
                          onChange={(e) => setForm({ ...form, instagramCopy: e.target.value })}
                          placeholder="Legenda envolvente com hashtags..."
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-pink-500"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                          Meta Title SEO (Google)
                        </label>
                        <input
                          type="text"
                          maxLength={90}
                          value={form.seoTitle}
                          onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                          Meta Description SEO (Google)
                        </label>
                        <input
                          type="text"
                          maxLength={180}
                          value={form.seoDescription}
                          onChange={(e) => setForm({ ...form, seoDescription: e.target.value })}
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>

                    {/* Publish / Save Actions */}
                    <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
                      <div className="text-[11px] text-slate-400">
                        URL do artigo: <code className="text-blue-400">sciencebit.com.br/?artigo={form.slug || 'seu-artigo'}</code>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleSaveArticle('draft')}
                          disabled={isSaving || isUploadingCover || isUploadingInline}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs transition-colors cursor-pointer disabled:opacity-50"
                        >
                          <Save className="w-3.5 h-3.5" />
                          <span>Salvar Rascunho</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleSaveArticle('published')}
                          disabled={isSaving || isUploadingCover || isUploadingInline}
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs shadow-lg transition-colors cursor-pointer disabled:opacity-50"
                        >
                          {isSaving ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Send className="w-3.5 h-3.5" />
                          )}
                          <span>Publicar no Site Agora</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                /* Manage Articles Tab */
                <div className="space-y-3">
                  {loadingList ? (
                    <div className="py-12 flex items-center justify-center gap-2 text-slate-400 text-sm">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Carregando artigos...</span>
                    </div>
                  ) : adminArticles.length === 0 ? (
                    <div className="bg-slate-950 rounded-2xl border border-slate-800 p-8 text-center space-y-3">
                      <FileText className="w-8 h-8 text-slate-500 mx-auto" />
                      <h4 className="text-sm font-bold text-white">Nenhum artigo publicado ainda</h4>
                      <p className="text-xs text-slate-400 max-w-md mx-auto">
                        Gere seu primeiro artigo com IA na aba anterior ou clique abaixo para publicar 3 artigos iniciais prontos sobre seus aplicativos.
                      </p>
                      <div className="flex flex-wrap justify-center gap-2 pt-2">
                        <button
                          onClick={handleSeedStarterArticles}
                          disabled={isSeeding}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs cursor-pointer"
                        >
                          {isSeeding ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Globe className="w-3.5 h-3.5" />
                          )}
                          <span>Publicar 3 Artigos Iniciais</span>
                        </button>
                        <button
                          onClick={() => setStudioTab('create')}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs cursor-pointer"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Criar Artigo com IA</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    adminArticles.map((art) => (
                      <div
                        key={art.id}
                        className="bg-slate-950 rounded-2xl border border-slate-800 p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2 text-[11px]">
                            <span
                              className={`font-bold ${
                                art.status === 'published' ? 'text-emerald-400' : 'text-amber-400'
                              }`}
                            >
                              {art.status === 'published' ? 'Publicado' : 'Rascunho'}
                            </span>
                            <span className="text-slate-600">·</span>
                            <span className="text-blue-400 font-semibold">{art.appName}</span>
                            <span className="text-slate-600">·</span>
                            <span className="text-slate-400">
                              {new Date(art.updatedAtMs).toLocaleDateString('pt-BR')}
                            </span>
                          </div>
                          <h4 className="text-sm font-bold text-white truncate">{art.title}</h4>
                          <p className="text-xs text-slate-400 line-clamp-1">{art.excerpt}</p>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                          <button
                            onClick={() => onPreviewArticle(art)}
                            className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 text-xs font-semibold cursor-pointer"
                            title="Visualizar artigo"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Ver</span>
                          </button>

                          <button
                            onClick={() => handleEditExisting(art)}
                            className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-blue-300 border border-slate-800 text-xs font-semibold cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Editar</span>
                          </button>

                          <button
                            onClick={() => handleToggleStatus(art)}
                            className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-emerald-300 border border-slate-800 text-xs font-semibold cursor-pointer"
                          >
                            <span>{art.status === 'published' ? 'Ocultar' : 'Publicar'}</span>
                          </button>

                          <a
                            href={`https://wa.me/?text=${encodeURIComponent(
                              `${art.whatsappCopy || art.title}\n\nLeia no site: ${
                                window.location.origin
                              }/?artigo=${art.slug}`
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 text-xs font-semibold"
                            title="Divulgar no WhatsApp"
                          >
                            <MessageCircle className="w-3.5 h-3.5 fill-current" />
                            <span>WhatsApp</span>
                          </a>

                          {confirmDeleteId === art.id ? (
                            <button
                              onClick={() => handleDelete(art.id)}
                              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-bold cursor-pointer"
                            >
                              <span>Confirmar</span>
                            </button>
                          ) : (
                            <button
                              onClick={() => setConfirmDeleteId(art.id)}
                              className="p-2 rounded-lg bg-slate-900 hover:bg-red-950/60 text-slate-400 hover:text-red-400 border border-slate-800 cursor-pointer"
                              title="Excluir artigo"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
