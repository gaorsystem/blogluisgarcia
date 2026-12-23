// Safe URL validation, YouTube autoplay parsing, and social network detection

export function sanitizeHttpUrl(raw?: string): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const withProto = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    const parsed = new URL(withProto);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export function normalizeWhatsAppUrl(raw?: string): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) {
    return sanitizeHttpUrl(trimmed);
  }
  const digits = trimmed.replace(/[^\d]/g, '');
  if (digits.length < 7) return null;
  return `https://wa.me/${digits}`;
}

export function parseYouTubeId(rawUrl?: string): string | null {
  const safe = sanitizeHttpUrl(rawUrl);
  if (!safe) return null;
  try {
    const url = new URL(safe);
    const host = url.hostname.replace(/^www\./, '').replace(/^m\./, '');

    if (host === 'youtu.be') {
      const id = url.pathname.split('/').filter(Boolean)[0];
      return id && /^[a-zA-Z0-9_-]{6,15}$/.test(id) ? id : null;
    }

    if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
      const vParam = url.searchParams.get('v');
      if (vParam && /^[a-zA-Z0-9_-]{6,15}$/.test(vParam)) {
        return vParam;
      }
      const parts = url.pathname.split('/').filter(Boolean);
      if (
        (parts[0] === 'embed' || parts[0] === 'shorts' || parts[0] === 'live') &&
        parts[1] &&
        /^[a-zA-Z0-9_-]{6,15}$/.test(parts[1])
      ) {
        return parts[1];
      }
    }
  } catch {
    return null;
  }
  return null;
}

export function getYouTubeEmbedUrl(videoId: string): string {
  const params = new URLSearchParams({
    autoplay: '1',
    mute: '1',
    playsinline: '1',
    rel: '0',
    loop: '1',
    playlist: videoId,
    modestbranding: '1',
  });
  return `https://www.youtube-nocookie.com/embed/${videoId}?${params.toString()}`;
}

export function isDirectVideoUrl(rawUrl?: string): boolean {
  const safe = sanitizeHttpUrl(rawUrl);
  if (!safe) return false;
  try {
    const pathname = new URL(safe).pathname.toLowerCase();
    return /\.(mp4|webm|ogg|mov)$/.test(pathname);
  } catch {
    return false;
  }
}

export interface DetectedPlatform {
  name: string;
  domain: string;
  accentClass: string;
  badgeText: string;
}

export function detectSocialPlatform(rawUrl: string): DetectedPlatform {
  const safe = sanitizeHttpUrl(rawUrl) || rawUrl;
  let host = '';
  try {
    host = new URL(safe).hostname.replace(/^www\./, '').toLowerCase();
  } catch {
    host = 'enlace';
  }

  if (host.includes('tiktok.com')) {
    return {
      name: 'TikTok',
      domain: host,
      accentClass: 'text-pink-600 dark:text-pink-400 bg-pink-50 dark:bg-pink-950/40 border-pink-200/80 dark:border-pink-800/60',
      badgeText: 'Ver en TikTok',
    };
  }
  if (host.includes('instagram.com')) {
    return {
      name: 'Instagram',
      domain: host,
      accentClass: 'text-fuchsia-600 dark:text-fuchsia-400 bg-fuchsia-50 dark:bg-fuchsia-950/40 border-fuchsia-200/80 dark:border-fuchsia-800/60',
      badgeText: 'Ver en Instagram',
    };
  }
  if (host.includes('youtube.com') || host.includes('youtu.be')) {
    return {
      name: 'YouTube',
      domain: host,
      accentClass: 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 border-red-200/80 dark:border-red-800/60',
      badgeText: 'Abrir en YouTube',
    };
  }
  if (host.includes('x.com') || host.includes('twitter.com')) {
    return {
      name: 'X',
      domain: host,
      accentClass: 'text-stone-800 dark:text-stone-200 bg-stone-100 dark:bg-stone-800/80 border-stone-300/80 dark:border-stone-700',
      badgeText: 'Ver en X',
    };
  }
  if (host.includes('facebook.com') || host.includes('fb.watch')) {
    return {
      name: 'Facebook',
      domain: host,
      accentClass: 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40 border-blue-200/80 dark:border-blue-800/60',
      badgeText: 'Ver en Facebook',
    };
  }
  if (host.includes('linkedin.com')) {
    return {
      name: 'LinkedIn',
      domain: host,
      accentClass: 'text-sky-700 dark:text-sky-400 bg-sky-50 dark:bg-sky-950/40 border-sky-200/80 dark:border-sky-800/60',
      badgeText: 'Ver en LinkedIn',
    };
  }
  if (host.includes('threads.net')) {
    return {
      name: 'Threads',
      domain: host,
      accentClass: 'text-stone-800 dark:text-stone-200 bg-stone-100 dark:bg-stone-800/80 border-stone-300/80 dark:border-stone-700',
      badgeText: 'Ver en Threads',
    };
  }
  if (host.includes('spotify.com')) {
    return {
      name: 'Spotify',
      domain: host,
      accentClass: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200/80 dark:border-emerald-800/60',
      badgeText: 'Escuchar en Spotify',
    };
  }
  if (host.includes('wa.me') || host.includes('whatsapp.com')) {
    return {
      name: 'WhatsApp',
      domain: host,
      accentClass: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200/80 dark:border-emerald-800/60',
      badgeText: 'Abrir WhatsApp',
    };
  }
  if (host.includes('github.com')) {
    return {
      name: 'GitHub',
      domain: host,
      accentClass: 'text-stone-800 dark:text-stone-200 bg-stone-100 dark:bg-stone-800/80 border-stone-300/80 dark:border-stone-700',
      badgeText: 'Ver en GitHub',
    };
  }

  return {
    name: host.replace(/\.(com|net|org|io|app|blog|co)$/i, '') || 'Enlace',
    domain: host,
    accentClass: 'text-orange-700 dark:text-orange-300 bg-orange-50 dark:bg-orange-950/40 border-orange-200/80 dark:border-orange-800/60',
    badgeText: 'Abrir complemento',
  };
}
