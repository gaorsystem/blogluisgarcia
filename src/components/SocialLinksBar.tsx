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
        'text-[#1E4639] dark:text-[#9ED3BD] bg-[#E8F2EE] dark:bg-[#17302A] border-[#C4DDD3] dark:border-[#275146] hover:bg-[#DAE9E3] dark:hover:bg-[#1E3E36]',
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
        'text-[#2C425B] dark:text-[#C5D5E6] bg-[#EDF2F6] dark:bg-[#1A293D] border-[#CDD9E5] dark:border-[#2A3F5B] hover:bg-[#E1E9F1] dark:hover:bg-[#22354E]',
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
        'text-[#2C425B] dark:text-[#C5D5E6] bg-[#EDF2F6] dark:bg-[#1A293D] border-[#CDD9E5] dark:border-[#2A3F5B] hover:bg-[#E1E9F1] dark:hover:bg-[#22354E]',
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
        'text-[#2C425B] dark:text-[#C5D5E6] bg-[#EDF2F6] dark:bg-[#1A293D] border-[#CDD9E5] dark:border-[#2A3F5B] hover:bg-[#E1E9F1] dark:hover:bg-[#22354E]',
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
        'text-[#16243B] dark:text-[#D9E4EE] bg-[#F1ECE3] dark:bg-[#19273B] border-[#DDD6C9] dark:border-[#273B56] hover:bg-[#E6DFD3] dark:hover:bg-[#21334B]',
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
        'text-[#2C425B] dark:text-[#C5D5E6] bg-[#EDF2F6] dark:bg-[#1A293D] border-[#CDD9E5] dark:border-[#2A3F5B] hover:bg-[#E1E9F1] dark:hover:bg-[#22354E]',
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
        'text-[#16243B] dark:text-[#D9E4EE] bg-[#F1ECE3] dark:bg-[#19273B] border-[#DDD6C9] dark:border-[#273B56] hover:bg-[#E6DFD3] dark:hover:bg-[#21334B]',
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
        'text-[#2C425B] dark:text-[#C5D5E6] bg-[#EDF2F6] dark:bg-[#1A293D] border-[#CDD9E5] dark:border-[#2A3F5B] hover:bg-[#E1E9F1] dark:hover:bg-[#22354E]',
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
