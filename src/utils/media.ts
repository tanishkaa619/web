/**
 * Utility functions for handling photo, video, and audio media throughout the app
 */

const blobTypeRegistry = new Map<string, 'image' | 'video' | 'audio'>();

export function registerBlobMedia(url: string, type: 'image' | 'video' | 'audio') {
  if (url && url.startsWith('blob:')) {
    blobTypeRegistry.set(url, type);
  }
}

export function isVideoMedia(url?: string, explicitType?: 'image' | 'video' | 'audio'): boolean {
  if (explicitType === 'video') return true;
  if (explicitType === 'image' || explicitType === 'audio') return false;
  if (!url) return false;

  const trimmed = url.trim();

  // Check blob registry
  if (trimmed.startsWith('blob:') && blobTypeRegistry.has(trimmed)) {
    return blobTypeRegistry.get(trimmed) === 'video';
  }

  if (trimmed.startsWith('data:video/')) {
    return true;
  }

  const clean = trimmed.toLowerCase().split('?')[0].split('#')[0];
  
  if (
    clean.endsWith('.mp4') ||
    clean.endsWith('.webm') ||
    clean.endsWith('.mov') ||
    clean.endsWith('.m4v') ||
    clean.endsWith('.ogg') ||
    clean.endsWith('.ogv') ||
    clean.endsWith('.avi') ||
    clean.endsWith('.mkv') ||
    clean.endsWith('.3gp') ||
    clean.endsWith('.ts')
  ) {
    return true;
  }

  return false;
}

export function isAudioMedia(url?: string, explicitType?: string): boolean {
  if (explicitType === 'audio') return true;
  if (!url) return false;
  const trimmed = url.trim();
  if (trimmed.startsWith('blob:') && blobTypeRegistry.has(trimmed)) {
    return blobTypeRegistry.get(trimmed) === 'audio';
  }
  if (trimmed.startsWith('data:audio/')) return true;
  const clean = trimmed.toLowerCase().split('?')[0].split('#')[0];
  return (
    clean.endsWith('.mp3') ||
    clean.endsWith('.wav') ||
    clean.endsWith('.m4a') ||
    clean.endsWith('.aac') ||
    clean.endsWith('.flac') ||
    clean.endsWith('.oga') ||
    clean.endsWith('.opus')
  );
}

export function getMediaExtension(filenameOrUrl: string): string {
  if (!filenameOrUrl) return '';
  const clean = filenameOrUrl.split('?')[0].split('#')[0];
  const parts = clean.split('.');
  return parts.length > 1 ? parts.pop()!.toUpperCase() : '';
}

