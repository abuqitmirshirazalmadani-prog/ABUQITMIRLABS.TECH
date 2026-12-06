import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { db, collection, getDocs, query, where } from '../lib/firebase';
import { Calendar, User, Clock, ArrowRight, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import SEO from '../components/SEO';
import Header from '../components/Header';
import Footer from '../components/Footer';
import Breadcrumbs from '../components/Breadcrumbs';
import CountryMarquee from '../components/CountryMarquee';
import { getStaticBlogSummaryList as getStaticBlogList } from '../data/staticBlogSummaryList';
import { BLOG_SLUG_REDIRECTS, getCanonicalSlug } from '../data/canonicalRedirects';
import { resolveOptimizedCoverImage, getRemoteCoverFallback } from '../data/localCoverImageMap';
import { setCachedPosts, getCustomPublishedPosts, syncCustomPostsToServer } from '../utils/blogCache';

interface Post {
  id: string;
  title: string;
  excerpt: string;
  content?: string;
  coverImage?: string;
  coverImageAlt?: string;
  category?: string;
  createdAt: any;
  slug: string;
  author: string;
  tags?: string[];
  published?: boolean | string;
}

const parseDateToMillis = (timestamp: any): number => {
    if (!timestamp) return 0;
    try {
        if (typeof timestamp === 'number') return timestamp;
        if (timestamp && typeof timestamp.toDate === 'function') {
            return timestamp.toDate().getTime();
        }
        if (timestamp && typeof timestamp.seconds === 'number') {
            return timestamp.seconds * 1000;
        }
        const parsed = new Date(timestamp).getTime();
        return isNaN(parsed) ? 0 : parsed;
    } catch {
        return 0;
    }
};

const formatDateShort = (timestamp: any) => {
    if (!timestamp) return 'Recent';
    try {
        let date: Date;
        if (timestamp && typeof timestamp.toDate === 'function') {
            date = timestamp.toDate();
        } else if (timestamp && typeof timestamp.seconds === 'number') {
            date = new Date(timestamp.seconds * 1000);
        } else if (timestamp instanceof Date) {
            date = timestamp;
        } else if (typeof timestamp === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(timestamp.trim())) {
            date = new Date(`${timestamp.trim()}T00:00:00Z`);
        } else {
            date = new Date(timestamp);
        }
        if (isNaN(date.getTime())) return 'Recent';
        return date.toLocaleDateString('en-US', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            timeZone: 'UTC'
        });
    } catch {
        return 'Recent';
    }
};

export const DEFAULT_BRAND_COVER = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675" width="1200" height="675">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#090a10"/>
      <stop offset="50%" stop-color="#050608"/>
      <stop offset="100%" stop-color="#000000"/>
    </linearGradient>
    <radialGradient id="glow" cx="80%" cy="20%" r="50%">
      <stop offset="0%" stop-color="#ccff00" stop-opacity="0.18"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="100%" height="100%" fill="url(#bg)"/>
  <rect width="100%" height="100%" fill="url(#glow)"/>
  <circle cx="600" cy="337" r="160" fill="none" stroke="#ffffff" stroke-opacity="0.05" stroke-width="2"/>
  <circle cx="600" cy="337" r="100" fill="none" stroke="#ccff00" stroke-opacity="0.25" stroke-width="2"/>
  <text x="600" y="325" fill="#ccff00" font-family="system-ui, -apple-system, sans-serif" font-weight="900" font-size="28" letter-spacing="8" text-anchor="middle">ABUQITMIRLABS</text>
  <text x="600" y="365" fill="#a1a1aa" font-family="system-ui, -apple-system, sans-serif" font-weight="600" font-size="14" letter-spacing="4" text-anchor="middle">RESEARCH &amp; ENGINEERING JOURNAL</text>
