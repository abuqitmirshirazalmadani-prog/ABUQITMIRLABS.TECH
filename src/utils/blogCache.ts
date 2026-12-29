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
  let result: CachedPost | null = null;
  if (memoryCache.has(clean)) {
    result = memoryCache.get(clean)!;
  } else if (typeof window !== 'undefined') {
    try {
      const sessionStored = sessionStorage.getItem(`${CACHE_STORAGE_KEY}_${clean}`);
      if (sessionStored) {
        result = JSON.parse(sessionStored);
      }
    } catch {}
    if (!result) {
      try {
        const localStored = localStorage.getItem(`${CACHE_STORAGE_KEY}_${clean}`);
        if (localStored) {
          result = JSON.parse(localStored);
        }
      } catch {}
    }
    if (!result) {
      try {
        const registryRaw = localStorage.getItem(CUSTOM_POSTS_REGISTRY_KEY);
        if (registryRaw) {
          const list = JSON.parse(registryRaw);
          if (Array.isArray(list)) {
            const found = list.find(
              (item: CachedPost) => item && normalizeSlug(item.slug) === clean
            );
            if (found) {
              result = found;
            }
          }
        }
      } catch {}
    }
  }
  if (result) {
    if (clean === 'ecommerce-brand-identity-checklist-pakistan') {
      result.coverImage = 'https://i.postimg.cc/Z5tN9h1B/Ecommerce-Brand-Identity-Checklist-Pakistan.png';
    }
    memoryCache.set(clean, result);
    return result;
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

export const collectAllBrowserCustomPosts = (): CachedPost[] => {
  if (typeof window === 'undefined') return [];
  const bySlug = new Map<string, CachedPost>();
  for (const post of getCustomPublishedPosts()) {
    const clean = normalizeSlug(post.slug);
    if (clean && post.content && post.content.trim().length > 50) {
      bySlug.set(clean, { ...post, slug: clean });
    }
  }
  try {
    const prefix = `${CACHE_STORAGE_KEY}_`;
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key || !key.startsWith(prefix)) continue;
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw) as CachedPost;
      const clean = normalizeSlug(parsed?.slug || key.slice(prefix.length));
      if (clean && parsed?.title && parsed?.content && parsed.content.trim().length > 50) {
        if (!bySlug.has(clean)) {
          bySlug.set(clean, { ...parsed, slug: clean });
        }
      }
    }
  } catch {
    // ignore storage scan errors
  }
  return Array.from(bySlug.values());
};

let syncInFlightPromise: Promise<void> | null = null;
const syncedSlugsInSession = new Set<string>();

export const syncCustomPostsToServer = async (extraPost?: CachedPost | null): Promise<void> => {
  if (typeof window === 'undefined') return;
  if (extraPost && extraPost.slug && extraPost.content && extraPost.content.trim().length > 50) {
    saveCustomPublishedPost(extraPost);
  }
  if (syncInFlightPromise) return syncInFlightPromise;

  syncInFlightPromise = (async () => {
    try {
      const customPosts = collectAllBrowserCustomPosts();
      if (customPosts.length === 0) return;

      const serverSlugs = new Map<string, number>();
      try {
        const res = await fetch('/api/local-blog-posts');
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data?.posts)) {
            for (const p of data.posts) {
              const s = normalizeSlug(p?.slug || '');
              if (s) {
                serverSlugs.set(s, Number(p.cmsUpdatedAtMs || p.updatedAtMs || 0));
              }
            }
          }
        }
      } catch {
        // continue with backfill attempt
      }

      const postsToBackfill = customPosts.filter((cp) => {
        const clean = normalizeSlug(cp.slug);
        if (!clean || syncedSlugsInSession.has(clean)) return false;
        if (!serverSlugs.has(clean)) return true;
        const localCmsMs = cp.cmsUpdatedAt ? Date.parse(String(cp.cmsUpdatedAt)) || 0 : 0;
        const serverCmsMs = serverSlugs.get(clean) || 0;
        return localCmsMs > serverCmsMs + 2000;
      });

      if (postsToBackfill.length === 0) return;

      const ghToken = (localStorage.getItem('abuqitmir_gh_token') || '').trim();
      const ghRepo = (
        localStorage.getItem('abuqitmir_gh_repo') ||
        'abuqitmirshirazalmadani-prog/ABUQITMIRLABS.TECH'
      ).trim();
      const ghBranch = (localStorage.getItem('abuqitmir_gh_branch') || 'main').trim();
      const vercelHook = (localStorage.getItem('abuqitmir_vercel_hook') || '').trim();

      for (const post of postsToBackfill) {
        const clean = normalizeSlug(post.slug);
        try {
          const res = await fetch('/api/publish-sync', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'X-Admin-Email': 'abuqitmirshirazalmadani@gmail.com',
              'X-Admin-Uid': 'cRAf1wZFRRXMVadj7RDaC8WM4152',
            },
            body: JSON.stringify({
              post: {
                ...post,
                slug: clean,
                published: post.published ?? true,
              },
              githubToken: ghToken,
              githubRepo: ghRepo,
              githubBranch: ghBranch,
              vercelDeployHook: vercelHook,
            }),
          });
          if (res.ok) {
            syncedSlugsInSession.add(clean);
          }
        } catch {
          // non-blocking
        }
      }
    } finally {
      syncInFlightPromise = null;
    }
  })();

  return syncInFlightPromise;
};

