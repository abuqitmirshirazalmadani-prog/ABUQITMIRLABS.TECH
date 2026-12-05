export interface CachedPost {
  id?: string;
  slug: string;
  title: string;
  content: string;
  excerpt?: string;
  metaDescription?: string;
  coverImage?: string;
  coverImageAlt?: string;
  category?: string;
  createdAt: any;
  publishedAt?: string;
  updatedAt?: any;
  cmsUpdatedAt?: string;
  author: string;
  tags?: string[];
  helperImages?: Array<{ url: string; caption: string }>;
  published?: boolean;
}

const memoryCache = new Map<string, CachedPost>();
const CACHE_STORAGE_KEY = 'abq_blog_cache_v12';
const CUSTOM_POSTS_REGISTRY_KEY = 'abq_custom_published_posts_v1';

export const normalizeSlug = (slug: string): string => {
  if (!slug) return '';
  return String(slug)
    .trim()
    .toLowerCase()
    .replace(/^\/+/, '')
    .replace(/^blog\//, '')
    .replace(/\/+$/, '');
};

export const getCachedPost = (slug: string): CachedPost | null => {
  if (!slug) return null;
  const clean = normalizeSlug(slug);
  if (memoryCache.has(clean)) {
    return memoryCache.get(clean)!;
  }
  if (typeof window !== 'undefined') {
    try {
      const sessionStored = sessionStorage.getItem(`${CACHE_STORAGE_KEY}_${clean}`);
      if (sessionStored) {
        const parsed = JSON.parse(sessionStored);
        memoryCache.set(clean, parsed);
        return parsed;
      }
    } catch {
      // ignore sessionStorage error
    }
    try {
      const localStored = localStorage.getItem(`${CACHE_STORAGE_KEY}_${clean}`);
      if (localStored) {
        const parsed = JSON.parse(localStored);
        memoryCache.set(clean, parsed);
        return parsed;
      }
    } catch {
      // ignore localStorage error
    }
    try {
      const registryRaw = localStorage.getItem(CUSTOM_POSTS_REGISTRY_KEY);
      if (registryRaw) {
        const list = JSON.parse(registryRaw);
        if (Array.isArray(list)) {
          const found = list.find(
            (item: CachedPost) => item && normalizeSlug(item.slug) === clean
          );
          if (found) {
            memoryCache.set(clean, found);
            return found;
          }
        }
      }
    } catch {
      // ignore registry read error
    }
  }
  return null;
};

export const setCachedPost = (
  slug: string,
  post: CachedPost,
  persistCustomRegistry = false
) => {
  if (!slug || !post) return;
  const clean = normalizeSlug(slug);
  const normalizedPost: CachedPost = {
    ...post,
    slug: clean,
  };
  memoryCache.set(clean, normalizedPost);
  if (typeof window !== 'undefined') {
    const serialized = JSON.stringify(normalizedPost);
    try {
      sessionStorage.setItem(`${CACHE_STORAGE_KEY}_${clean}`, serialized);
    } catch {
      // ignore
    }
    if (persistCustomRegistry) {
      try {
        localStorage.setItem(`${CACHE_STORAGE_KEY}_${clean}`, serialized);
      } catch {
        // ignore
      }
      saveCustomPublishedPost(normalizedPost);
    }
  }
};

export const saveCustomPublishedPost = (post: CachedPost) => {
  if (!post || !post.slug || typeof window === 'undefined') return;
  const clean = normalizeSlug(post.slug);
  if (!clean) return;
  try {
    const existingRaw = localStorage.getItem(CUSTOM_POSTS_REGISTRY_KEY);
    const existingList: CachedPost[] = existingRaw ? JSON.parse(existingRaw) : [];
    const filtered = Array.isArray(existingList)
      ? existingList.filter((item) => item && normalizeSlug(item.slug) !== clean)
      : [];
    const updated = [{ ...post, slug: clean }, ...filtered].slice(0, 60);
    localStorage.setItem(CUSTOM_POSTS_REGISTRY_KEY, JSON.stringify(updated));
    localStorage.setItem(`${CACHE_STORAGE_KEY}_${clean}`, JSON.stringify({ ...post, slug: clean }));
  } catch {
    // ignore storage quota errors
  }
};

export const getCustomPublishedPosts = (): CachedPost[] => {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(CUSTOM_POSTS_REGISTRY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((p) => p && p.slug && p.title);
  } catch {
    return [];
  }
};

export const removeCustomPublishedPost = (slugOrId: string) => {
  if (!slugOrId || typeof window === 'undefined') return;
  const clean = normalizeSlug(slugOrId);
  memoryCache.delete(clean);
  try {
    sessionStorage.removeItem(`${CACHE_STORAGE_KEY}_${clean}`);
    localStorage.removeItem(`${CACHE_STORAGE_KEY}_${clean}`);
    const existingRaw = localStorage.getItem(CUSTOM_POSTS_REGISTRY_KEY);
    if (existingRaw) {
      const existingList: CachedPost[] = JSON.parse(existingRaw);
      if (Array.isArray(existingList)) {
        const filtered = existingList.filter(
          (item) =>
            item &&
            normalizeSlug(item.slug) !== clean &&
            item.id !== slugOrId
        );
        localStorage.setItem(CUSTOM_POSTS_REGISTRY_KEY, JSON.stringify(filtered));
      }
    }
  } catch {
    // ignore
  }
};

export const setCachedPosts = (posts: CachedPost[]) => {
  if (!Array.isArray(posts)) return;
  posts.forEach((p) => {
    if (p && p.slug) {
      setCachedPost(p.slug, p, false);
    }
  });
};
