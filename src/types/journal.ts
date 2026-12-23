export interface BlogCategory {
  id: string;
  label: string;
}

export interface BlogPost {
  id: string;
  content: string;
  category: string; // Matches a BlogCategory.id
  image?: string;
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
}
