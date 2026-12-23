export interface BlogCategory {
  id: string;
  label: string;
}

export interface SocialLinks {
  whatsapp?: string;
  instagram?: string;
  tiktok?: string;
  youtube?: string;
  x?: string;
  linkedin?: string;
  github?: string;
  website?: string;
}

export interface BlogPost {
  id: string;
  content: string;
  category: string; // Matches a BlogCategory.id
  image?: string;
  videoUrl?: string; // YouTube, Shorts, or direct MP4/WebM URL for autoplay
  linkUrl?: string; // Companion link to TikTok, Instagram, Facebook, etc.
  linkLabel?: string; // Optional custom label for the companion link
  createdAt: string;
  likes: number;
  isLiked?: boolean;
  isSaved?: boolean;
  tags: string[];
}

export interface UserProfile {
  name: string;
  handle: string;
  bio: string;
  avatar: string;
  socials?: SocialLinks;
}
