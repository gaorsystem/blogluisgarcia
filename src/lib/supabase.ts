import { createClient, SupabaseClient, RealtimeChannel } from '@supabase/supabase-js';
import { BlogCategory, BlogPost, UserProfile, SocialLinks } from '../types/journal';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() || '';
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() || '';

export const isSupabaseConfigured: boolean = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    !supabaseUrl.includes('TU-PROYECTO') &&
    !supabaseAnonKey.includes('TU_ANON_PUBLIC_KEY') &&
    /^https?:\/\//i.test(supabaseUrl)
);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      realtime: {
        params: { eventsPerSecond: 10 },
      },
    })
  : null;

interface DbPostRow {
  id: string;
  content: string;
  category: string;
  image: string | null;
  video_url: string | null;
  link_url: string | null;
  link_label: string | null;
  tags: string[] | null;
  likes: number;
  created_at: string;
}

interface DbProfileRow {
  id: string;
  name: string;
  handle: string;
  bio: string;
  avatar: string;
  socials: SocialLinks | null;
}

interface DbCategoryRow {
  id: string;
  label: string;
  sort_order: number;
}

export function mapDbPost(row: DbPostRow, localLikedIds: Set<string>, localSavedIds: Set<string>): BlogPost {
  return {
    id: row.id,
    content: row.content,
    category: row.category,
    image: row.image || undefined,
    videoUrl: row.video_url || undefined,
    linkUrl: row.link_url || undefined,
    linkLabel: row.link_label || undefined,
    tags: Array.isArray(row.tags) ? row.tags : [],
    likes: typeof row.likes === 'number' ? row.likes : 0,
    isLiked: localLikedIds.has(row.id),
    isSaved: localSavedIds.has(row.id),
    createdAt: row.created_at,
  };
}

export function mapDbProfile(row: DbProfileRow, fallbackAvatar: string): UserProfile {
  return {
    name: row.name,
    handle: row.handle,
    bio: row.bio,
    avatar: row.avatar || fallbackAvatar,
    socials: row.socials || {},
  };
}

export async function fetchAllRemoteData(
  fallbackAvatar: string,
  localLikedIds: Set<string>,
  localSavedIds: Set<string>
): Promise<{
  posts: BlogPost[] | null;
  categories: BlogCategory[] | null;
  profile: UserProfile | null;
}> {
  if (!supabase) return { posts: null, categories: null, profile: null };

  try {
    const [postsRes, catsRes, profRes] = await Promise.all([
      supabase.from('posts').select('*').order('created_at', { ascending: false }),
      supabase.from('categories').select('*').order('sort_order', { ascending: true }),
      supabase.from('profiles').select('*').eq('id', 'main').maybeSingle(),
    ]);

    const posts =
      !postsRes.error && Array.isArray(postsRes.data)
        ? (postsRes.data as DbPostRow[]).map((r) => mapDbPost(r, localLikedIds, localSavedIds))
        : null;

    const categories =
      !catsRes.error && Array.isArray(catsRes.data) && catsRes.data.length > 0
        ? (catsRes.data as DbCategoryRow[]).map((r) => ({ id: r.id, label: r.label }))
        : null;

    const profile =
      !profRes.error && profRes.data
        ? mapDbProfile(profRes.data as DbProfileRow, fallbackAvatar)
        : null;

    return { posts, categories, profile };
  } catch (err) {
    console.error('Supabase fetch error:', err);
    return { posts: null, categories: null, profile: null };
  }
}

export async function upsertPostRemote(post: BlogPost): Promise<boolean> {
  if (!supabase) return false;
  const { error } = await supabase.from('posts').upsert({
    id: post.id,
    content: post.content,
    category: post.category,
    image: post.image || null,
    video_url: post.videoUrl || null,
    link_url: post.linkUrl || null,
    link_label: post.linkLabel || null,
    tags: post.tags || [],
    likes: post.likes || 0,
    created_at: post.createdAt,
  });
  if (error) {
    console.error('Supabase upsert post error:', error);
    return false;
  }
  return true;
}

export async function deletePostRemote(postId: string): Promise<boolean> {
  if (!supabase) return false;
  const { error } = await supabase.from('posts').delete().eq('id', postId);
  if (error) {
    console.error('Supabase delete post error:', error);
    return false;
  }
  return true;
}

export async function adjustPostLikeRemote(postId: string, delta: number): Promise<number | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.rpc('adjust_post_like', {
    target_post_id: postId,
    delta,
  });
  if (error) {
    console.error('Supabase like rpc error:', error);
    return null;
  }
  return typeof data === 'number' ? data : null;
}

export async function upsertProfileRemote(profile: UserProfile): Promise<boolean> {
  if (!supabase) return false;
  const { error } = await supabase.from('profiles').upsert({
    id: 'main',
    name: profile.name,
    handle: profile.handle,
    bio: profile.bio,
    avatar: profile.avatar || '',
    socials: profile.socials || {},
  });
  if (error) {
    console.error('Supabase upsert profile error:', error);
    return false;
  }
  return true;
}

export async function syncCategoriesRemote(categories: BlogCategory[]): Promise<boolean> {
  if (!supabase) return false;
  try {
    const existingRes = await supabase.from('categories').select('id');
    const keepIds = new Set(categories.map((c) => c.id));
    if (!existingRes.error && Array.isArray(existingRes.data)) {
      const toDelete = existingRes.data
        .map((r: { id: string }) => r.id)
        .filter((id) => !keepIds.has(id));
      if (toDelete.length > 0) {
        await supabase.from('categories').delete().in('id', toDelete);
      }
    }

    const rows = categories.map((c, index) => ({
      id: c.id,
      label: c.label,
      sort_order: index,
    }));
    const { error } = await supabase.from('categories').upsert(rows);
    if (error) {
      console.error('Supabase sync categories error:', error);
      return false;
    }
    return true;
  } catch (err) {
    console.error('Supabase sync categories error:', err);
    return false;
  }
}

export function subscribeToRealtime(handlers: {
  onPostsChange: () => void;
  onCategoriesChange: () => void;
  onProfileChange: () => void;
}): RealtimeChannel | null {
  if (!supabase) return null;

  return supabase
    .channel('tintero-realtime-feed')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'posts' }, () => {
      handlers.onPostsChange();
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'categories' }, () => {
      handlers.onCategoriesChange();
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, () => {
      handlers.onProfileChange();
    })
    .subscribe();
}
