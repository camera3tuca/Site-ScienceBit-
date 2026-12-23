import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { storage } from './firebase';

const YOUTUBE_ID_REGEX = /^[a-zA-Z0-9_-]{11}$/;
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export interface ParsedYouTubeVideo {
  id: string;
  isShorts: boolean;
  canonicalUrl: string;
  embedUrl: string;
}

/**
 * Safely parses YouTube URLs (youtube.com/watch?v=..., youtu.be/..., youtube.com/shorts/..., youtube.com/embed/...)
 * and returns a strictly validated 11-character video ID and privacy-enhanced embed URL.
 */
export function parseYouTubeUrl(rawUrl: string): ParsedYouTubeVideo | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return null;
  }

  const host = parsed.hostname.toLowerCase().replace(/^www\./, '').replace(/^m\./, '');
  let id = '';
  let isShorts = false;

  if (host === 'youtu.be') {
    id = parsed.pathname.replace(/^\/+/, '').split('/')[0] || '';
  } else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    const segments = parsed.pathname.replace(/^\/+/, '').split('/');
    if (segments[0] === 'watch') {
      id = parsed.searchParams.get('v') || '';
    } else if (segments[0] === 'shorts' && segments[1]) {
      id = segments[1];
      isShorts = true;
    } else if (segments[0] === 'embed' && segments[1]) {
      id = segments[1];
    }
  } else {
    return null;
  }

  if (!YOUTUBE_ID_REGEX.test(id)) {
    return null;
  }

  return {
    id,
    isShorts,
    canonicalUrl: isShorts
      ? `https://www.youtube.com/shorts/${id}`
      : `https://www.youtube.com/watch?v=${id}`,
    embedUrl: `https://www.youtube-nocookie.com/embed/${id}?rel=0`,
  };
}

const STORAGE_MP4_VIDEO_REGEX =
  /^https:\/\/firebasestorage\.googleapis\.com\/v0\/b\/agro-482723\.firebasestorage\.app\/o\/articles%2Fvideos%2F[a-zA-Z0-9_.%-]+\.mp4(\?[a-zA-Z0-9_=&%-]+)?$/;

export type ParsedArticleVideo =
  | {
      kind: 'youtube';
      canonicalUrl: string;
      youtube: ParsedYouTubeVideo;
    }
  | {
      kind: 'mp4';
      canonicalUrl: string;
    };

export function parseArticleVideoUrl(rawUrl: string): ParsedArticleVideo | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  const yt = parseYouTubeUrl(trimmed);
  if (yt) {
    return {
      kind: 'youtube',
      canonicalUrl: yt.canonicalUrl,
      youtube: yt,
    };
  }

  if (trimmed.length <= 600 && STORAGE_MP4_VIDEO_REGEX.test(trimmed)) {
    return {
      kind: 'mp4',
      canonicalUrl: trimmed,
    };
  }

  return null;
}

export function isSafeImageUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  if (/^\/[a-zA-Z0-9_./-]+$/.test(trimmed)) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function buildInlineImageMarkdown(url: string, alt: string, caption?: string): string {
  const cleanUrl = url.trim();
  const cleanAlt = (alt.trim() || 'Imagem do artigo ScienceBit').replace(/[\[\]]/g, '');
  const cleanCaption = (caption || '').trim().replace(/"/g, "'");
  if (cleanCaption) {
    return `![${cleanAlt}](${cleanUrl} "${cleanCaption}")`;
  }
  return `![${cleanAlt}](${cleanUrl})`;
}

export function buildInlineYouTubeMarkdown(canonicalUrl: string): string {
  return `[youtube](${canonicalUrl})`;
}

export async function uploadArticleImage(
  file: File,
  folder: 'covers' | 'inline'
): Promise<string> {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    throw new Error('Formato não suportado. Envie uma imagem JPG, PNG, WebP ou GIF.');
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    throw new Error('A imagem excede o limite de 5 MB. Reduza o tamanho e tente novamente.');
  }

  const ext =
    file.type === 'image/png'
      ? 'png'
      : file.type === 'image/webp'
      ? 'webp'
      : file.type === 'image/gif'
      ? 'gif'
      : 'jpg';

  const baseName = file.name
    .replace(/\.[^.]+$/, '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48) || 'imagem';

  const uniqueName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${baseName}.${ext}`;
  const storageRef = ref(storage, `articles/${folder}/${uniqueName}`);

  try {
    const snapshot = await uploadBytes(storageRef, file, {
      contentType: file.type,
      cacheControl: 'public, max-age=31536000',
    });
    return await getDownloadURL(snapshot.ref);
  } catch (err) {
    const code = (err as { code?: string })?.code || '';
    if (code === 'storage/unauthorized') {
      throw new Error(
        'Sem permissão no Firebase Storage. Verifique se as regras do storage.rules foram publicadas no Firebase Console e se você está logado com a conta administradora.'
      );
    }
    if (code === 'storage/bucket-not-found' || code === 'storage/project-not-found') {
      throw new Error(
        'Firebase Storage ainda não ativado neste projeto. Ative o Storage no Firebase Console ou cole uma URL https:// diretamente.'
      );
    }
    throw new Error(
      err instanceof Error ? err.message : 'Não foi possível enviar a imagem para o Firebase Storage.'
    );
  }
}
