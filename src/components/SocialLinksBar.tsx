import React from 'react';
import {
  MessageCircle,
  Instagram,
  Music2,
  Youtube,
  Linkedin,
  Github,
  Globe,
  AtSign,
} from 'lucide-react';
import { SocialLinks } from '../types/journal';
import { normalizeWhatsAppUrl, sanitizeHttpUrl } from '../lib/media';

interface SocialLinksBarProps {
  socials?: SocialLinks;
  compact?: boolean;
}

interface SocialItem {
  key: keyof SocialLinks;
  label: string;
  href: string;
  icon: React.ReactNode;
  className: string;
}

export const SocialLinksBar: React.FC<SocialLinksBarProps> = ({
  socials,
  compact = false,
}) => {
  if (!socials) return null;

  const items: SocialItem[] = [];

  const waHref = normalizeWhatsAppUrl(socials.whatsapp);
  if (waHref) {
    items.push({
      key: 'whatsapp',
      label: 'WhatsApp',
      href: waHref,
      icon: <MessageCircle className="w-3.5 h-3.5" />,
      className:
        'text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200/80 dark:border-emerald-800/60 hover:bg-emerald-100 dark:hover:bg-emerald-950/70',
    });
  }

  const igHref = sanitizeHttpUrl(socials.instagram);
  if (igHref) {
    items.push({
      key: 'instagram',
      label: 'Instagram',
      href: igHref,
      icon: <Instagram className="w-3.5 h-3.5" />,
      className:
        'text-fuchsia-700 dark:text-fuchsia-300 bg-fuchsia-50 dark:bg-fuchsia-950/40 border-fuchsia-200/80 dark:border-fuchsia-800/60 hover:bg-fuchsia-100 dark:hover:bg-fuchsia-950/70',
    });
  }

  const ttHref = sanitizeHttpUrl(socials.tiktok);
  if (ttHref) {
    items.push({
      key: 'tiktok',
      label: 'TikTok',
      href: ttHref,
      icon: <Music2 className="w-3.5 h-3.5" />,
      className:
        'text-pink-700 dark:text-pink-300 bg-pink-50 dark:bg-pink-950/40 border-pink-200/80 dark:border-pink-800/60 hover:bg-pink-100 dark:hover:bg-pink-950/70',
    });
  }

  const ytHref = sanitizeHttpUrl(socials.youtube);
  if (ytHref) {
    items.push({
      key: 'youtube',
      label: 'YouTube',
      href: ytHref,
      icon: <Youtube className="w-3.5 h-3.5" />,
      className:
        'text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/40 border-red-200/80 dark:border-red-800/60 hover:bg-red-100 dark:hover:bg-red-950/70',
    });
  }

  const xHref = sanitizeHttpUrl(socials.x);
  if (xHref) {
    items.push({
      key: 'x',
      label: 'X',
      href: xHref,
      icon: <AtSign className="w-3.5 h-3.5" />,
      className:
        'text-stone-700 dark:text-stone-200 bg-stone-100 dark:bg-[#1E1E26] border-stone-200/80 dark:border-[#2E2E3A] hover:bg-stone-200/70 dark:hover:bg-[#282834]',
    });
  }

  const liHref = sanitizeHttpUrl(socials.linkedin);
  if (liHref) {
    items.push({
      key: 'linkedin',
      label: 'LinkedIn',
      href: liHref,
      icon: <Linkedin className="w-3.5 h-3.5" />,
      className:
        'text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/40 border-sky-200/80 dark:border-sky-800/60 hover:bg-sky-100 dark:hover:bg-sky-950/70',
    });
  }

  const ghHref = sanitizeHttpUrl(socials.github);
  if (ghHref) {
    items.push({
      key: 'github',
      label: 'GitHub',
      href: ghHref,
      icon: <Github className="w-3.5 h-3.5" />,
      className:
        'text-stone-700 dark:text-stone-200 bg-stone-100 dark:bg-[#1E1E26] border-stone-200/80 dark:border-[#2E2E3A] hover:bg-stone-200/70 dark:hover:bg-[#282834]',
    });
  }

  const webHref = sanitizeHttpUrl(socials.website);
  if (webHref) {
    items.push({
      key: 'website',
      label: 'Web',
      href: webHref,
      icon: <Globe className="w-3.5 h-3.5" />,
      className:
        'text-orange-700 dark:text-orange-300 bg-orange-50 dark:bg-orange-950/40 border-orange-200/80 dark:border-orange-800/60 hover:bg-orange-100 dark:hover:bg-orange-950/70',
    });
  }

  if (items.length === 0) return null;

  return (
    <div
      className={`flex items-center flex-wrap gap-1.5 ${compact ? 'justify-center' : ''}`}
      aria-label="Redes sociales y contacto"
    >
      {items.map((item) => (
        <a
          key={item.key}
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          title={item.label}
          aria-label={item.label}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-[11px] font-code font-medium transition-all active:scale-95 ${item.className}`}
        >
          {item.icon}
          {!compact && <span>{item.label}</span>}
        </a>
      ))}
    </div>
  );
};
