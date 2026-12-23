import { BlogPost, UserProfile, BlogCategory } from '../types/journal';

const POSTS_KEY = 'tintero_social_posts_v1';
const PROFILE_KEY = 'tintero_social_profile_v1';
const CATEGORIES_KEY = 'tintero_social_categories_v1';
const ADMIN_SESSION_KEY = 'tintero_admin_session_v1';
const ADMIN_PIN_KEY = 'tintero_admin_pin_v1';
const LIKED_IDS_KEY = 'tintero_liked_ids_v1';
const SAVED_IDS_KEY = 'tintero_saved_ids_v1';

export const DEFAULT_PROFILE: UserProfile = {
  name: 'Luis Garcia',
  handle: 'luisgarcia',
  bio: 'Escribo para detenerme un momento, ordenar lo que siento y guardar lo que la vida me va enseñando. Aquí comparto pensamientos sencillos, de esos que llegan cuando uno baja el ritmo. Si algo de esto te acompaña, qué bueno que estés aquí.',
  avatar: '/src/assets/images/author_profile_avatar_1798051975080.jpg',
  socials: {},
};

export const DEFAULT_CATEGORIES: BlogCategory[] = [
  { id: 'pensamiento', label: 'Pensamientos' },
  { id: 'idea', label: 'Ideas' },
  { id: 'diario', label: 'Diario' },
  { id: 'ensayo', label: 'Ensayos' },
];

export const INITIAL_POSTS: BlogPost[] = [
  {
    id: 'post-1',
    content: 'La lentitud no es perder el tiempo; es otorgarle a las ideas el espacio necesario para madurar como frutos en la rama. Escribir a solas sin la urgencia de publicar se ha convertido en mi ritual favorito del día.',
    category: 'pensamiento',
    image: '/src/assets/images/journal_desk_atmosphere_1798051545574.jpg',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    likes: 19,
    isLiked: false,
    isSaved: true,
    tags: ['reflexión', 'calma'],
  },
  {
    id: 'post-2',
    content: 'Tarde de lluvia, taza de té humeante y un libro viejo entre las manos. A veces lo más productivo que podemos hacer por nuestra serenidad es simplemente bajarle el volumen al mundo.',
    category: 'diario',
    image: '/src/assets/images/reading_sanctuary_corner_1798051546707.jpg',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 18).toISOString(),
    likes: 14,
    isLiked: true,
    isSaved: false,
    tags: ['diario', 'gratitud'],
  },
  {
    id: 'post-3',
    content: 'Idea para un proyecto: una pequeña biblioteca digital que se sienta como una cafetería silenciosa de madera, donde la tipografía sea sobria y nadie intente venderte nada ni atrapar tu atención con algoritmos.',
    category: 'idea',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 36).toISOString(),
    likes: 27,
    isLiked: false,
    isSaved: false,
    tags: ['ideas', 'diseño'],
  },
  {
    id: 'post-4',
    content: 'Recordatorio para hoy: tus pensamientos no tienen que ser perfectos ni estar listos para un libro. El valor de escribirlos reside en escucharte a ti mismo.',
    category: 'pensamiento',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(),
    likes: 31,
    isLiked: false,
    isSaved: false,
    tags: ['escritura'],
  },
];

export function getStoredPosts(): BlogPost[] {
  try {
    const raw = localStorage.getItem(POSTS_KEY);
    if (!raw) {
      localStorage.setItem(POSTS_KEY, JSON.stringify(INITIAL_POSTS));
      return INITIAL_POSTS;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return INITIAL_POSTS;
  } catch (err) {
    console.error('Error reading posts', err);
    return INITIAL_POSTS;
  }
}

export function saveStoredPosts(posts: BlogPost[]): void {
  try {
    localStorage.setItem(POSTS_KEY, JSON.stringify(posts));
  } catch (err) {
    console.error('Error saving posts', err);
  }
}

export function getStoredProfile(): UserProfile {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed.name === 'Gael Ortigoza') {
        saveStoredProfile(DEFAULT_PROFILE);
        return DEFAULT_PROFILE;
      }
      return parsed;
    }
  } catch (err) {}
  return DEFAULT_PROFILE;
}

export function saveStoredProfile(profile: UserProfile): boolean {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
    return true;
  } catch (err) {
    console.error('Error saving profile locally (storage quota may be full):', err);
    return false;
  }
}

export function getStoredCategories(): BlogCategory[] {
  try {
    const raw = localStorage.getItem(CATEGORIES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (err) {}
  return DEFAULT_CATEGORIES;
}

export function saveStoredCategories(categories: BlogCategory[]): void {
  try {
    localStorage.setItem(CATEGORIES_KEY, JSON.stringify(categories));
  } catch (err) {}
}

// Admin / Author Session helpers
export function getAdminSession(): boolean {
  try {
    return localStorage.getItem(ADMIN_SESSION_KEY) === 'true';
  } catch (_) {
    return false;
  }
}

export function setAdminSession(active: boolean): void {
  try {
    localStorage.setItem(ADMIN_SESSION_KEY, active ? 'true' : 'false');
  } catch (_) {}
}

export function getAdminPin(): string {
  try {
    const saved = localStorage.getItem(ADMIN_PIN_KEY);
    if (!saved || saved.trim() === '1234') {
      return '1982';
    }
    return saved;
  } catch (_) {
    return '1982';
  }
}

export function setAdminPin(newPin: string): void {
  try {
    localStorage.setItem(ADMIN_PIN_KEY, newPin.trim());
  } catch (_) {}
}

export function verifyAdminPin(enteredPin: string): boolean {
  const currentPin = getAdminPin();
  return enteredPin.trim() === currentPin.trim();
}

export function getLocalIdSet(kind: 'liked' | 'saved'): Set<string> {
  const key = kind === 'liked' ? LIKED_IDS_KEY : SAVED_IDS_KEY;
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return new Set(parsed.filter((v): v is string => typeof v === 'string'));
      }
    }
  } catch (_) {}
  return new Set();
}

export function saveLocalIdSet(kind: 'liked' | 'saved', ids: Set<string>): void {
  const key = kind === 'liked' ? LIKED_IDS_KEY : SAVED_IDS_KEY;
  try {
    localStorage.setItem(key, JSON.stringify(Array.from(ids)));
  } catch (_) {}
}

export function formatTimeAgo(isoString: string): string {
  try {
    const now = Date.now();
    const past = new Date(isoString).getTime();
    const diffMs = now - past;
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 1) return 'ahora';
    if (diffMins < 60) return `hace ${diffMins} min`;
    if (diffHours < 24) return `hace ${diffHours} h`;
    if (diffDays === 1) return 'ayer';
    if (diffDays < 7) return `hace ${diffDays} d`;

    return new Intl.DateTimeFormat('es-ES', {
      day: 'numeric',
      month: 'short',
    }).format(new Date(isoString));
  } catch (_) {
    return 'reciente';
  }
}
