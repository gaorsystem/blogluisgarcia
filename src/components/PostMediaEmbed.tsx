import React from 'react';
import { ExternalLink, Play } from 'lucide-react';
import {
  sanitizeHttpUrl,
  parseYouTubeId,
  getYouTubeEmbedUrl,
  isDirectVideoUrl,
  detectSocialPlatform,
} from '../lib/media';

interface PostMediaEmbedProps {
  image?: string;
  videoUrl?: string;
  linkUrl?: string;
  linkLabel?: string;
}

export const PostMediaEmbed: React.FC<PostMediaEmbedProps> = ({
  image,
  videoUrl,
  linkUrl,
  linkLabel,
}) => {
  const safeVideo = sanitizeHttpUrl(videoUrl);
  const ytId = parseYouTubeId(safeVideo || undefined);
  const isMp4 = !ytId && isDirectVideoUrl(safeVideo || undefined);

  const safeLink = sanitizeHttpUrl(linkUrl);
  const platform = safeLink ? detectSocialPlatform(safeLink) : null;

  const isDataOrLocalImage = Boolean(
    image && (image.startsWith('data:image/') || image.startsWith('/'))
  );
  const safeImage = isDataOrLocalImage ? image : sanitizeHttpUrl(image);

  if (!safeImage && !safeVideo && !safeLink) return null;

  return (
    <div className="space-y-2.5">
      {/* Attached Image */}
      {safeImage && (
        <div className="rounded-2xl overflow-hidden border border-[#DFD8CB] dark:border-[#24364F] bg-[#EFEAE0] dark:bg-[#19273B] max-h-80">
          <img
            src={safeImage}
            alt="Imagen de la publicación"
            referrerPolicy="no-referrer"
            loading="lazy"
            className="w-full h-full max-h-80 object-cover"
          />
        </div>
      )}

      {/* Autoplay Video (YouTube Embed or Direct MP4/WebM) */}
      {ytId && (
        <div className="relative rounded-2xl overflow-hidden border border-[#DFD8CB] dark:border-[#24364F] aspect-video bg-[#0D1522] shadow-xs">
          <iframe
            src={getYouTubeEmbedUrl(ytId)}
            title="Video de la publicación"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            loading="lazy"
            className="w-full h-full border-0"
          />
        </div>
      )}

      {isMp4 && safeVideo && (
        <div className="relative rounded-2xl overflow-hidden border border-[#DFD8CB] dark:border-[#24364F] bg-[#0D1522] max-h-80 shadow-xs">
          <video
            src={safeVideo}
            autoPlay
            muted
            loop
            playsInline
            controls
            preload="metadata"
            className="w-full max-h-80 object-contain"
          />
        </div>
      )}

      {/* Fallback when videoUrl is from TikTok/Instagram/etc. (not directly embeddable MP4/YouTube) */}
      {safeVideo && !ytId && !isMp4 && (() => {
        const videoPlatform = detectSocialPlatform(safeVideo);
        return (
          <a
            href={safeVideo}
            target="_blank"
            rel="noopener noreferrer"
            className={`flex items-center justify-between gap-3 px-3.5 py-3 rounded-2xl border transition-all active:scale-[0.99] hover:opacity-90 ${videoPlatform.accentClass}`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-8 h-8 rounded-xl bg-white/80 dark:bg-black/25 flex items-center justify-center shrink-0">
                <Play className="w-4 h-4 fill-current" />
              </span>
              <div className="min-w-0">
                <div className="text-xs font-bold truncate font-sans">
                  {videoPlatform.badgeText}
                </div>
                <div className="text-[11px] opacity-75 truncate font-code">
                  {videoPlatform.domain}
                </div>
              </div>
            </div>
            <ExternalLink className="w-4 h-4 shrink-0 opacity-75" />
          </a>
        );
      })()}

      {/* Companion External Network Link (TikTok, Instagram, Facebook, Spotify, etc.) */}
      {safeLink && platform && (
        <a
          href={safeLink}
          target="_blank"
          rel="noopener noreferrer"
          className={`flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl border transition-all active:scale-[0.99] hover:opacity-90 ${platform.accentClass}`}
        >
          <div className="min-w-0">
            <div className="text-xs font-semibold truncate font-sans">
              {linkLabel?.trim() || platform.badgeText}
            </div>
            <div className="text-[11px] opacity-75 truncate font-code">
              {platform.domain}
            </div>
          </div>
          <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-80" />
        </a>
      )}
    </div>
  );
};
