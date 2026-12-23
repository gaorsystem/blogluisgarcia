export function getPostShareUrl(postId: string): string {
  if (typeof window === 'undefined') return '';
  const url = new URL(window.location.origin + window.location.pathname);
  url.searchParams.set('post', postId);
  return url.toString();
}

export function clearPostParamFromUrl(): void {
  if (typeof window === 'undefined') return;
  const url = new URL(window.location.href);
  if (!url.searchParams.has('post')) return;
  url.searchParams.delete('post');
  const next = url.pathname + (url.search ? url.search : '') + url.hash;
  window.history.replaceState({}, '', next);
}

export async function sharePostUrl(
  postId: string,
  title = 'Adentro escampa'
): Promise<'copied' | 'shared' | 'failed'> {
  const shareUrl = getPostShareUrl(postId);
  if (!shareUrl) return 'failed';

  // On mobile devices with native share sheet, share only the clean link (no full text dump)
  const nav = typeof navigator !== 'undefined' ? navigator : null;
  if (nav && typeof nav.share === 'function' && /android|iphone|ipad|ipod/i.test(nav.userAgent)) {
    try {
      await nav.share({ title, url: shareUrl });
      return 'shared';
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return 'failed';
      }
      // Fall back to clipboard copy below
    }
  }

  try {
    await navigator.clipboard.writeText(shareUrl);
    return 'copied';
  } catch {
    try {
      const textarea = document.createElement('textarea');
      textarea.value = shareUrl;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      textarea.remove();
      return 'copied';
    } catch {
      return 'failed';
    }
  }
}