</svg>
`);

const getVibrantPhotoFallback = (category?: string, slug?: string) => {
    const text = ((category || '') + ' ' + (slug || '')).toLowerCase();
    if (text.includes('ai') || text.includes('rag') || text.includes('agent') || text.includes('chatbot') || text.includes('llm')) {
        return 'https://images.unsplash.com/photo-1677442136019-21780efad99a?w=1200&fm=webp&q=80';
    }
    if (text.includes('software') || text.includes('development') || text.includes('react') || text.includes('nextjs') || text.includes('code') || text.includes('spa') || text.includes('jamstack')) {
        return 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1200&fm=webp&q=80';
    }
    if (text.includes('business') || text.includes('saas') || text.includes('cost') || text.includes('roi') || text.includes('pricing') || text.includes('enterprise')) {
        return 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200&fm=webp&q=80';
    }
    if (text.includes('brand') || text.includes('design') || text.includes('logo') || text.includes('ux') || text.includes('rebrand') || text.includes('identity')) {
        return 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&fm=webp&q=80';
    }
    if (text.includes('seo') || text.includes('marketing') || text.includes('audit') || text.includes('traffic') || text.includes('ranking')) {
        return 'https://images.unsplash.com/photo-1432888498266-38ffec3eaf0a?w=1200&fm=webp&q=80';
    }
    if (text.includes('app') || text.includes('mobile') || text.includes('flutter') || text.includes('ios') || text.includes('android')) {
        return 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=1200&fm=webp&q=80';
    }
    return 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&fm=webp&q=80';
};

const formatCoverImage = (url?: string, width = 800, slug?: string, category?: string) => {
    const resolved = resolveOptimizedCoverImage(url, slug);
    if (resolved && typeof resolved === 'string' && resolved.trim() !== '' && !resolved.includes('logo.png')) {
        return resolved;
    }
    if (url && typeof url === 'string' && url.trim() !== '' && !url.includes('logo.png') && !url.startsWith('data:image/svg+xml')) {
        const cleanUrl = url.trim();
        if (cleanUrl.startsWith('https://www.abuqitmirlabs.tech/')) {
            return cleanUrl.replace('https://www.abuqitmirlabs.tech', '');
        }
        if (cleanUrl.includes('unsplash.com') || cleanUrl.includes('images.unsplash.com')) {
            return `${cleanUrl.split('&')[0]}&w=${width}&fm=webp&q=80`;
        }
        return cleanUrl;
    }
    return getVibrantPhotoFallback(category, slug);
};

const KNOWN_CANONICAL_SLUG_MAP: Record<string, string> = BLOG_SLUG_REDIRECTS;

const getSsrBlogList = (): Post[] => {
    if (typeof document === 'undefined') return [];
    try {
        const el = document.getElementById('__SSR_BLOG_LIST__');
        if (!el || !el.textContent) return [];
        const raw = el.textContent.trim();
        let jsonStr = raw;
        if (el.getAttribute('data-encoding') === 'base64' && typeof window !== 'undefined' && typeof window.atob === 'function') {
            const binString = window.atob(raw);
            const bytes = Uint8Array.from(binString, (m) => m.codePointAt(0) || 0);
            jsonStr = new TextDecoder('utf-8').decode(bytes);
        }
        const parsed = JSON.parse(jsonStr);
        return Array.isArray(parsed) ? (parsed as Post[]) : [];
    } catch {
        return [];
    }
};

const BlogPage = () => {
    const staticInitialPosts = (getStaticBlogList() as unknown as Post[]).map(p => ({
        ...p,
        coverImage: resolveOptimizedCoverImage(p.coverImage, p.slug) || p.coverImage
    }));
    const ssrList = getSsrBlogList().map(p => ({
        ...p,
        coverImage: resolveOptimizedCoverImage(p.coverImage, p.slug) || p.coverImage
    }));
    const customBrowserPosts = (getCustomPublishedPosts() as unknown as Post[]).map(p => ({
        ...p,
        id: p.id || `local-${p.slug}`,
        excerpt: p.excerpt || '',
        createdAt: p.createdAt || (p as any).publishedAt || new Date().toISOString(),
        coverImage: resolveOptimizedCoverImage(p.coverImage, p.slug) || p.coverImage
    }));
    const [posts, setPosts] = useState<Post[]>(() => {
        const map = new Map<string, Post>();
        for (const p of [...customBrowserPosts, ...ssrList, ...staticInitialPosts]) {
            const k = (KNOWN_CANONICAL_SLUG_MAP[p.slug] || getCanonicalSlug(p.slug) || p.slug).toLowerCase().trim();
            if (!map.has(k)) map.set(k, p);
        }
        const initial = Array.from(map.values());
        initial.sort((a, b) => parseDateToMillis(b.createdAt) - parseDateToMillis(a.createdAt));
        return initial;
    });
    const [loading, setLoading] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState<string>('All');
    const [searchQuery, setSearchQuery] = useState<string>('');
    const [visibleCount, setVisibleCount] = useState<number>(36);

    const CATEGORIES = ["All", "AI", "Software", "Development", "Business", "Branding & Design", "Marketing & SEO", "App"];

    useEffect(() => {
        let isMounted = true;
        syncCustomPostsToServer().catch(() => {});
        const fetchPosts = async () => {
            try {
                setLoading(true);
                let rawDocs: any[] = [];
                let localApiPosts: Post[] = [];

                try {
                    const localRes = await fetch('/api/local-blog-posts');
                    if (localRes.ok) {
                        const localJson = await localRes.json();
                        if (Array.isArray(localJson?.posts)) {
                            localApiPosts = localJson.posts
                                .filter((lp: any) => lp && lp.published !== false)
                                .map((lp: any) => ({
                                    id: `local-${lp.slug}`,
                                    slug: lp.slug,
                                    title: lp.title || lp.slug,
                                    excerpt: lp.excerpt || lp.metaDescription || '',
                                    content: lp.content || '',
                                    coverImage: resolveOptimizedCoverImage(lp.coverImage, lp.slug) || lp.coverImage,
                                    coverImageAlt: lp.coverImageAlt || `${lp.title} | AbuQitmirLabs`,
                                    category: lp.category || 'AI',
                                    createdAt: lp.cmsUpdatedAtMs > 0 ? new Date(lp.cmsUpdatedAtMs).toISOString() : (lp.createdAt || new Date().toISOString()),
                                    author: lp.author || 'AbuQitmirLabs',
                                    tags: Array.isArray(lp.tags) ? lp.tags : [],
                                    published: lp.published
                                }));
                        }
                    }
                } catch {
                    // non-blocking
                }

                // Strategy: Fetch all posts from collection without published filter so newly added articles appear instantly
                try {
                    const postsQuery = query(collection(db, 'posts'));
                    const snapshot = await getDocs(postsQuery);
                    if (!snapshot.empty) {
                        rawDocs = snapshot.docs;
                    }
                } catch (queryErr) {
                    console.warn('[BlogPage] Posts query notice:', queryErr);
                }

                if (isMounted) {
                    const fetchedPosts = rawDocs.map(doc => {
                        const data = doc.data();
                        let excerpt = data.excerpt || '';
                        if (!excerpt && data.content) {
                            const clean = data.content
                                .replace(/^#+ .*/gm, '')
                                .replace(/> .*/gm, '')
                                .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
                                .replace(/[*_~`]/g, '')
                                .trim();
                            excerpt = clean.slice(0, 180).trim() + '...';
                        }

                        const rawSlug = data.slug || doc.id;
                        let cleanSlug = String(rawSlug).replace(/^\/+/, '').replace(/^blog\//, '');
                        cleanSlug = KNOWN_CANONICAL_SLUG_MAP[cleanSlug] || getCanonicalSlug(cleanSlug) || cleanSlug;

                        const staticMatch = staticInitialPosts.find(sp => sp.slug === cleanSlug);
                        const fetchedCmsMs = parseDateToMillis(data.cmsUpdatedAt);
                        const staticCmsMs = parseDateToMillis((staticMatch as any)?.cmsUpdatedAt || staticMatch?.createdAt);
                        const isFreshCmsEdit = Boolean(data.cmsUpdatedAt && fetchedCmsMs > staticCmsMs + 2000);

                        const bestContent = isFreshCmsEdit && data.content
                            ? data.content
                            : staticMatch?.content && staticMatch.content.trim().length > 500
                            ? staticMatch.content
                            : staticMatch?.content && staticMatch.content.length >= (data.content?.length || 0)
                            ? staticMatch.content
                            : (data.content || '');
                        const bestTitle = (isFreshCmsEdit ? data.title : staticMatch?.title || data.title) || 'Untitled Article';

                        const definitiveCover = staticMatch?.coverImage
                            ? resolveOptimizedCoverImage(staticMatch.coverImage, cleanSlug)
                            : resolveOptimizedCoverImage(
                                isFreshCmsEdit
                                    ? (data.coverImage || staticMatch?.coverImage)
                                    : (data.coverImage || data.featuredImage || data.imageUrl || data.image),
                                cleanSlug
                              );

                        return {
                            id: doc.id,
                            slug: cleanSlug,
                            title: bestTitle,
                            excerpt: (isFreshCmsEdit ? excerpt : staticMatch?.excerpt) || excerpt,
                            content: bestContent,
                            coverImage: definitiveCover || 'https://www.abuqitmirlabs.tech/logo.png',
                            coverImageAlt: (isFreshCmsEdit ? data.coverImageAlt : staticMatch?.coverImageAlt) || data.coverImageAlt || `${bestTitle} | AbuQitmirLabs`,
                            category: (isFreshCmsEdit ? data.category : staticMatch?.category) || data.category || 'AI',
                            createdAt: isFreshCmsEdit
                                ? (data.cmsUpdatedAt || data.createdAt || staticMatch?.createdAt || new Date().toISOString())
                                : (staticMatch?.createdAt || data.createdAt || data.date || new Date().toISOString()),
                            author: staticMatch?.author || data.author || 'AbuQitmirLabs',
                            tags: Array.isArray(data.tags) ? data.tags : (typeof data.tags === 'string' ? data.tags.split(',').map((t: string) => t.trim()).filter(Boolean) : []),
                            published: data.published
                        };
                    }) as Post[];

                    const normalizeExact = (str?: string): string => {
                        if (!str) return '';
                        return str
                            .toLowerCase()
                            .replace(/\s*\|\s*abuqitmirlabs.*$/i, '')
                            .replace(/[^a-z0-9]/g, '');
                    };

                    const latestCustomPosts = (getCustomPublishedPosts() as unknown as Post[]).map(p => ({
                        ...p,
                        id: p.id || `local-${p.slug}`,
                        excerpt: p.excerpt || '',
                        createdAt: p.createdAt || (p as any).publishedAt || new Date().toISOString(),
                        coverImage: resolveOptimizedCoverImage(p.coverImage, p.slug) || p.coverImage
                    }));
                    const baselinePosts = [...ssrList, ...staticInitialPosts];

                    // Merge custom localStorage posts, server local markdown posts, Firestore posts, and curated static/SSR posts
                    const seenSlugs = new Set<string>();
                    const seenTitles = new Set<string>();
                    const combined: Post[] = [];

                    for (const p of [...latestCustomPosts, ...localApiPosts, ...fetchedPosts, ...baselinePosts]) {
                        const canonSlug = KNOWN_CANONICAL_SLUG_MAP[p.slug] || getCanonicalSlug(p.slug) || p.slug;
                        const normSlug = canonSlug.toLowerCase().trim();
                        const normTitle = normalizeExact(p.title);
                        if (!seenSlugs.has(normSlug) && (!normTitle || !seenTitles.has(normTitle))) {
                            seenSlugs.add(normSlug);
                            if (normTitle) seenTitles.add(normTitle);
                            const staticMatchPost = staticInitialPosts.find(sp => sp.slug === canonSlug);
                            const finalCover = staticMatchPost?.coverImage
                                ? resolveOptimizedCoverImage(staticMatchPost.coverImage, canonSlug)
                                : resolveOptimizedCoverImage(p.coverImage, canonSlug) || p.coverImage;
                            combined.push({ ...p, slug: canonSlug, coverImage: finalCover });
                        }
                    }

                    combined.sort((a, b) => parseDateToMillis(b.createdAt) - parseDateToMillis(a.createdAt));
                    setPosts(combined);
                    setCachedPosts(combined as any);
                }
            } catch (error) {
                console.warn('[BlogPage] Using static fallback articles:', error);
                if (isMounted) {
                    const fallbackPosts = [...customBrowserPosts, ...ssrList, ...staticInitialPosts];
                    fallbackPosts.sort((a, b) => parseDateToMillis(b.createdAt) - parseDateToMillis(a.createdAt));
                    setPosts(fallbackPosts);
                    setCachedPosts(fallbackPosts as any);
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        fetchPosts();
        return () => {
            isMounted = false;
        };
    }, []);

    const filteredPosts = posts.filter(p => {
        const cat = typeof p.category === 'string' ? p.category.toLowerCase() : '';
        const tags = Array.isArray(p.tags) ? p.tags.map((t: any) => String(t || '').toLowerCase()) : [];
        const title = typeof p.title === 'string' ? p.title.toLowerCase() : '';
        const slug = typeof p.slug === 'string' ? p.slug.toLowerCase() : '';
        const excerpt = typeof p.excerpt === 'string' ? p.excerpt.toLowerCase() : '';

        // 1. Search Query Filter
        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase().trim();
            const matchesSearch =
                title.includes(q) ||
                slug.includes(q) ||
                cat.includes(q) ||
                excerpt.includes(q) ||
                tags.some((t: string) => t.includes(q));
            if (!matchesSearch) return false;
        }

        // 2. Category Filter
        if (selectedCategory === 'All') return true;
        if (selectedCategory === 'Branding & Design') {
            return (
                cat.includes('brand') ||
                cat.includes('design') ||
                title.includes('brand') ||
                title.includes('design') ||
                title.includes('logo') ||
                title.includes('ui/ux') ||
                tags.some((t: string) => t.includes('brand') || t.includes('design') || t.includes('logo'))
            );
        }
        if (selectedCategory === 'Marketing & SEO') {
            return (
                cat.includes('marketing') ||
                cat.includes('seo') ||
                cat.includes('content') ||
                title.includes('seo') ||
                title.includes('marketing') ||
                title.includes('content') ||
                title.includes('geo') ||
                tags.some((t: string) => t.includes('seo') || t.includes('marketing') || t.includes('content'))
            );
        }

        const filter = selectedCategory.toLowerCase();
        return (
            (filter && cat.includes(filter)) ||
            tags.some((t: string) => filter && t.includes(filter)) ||
            (filter && title.includes(filter))
        );
    });

    const featuredPost = filteredPosts[0] || posts[0];
    const displayedPosts = filteredPosts.slice(0, visibleCount);

    useEffect(() => {
        setVisibleCount(36);
    }, [selectedCategory, searchQuery]);

    return (
        <div className="min-h-screen bg-[#050505]">
            <SEO
                title="Software, AI & SEO Engineering Playbooks | AbuQitmirLabs"
                description="140+ production engineering guides on AI agents, Next.js architecture, SaaS costs, and GEO/SEO systems. Written by senior architects. Full library inside."
                canonical="https://www.abuqitmirlabs.tech/blog"
                ogTitle="Software, AI & SEO Engineering Playbooks | AbuQitmirLabs"
                ogDescription="140+ production engineering guides on AI agents, Next.js architecture, SaaS costs, and GEO/SEO systems. Written by senior architects. Full library inside."
                ogType="website"
                ogImage="https://www.abuqitmirlabs.tech/logo.png"
                twitterCard="summary_large_image"
                twitterTitle="Software, AI & SEO Engineering Playbooks | AbuQitmirLabs"
                twitterDescription="140+ production engineering guides on AI agents, Next.js architecture, SaaS costs, and GEO/SEO systems. Written by senior architects. Full library inside."
                twitterImage="https://www.abuqitmirlabs.tech/logo.png"
                preloadImage={featuredPost ? formatCoverImage(featuredPost.coverImage, 1200, featuredPost.slug, featuredPost.category) : undefined}
            />
            <Header />
            <Breadcrumbs />
            <div className="pt-32 pb-20 px-4 md:px-8 max-w-[1400px] mx-auto">
                {/* Header Section */}
                <div className="text-center mb-16 animate-enter">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-blue-400 text-xs font-black uppercase tracking-[0.2em] mb-6">
                        <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
                        Latest
                    </div>
                    <h1 className="text-6xl md:text-8xl font-black text-white tracking-tighter uppercase mb-6 animate-enter-delay-1">Discover our Insights</h1>
                    <p className="text-zinc-400 text-lg md:text-xl font-medium max-w-2xl mx-auto mb-8 animate-enter-delay-2">
                        Stay up-to-date with engineering deep-dives, AI automation strategies, SEO mastery guides, and software architecture trends.
                    </p>

                    {/* Authoritative External Industry References */}
                    <div className="inline-flex flex-wrap items-center justify-center gap-4 py-3 px-6 rounded-2xl bg-white/5 border border-white/10 text-xs font-mono text-zinc-400 max-w-4xl mx-auto">
                        <span className="text-zinc-500 uppercase tracking-widest font-bold text-[11px]">Recommended Tech Standards:</span>
                        <a href="https://developers.google.com/search/docs/fundamentals/creating-helpful-content" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:text-blue-400 transition-colors">
                            Google Search Central <ExternalLink className="w-3 h-3" />
                        </a>
                        <span className="text-zinc-700">•</span>
                        <a href="https://techcrunch.com/category/artificial-intelligence/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:text-blue-400 transition-colors">
                            TechCrunch AI <ExternalLink className="w-3 h-3" />
                        </a>
                        <span className="text-zinc-700">•</span>
                        <a href="https://www.technologyreview.com/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:text-blue-400 transition-colors">
                            MIT Tech Review <ExternalLink className="w-3 h-3" />
                        </a>
                        <span className="text-zinc-700">•</span>
                        <a href="https://www.searchenginejournal.com/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:text-blue-400 transition-colors">
                            Search Engine Journal <ExternalLink className="w-3 h-3" />
                        </a>
                    </div>
                </div>

                <div className="mb-16">
                    <CountryMarquee />
                </div>

                {loading && posts.length === 0 ? (
                    <div className="flex justify-center items-center h-64">
                        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
                    </div>
                ) : posts.length > 0 ? (
                    <div className="space-y-24">
                        {/* FEATURED POST - New Design */}
                        {featuredPost && (
                            <div 
                                className="relative rounded-[3rem] overflow-hidden bg-gradient-to-br from-[#1a1a1a] to-[#0a0a0a] border border-white/10 group shadow-2xl"
                            >
                                <div className="flex flex-col">
                                    {/* Image Section - ALWAYS TOP */}
                                    <div className="aspect-video w-full overflow-hidden p-6 md:p-10">
                                        <div className="w-full h-full rounded-[2.5rem] overflow-hidden relative border border-white/5 shadow-2xl bg-zinc-900">
                                            <img 
                                                src={formatCoverImage(featuredPost.coverImage, 1200, featuredPost.slug, featuredPost.category)} 
                                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
                                                alt={featuredPost.coverImageAlt || `futuristic ${featuredPost.title} featured article cover image`}
                                                width="1200"
                                                height="675"
                                                loading="eager"
                                                decoding="async"
                                                fetchPriority="high"
                                                referrerPolicy="no-referrer"
                                                onError={(e) => {
                                                    const target = e.target as HTMLImageElement;
                                                    if (featuredPost.coverImage && target.src !== featuredPost.coverImage && !target.dataset.retriedRemote) {
                                                        target.dataset.retriedRemote = 'true';
                                                        target.src = featuredPost.coverImage;
                                                    } else if (target.src !== DEFAULT_BRAND_COVER) {
                                                        target.src = DEFAULT_BRAND_COVER;
                                                    }
                                                }}
                                            />
                                            <div className="absolute top-6 left-6">
                                                <span className="px-5 py-2 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-white text-[10px] font-black uppercase tracking-widest">Featured Story</span>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    {/* Content Section - ALWAYS BELOW */}
                                    <div className="px-8 pb-12 md:px-16 md:pb-20 flex flex-col items-center text-center">
                                        <div className="flex items-center gap-4 mb-4">
                                            <span className="px-5 py-2 rounded-full bg-white/5 border border-white/10 text-blue-400 text-xs font-black uppercase tracking-widest">{featuredPost.category || 'All'}</span>
                                        </div>
                                        <h2 className="text-3xl md:text-6xl lg:text-7xl font-black text-white uppercase leading-[0.9] tracking-tighter mb-8 group-hover:text-blue-400 transition-colors max-w-4xl">
                                            {featuredPost.title.replace(/\s*\|\s*Abu\s*Qitmir\s*Labs.*$/i, '').trim()}
                                        </h2>
                                        <p className="text-zinc-400 text-base md:text-xl font-medium leading-relaxed mb-10 max-w-2xl">
                                            {featuredPost.excerpt}
                                        </p>
                                        
                                        <div className="flex flex-wrap items-center justify-center gap-10 mb-10 w-full pt-8 border-t border-white/5">
                                            <div className="flex items-center gap-3">
                                                <div className="w-12 h-12 rounded-full bg-white/5 p-0.5 border border-white/10 ring-4 ring-blue-500/10">
                                                    <img 
                                                        src={resolveOptimizedCoverImage("/images/blog-covers/author-abuqitmir-shiraz-d52b64bc.webp", "author-abuqitmir-shiraz")} 
                                                        alt="AbuQitmirLabs Shiraz Almadani" 
                                                        className="w-full h-full rounded-full object-cover object-top" 
                                                        width="48"
                                                        height="48"
                                                        loading="lazy"
                                                        decoding="async"
                                                        referrerPolicy="no-referrer"
                                                    />
                                                </div>
                                                <div className="text-left">
                                                    <div className="text-white text-xs font-black uppercase tracking-tight">AbuQitmirLabs | Shiraz Almadani</div>
                                                    <div className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest">{formatDateShort(featuredPost.createdAt)}</div>
                                                </div>
                                            </div>
                                            <div className="hidden md:flex items-center gap-2 text-zinc-500 text-[10px] font-black uppercase tracking-widest">
                                                <Clock size={14} className="text-blue-500" />
                                                <span>5 min read</span>
                                            </div>
                                            <Link to={`/blog/${featuredPost.slug}`} className="px-8 py-4 rounded-full bg-white text-black font-black uppercase tracking-tight text-xs transition-all flex items-center gap-3 active:scale-95 hover:bg-blue-500 hover:text-white">
                                                Read Story <ArrowRight size={16} />
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* ALL BLOG POSTS SECTION */}
                        <div className="space-y-12">
                            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/5 pb-8">
                                <div>
                                    <h3 className="text-4xl md:text-5xl font-black text-white uppercase tracking-tighter">The journal</h3>
                                    <div className="text-zinc-500 text-xs font-black uppercase tracking-widest mt-2">
                                        Showing {displayedPosts.length} of {filteredPosts.length} Published Articles
                                    </div>
                                </div>

                                {/* Instant Search Bar */}
                                <div className="w-full md:w-96">
                                    <input
                                        type="search"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        placeholder="Search articles by title, topic, or slug..."
                                        className="w-full px-5 py-3.5 rounded-2xl bg-white/5 border border-white/10 text-white placeholder:text-zinc-500 text-sm focus:outline-none focus:border-blue-500 transition-colors"
                                    />
                                </div>
                            </div>

                            <div className="flex flex-col lg:flex-row gap-12">
                                {/* Left Category Sidebar */}
                                <aside className="lg:w-64 shrink-0 space-y-8">
                                <div>
                                    <h4 className="text-white text-xs font-black uppercase tracking-[0.2em] mb-6 pl-2">Filter by Category</h4>
                                    <div className="flex lg:flex-col flex-wrap gap-2">
                                        {CATEGORIES.map(cat => (
                                            <button 
                                                key={cat}
                                                onClick={() => setSelectedCategory(cat)}
                                                className={`text-left px-6 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${
                                                    selectedCategory === cat 
                                                    ? 'bg-blue-600 text-white shadow-xl shadow-blue-600/20 scale-105 ml-2' 
                                                    : 'text-zinc-500 hover:text-white hover:bg-white/5 border border-transparent'
                                                }`}
                                            >
                                                {cat === 'All' ? 'All Insights' : cat}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="hidden lg:block p-8 rounded-[2.5rem] bg-gradient-to-b from-zinc-900 to-zinc-950 border border-white/5">
                                    <h5 className="text-white text-xs font-black uppercase tracking-tight mb-4">Stay Informed</h5>
                                    <p className="text-zinc-500 text-[10px] leading-relaxed mb-6 font-medium">Join our community of engineers and innovators. No spam, just pure technical insights.</p>
                                    <button className="w-full py-3 rounded-xl bg-white/5 border border-white/10 text-white text-[10px] font-black uppercase tracking-widest hover:bg-white/10 transition-colors">Subscribe</button>
                                </div>
                            </aside>

                            {/* Right Posts Grid */}
                            <div className="flex-1">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
                                    {displayedPosts.map((post, idx) => (
                                        <motion.article 
                                            key={post.id || post.slug || idx}
                                            initial={{ opacity: 0, y: 20 }}
                                            whileInView={{ opacity: 1, y: 0 }}
                                            viewport={{ once: true }}
                                            transition={{ delay: Math.min((idx % 6) * 0.04, 0.2) }}
                                            className="group"
                                        >
                                            <Link to={`/blog/${post.slug}`} className="block h-full">
                                                <div className="aspect-[16/10] rounded-[2.5rem] overflow-hidden mb-8 border border-white/5 bg-zinc-900 group-hover:border-white/10 transition-colors shadow-lg">
                                                    <img 
                                                        src={formatCoverImage(post.coverImage, 800, post.slug)} 
                                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" 
                                                        alt={post.coverImageAlt || `futuristic ${post.title} blog post thumbnail`}
                                                        width="800"
                                                        height="500"
                                                        loading={idx < 2 ? "eager" : "lazy"}
                                                        decoding="async"
                                                        referrerPolicy="no-referrer"
                                                        onError={(e) => {
                                                            const target = e.target as HTMLImageElement;
                                                            const remoteFallback = getRemoteCoverFallback(post.coverImage, post.slug);
                                                            if (remoteFallback && target.src !== remoteFallback && !target.dataset.retriedRemote) {
                                                                target.dataset.retriedRemote = 'true';
                                                                target.src = remoteFallback;
                                                            } else if (target.src !== DEFAULT_BRAND_COVER) {
                                                                target.src = DEFAULT_BRAND_COVER;
                                                            }
                                                        }}
                                                    />
                                                </div>
                                                <div className="flex items-center gap-3 text-[10px] font-black uppercase tracking-widest text-zinc-500 mb-4 px-2">
                                                    <span className="text-blue-500">{post.category || 'All'}</span>
                                                    <span className="w-1 h-1 rounded-full bg-zinc-700"></span>
                                                    <span>{formatDateShort(post.createdAt)}</span>
                                                </div>
                                                <h4 className="text-2xl md:text-3xl font-black text-white uppercase leading-[1.1] tracking-tighter group-hover:text-blue-400 transition-colors px-2 mb-3">
                                                    {post.title.replace(/\s*\|\s*Abu\s*Qitmir\s*Labs.*$/i, '').trim()}
                                                </h4>
                                                {post.excerpt && (
                                                    <p className="text-zinc-400 text-sm font-medium leading-relaxed px-2 line-clamp-2 mb-4">
                                                        {post.excerpt}
                                                    </p>
                                                )}
                                                <div className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-wider text-blue-400 px-2 group-hover:translate-x-1 transition-transform">
                                                    Read Article <ArrowRight size={14} />
                                                </div>
                                            </Link>
                                        </motion.article>
                                    ))}
                                </div>

                                {visibleCount < filteredPosts.length && (
                                    <div className="mt-14 flex flex-wrap items-center justify-center gap-4">
                                        <button
                                            type="button"
                                            onClick={() => setVisibleCount(prev => prev + 24)}
                                            className="px-8 py-4 rounded-full bg-white/5 hover:bg-blue-600 text-white border border-white/10 hover:border-blue-500 font-black uppercase tracking-widest text-xs transition-all shadow-lg cursor-pointer"
                                        >
                                            Load 24 More ({filteredPosts.length - visibleCount} Remaining)
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setVisibleCount(filteredPosts.length)}
                                            className="px-8 py-4 rounded-full bg-blue-600/20 hover:bg-blue-600 text-blue-300 hover:text-white border border-blue-500/40 font-black uppercase tracking-widest text-xs transition-all shadow-lg cursor-pointer"
                                        >
                                            Show All {filteredPosts.length} Articles
                                        </button>
                                    </div>
                                )}

                                {filteredPosts.length === 0 && (
                                    <div className="text-center py-32 bg-white/5 rounded-[3rem] border border-white/5">
                                        <p className="text-zinc-500 text-xl font-black uppercase tracking-widest">No articles in this category</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
                ) : (
                    <div className="text-center py-32 bg-white/5 rounded-[4rem] border border-white/10">
                        <p className="text-zinc-500 text-2xl font-black uppercase tracking-[0.2em]">The journal is currently empty</p>
                    </div>
                )}
            </div>
            <Footer />
        </div>
    );
};

export default BlogPage;
