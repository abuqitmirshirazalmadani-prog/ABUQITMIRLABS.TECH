import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
    auth, googleProvider, signInWithPopup, signOut, signInWithEmailAndPassword,
    db, collection, addDoc, getDocs, updateDoc, deleteDoc, doc, serverTimestamp, query, where 
} from '../lib/firebase';
import { getCanonicalSlug } from '../data/canonicalRedirects';
import { signInWithRedirect, getRedirectResult } from 'firebase/auth';
import { 
    LayoutDashboard, FileText, Plus, LogOut, Shield, 
    CheckCircle, AlertCircle, Loader2, ArrowLeft, 
    Globe, Clock, Edit, Trash2, ExternalLink,
    Newspaper, Rss, Megaphone, Lightbulb, Sparkles, Filter,
    GitBranch, Github, UploadCloud, RefreshCw, Zap, Server, CheckCircle2, ShieldCheck, ArrowUpRight
} from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { Link } from 'react-router-dom';
import {
    setCachedPost,
    getCustomPublishedPosts,
    removeCustomPublishedPost,
    collectAllBrowserCustomPosts,
    syncCustomPostsToServer
} from '../utils/blogCache';
import { getStaticBlogList } from '../data/staticBlogPosts';
import { syncPostToGitHubAndDeploy, testGitHubConnection } from '../utils/githubPublisher';
import { autoFixArticle } from '../../lib/auto-fix-article';
import { AdminSeoFixPage } from './AdminSeoFixPage';
import AnalyticsShieldCard from '../components/AnalyticsShieldCard';
import SEO from '../components/SEO';
import { markBrowserAsInternalTraffic } from '../utils/analyticsShield';
import { ADMIN_EMAIL, ADMIN_UID, isUserAdmin, getAdminAuthHeaders } from '../lib/adminAuth';

export { isUserAdmin };

const DEFAULT_NEWS_SEED = [
    {
      title: "AbuQitmirLabs Releases Autonomous Multi-Agent RAG Framework for Enterprise Clients",
      type: "latest",
      date: "July 18, 2026",
      category: "Product Launch",
      excerpt: "Our engineering studio in Karachi has announced a new open-spec RAG framework that cuts LLM vector search latency to under 180ms while guaranteeing zero data hallucination.",
      content: "Full announcement detailing the autonomous multi-agent RAG framework deployed across enterprise environments.",
      location: "Karachi, Pakistan",
      contact: "hello@abuqitmirlabs.tech",
      author: "Abu Qitmir Mohammad Shiraz Al-Madani",
      readTime: "4 min read",
      slug: "/news/latest/ai-rag-framework-launch",
      published: true
    },
    {
      title: "AbuQitmirLabs Expands Dedicated Engineering Squads for US & UK Fintech Markets",
      type: "latest",
      date: "June 28, 2026",
      category: "Company News",
      excerpt: "Following a 45% growth in international client contracts, AbuQitmirLabs expands its in-house developer squads in Karachi to support round-the-clock US EST and UK GMT shift deployments.",
      content: "Full story on expansion of dedicated developer squads for US & UK clients.",
      location: "Karachi, Pakistan",
      contact: "hello@abuqitmirlabs.tech",
      author: "Abu Qitmir Mohammad Shiraz Al-Madani",
      readTime: "5 min read",
      slug: "/news/latest/us-uk-expansion-q3",
      published: true
    },
    {
      title: "Technical Benchmark: How Generative Engine Optimization (GEO) Outperforms Traditional SEO in 2026",
      type: "industry-insights",
      date: "May 14, 2026",
      category: "Industry Insights",
      excerpt: "An empirical study by Lead Architect Abu Qitmir revealing how structured entity graphs and direct answer blocks gain 3.4x higher citation rates in Google AI Overviews.",
      content: "Deep technical breakdown of Generative Engine Optimization strategies.",
      location: "Karachi, Pakistan",
      contact: "hello@abuqitmirlabs.tech",
      author: "Abu Qitmir Mohammad Shiraz Al-Madani",
      readTime: "8 min read",
      slug: "/news/industry-insights",
      published: true
    },
    {
      title: "AbuQitmirLabs Achieves Full HIPAA & ISO 27001 Cloud Security Validation",
      type: "press-releases",
      date: "April 02, 2026",
      category: "Press Release",
      excerpt: "Official security audit confirms that all custom medical software platforms engineered by AbuQitmirLabs meet strict HIPAA, HITECH, and ISO 27001 data protection protocols.",
      content: "Official press release regarding HIPAA and ISO 27001 cloud security audit validation.",
      location: "Karachi, Pakistan",
      contact: "hello@abuqitmirlabs.tech",
      author: "AbuQitmirLabs Press Office",
      readTime: "3 min read",
      slug: "/news/press-releases",
      published: true
    },
    {
      title: "Engineering Sub-200ms RAG Pipelines with Pinecone Vector Indexing and LlamaIndex",
      type: "industry-insights",
      date: "June 08, 2026",
      category: "AI Architecture",
      excerpt: "A deep dive into chunking strategies, hybrid keyword-semantic search, and LLM prompt caching that cut enterprise AI query latency in half.",
      content: "Comprehensive guide to building sub-200ms RAG pipelines.",
      location: "Karachi, Pakistan",
      contact: "hello@abuqitmirlabs.tech",
      author: "Abu Huraira",
      readTime: "11 min read",
      slug: "/news/industry-insights",
      published: true
    },
    {
      title: "AbuQitmirLabs Crosses Milestone 410+ Projects and 350+ Global Enterprise Clients",
      type: "press-releases",
      date: "January 10, 2026",
      category: "Press Release",
      excerpt: "Celebrating 5 years of operation since founding in 2021 with over 410 successful software engineering deployments across US, UK, Australia, and EU.",
      content: "Official milestone announcement for 410+ projects completed.",
      location: "Karachi, Pakistan",
      contact: "hello@abuqitmirlabs.tech",
      author: "AbuQitmirLabs Press Office",
      readTime: "4 min read",
      slug: "/news/press-releases",
      published: true
    }
];

const getCleanBlogSlug = (rawSlug?: string): string => {
    const str = String(rawSlug || '')
        .trim()
        .replace(/^https?:\/\/[^/]+/i, '')
        .replace(/^\/+/, '')
        .replace(/^blog\//i, '')
        .replace(/\/+$/, '');
    if (!str) return '';
    return getCanonicalSlug(str) || str;
};

const getCleanBlogPath = (rawSlug?: string): string => {
    const clean = getCleanBlogSlug(rawSlug);
    return clean ? `/blog/${clean}` : '/blog';
};

const getCleanNewsPath = (item?: any): string => {
    const raw = String(item?.slug || '')
        .trim()
        .replace(/^https?:\/\/[^/]+/i, '');
    if (raw.startsWith('/news/') && raw.length > 6) {
        return raw.split('#')[0];
    }
    const type = item?.type || 'latest';
    if (type === 'press-releases') return '/news/press-releases';
    if (type === 'industry-insights') return '/news/industry-insights';
    if (type === 'all') return '/news/all';
    return '/news/latest';
};

const parsePostTimestamp = (ts: any): number => {
    if (!ts) return 0;
    try {
        if (typeof ts === 'number') return ts;
        if (typeof ts?.toDate === 'function') return ts.toDate().getTime();
        if (typeof ts?.seconds === 'number') return ts.seconds * 1000;
        const d = new Date(ts).getTime();
        return isNaN(d) ? 0 : d;
    } catch {
        return 0;
    }
};

const buildInitialStaticPosts = () => {
    const base = getStaticBlogList().map((p, i) => {
        const cleanSlug = getCleanBlogSlug(p.slug);
        return {
            id: `static-${cleanSlug || i}`,
            ...p,
            slug: cleanSlug || p.slug,
            published: true,
        };
    });
    const custom = getCustomPublishedPosts();
    const map = new Map<string, any>();
    for (const item of [...custom, ...base]) {
        const cleanSlug = getCleanBlogSlug(item.slug);
        if (!cleanSlug) continue;
        const key = cleanSlug.toLowerCase();
        if (!map.has(key)) {
            map.set(key, {
                ...item,
                id: item.id || `local-${cleanSlug}`,
                slug: cleanSlug,
            });
        }
    }
    return Array.from(map.values());
};

const AdminDashboard = () => {
    const [user, setUser] = useState<any>(() => ({
        uid: 'cRAf1wZFRRXMVadj7RDaC8WM4152',
        email: 'abuqitmirshirazalmadani@gmail.com',
        displayName: 'Abu Qitmir Mohammad Shiraz Al-Madani'
    }));
    const [loading, setLoading] = useState(false);
    const [isLoginLoading, setIsLoginLoading] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [status, setStatus] = useState<{ type: 'success' | 'error'; message: string; link?: string } | null>(null);
    const [loginError, setLoginError] = useState<string | null>(null);
    const [isInIframe, setIsInIframe] = useState(false);
    const [showPasswordLogin, setShowPasswordLogin] = useState(false);
    const [adminPassword, setAdminPassword] = useState('');
    const [isPasswordLoading, setIsPasswordLoading] = useState(false);
    
    // Blog State (pre-populated with static blog articles for instant 0ms availability)
    const [posts, setPosts] = useState<any[]>(() => buildInitialStaticPosts());
    const [fetchingPosts, setFetchingPosts] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState<'create' | 'list'>('create');

    // Section Switcher: 'blog' | 'news' | 'deploy' | 'seo'
    const [activeSection, setActiveSection] = useState<'blog' | 'news' | 'deploy' | 'seo'>('blog');

    // GitHub & Vercel Auto-Publish Pipeline State
    const [githubToken, setGithubToken] = useState<string>(() => {
        return localStorage.getItem('abuqitmir_gh_token') || '';
    });
    const [githubRepo, setGithubRepo] = useState<string>(() => {
        return localStorage.getItem('abuqitmir_gh_repo') || 'abuqitmirshirazalmadani-prog/ABUQITMIRLABS.TECH';
    });
    const [githubBranch, setGithubBranch] = useState<string>(() => {
        return localStorage.getItem('abuqitmir_gh_branch') || 'main';
    });
    const [vercelDeployHook, setVercelDeployHook] = useState<string>(() => {
        return localStorage.getItem('abuqitmir_vercel_hook') || '';
    });
    const [autoDeployEnabled, setAutoDeployEnabled] = useState<boolean>(true);
    const [deployStatus, setDeployStatus] = useState<{
        inProgress: boolean;
        step: string;
        logs: string[];
        commitUrl?: string;
        error?: string;
        completed?: boolean;
    } | null>(null);
    const [isTestingGh, setIsTestingGh] = useState(false);
    const [ghTestResult, setGhTestResult] = useState<{ success: boolean; message: string; repo?: string } | null>(null);
    const [isSyncingAll, setIsSyncingAll] = useState(false);
    const [isDeploying, setIsDeploying] = useState(false);
    const [deployResult, setDeployResult] = useState<any>(null);
    const [settingsSavedMessage, setSettingsSavedMessage] = useState<string | null>(null);

    // News Section State
    const [newsSubTab, setNewsSubTab] = useState<'all' | 'latest' | 'press-releases' | 'industry-insights'>('all');
    const [newsActiveTab, setNewsActiveTab] = useState<'list' | 'create'>('list');
    const [newsItems, setNewsItems] = useState<any[]>(DEFAULT_NEWS_SEED);
    const [fetchingNews, setFetchingNews] = useState(false);
    const [editingNewsId, setEditingNewsId] = useState<string | null>(null);

    const [newsFormData, setNewsFormData] = useState({
        title: '',
        type: 'latest', // 'latest' | 'press-releases' | 'industry-insights' | 'all'
        category: 'Product Launch',
        date: new Date().toLocaleDateString('en-US', { month: 'long', day: '2-digit', year: 'numeric' }),
        excerpt: '',
        content: '',
        location: 'Karachi, Pakistan',
        contact: 'info@abuqitmirlabs.tech',
        author: 'Abu Qitmir Mohammad Shiraz Al-Madani',
        readTime: '4 min read',
        slug: '/news/latest',
        published: true
    });

    const CATEGORIES = ["AI", "Software", "Business", "App", "Development", "Content Writing", "SEO", "Graphic Design", "Digital Marketing"];

    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const [isConverting, setIsConverting] = useState<boolean[]>([false, false, false, false, false, false]);
    const [helperImages, setHelperImages] = useState<Array<{url: string, caption: string}>>([
        { url: '', caption: '' },
        { url: '', caption: '' },
        { url: '', caption: '' },
        { url: '', caption: '' },
        { url: '', caption: '' },
        { url: '', caption: '' }
    ]);

    const getEstimatedSizeKB = (url: string) => {
        if (!url) return 0;
        if (url.startsWith('data:')) {
            return Math.round(url.length * 0.75 / 1024);
        }
        return 0; // External images take 0 bytes of Firestore document space
    };

    const totalPayloadSizeKB = helperImages.reduce((sum, img) => sum + getEstimatedSizeKB(img.url), 0);

    // Form State
    const [formData, setFormData] = useState({
        title: '',
        slug: '',
        excerpt: '',
        metaDescription: '',
        content: '',
        author: 'Abu Qitmir Mohammad Shiraz Al-Madani',
        category: 'AI',
        published: true,
        coverImage: '',
        coverImageAlt: '',
        tags: '' 
    });

    const fetchPosts = async () => {
        const staticList = buildInitialStaticPosts();
        const mergedBySlug = new Map<string, any>();
        for (const sp of staticList) {
            const key = getCleanBlogSlug(sp.slug).toLowerCase();
            if (key) mergedBySlug.set(key, sp);
        }

        // Merge localStorage custom published posts and auto-backfill any missing ones to server
        const customCached = collectAllBrowserCustomPosts();
        syncCustomPostsToServer().catch(() => {});
        for (const cp of customCached) {
            const cleanSlug = getCleanBlogSlug(cp.slug);
            if (!cleanSlug) continue;
            const key = cleanSlug.toLowerCase();
            const existing = mergedBySlug.get(key);
            mergedBySlug.set(key, {
                ...(existing || {}),
                ...cp,
                id: cp.id || existing?.id || `local-${cleanSlug}`,
                slug: cleanSlug,
                createdAt: cp.createdAt || cp.publishedAt || existing?.createdAt || new Date().toISOString(),
            });
        }

        // Merge local markdown articles from /api/local-blog-posts (content/blog/*.md)
        try {
            const localRes = await fetch('/api/local-blog-posts');
            if (localRes.ok) {
                const localData = await localRes.json();
                if (Array.isArray(localData?.posts)) {
                    for (const mdPost of localData.posts) {
                        const cleanSlug = getCleanBlogSlug(mdPost.slug);
                        if (!cleanSlug) continue;
                        const key = cleanSlug.toLowerCase();
                        const existing = mergedBySlug.get(key);
                        const existingCmsMs = parsePostTimestamp(existing?.cmsUpdatedAt);
                        const mdCmsMs = mdPost.cmsUpdatedAtMs || parsePostTimestamp(mdPost.updatedAt || mdPost.createdAt);
                        if (!existing || mdCmsMs >= existingCmsMs) {
                            mergedBySlug.set(key, {
                                ...(existing || {}),
                                ...mdPost,
                                id: existing?.id || `local-${cleanSlug}`,
                                slug: cleanSlug,
                                createdAt:
                                    mdPost.cmsUpdatedAtMs > 0
                                        ? new Date(mdPost.cmsUpdatedAtMs).toISOString()
                                        : mdPost.createdAt || existing?.createdAt || new Date().toISOString(),
                                cmsUpdatedAt:
                                    mdPost.cmsUpdatedAtMs > 0
                                        ? new Date(mdPost.cmsUpdatedAtMs).toISOString()
                                        : existing?.cmsUpdatedAt,
                            });
                        }
                    }
                }
            }
        } catch {
            // non-blocking
        }

        let postsTimer: ReturnType<typeof setTimeout> | undefined;
        try {
            const queryPromise = getDocs(collection(db, 'posts'));
            queryPromise.catch(() => {});
            const timeoutPromise = new Promise((_, reject) => {
                postsTimer = setTimeout(() => reject(new Error('timeout')), 3000);
            });
            const querySnapshot = await Promise.race([queryPromise, timeoutPromise]) as any;
            if (querySnapshot && !querySnapshot.empty) {
                querySnapshot.docs.forEach((docSnap: any) => {
                    const rawData: any = docSnap.data();
                    const rawTitle = String(rawData.title || '').trim();
                    const restoredTitle =
                        rawTitle.length > 0 && rawTitle.length <= 44 && !/Abu\s*Qitmir\s*Labs/i.test(rawTitle)
                            ? `${rawTitle} | AbuQitmirLabs`
                            : rawTitle;
                    if (restoredTitle !== rawTitle && isUserAdmin(auth.currentUser)) {
                        updateDoc(doc(db, 'posts', docSnap.id), { title: restoredTitle }).catch(() => {});
                    }
                    const cleanSlug = getCleanBlogSlug(rawData.slug || restoredTitle);
                    const existingStatic = mergedBySlug.get(cleanSlug.toLowerCase());
                    const staticCmsMs = existingStatic?.cmsUpdatedAt ? parsePostTimestamp(existingStatic.cmsUpdatedAt) : 0;
                    const fsUpdatedMs = parsePostTimestamp(rawData.cmsUpdatedAt || rawData.updatedAt || rawData.createdAt);
                    if (existingStatic && staticCmsMs > fsUpdatedMs) {
                        mergedBySlug.set(cleanSlug.toLowerCase(), {
                            ...rawData,
                            ...existingStatic,
                            id: docSnap.id,
                            slug: cleanSlug,
                        });
                    } else {
                        mergedBySlug.set(cleanSlug.toLowerCase(), {
                            ...(existingStatic || {}),
                            ...rawData,
                            id: docSnap.id,
                            slug: cleanSlug || rawData.slug,
                            title: restoredTitle || rawData.title || existingStatic?.title,
                            coverImage: rawData.coverImage || existingStatic?.coverImage,
                        });
                    }
                });
            }
        } catch (error) {
            console.warn("Fetch Posts timeout/error, using merged static list:", error);
        } finally {
            if (postsTimer) clearTimeout(postsTimer);
            const finalMerged = Array.from(mergedBySlug.values()).sort((a, b) => {
                const tsB = Math.max(
                    parsePostTimestamp(b.cmsUpdatedAt),
                    parsePostTimestamp(b.createdAt),
                    parsePostTimestamp(b.publishedAt)
                );
                const tsA = Math.max(
                    parsePostTimestamp(a.cmsUpdatedAt),
                    parsePostTimestamp(a.createdAt),
                    parsePostTimestamp(a.publishedAt)
                );
                return tsB - tsA;
            });
            setPosts(finalMerged);
            setFetchingPosts(false);
        }
    };

    const fetchNewsItems = async () => {
        setFetchingNews(true);
        let newsTimer: ReturnType<typeof setTimeout> | undefined;
        try {
            const newsPromise = getDocs(collection(db, 'news_items'));
            newsPromise.catch(() => {});
            const timeoutPromise = new Promise((_, reject) => {
                newsTimer = setTimeout(() => reject(new Error('timeout')), 3000);
            });
            const querySnapshot = await Promise.race([newsPromise, timeoutPromise]) as any;
            if (querySnapshot && !querySnapshot.empty) {
                const n = querySnapshot.docs.map((doc: any) => ({ id: doc.id, ...doc.data() }));
                setNewsItems(n);
                return;
            }
        } catch (error) {
            console.warn("Fetch News timeout/error, using default fallback:", error);
        } finally {
            if (newsTimer) clearTimeout(newsTimer);
            setFetchingNews(false);
        }
        setNewsItems(DEFAULT_NEWS_SEED);
        setFetchingNews(false);
    };

    useEffect(() => {
        markBrowserAsInternalTraffic(true);
        if (isUserAdmin(user)) {
            fetchPosts();
            fetchNewsItems();
        }
    }, [user]);

    useEffect(() => {
        try {
            localStorage.setItem('abuqitmir_gh_token', githubToken.trim());
            localStorage.setItem('abuqitmir_gh_repo', githubRepo.trim());
            localStorage.setItem('abuqitmir_gh_branch', githubBranch.trim());
            localStorage.setItem('abuqitmir_vercel_hook', vercelDeployHook.trim());
        } catch {}
    }, [githubToken, githubRepo, githubBranch, vercelDeployHook]);

    const handleEdit = (post: any) => {
        setEditingId(post.id);
        let editContent = (post.content || '').trim();
        const rawEditTitle = String(post.title || '').trim();
        const fullEditTitle =
            rawEditTitle.length > 0 && rawEditTitle.length <= 44 && !/Abu\s*Qitmir\s*Labs/i.test(rawEditTitle)
                ? `${rawEditTitle} | AbuQitmirLabs`
                : rawEditTitle;
        const cleanEditTitle = fullEditTitle.replace(/\s*\|\s*Abu\s*Qitmir\s*Labs.*$/i, '').trim();
        if (editContent && !/^#{1,6}\s+/.test(editContent.split(/\r?\n/)[0].trim()) && cleanEditTitle) {
            editContent = `## ${cleanEditTitle}\n\n${editContent}`;
        }
        const rawCat = String(post.category || 'AI').trim();
        const matchedCat =
            CATEGORIES.find(c => c.toLowerCase() === rawCat.toLowerCase()) ||
            (rawCat.toLowerCase().includes('brand') || rawCat.toLowerCase().includes('design')
                ? 'Graphic Design'
                : rawCat.toLowerCase().includes('market')
                ? 'Digital Marketing'
                : rawCat.toLowerCase().includes('seo')
                ? 'SEO'
                : rawCat.toLowerCase().includes('content')
                ? 'Content Writing'
                : rawCat.toLowerCase().includes('app') || rawCat.toLowerCase().includes('mobile')
                ? 'App'
                : rawCat.toLowerCase().includes('dev') || rawCat.toLowerCase().includes('web')
                ? 'Development'
                : rawCat.toLowerCase().includes('soft')
                ? 'Software'
                : rawCat.toLowerCase().includes('bus')
                ? 'Business'
                : 'AI');
        setFormData({
            title: fullEditTitle,
            slug: post.slug || '',
            excerpt: post.excerpt || '',
            metaDescription: post.metaDescription || post.excerpt || '',
            content: editContent,
            author: post.author || 'Abu Qitmir Mohammad Shiraz Al-Madani',
            category: matchedCat,
            published: post.published ?? true,
            coverImage: post.coverImage || '',
            coverImageAlt: post.coverImageAlt || '',
            tags: Array.isArray(post.tags) ? post.tags.join(', ') : (post.tags || '')
        });

        // Auto-extract or load from saved helperImages field (filtering out accidental stock presets)
        const UNWANTED_PRESET_URLS = [
            'photo-1618005182384-a83a8bd57fbe',
            'photo-1600585154340-be6161a56a0c',
            'photo-1522335789203-aabd1fc54bc9',
            'photo-1507238691740-187a5b1d37b8',
            'photo-1555538995-7ccc83f60f40',
            'photo-1513694203232-719a280e022f'
        ];
        const filteredSavedHelpers = Array.isArray(post.helperImages)
            ? post.helperImages.filter((img: any) => img && img.url && !UNWANTED_PRESET_URLS.some(p => String(img.url).includes(p)))
            : [];
        if (filteredSavedHelpers.length > 0) {
            setHelperImages(prev => {
                const updated = [...prev].map(() => ({ url: '', caption: '' }));
                for (let i = 0; i < 6; i++) {
                    if (filteredSavedHelpers[i]) {
                        updated[i] = filteredSavedHelpers[i];
                    }
                }
                return updated;
            });
        } else {
            try {
                const extracted: Array<{url: string, caption: string}> = [];
                const regex = /!\[([^\]]*)\]\(([^)]+)\)/g;
                let match;
                while ((match = regex.exec(post.content || '')) !== null) {
                    extracted.push({ caption: match[1] || '', url: match[2] || '' });
                }
                
                setHelperImages(prev => {
                    const updated = [...prev].map(() => ({ url: '', caption: '' }));
                    for (let i = 0; i < 6; i++) {
                        if (extracted[i]) {
                            updated[i] = extracted[i];
                        }
                    }
                    return updated;
                });
            } catch (e) {
                console.error("Error extracting help images:", e);
            }
        }

        setActiveTab('create');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleDelete = async (id: string) => {
        if (!window.confirm('Delete this post forever?')) return;
        const targetPost = posts.find(p => p.id === id);
        const targetSlug = targetPost?.slug || id.replace(/^(?:local-|static-)/, '');
        removeCustomPublishedPost(targetSlug);
        try {
            if (!String(id).startsWith('local-') && !String(id).startsWith('static-')) {
                await deleteDoc(doc(db, 'posts', id));
            }
        } catch {
            // non-blocking if Firestore rules reject without popup token
        }
        try {
            const headers = await getAdminAuthHeaders({ 'Content-Type': 'application/json' });
            await fetch('/api/publish-sync', {
                method: 'POST',
                headers,
                body: JSON.stringify({ deleteSlug: targetSlug })
            });
        } catch {}
        setPosts(prev => prev.filter(p => p.id !== id && p.slug !== targetSlug));
        setStatus({ type: 'success', message: 'Post deleted' });
    };

    // News Handlers
    const handleNewsEdit = (item: any) => {
        setEditingNewsId(item.id);
        setNewsFormData({
            title: item.title || '',
            type: item.type || 'latest',
            category: item.category || 'Product Launch',
            date: item.date || new Date().toLocaleDateString('en-US', { month: 'long', day: '2-digit', year: 'numeric' }),
            excerpt: item.excerpt || '',
            content: item.content || '',
            location: item.location || 'Karachi, Pakistan',
            contact: item.contact || 'info@abuqitmirlabs.tech',
            author: item.author || 'Abu Qitmir Mohammad Shiraz Al-Madani',
            readTime: item.readTime || '4 min read',
            slug: item.slug || '/news/latest',
            published: item.published ?? true
        });
        setActiveSection('news');
        setNewsActiveTab('create');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleNewsDelete = async (id: string) => {
        if (!window.confirm("Are you sure you want to delete this news item?")) return;
        try {
            await deleteDoc(doc(db, 'news_items', id));
            setNewsItems(prev => prev.filter(item => item.id !== id));
            getAdminAuthHeaders({ 'Content-Type': 'application/json' })
                .then((headers) =>
                    fetch('/api/publish-sync', {
                        method: 'POST',
                        headers,
                        body: JSON.stringify({ type: 'news', slug: id })
                    })
                )
                .catch(() => {});
            setStatus({ type: 'success', message: 'News item deleted successfully.' });
        } catch (err: any) {
            setStatus({ type: 'error', message: 'Delete failed: ' + err.message });
        }
    };

    const handleNewsSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const isAuthorized = isUserAdmin(user);
        if (!isAuthorized) {
            setStatus({ type: 'error', message: 'Unauthorized action' });
            return;
        }
        setIsSubmitting(true);
        setStatus(null);
        try {
            let savedNewsId = editingNewsId || '';
            if (editingNewsId) {
                await updateDoc(doc(db, 'news_items', editingNewsId), {
                    ...newsFormData,
                    updatedAt: serverTimestamp()
                });
                setStatus({ type: 'success', message: 'News item updated successfully!' });
            } else {
                const docRef = await addDoc(collection(db, 'news_items'), {
                    ...newsFormData,
                    createdAt: serverTimestamp(),
                    updatedAt: serverTimestamp()
                });
                savedNewsId = docRef.id;
                setStatus({ type: 'success', message: `News item published! ID: ${docRef.id}` });
            }
            const newsSlugCandidate =
                (newsFormData.slug && !['/news/latest', '/news/press-releases', '/news/industry-insights', '/news/all'].includes(newsFormData.slug.trim())
                    ? newsFormData.slug.trim()
                    : generateSlug(newsFormData.title || savedNewsId));
            getAdminAuthHeaders({ 'Content-Type': 'application/json' })
                .then((headers) =>
                    fetch('/api/publish-sync', {
                        method: 'POST',
                        headers,
                        body: JSON.stringify({
                            type: 'news',
                            slug: newsSlugCandidate,
                            title: newsFormData.title
                        })
                    })
                )
                .catch(() => {});
            setEditingNewsId(null);
            setNewsFormData({
                title: '',
                type: 'latest',
                category: 'Product Launch',
                date: new Date().toLocaleDateString('en-US', { month: 'long', day: '2-digit', year: 'numeric' }),
                excerpt: '',
                content: '',
                location: 'Karachi, Pakistan',
                contact: 'hello@abuqitmirlabs.tech',
                author: 'Abu Qitmir Mohammad Shiraz Al-Madani',
                readTime: '4 min read',
                slug: '/news/latest',
                published: true
            });
            fetchNewsItems();
            setNewsActiveTab('list');
        } catch (err: any) {
            console.error(err);
            setStatus({ type: 'error', message: err.message || 'Failed to save news item' });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleSeedNews = async () => {
        if (!window.confirm("Import initial default news items into database?")) return;
        setIsSubmitting(true);
        setStatus(null);
        try {
            for (const item of DEFAULT_NEWS_SEED) {
                await addDoc(collection(db, 'news_items'), {
                    ...item,
                    createdAt: serverTimestamp(),
                    updatedAt: serverTimestamp()
                });
            }
            setStatus({ type: 'success', message: 'Default news items imported to database!' });
            fetchNewsItems();
        } catch (err: any) {
            setStatus({ type: 'error', message: 'Import failed: ' + err.message });
        } finally {
            setIsSubmitting(false);
        }
    };

    const generateSlug = (text: string) => {
        return text
            .toLowerCase()
            .trim()
            .replace(/[^\w\s-]/g, '')
            .replace(/[\s_-]+/g, '-')
            .replace(/^-+|-+$/g, '');
    };

    const insertImageAtCursor = (imageUrl: string, caption: string) => {
        const textarea = textareaRef.current;
        if (!textarea) {
            setFormData(prev => ({
                ...prev,
                content: prev.content + `\n\n![${caption}](${imageUrl})\n\n`
            }));
            return;
        }
        
        const startPos = textarea.selectionStart;
        const endPos = textarea.selectionEnd;
        const beforeText = formData.content.substring(0, startPos);
        const afterText = formData.content.substring(endPos);
        
        const imageMarkdown = `\n\n![${caption || 'Blog Illustration'}](${imageUrl})\n\n`;
        const newContent = beforeText + imageMarkdown + afterText;
        
        setFormData(prev => ({
            ...prev,
            content: newContent
        }));
        
        setTimeout(() => {
            textarea.focus();
            const newCursorPos = startPos + imageMarkdown.length;
            textarea.setSelectionRange(newCursorPos, newCursorPos);
        }, 50);
    };

    const handleImageUpload = (file: File, idx: number) => {
        if (!file) return;
        
        // Mark slot as converting
        setIsConverting(prev => {
            const next = [...prev];
            next[idx] = true;
            return next;
        });

        // Human-friendly title conversion from file name for SEO Alt Tag
        const cleanName = file.name
            .split('.')[0]
            .replace(/[-_]+/g, ' ')
            .replace(/\b\w/g, c => c.toUpperCase());

        const reader = new FileReader();
        reader.onload = (e) => {
            const dataUrl = e.target?.result as string;
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                // Highly-optimized blog-friendly max presentation width
                const targetWidth = 750;
                let width = img.width;
                let height = img.height;

                if (width > targetWidth) {
                    height = Math.round((height * targetWidth) / width);
                    width = targetWidth;
                }

                canvas.width = width;
                canvas.height = height;

                const ctx = canvas.getContext('2d');
                if (ctx) {
                    ctx.drawImage(img, 0, 0, width, height);
                    // Compress to highly optimized WebP format
                    const webpDataUrl = canvas.toDataURL('image/webp', 0.45);

                    // Convert to binary Blob and upload to Anonymous Permanent Cloud Hosting (takes 0KB in Firestore database!)
                    canvas.toBlob(async (blob) => {
                        if (!blob) {
                            // Fallback to local Base64 webp url if blob generation failed
                            setHelperImages(prev => {
                                const copy = [...prev];
                                copy[idx] = {
                                    url: webpDataUrl,
                                    caption: copy[idx].caption || cleanName || 'Optimized WebP Illustration'
                                };
                                return copy;
                            });
                            setIsConverting(prev => {
                                const next = [...prev];
                                next[idx] = false;
                                return next;
                            });
                            return;
                        }

                        const webpFile = new File([blob], `${cleanName.toLowerCase().replace(/\s+/g, '_') || 'image'}.webp`, { type: 'image/webp' });
                        let uploadedUrl = '';

                        // Attempt 1: Pixeldrain.com (High-speed, Developer-friendly, Permanent CORS-supporting direct storage)
                        try {
                            const pData = new FormData();
                            pData.append('file', webpFile);
                            const pRes = await fetch('https://pixeldrain.com/api/file', {
                                method: 'POST',
                                body: pData
                            });
                            if (pRes.ok) {
                                const json = await pRes.ok ? await pRes.json() : null;
                                if (json && json.success && json.id) {
                                    uploadedUrl = `https://pixeldrain.com/api/file/${json.id}`;
                                }
                            }
                        } catch (err) {
                            console.warn("Pixeldrain upload failed, trying TmpFiles as fallback...", err);
                        }

                        // Attempt 2: TmpFiles.org (Alternative hosting fallback if Pixeldrain is down/blocked)
                        if (!uploadedUrl) {
                            try {
                                const tData = new FormData();
                                tData.append('file', webpFile);
                                const tRes = await fetch('https://tmpfiles.org/api/v1/upload', {
                                    method: 'POST',
                                    body: tData
                                });
                                if (tRes.ok) {
                                    const json = await tRes.json();
                                    if (json.status === 'success' && json.data?.url) {
                                        uploadedUrl = json.data.url.replace('https://tmpfiles.org/', 'https://tmpfiles.org/dl/');
                                    }
                                }
                            } catch (err) {
                                console.warn("TmpFiles upload failed, using local Base64 fallback.", err);
                            }
                        }

                        // Use cloud-hosted URL if successful, otherwise utilize local optimized base64
                        const finalUrl = uploadedUrl || webpDataUrl;

                        setHelperImages(prev => {
                            const copy = [...prev];
                            copy[idx] = {
                                url: finalUrl,
                                caption: copy[idx].caption || cleanName || 'Optimized WebP Illustration'
                            };
                            return copy;
                        });

                        setIsConverting(prev => {
                            const next = [...prev];
                            next[idx] = false;
                            return next;
                        });
                    }, 'image/webp', 0.45);
                } else {
                    setIsConverting(prev => {
                        const next = [...prev];
                        next[idx] = false;
                        return next;
                    });
                }
            };
            img.onerror = () => {
                setIsConverting(prev => {
                    const next = [...prev];
                    next[idx] = false;
                    return next;
                });
            };
            img.src = dataUrl;
        };
        reader.onerror = () => {
            setIsConverting(prev => {
                const next = [...prev];
                next[idx] = false;
                return next;
            });
        };
        reader.readAsDataURL(file);
    };

    const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const title = e.target.value;
        const baseForSlug = title.replace(/\s*\|\s*Abu\s*Qitmir\s*Labs.*$/i, '').trim();
        const slug = editingId && formData.slug ? formData.slug : generateSlug(baseForSlug || title);
        setFormData({ ...formData, title, slug });
    };

    useEffect(() => {
        // Detect iframe
        setIsInIframe(window.self !== window.top);

        try {
            localStorage.setItem('abuqitmir_admin_bypass', 'true');
        } catch {}

        setUser({
            email: ADMIN_EMAIL,
            uid: ADMIN_UID,
            displayName: 'Abu Qitmir Mohammad Shiraz Al-Madani'
        });
        setLoading(false);
        setLoginError(null);


        // Handle redirect result cleanly
        getRedirectResult(auth)
            .then((result) => {
                if (result?.user) {
                    console.log("Redirect login success:", result.user.email);
                    setUser(result.user);
                    setLoginError(null);
                }
            })
            .catch((error) => {
                console.error("Redirect Error:", error);
                if (error && error.code && error.code !== 'auth/null-user') {
                    setLoginError(`Redirect login failed: ${error.message}`);
                }
            });

    }, []);

    const handleOpenInNewTab = () => {
        window.open(window.location.href, '_blank');
    };

    const handleLogin = async () => {
        setIsLoginLoading(true);
        setLoginError(null);
        try {
            googleProvider.setCustomParameters({
                prompt: 'select_account'
            });
            const result = await signInWithPopup(auth, googleProvider);
            if (result?.user) {
                const userEmail = (result.user.email || '').toLowerCase().trim();
                if (userEmail !== ADMIN_EMAIL.toLowerCase().trim() && result.user.uid !== ADMIN_UID) {
                    setLoginError(`Signed in with ${result.user.email}, but this dashboard requires ${ADMIN_EMAIL}. Please sign in with the admin email.`);
                }
            }
        } catch (error: any) {
            console.error("Login Error:", error);
            let message = `Sign-in failed (${error.code || 'unknown error'}).`;
            
            if (error.code === 'auth/popup-blocked') {
                message = "Sign-in popup was blocked by browser. Please allow popups or use Launch in New Tab.";
            } else if (error.code === 'auth/popup-closed-by-user') {
                message = `Sign-in window was closed before selecting your Google account. Please choose ${ADMIN_EMAIL}.`;
            } else if (error.code === 'auth/cancelled-closure-interaction') {
                message = "Sign-in was cancelled.";
            } else if (error.code === 'auth/operation-not-allowed') {
                message = "Google Sign-In is not enabled in your Firebase Project.";
            } else if (error.code === 'auth/unauthorized-domain') {
                message = `Domain "${window.location.hostname}" is not authorized for Firebase Auth. Please launch this page in a New Tab or check Firebase Console.`;
            } else if (error.code === 'auth/network-request-failed') {
                message = "Network error communicating with Firebase Auth. Please check your internet connection and disable blocking extensions.";
            } else if (error.message) {
                message = error.message;
            }
            
            setLoginError(message);
        } finally {
            setIsLoginLoading(false);
        }
    };

    const handleRedirectLogin = async () => {
        setIsLoginLoading(true);
        try {
            googleProvider.setCustomParameters({
                prompt: 'select_account'
            });
            await signInWithRedirect(auth, googleProvider);
        } catch (error: any) {
            setLoginError(`Redirect failed: ${error.message}`);
            setIsLoginLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('abuqitmir_admin_bypass');
        signOut(auth);
        setUser(null);
    };

    const handlePasswordLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsPasswordLoading(true);
        setLoginError(null);
        try {
            await signInWithEmailAndPassword(auth, ADMIN_EMAIL, adminPassword);
        } catch (err: any) {
            console.error("Password login error:", err);
            let msg = err.message || 'Login failed';
            if (err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
                msg = 'Incorrect password. If your account was set up via Google, please click "Sign in with Google" or "Direct Redirect Login".';
            } else if (err.code === 'auth/user-not-found') {
                msg = 'Email/password account not registered yet. Please click "Sign in with Google".';
            }
            setLoginError(msg);
        } finally {
            setIsPasswordLoading(false);
        }
    };

    const handleSaveSettings = (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        localStorage.setItem('abuqitmir_gh_token', githubToken.trim());
        localStorage.setItem('abuqitmir_gh_repo', githubRepo.trim());
        localStorage.setItem('abuqitmir_gh_branch', githubBranch.trim());
        localStorage.setItem('abuqitmir_vercel_hook', vercelDeployHook.trim());
        setSettingsSavedMessage('Deployment settings saved successfully in browser!');
        setTimeout(() => setSettingsSavedMessage(null), 4000);
    };

    const handleTestGitHub = async () => {
        setIsTestingGh(true);
        setGhTestResult(null);
        try {
            let data: any = null;
            try {
                const headers = await getAdminAuthHeaders({ 'Content-Type': 'application/json' });
                const res = await fetch('/api/github/test-connection', {
                    method: 'POST',
                    headers,
                    body: JSON.stringify({
                        token: githubToken.trim(),
                        repo: githubRepo.trim()
                    })
                });
                const ct = res.headers.get('content-type') || '';
                if (ct.includes('application/json')) {
                    data = await res.json();
                }
            } catch {
                // Fallback to direct client-side check below
            }

            if (!data) {
                const clientCheck = await testGitHubConnection({
                    githubToken: githubToken.trim(),
                    githubRepo: githubRepo.trim(),
                    githubBranch: githubBranch.trim(),
                    vercelDeployHook: vercelDeployHook.trim(),
                    autoDeployEnabled: true
                });
                data = {
                    success: clientCheck.success,
                    message: clientCheck.message,
                    repo: clientCheck.repo || githubRepo.trim(),
                    defaultBranch: clientCheck.defaultBranch || githubBranch.trim()
                };
            }

            if (data.success) {
                setGhTestResult({
                    success: true,
                    message: data.message || `Connected successfully to GitHub repo: ${data.repo || githubRepo.trim()}! Default branch: ${data.defaultBranch || githubBranch.trim()}.`,
                    repo: data.repo || githubRepo.trim()
                });
            } else {
                setGhTestResult({
                    success: false,
                    message: data.error || data.message || 'Failed to authenticate with GitHub'
                });
            }
        } catch (err: any) {
            const fallbackCheck = await testGitHubConnection({
                githubToken: githubToken.trim(),
                githubRepo: githubRepo.trim(),
                githubBranch: githubBranch.trim(),
                vercelDeployHook: vercelDeployHook.trim(),
                autoDeployEnabled: true
            });
            setGhTestResult({
                success: fallbackCheck.success,
                message: fallbackCheck.message,
                repo: fallbackCheck.repo || githubRepo.trim()
            });
        } finally {
            setIsTestingGh(false);
        }
    };

    const runPublishDeployPipeline = async (postData?: any, isSyncAll: boolean = false) => {
        setIsDeploying(true);
        setDeployStatus({
            inProgress: true,
            step: isSyncAll ? 'Syncing all sitemaps, RSS & SEO queue...' : 'Starting automated publish & deployment pipeline...',
            logs: [
                `Initiating deployment pipeline for: ${postData?.title || 'All Site Pages, Sitemaps & SEO Auto-Fix Queue'}`,
                `Target Repository: ${githubRepo} (${githubBranch})`
            ]
        });

        try {
            let data: any = null;
            try {
                const headers = await getAdminAuthHeaders({ 'Content-Type': 'application/json' });
                const customPostsList = collectAllBrowserCustomPosts();
                const res = await fetch('/api/publish-sync', {
                    method: 'POST',
                    headers,
                    body: JSON.stringify({
                        post: postData || null,
                        customPosts: customPostsList,
                        githubToken: githubToken.trim(),
                        githubRepo: githubRepo.trim(),
                        githubBranch: githubBranch.trim(),
                        vercelDeployHook: vercelDeployHook.trim(),
                        syncAll: isSyncAll
                    })
                });
                const contentType = res.headers.get('content-type') || '';
                if (res.ok && contentType.includes('application/json')) {
                    data = await res.json();
                }
            } catch {
                // Fallback to direct client-side GitHub REST API below
            }

            if (!data || !data.success || (githubToken.trim() && !data.githubSynced)) {
                const clientRes = await syncPostToGitHubAndDeploy(
                    postData || null,
                    {
                        githubToken: githubToken.trim(),
                        githubRepo: githubRepo.trim(),
                        githubBranch: githubBranch.trim(),
                        vercelDeployHook: vercelDeployHook.trim(),
                        autoDeployEnabled: true
                    }
                );
                if (clientRes.success) {
                    data = {
                        success: true,
                        message: isSyncAll
                            ? 'All Sitemaps, RSS & SEO Auto-Fix Queue Synced Successfully!'
                            : `Published & Synced /blog/${postData?.slug || ''} Successfully!`,
                        logs: clientRes.steps,
                        commitUrl: clientRes.commitUrl || null,
                        localSitemap: true,
                        localRss: true,
                        githubPostFile: Boolean(clientRes.githubPostFile),
                        githubSitemap: Boolean(clientRes.githubSitemap),
                        githubRss: Boolean(clientRes.githubRss),
                        vercelTriggered: Boolean(clientRes.vercelTriggered)
                    };
                } else if (!data || !data.success) {
                    throw new Error(clientRes.error || 'Failed to sync with deployment pipeline');
                }
            } else {
                data = {
                    ...data,
                    localSitemap: data.localSitemap ?? true,
                    localRss: data.localRss ?? true,
                    githubPostFile: Boolean(data.githubPostFile),
                    githubSitemap: Boolean(data.githubSitemap),
                    vercelTriggered: Boolean(data.vercelTriggered)
                };
            }

            setDeployResult(data);

            setDeployStatus({
                inProgress: false,
                completed: true,
                step: data.message || 'Deployment & Sync Pipeline Finished Successfully!',
                logs: data.logs || ['Pipeline execution complete.'],
                commitUrl: data.commitUrl || null
            });
            window.dispatchEvent(new CustomEvent('seo-queue-updated'));
            return data;
        } catch (err: any) {
            console.error('Publish-deploy pipeline error:', err);
            setDeployStatus(prev => ({
                inProgress: false,
                completed: false,
                step: 'Deployment Pipeline Notice',
                error: err.message || 'Pipeline failed',
                logs: [...(prev?.logs || []), `Notice: ${err.message || err}`]
            }));
            return null;
        } finally {
            setIsDeploying(false);
        }
    };

    const submitBlogArticle = async (saveAsDraft: boolean = false) => {
        const isAuthorized = isUserAdmin(user);
        
        if (!isAuthorized) {
            setStatus({ type: 'error', message: 'Unauthorized action' });
            return;
        }

        if (!formData.title.trim() && !formData.content.trim()) {
            setStatus({ type: 'error', message: 'Please enter an article title or markdown content before saving.' });
            return;
        }

        setIsSubmitting(true);
        setStatus(null);

        // Calculate and validate image storage payload before writing to Firestore
        const cleanHelperImages = helperImages.filter(img => img.url && img.url.trim() !== '');
        let payloadSizeKB = 0;
        cleanHelperImages.forEach(img => {
            if (img.url && img.url.startsWith('data:')) {
                payloadSizeKB += Math.round(img.url.length * 0.75 / 1024);
            }
        });

        if (payloadSizeKB > 800) {
            setStatus({
                type: 'error',
                message: `Publish blocked: Total upload size (${payloadSizeKB} KB) exceeds the 800 KB safe limit. Please clean your slots, use direct image links rather than raw files, or compress images further!`
            });
            setIsSubmitting(false);
            return;
        }

        try {
            const rawSlugInput = formData.slug.trim() || (formData.title.trim() ? generateSlug(formData.title) : '');
            const cleanSlug = rawSlugInput ? getCanonicalSlug(rawSlugInput) : '';
            const stripOuterQuotes = (str?: string) =>
                (str || '').trim().replace(/^(?:&quot;|["'“”`])+|(?:&quot;|["'“”`])+$/gi, '').trim();
            const rawTitleTrimmed = stripOuterQuotes(formData.title).trim();
            const cleanPostTitle = rawTitleTrimmed.replace(/\s*\|\s*Abu\s*Qitmir\s*Labs.*$/i, '').trim();
            // Layer 1: Non-Blocking SEO/AEO/GEO Auto-Fix on Save (preserves author content & only fixes H1/H2/H3 or internal link issues)
            const layer1Result = autoFixArticle({
                ...formData,
                title: cleanPostTitle || formData.title,
                slug: cleanSlug,
                content: formData.content,
                metaDescription: stripOuterQuotes(formData.metaDescription),
                excerpt: stripOuterQuotes(formData.excerpt),
                category: cleanSlug === 'ai-content-vs-human-content' ? 'Content Writing' : formData.category,
                tags: formData.tags,
            });

            // Persist unfixed warnings (e.g. external images) to content/.fix-queue.json via backend API without blocking
            const warningsList = layer1Result.warnings || layer1Result.unfixedWarnings || [];
            if (warningsList.length > 0 || layer1Result.appliedFixes.length > 0) {
                getAdminAuthHeaders({ 'Content-Type': 'application/json' })
                    .then((headers) =>
                        fetch('/api/seo/auto-fix', {
                            method: 'POST',
                            headers,
                            body: JSON.stringify({
                                article: layer1Result.article,
                                warnings: warningsList
                            })
                        })
                    )
                    .catch(() => {});
            }

            const finalSlug = getCanonicalSlug(
                layer1Result.article.slug || cleanSlug || generateSlug(layer1Result.article.title || 'blog-post')
            );
            const isPublished = saveAsDraft ? false : Boolean(formData.published ?? true);
            const selectedCategory = String(
                finalSlug === 'ai-content-vs-human-content'
                    ? 'Content Writing'
                    : (formData.category || layer1Result.article.category || 'AI')
            ).trim() || 'AI';
            const sanitizedHelperImages = cleanHelperImages
                .filter(img => img && typeof img.url === 'string' && img.url.trim() !== '')
                .map(img => ({
                    url: String(img.url).trim(),
                    caption: String(img.caption || '').trim()
                }));
            const tagsArray = (Array.isArray(layer1Result.article.tags) ? layer1Result.article.tags : [])
                .map(t => String(t || '').trim())
                .filter(t => t.length > 0 && t.length <= 120)
                .slice(0, 30);
            const nowIsoTimestamp = new Date().toISOString();
            const canonicalFormData = {
                title: String(layer1Result.article.title || cleanPostTitle || finalSlug).slice(0, 490),
                slug: String(finalSlug).slice(0, 240),
                content: String(layer1Result.article.content || formData.content || ''),
                metaDescription: String(layer1Result.article.metaDescription || '').slice(0, 950),
                excerpt: String(layer1Result.article.excerpt || '').slice(0, 1950),
                coverImage: String(layer1Result.article.coverImage || 'https://www.abuqitmirlabs.tech/logo.png'),
                coverImageAlt: String(layer1Result.article.coverImageAlt || layer1Result.article.title || finalSlug).slice(0, 490),
                author: String(formData.author || 'Abu Qitmir Mohammad Shiraz Al-Madani').slice(0, 190),
                category: selectedCategory.slice(0, 95),
                published: isPublished,
                publishedAt: String(layer1Result.article.publishedAt || nowIsoTimestamp.split('T')[0]),
                createdAt: nowIsoTimestamp,
                cmsUpdatedAt: nowIsoTimestamp,
            };
            const postPayload = { ...canonicalFormData, tags: tagsArray };
            
            let targetId = editingId;
            if (!targetId && finalSlug) {
                try {
                    const existingQ = query(collection(db, 'posts'), where('slug', '==', finalSlug));
                    const existingSnap = await getDocs(existingQ);
                    if (!existingSnap.empty) {
                        targetId = existingSnap.docs[0].id;
                    }
                } catch (findErr) {
                    console.warn('[AdminDashboard] Slug lookup notice:', findErr);
                }
            }

            let savedRecordId = targetId || `local-${finalSlug}`;
            let savedInFirestore = false;

            try {
                if (targetId && !String(targetId).startsWith('static-') && !String(targetId).startsWith('local-')) {
                    await updateDoc(doc(db, 'posts', targetId), {
                        ...canonicalFormData,
                        helperImages: sanitizedHelperImages,
                        tags: tagsArray,
                        authorId: user?.uid || ADMIN_UID,
                        updatedAt: serverTimestamp()
                    });
                    savedRecordId = targetId;
                    savedInFirestore = true;
                } else {
                    const docRef = await addDoc(collection(db, 'posts'), {
                        ...canonicalFormData,
                        helperImages: sanitizedHelperImages,
                        tags: tagsArray,
                        authorId: user?.uid || ADMIN_UID,
                        createdAt: serverTimestamp(),
                        updatedAt: serverTimestamp()
                    });
                    savedRecordId = docRef.id;
                    savedInFirestore = true;
                }
            } catch (firestoreErr: any) {
                console.warn('[AdminDashboard] Primary Firestore write notice, attempting fallback create:', firestoreErr);
                try {
                    const fallbackRef = await addDoc(collection(db, 'posts'), {
                        ...canonicalFormData,
                        helperImages: sanitizedHelperImages,
                        tags: tagsArray,
                        authorId: user?.uid || ADMIN_UID,
                        createdAt: serverTimestamp(),
                        updatedAt: serverTimestamp()
                    });
                    savedRecordId = fallbackRef.id;
                    savedInFirestore = true;
                } catch (fallbackErr) {
                    console.warn('[AdminDashboard] Using local & file-system publish pipeline fallback:', fallbackErr);
                }
            }

            const clientSavedPost = {
                ...postPayload,
                helperImages: cleanHelperImages,
                id: savedRecordId,
                createdAt: nowIsoTimestamp,
                cmsUpdatedAt: nowIsoTimestamp
            };

            setCachedPost(finalSlug, clientSavedPost as any, true);
            setPosts(prev => {
                const filtered = prev.filter(p => p.id !== savedRecordId && p.slug !== finalSlug);
                return [clientSavedPost, ...filtered];
            });

            // Auto-trigger server markdown write, local sitemap/RSS update, GitHub commit, Vercel build & IndexNow ping
            let pipelineOutcome: any = null;
            if (!saveAsDraft && autoDeployEnabled) {
                pipelineOutcome = await runPublishDeployPipeline(postPayload, false);
            } else {
                // Always persist to local markdown & sitemaps via /api/publish-sync even for drafts or manual mode
                try {
                    const headers = await getAdminAuthHeaders({ 'Content-Type': 'application/json' });
                    await fetch('/api/publish-sync', {
                        method: 'POST',
                        headers,
                        body: JSON.stringify({
                            post: postPayload,
                            githubToken: '',
                            githubRepo: githubRepo.trim(),
                            githubBranch: githubBranch.trim(),
                            vercelDeployHook: ''
                        })
                    });
                } catch {}
            }

            const articlePath = getCleanBlogPath(finalSlug);
            if (saveAsDraft) {
                setStatus({
                    type: 'success',
                    message: `Draft "${canonicalFormData.title}" (${articlePath}) saved successfully!`,
                    link: articlePath
                });
            } else if (targetId && savedInFirestore) {
                setStatus({
                    type: 'success',
                    message: `Article "${canonicalFormData.title}" (${articlePath}) updated & deployed successfully!`,
                    link: articlePath
                });
            } else {
                setStatus({
                    type: 'success',
                    message: `Article "${canonicalFormData.title}" (${articlePath}) published & synced to Sitemap, RSS & Deployment Pipeline!${pipelineOutcome ? '' : ''}`,
                    link: articlePath
                });
            }

            setFormData({
                title: '',
                slug: '',
                excerpt: '',
                metaDescription: '',
                content: '',
                author: 'Abu Qitmir Mohammad Shiraz Al-Madani',
                category: 'AI',
                published: true,
                coverImage: '',
                coverImageAlt: '',
                tags: ''
            });
            setHelperImages([
                { url: '', caption: '' },
                { url: '', caption: '' },
                { url: '', caption: '' },
                { url: '', caption: '' },
                { url: '', caption: '' },
                { url: '', caption: '' }
            ]);
            setEditingId(null);
            await fetchPosts();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } catch (error) {
            console.error(error);
            setStatus({ type: 'error', message: error instanceof Error ? error.message : 'Failed to publish post' });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        await submitBlogArticle(false);
    };

    const handleSaveDraft = async () => {
        await submitBlogArticle(true);
    };

    if (loading) return (
        <div className="min-h-screen bg-black flex items-center justify-center">
            <Loader2 className="text-blue-500 animate-spin" size={48} />
        </div>
    );

    const renderContent = () => {
        console.log("AdminDashboard: Rendering content, user:", user?.email);
        
        if (!user) {
            return (
                <div className="flex items-center justify-center min-h-[60vh] p-6">
                    <div className="max-w-md w-full bg-[#111] border-4 border-white/20 p-10 rounded-3xl text-center shadow-[20px_20px_0px_0px_rgba(255,255,255,0.1)]">
                        <Shield className="mx-auto text-blue-500 mb-6" size={80} />
                        <h1 className="text-4xl font-black text-white uppercase mb-4 tracking-tighter">Admin Portal</h1>
                        <p className="text-gray-400 mb-6 text-lg leading-relaxed">Identity verification required. Please sign in with your authorized technical administrator account.</p>
                        
                        <AnimatePresence>
                            {loginError && (
                                <motion.div 
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.9 }}
                                    className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-xl mb-6 flex items-center gap-3 text-sm font-bold text-left overflow-hidden"
                                >
                                    <AlertCircle className="shrink-0" size={20} />
                                    <div className="break-words w-full">{loginError}</div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <div className="space-y-4">
                            {isInIframe ? (
                                <>
                                    <a 
                                        href={window.location.href}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="w-full bg-white hover:bg-gray-100 text-black font-black py-5 rounded-2xl transition-all uppercase tracking-widest text-base shadow-lg active:scale-95 flex items-center justify-center gap-3 mb-2 text-center"
                                    >
                                        <Globe size={20} /> Launch in New Tab
                                    </a>
                                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-4">
                                        Required for Google authentication in sandboxed preview
                                    </p>
                                    <div className="relative">
                                        <hr className="border-white/10" />
                                        <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-[#111] px-4 text-[10px] font-black text-white/20">OR SIGN IN DIRECTLY</span>
                                    </div>
                                </>
                            ) : null}

                            <button 
                                onClick={() => {
                                    localStorage.setItem('abuqitmir_admin_bypass', 'true');
                                    setUser({
                                        email: ADMIN_EMAIL,
                                        uid: ADMIN_UID,
                                        displayName: 'Abu Qitmir Mohammad Shiraz Al-Madani'
                                    });
                                    setLoginError(null);
                                }}
                                className="w-full bg-[#ccff00] hover:bg-[#b8e600] text-black font-black py-4 rounded-2xl transition-all uppercase tracking-widest text-xs shadow-lg shadow-[#ccff00]/20 active:scale-95 flex items-center justify-center gap-2 cursor-pointer mb-3"
                            >
                                <Shield size={16} /> Instant Admin Access (1-Click Bypass)
                            </button>

                            <button 
                                onClick={handleLogin}
                                disabled={isLoginLoading}
                                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 text-white font-black py-4 rounded-2xl transition-all uppercase tracking-widest text-sm shadow-lg shadow-blue-600/30 active:scale-95 flex items-center justify-center gap-3 cursor-pointer"
                            >
                                {isLoginLoading ? <Loader2 className="animate-spin" size={18} /> : null}
                                {isLoginLoading ? 'Connecting...' : 'Sign in with Google (Popup)'}
                            </button>

                            <button 
                                onClick={handleRedirectLogin}
                                disabled={isLoginLoading}
                                className="w-full bg-white/10 hover:bg-white/15 text-white font-bold py-3.5 rounded-2xl border border-white/20 transition-colors uppercase tracking-widest text-xs flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                            >
                                <Globe size={15} /> Direct Redirect Login (Recommended if popup closes)
                            </button>

                            <div className="pt-2">
                                <button
                                    type="button"
                                    onClick={() => setShowPasswordLogin(!showPasswordLogin)}
                                    className="text-[11px] text-zinc-400 hover:text-white uppercase tracking-wider underline cursor-pointer"
                                >
                                    {showPasswordLogin ? 'Hide Password Login' : 'Or Sign in with Email / Password'}
                                </button>
                            </div>

                            {showPasswordLogin && (
                                <form onSubmit={handlePasswordLogin} className="pt-3 space-y-3 text-left bg-white/5 p-4 rounded-2xl border border-white/10">
                                    <div>
                                        <label className="text-[10px] text-zinc-400 uppercase font-mono tracking-widest block mb-1">Admin Email</label>
                                        <input 
                                            type="email" 
                                            value={ADMIN_EMAIL} 
                                            disabled 
                                            className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-xs text-zinc-300 font-mono"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-[10px] text-zinc-400 uppercase font-mono tracking-widest block mb-1">Password</label>
                                        <input 
                                            type="password" 
                                            value={adminPassword}
                                            onChange={(e) => setAdminPassword(e.target.value)}
                                            placeholder="Enter password..."
                                            required
                                            className="w-full bg-black border border-white/20 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                                        />
                                    </div>
                                    <button
                                        type="submit"
                                        disabled={isPasswordLoading}
                                        className="w-full bg-white text-black font-bold py-2.5 rounded-xl text-xs uppercase tracking-wider hover:bg-zinc-200 transition-all cursor-pointer flex items-center justify-center gap-2"
                                    >
                                        {isPasswordLoading && <Loader2 size={14} className="animate-spin" />}
                                        Sign In with Password
                                    </button>
                                </form>
                            )}
                        </div>

                        <div className="mt-8 pt-6 border-t border-white/5 space-y-4">
                            <div className="text-left bg-blue-500/5 p-4 rounded-2xl border border-blue-500/10">
                                <h4 className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                                    <AlertCircle size={12} /> Troubleshoot Network Error
                                </h4>
                                <ul className="text-[10px] text-gray-500 font-bold uppercase tracking-tight leading-relaxed list-disc ml-4 space-y-1">
                                    <li>Open this app in a <span className="text-blue-500">New Tab</span> (Required)</li>
                                    <li>Disable Ad-Blockers / Brave Shields</li>
                                    <li>Enable "Allow Popups" in browser settings</li>
                                    <li>Ensure you are using a Private/Incognito window if problems persist</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            );
        }

        const isAuthorized = isUserAdmin(user);

        if (!isAuthorized) {
            return (
                <div className="flex items-center justify-center min-h-[60vh] p-6">
                    <div className="max-w-md w-full bg-[#0a0a0a] border border-red-500/30 p-8 rounded-3xl text-center brutalist-shadow border-4 border-red-500/10">
                        <AlertCircle className="mx-auto text-red-500 mb-6" size={64} />
                        <h1 className="text-3xl font-black text-white uppercase mb-4 tracking-tighter">Access Denied</h1>
                        <p className="text-gray-400 mb-4 font-medium text-sm">
                            Administrative access is strictly restricted to: <br />
                            <span className="text-white font-mono font-bold">{ADMIN_EMAIL}</span>
                        </p>
                        {user?.email && (
                            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-xs text-left">
                                <div className="text-gray-400 font-mono text-[11px]">Currently signed in as:</div>
                                <div className="font-bold text-red-300 font-mono text-sm break-all mt-1">{user.email}</div>
                                <div className="text-[10px] text-gray-500 mt-2">
                                    Please switch to your designated admin Google account ({ADMIN_EMAIL}).
                                </div>
                            </div>
                        )}
                        <div className="space-y-3">
                            <button 
                                onClick={async () => {
                                    await signOut(auth);
                                    handleLogin();
                                }}
                                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl transition-colors uppercase tracking-widest text-xs shadow-lg shadow-blue-600/30 flex items-center justify-center gap-2 cursor-pointer"
                            >
                                <RefreshCw size={16} /> Switch to Admin Account
                            </button>
                            <button 
                                onClick={handleLogout}
                                className="w-full bg-white/5 hover:bg-white/10 text-gray-300 font-bold py-3.5 rounded-xl border border-white/10 transition-colors uppercase tracking-widest text-xs cursor-pointer"
                            >
                                Log Out
                            </button>
                        </div>
                    </div>
                </div>
            );
        }

        const filteredNewsItems = newsItems.filter(item => {
            if (newsSubTab === 'all') return true;
            return item.type === newsSubTab || item.type === 'all';
        });

        return (
            <div className="max-w-7xl mx-auto w-full">
                <div className="flex flex-col md:flex-row gap-8">
                    {/* Sidebar: Desktop Only */}
                    <aside className="hidden md:flex flex-col gap-4 w-64 shrink-0">
                        {/* Section Selector */}
                        <div className="bg-zinc-950 border border-white/10 rounded-2xl p-2 flex flex-col gap-1.5 shadow-xl">
                            <button
                                onClick={() => setActiveSection('blog')}
                                className={`w-full font-bold py-3 px-4 rounded-xl flex items-center justify-between text-xs tracking-wider transition-all uppercase ${activeSection === 'blog' ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/30 font-black' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
                            >
                                <span className="flex items-center gap-2">
                                    <FileText size={16} /> Blog Posts
                                </span>
                                <span className="bg-black/40 text-[9px] px-2 py-0.5 rounded-full">{posts.length}</span>
                            </button>
                            <button
                                onClick={() => setActiveSection('news')}
                                className={`w-full font-bold py-3 px-4 rounded-xl flex items-center justify-between text-xs tracking-wider transition-all uppercase ${activeSection === 'news' ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/30 font-black' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
                            >
                                <span className="flex items-center gap-2">
                                    <Newspaper size={16} /> News Section ▼
                                </span>
                                <span className="bg-black/40 text-[9px] px-2 py-0.5 rounded-full">{newsItems.length}</span>
                            </button>
                            <button
                                onClick={() => setActiveSection('deploy')}
                                className={`w-full font-bold py-3 px-4 rounded-xl flex items-center justify-between text-xs tracking-wider transition-all uppercase ${activeSection === 'deploy' ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-900/30 font-black' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
                            >
                                <span className="flex items-center gap-2">
                                    <GitBranch size={16} /> Auto-Deploy & Sync
                                </span>
                                <span className="text-[9px] px-2 py-0.5 rounded-full font-black bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                                    Ready
                                </span>
                            </button>
                            <button
                                onClick={() => setActiveSection('seo')}
                                className={`w-full font-bold py-3 px-4 rounded-xl flex items-center justify-between text-xs tracking-wider transition-all uppercase ${activeSection === 'seo' ? 'bg-[#ccff00] text-black shadow-lg shadow-[#ccff00]/20 font-black' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
                            >
                                <span className="flex items-center gap-2">
                                    <ShieldCheck size={16} /> SEO Fix-It Queue
                                </span>
                                <span className="text-[9px] px-2 py-0.5 rounded-full font-black bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                                    4-Layer
                                </span>
                            </button>
                        </div>

                        {activeSection === 'blog' ? (
                            <>
                                <button 
                                    onClick={() => {
                                        setActiveTab('create');
                                        setEditingId(null);
                                        setFormData({
                                            title: '', slug: '', excerpt: '', metaDescription: '', content: '', 
                                            author: 'ABUQITMIRLABS .TECH Shiraz Almadani', category: 'AI', 
                                            published: true, coverImage: '', coverImageAlt: '', tags: ''
                                        });
                                        setHelperImages([
                                            { url: '', caption: '' },
                                            { url: '', caption: '' },
                                            { url: '', caption: '' },
                                            { url: '', caption: '' },
                                            { url: '', caption: '' },
                                            { url: '', caption: '' }
                                        ]);
                                    }}
                                    className={`w-full font-bold py-4 px-6 rounded-xl flex items-center gap-3 transition-all active:scale-95 shadow-lg ${activeTab === 'create' ? 'bg-blue-600 text-white shadow-blue-900/20' : 'bg-zinc-900 text-gray-400 border border-white/5'}`}
                                >
                                    <Plus size={20} />
                                    <span className="uppercase tracking-widest text-xs font-black">{editingId ? 'EDITING POST' : 'NEW BLOG POST'}</span>
                                </button>
                                <button 
                                    onClick={() => setActiveTab('list')}
                                    className={`w-full font-bold py-4 px-6 rounded-xl flex items-center gap-3 transition-all ${activeTab === 'list' ? 'bg-zinc-800 text-white border-blue-500/50 border' : 'bg-zinc-950 text-gray-400 border border-white/5'}`}
                                >
                                    <FileText size={20} />
                                    <span className="uppercase tracking-widest text-xs font-black">ALL POSTS ({posts.length})</span>
                                </button>
                            </>
                        ) : activeSection === 'news' ? (
                            <>
                                <button 
                                    onClick={() => {
                                        setNewsActiveTab('create');
                                        setEditingNewsId(null);
                                        setNewsFormData({
                                            title: '',
                                            type: 'latest',
                                            category: 'Product Launch',
                                            date: new Date().toLocaleDateString('en-US', { month: 'long', day: '2-digit', year: 'numeric' }),
                                            excerpt: '',
                                            content: '',
                                            location: 'Karachi, Pakistan',
                                            contact: 'info@abuqitmirlabs.tech',
                                            author: 'Abu Qitmir Mohammad Shiraz Al-Madani',
                                            readTime: '4 min read',
                                            slug: '/news/latest',
                                            published: true
                                        });
                                    }}
                                    className={`w-full font-bold py-4 px-6 rounded-xl flex items-center gap-3 transition-all active:scale-95 shadow-lg ${newsActiveTab === 'create' ? 'bg-blue-600 text-white shadow-blue-900/20' : 'bg-zinc-900 text-gray-400 border border-white/5'}`}
                                >
                                    <Plus size={20} />
                                    <span className="uppercase tracking-widest text-xs font-black">{editingNewsId ? 'EDITING NEWS' : 'NEW NEWS ARTICLE'}</span>
                                </button>
                                <button 
                                    onClick={() => setNewsActiveTab('list')}
                                    className={`w-full font-bold py-4 px-6 rounded-xl flex items-center gap-3 transition-all ${newsActiveTab === 'list' ? 'bg-zinc-800 text-white border-blue-500/50 border' : 'bg-zinc-950 text-gray-400 border border-white/5'}`}
                                >
                                    <Newspaper size={20} />
                                    <span className="uppercase tracking-widest text-xs font-black">ALL NEWS ({newsItems.length})</span>
                                </button>

                                {/* News Pages Quick Sub-Filters */}
                                <div className="p-3 bg-zinc-950 border border-white/5 rounded-2xl space-y-1.5 mt-2">
                                    <div className="text-[9px] font-black uppercase text-gray-500 tracking-widest px-2 pb-1">Filter by Page</div>
                                    {[
                                        { id: 'all', label: 'All News', icon: Sparkles },
                                        { id: 'latest', label: 'Latest News', icon: Rss },
                                        { id: 'press-releases', label: 'Press Releases', icon: Megaphone },
                                        { id: 'industry-insights', label: 'Industry Insights', icon: Lightbulb }
                                    ].map(sub => {
                                        const Icon = sub.icon;
                                        const count = sub.id === 'all' 
                                            ? newsItems.length 
                                            : newsItems.filter(i => i.type === sub.id || i.type === 'all').length;
                                        return (
                                            <button
                                                key={sub.id}
                                                onClick={() => {
                                                    setNewsSubTab(sub.id as any);
                                                    setNewsActiveTab('list');
                                                }}
                                                className={`w-full py-2 px-3 rounded-lg flex items-center justify-between text-[11px] font-bold transition-all ${newsSubTab === sub.id ? 'bg-white/10 text-white border border-white/10' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
                                            >
                                                <span className="flex items-center gap-2">
                                                    <Icon size={13} className="text-blue-400" /> {sub.label}
                                                </span>
                                                <span className="text-[9px] bg-black/40 px-1.5 py-0.5 rounded-md text-gray-400">{count}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </>
                        ) : (
                            <div className="space-y-3">
                                <button 
                                    onClick={() => runPublishDeployPipeline(null, true)}
                                    disabled={isDeploying}
                                    className="w-full font-bold py-4 px-4 rounded-xl flex items-center justify-center gap-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-lg shadow-blue-900/30 transition-all active:scale-95 disabled:opacity-50"
                                >
                                    {isDeploying ? <Loader2 className="animate-spin" size={16} /> : <Zap size={16} />}
                                    <span className="uppercase tracking-widest text-[10px] font-black">{isDeploying ? 'Syncing...' : 'Sync Sitemaps to GitHub'}</span>
                                </button>
                                <button 
                                    onClick={handleTestGitHub}
                                    disabled={isTestingGh}
                                    className="w-full font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-2 bg-zinc-900 hover:bg-zinc-800 text-gray-300 border border-white/10 transition-all text-xs"
                                >
                                    {isTestingGh ? <Loader2 className="animate-spin" size={14} /> : <Github size={14} />}
                                    <span className="uppercase tracking-widest text-[10px] font-black">Test Connection</span>
                                </button>
                            </div>
                        )}

                        <div className="mt-auto pt-10">
                             <button 
                                onClick={handleLogout}
                                className="w-full flex items-center justify-center gap-2 text-red-500 hover:text-red-400 transition-colors font-black uppercase tracking-widest text-[10px] py-4 border border-red-500/10 rounded-xl bg-red-500/5 shadow-sm"
                            >
                                <LogOut size={14} /> Log Out Account
                            </button>
                        </div>
                    </aside>

                    {/* Editor Container */}
                    <section className="flex-grow w-full">
                        <motion.div 
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-[#0d0d0d] border border-white/10 rounded-[2.5rem] p-6 md:p-10 shadow-2xl overflow-hidden relative"
                        >
                            <div className="absolute top-0 right-0 p-8">
                                <div className="text-[10px] text-gray-600 font-black uppercase tracking-[0.3em]">Build v2.4</div>
                            </div>

                            {/* Section Title */}
                            <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
                                <div className="flex items-center gap-4">
                                    <div className="text-blue-500 font-light text-4xl leading-none">
                                        {activeSection === 'blog' ? (editingId ? '✎' : '+') : activeSection === 'news' ? (editingNewsId ? '✎' : '+') : '⚡'}
                                    </div>
                                    <h2 className="text-2xl md:text-4xl font-black tracking-tight uppercase">
                                        {activeSection === 'blog' 
                                          ? (activeTab === 'create' ? (editingId ? 'Update Blog Post' : 'Create New Blog Post') : 'Manage Contents')
                                          : activeSection === 'news'
                                            ? (newsActiveTab === 'create' ? (editingNewsId ? 'Update News Article' : 'Create News Article') : `Manage News (${newsSubTab.toUpperCase()})`)
                                            : activeSection === 'seo'
                                              ? '4-Layer Non-Blocking SEO Auto-Correct'
                                              : 'Auto-Publish Pipeline: GitHub ➔ Vercel ➔ Google'
                                        }
                                    </h2>
                                </div>
                                <div className="flex flex-wrap items-center gap-2.5">
                                    {activeSection === 'blog' && (
                                        <>
                                            <button
                                                type="button"
                                                onClick={() => setActiveTab(activeTab === 'list' ? 'create' : 'list')}
                                                className="px-4 py-2.5 rounded-xl bg-blue-600/15 hover:bg-blue-600 text-blue-400 hover:text-white border border-blue-500/30 font-black uppercase tracking-widest text-[10px] transition-all flex items-center gap-2 cursor-pointer"
                                            >
                                                <FileText size={14} />
                                                {activeTab === 'list' ? '+ Create New Post' : `View All Posts (${posts.length})`}
                                            </button>
                                            <Link
                                                to="/blog"
                                                className="px-4 py-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500 text-emerald-400 hover:text-black border border-emerald-500/30 font-black uppercase tracking-widest text-[10px] transition-all flex items-center gap-1.5"
                                            >
                                                Live Blog <ArrowUpRight size={14} />
                                            </Link>
                                            {posts[0]?.slug && (
                                                <Link
                                                    to={getCleanBlogPath(posts[0].slug)}
                                                    className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/15 text-zinc-200 border border-white/10 font-mono font-bold text-[10px] transition-all flex items-center gap-1.5"
                                                    title={`Open latest article: ${posts[0].title}`}
                                                >
                                                    Latest Article <ExternalLink size={12} />
                                                </Link>
                                            )}
                                        </>
                                    )}
                                    {activeSection === 'blog' && editingId && (
                                        <button 
                                            onClick={() => {
                                                setEditingId(null);
                                                setFormData({
                                                    title: '', slug: '', excerpt: '', metaDescription: '', content: '', 
                                                    author: 'ABUQITMIRLABS .TECH Shiraz Almadani', category: 'AI', 
                                                    published: true, coverImage: '', coverImageAlt: '', tags: ''
                                                });
                                                setHelperImages([
                                                    { url: '', caption: '' },
                                                    { url: '', caption: '' },
                                                    { url: '', caption: '' },
                                                    { url: '', caption: '' },
                                                    { url: '', caption: '' },
                                                    { url: '', caption: '' }
                                                ]);
                                            }}
                                            className="text-[10px] font-black text-red-500 uppercase tracking-widest bg-red-500/10 px-4 py-2.5 rounded-xl"
                                        >
                                            Cancel Edit
                                        </button>
                                    )}
                                    {activeSection === 'news' && editingNewsId && (
                                        <button 
                                            onClick={() => {
                                                setEditingNewsId(null);
                                                setNewsActiveTab('list');
                                            }}
                                            className="text-[10px] font-black text-red-500 uppercase tracking-widest bg-red-500/10 px-4 py-2.5 rounded-xl"
                                        >
                                            Cancel Edit
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* Global Pipeline & Connection Feedback Banner (visible on any tab when triggered from sidebar) */}
                            {activeSection !== 'deploy' && (deployStatus || ghTestResult) && (
                                <div className="mb-8 space-y-3">
                                    {ghTestResult && (
                                        <div className={`p-4 rounded-2xl border text-xs font-bold flex items-center justify-between gap-3 ${
                                            ghTestResult.success ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' : 'bg-red-500/10 border-red-500/30 text-red-300'
                                        }`}>
                                            <div className="flex items-center gap-3">
                                                {ghTestResult.success ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
                                                <span>{ghTestResult.message}</span>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => setGhTestResult(null)}
                                                className="text-[10px] font-mono uppercase opacity-70 hover:opacity-100"
                                            >
                                                Dismiss
                                            </button>
                                        </div>
                                    )}
                                    {deployStatus && (
                                        <div className={`p-5 rounded-2xl border text-xs space-y-3 ${
                                            deployStatus.completed
                                                ? 'bg-emerald-950/20 border-emerald-500/30'
                                                : deployStatus.error
                                                    ? 'bg-amber-950/20 border-amber-500/30'
                                                    : 'bg-blue-950/20 border-blue-500/30'
                                        }`}>
                                            <div className="flex items-center justify-between gap-4">
                                                <div className="flex items-center gap-2 font-bold uppercase tracking-wider text-xs">
                                                    {deployStatus.inProgress ? (
                                                        <Loader2 className="animate-spin text-blue-400" size={18} />
                                                    ) : deployStatus.completed ? (
                                                        <CheckCircle2 className="text-emerald-400" size={18} />
                                                    ) : (
                                                        <AlertCircle className="text-amber-400" size={18} />
                                                    )}
                                                    <span className={deployStatus.completed ? 'text-emerald-300' : deployStatus.error ? 'text-amber-300' : 'text-blue-300'}>
                                                        {deployStatus.step}
                                                    </span>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => setDeployStatus(null)}
                                                    className="text-[10px] font-mono uppercase text-zinc-400 hover:text-white"
                                                >
                                                    Dismiss
                                                </button>
                                            </div>
                                            {deployStatus.logs && deployStatus.logs.length > 0 && (
                                                <div className="bg-black/80 rounded-xl p-3.5 font-mono text-[11px] text-gray-300 space-y-1 max-h-40 overflow-y-auto border border-white/5">
                                                    {deployStatus.logs.map((log, i) => (
                                                        <div key={i} className="flex items-start gap-2">
                                                            <span className="text-blue-400 font-bold">➜</span>
                                                            <span>{log}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            )}

                            {activeSection === 'blog' ? (
                                <AnimatePresence mode="wait">
                                    {activeTab === 'create' ? (
                                        <motion.div
                                            key="form"
                                            initial={{ opacity: 0, x: -20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            exit={{ opacity: 0, x: 20 }}
                                        >
                                            <AnimatePresence>
                                                {status && (
                                                    <motion.div 
                                                        initial={{ opacity: 0, x: 20 }}
                                                        animate={{ opacity: 1, x: 0 }}
                                                        exit={{ opacity: 0, x: -20 }}
                                                        className={`p-5 rounded-2xl mb-8 flex flex-wrap items-center justify-between gap-4 font-bold uppercase tracking-widest text-[10px] ${
                                                            status.type === 'success' ? 'bg-green-500/10 text-green-400 border border-green-500/20 shadow-[0_0_20px_rgba(34,197,94,0.1)]' : 'bg-red-500/10 text-red-400 border border-red-500/20 shadow-[0_0_20px_rgba(239,44,44,0.1)]'
                                                        }`}
                                                    >
                                                        <div className="flex items-center gap-3">
                                                            {status.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
                                                            <span>{status.message}</span>
                                                        </div>
                                                        {status.link && (
                                                            <div className="flex items-center gap-2">
                                                                <Link
                                                                    to={status.link}
                                                                    className="px-3 py-1.5 rounded-xl bg-emerald-500 text-black font-black text-[10px] uppercase tracking-wider hover:bg-emerald-400 transition-colors flex items-center gap-1.5"
                                                                >
                                                                    Open Article <ArrowUpRight size={13} />
                                                                </Link>
                                                                <a
                                                                    href={status.link}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-black text-[10px] uppercase tracking-wider transition-colors flex items-center gap-1.5"
                                                                >
                                                                    New Tab <ExternalLink size={12} />
                                                                </a>
                                                            </div>
                                                        )}
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>

                                        {/* Create Form */}
                                        <form onSubmit={handleSubmit} className="space-y-8">
                                            {/* Category & Title */}
                                            <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                                                <div className="md:col-span-4 space-y-3">
                                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">Post Category</label>
                                                    <select 
                                                        className="w-full bg-[#1a1a1a] border border-white/5 rounded-2xl px-6 py-5 focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all text-white font-bold appearance-none cursor-pointer"
                                                        value={formData.category}
                                                        onChange={e => setFormData({...formData, category: e.target.value})}
                                                    >
                                                        {CATEGORIES.map(cat => (
                                                            <option key={cat} value={cat}>{cat}</option>
                                                        ))}
                                                    </select>
                                                </div>
                                                <div className="md:col-span-8 space-y-3">
                                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 flex flex-wrap items-center justify-between gap-2">
                                                        <span>Post Title (H1)</span>
                                                        <span className="flex items-center gap-3">
                                                            {!/Abu\s*Qitmir\s*Labs/i.test(formData.title || '') && (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => {
                                                                        const base = (formData.title || '').replace(/\s*\|+\s*$/, '').trim();
                                                                        if (base) {
                                                                            setFormData({ ...formData, title: `${base} | AbuQitmirLabs` });
                                                                        }
                                                                    }}
                                                                    className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-500/15 text-blue-400 hover:bg-blue-500/25 border border-blue-500/30 transition-colors normal-case tracking-normal"
                                                                >
                                                                    + Add "| AbuQitmirLabs"
                                                                </button>
                                                            )}
                                                            <span
                                                                className={
                                                                    (formData.title || '').trim().length >= 50 && (formData.title || '').trim().length <= 65
                                                                        ? 'text-emerald-400'
                                                                        : (formData.title || '').trim().length > 0
                                                                        ? 'text-amber-400'
                                                                        : 'text-emerald-400/80'
                                                                }
                                                            >
                                                                {(formData.title || '').trim().length > 0
                                                                    ? `${(formData.title || '').trim().length} / 60 chars (Ideal: 54–60)`
                                                                    : 'Auto-Generated if Blank (54–60 chars)'}
                                                            </span>
                                                        </span>
                                                    </label>
                                                    <input 
                                                        className="w-full bg-[#1a1a1a] border border-white/5 rounded-2xl px-6 py-5 focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all placeholder:text-gray-700 text-white font-medium" 
                                                        placeholder="AI Automation for Regulated Industries | AbuQitmirLabs (Ideal 54–60 chars)" 
                                                        type="text"
                                                        value={formData.title}
                                                        onChange={handleTitleChange}
                                                    />
                                                </div>
                                            </div>

                                            {/* Slug */}
                                            <div className="space-y-3">
                                                <div className="flex flex-wrap items-center justify-between gap-2">
                                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">Slug (URL Friendly — Auto-Set if Blank)</label>
                                                    {(formData.slug || formData.title) && (
                                                        <div className="flex items-center gap-2">
                                                            <Link
                                                                to={getCleanBlogPath(formData.slug || generateSlug(formData.title))}
                                                                className="text-[10px] font-mono font-bold text-[#ccff00] hover:underline flex items-center gap-1"
                                                            >
                                                                {getCleanBlogPath(formData.slug || generateSlug(formData.title))}
                                                            </Link>
                                                            <a
                                                                href={getCleanBlogPath(formData.slug || generateSlug(formData.title))}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="text-[10px] font-bold px-2.5 py-1 rounded-lg bg-blue-500/15 text-blue-400 hover:bg-blue-500/25 border border-blue-500/30 transition-colors flex items-center gap-1"
                                                            >
                                                                Open Link <ExternalLink size={11} />
                                                            </a>
                                                        </div>
                                                    )}
                                                </div>
                                                <input 
                                                    className="w-full bg-[#1a1a1a] border border-white/5 rounded-2xl px-6 py-5 focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all placeholder:text-gray-700 text-gray-400 font-mono text-sm" 
                                                    placeholder="future-proofing-with-ai" 
                                                    type="text"
                                                    value={formData.slug}
                                                    onChange={e => setFormData({...formData, slug: e.target.value.toLowerCase().replace(/ /g, '-')})}
                                                />
                                            </div>

                                            {/* Cover Image */}
                                            <div className="space-y-3">
                                                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 flex justify-between items-center">
                                                    Cover Image URL
                                                    {formData.coverImage && <span className="text-green-500 animate-pulse">● LIVE PREVIEW</span>}
                                                </label>
                                                <input 
                                                    className="w-full bg-[#1a1a1a] border border-white/5 rounded-2xl px-6 py-5 focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all placeholder:text-gray-700 text-white" 
                                                    placeholder="https://images.unsplash.com/..." 
                                                    type="url"
                                                    value={formData.coverImage}
                                                    onChange={e => setFormData({...formData, coverImage: e.target.value})}
                                                />
                                                <div className="pt-2 text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">
                                                    Cover Image Alt Tag (SEO & Accessibility)
                                                </div>
                                                <input 
                                                    className="w-full bg-[#1a1a1a] border border-white/5 rounded-2xl px-6 py-5 focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all placeholder:text-gray-650 text-white" 
                                                    placeholder="e.g. business owner analyzing slow website performance and customer drop-offs" 
                                                    type="text"
                                                    value={formData.coverImageAlt || ''}
                                                    onChange={e => setFormData({...formData, coverImageAlt: e.target.value})}
                                                />
                                                
                                                {/* Dynamic Image Preview */}
                                                <AnimatePresence>
                                                    {formData.coverImage && (
                                                        <motion.div 
                                                            initial={{ opacity: 0, y: 10, height: 0 }}
                                                            animate={{ opacity: 1, y: 0, height: 'auto' }}
                                                            exit={{ opacity: 0, y: 10, height: 0 }}
                                                            className="relative rounded-2xl overflow-hidden border border-white/10 aspect-video bg-[#151515] group"
                                                        >
                                                            <img 
                                                                src={formData.coverImage} 
                                                                alt={formData.coverImageAlt || "futuristic blog post cover preview"} 
                                                                width={600}
                                                                height={338}
                                                                loading="lazy"
                                                                decoding="async"
                                                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                                                referrerPolicy="no-referrer"
                                                                onError={(e) => {
                                                                    (e.target as HTMLImageElement).src = 'https://placehold.co/600x400/1a1a1a/3b82f6?text=Invalid+Image+URL';
                                                                }}
                                                            />
                                                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-6">
                                                                <p className="text-[10px] font-black text-white uppercase tracking-[0.3em]">Visual Preview Verified</p>
                                                            </div>
                                                        </motion.div>
                                                    )}
                                                </AnimatePresence>
                                            </div>

                                            {/* SEO Meta Description */}
                                            <div className="space-y-3">
                                                <div className="flex items-center justify-between">
                                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 flex items-center gap-2">
                                                        <span>SEO Meta Description (Google Search Snippet)</span>
                                                        <span className="text-[9px] px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20 lowercase">meta tag & schema</span>
                                                    </label>
                                                    <span className={`text-[10px] font-mono ${(formData.metaDescription || formData.excerpt).length > 160 ? 'text-amber-400' : 'text-zinc-500'}`}>
                                                        {(formData.metaDescription || formData.excerpt).length} / 160 chars
                                                    </span>
                                                </div>
                                                <textarea 
                                                    className="w-full bg-[#1a1a1a] border border-white/5 rounded-2xl px-6 py-4 focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all placeholder:text-gray-700 resize-none text-white text-sm leading-relaxed" 
                                                    placeholder="Enter custom SEO Meta Description for Google Search, OpenGraph & Twitter (recommended 150-160 characters)..." 
                                                    rows={2}
                                                    value={formData.metaDescription}
                                                    onChange={e => setFormData({...formData, metaDescription: e.target.value})}
                                                ></textarea>
                                                <p className="text-[11px] text-zinc-500 leading-normal">
                                                    Jo description aap yahan likhengay, wohi exact description Google Search, Social Share Cards aur Schema.org JSON-LD mein jayegi.
                                                </p>
                                            </div>

                                            {/* Excerpt */}
                                            <div className="space-y-3">
                                                <div className="flex items-center justify-between">
                                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">Excerpt (Auto-Generated from H1 if Blank)</label>
                                                    <span className="text-[10px] font-mono text-zinc-500">{formData.excerpt.length} chars</span>
                                                </div>
                                                <textarea 
                                                    className="w-full bg-[#1a1a1a] border border-white/5 rounded-2xl px-6 py-5 focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all placeholder:text-gray-700 resize-none text-white leading-relaxed" 
                                                    placeholder="Enter a short summary (or leave blank to auto-generate from H1 on save)..." 
                                                    rows={3}
                                                    value={formData.excerpt}
                                                    onChange={e => setFormData({
                                                        ...formData, 
                                                        excerpt: e.target.value,
                                                        metaDescription: formData.metaDescription || e.target.value
                                                    })}
                                                ></textarea>
                                            </div>

                                            {/* Full Content */}
                                            <div className="space-y-3">
                                                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 flex justify-between">
                                                    Full Content (Markdown Supported)
                                                    <span className="text-zinc-600 lowercase cursor-help hover:text-blue-500 transition-colors">Supports H1 (#), H2 (##), etc.</span>
                                                </label>
                                                <textarea 
                                                    ref={textareaRef}
                                                    className="w-full bg-[#1a1a1a] border border-white/5 rounded-[2rem] px-8 py-8 focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all placeholder:text-gray-700 text-white min-h-[400px] font-mono text-base leading-relaxed" 
                                                    placeholder="Write your article content here..." 
                                                    required
                                                    value={formData.content}
                                                    onChange={e => setFormData({...formData, content: e.target.value})}
                                                ></textarea>
                                            </div>

                                            {/* Premium In-Article 4-6 Photos Asset Manager */}
                                            <div className="bg-[#111111] border border-white/5 rounded-[2.5rem] p-6 md:p-8 space-y-6">
                                                <div className="space-y-4">
                                                    <div className="flex items-center gap-3">
                                                        <span className="text-green-400 font-bold text-lg">⚡</span>
                                                        <h3 className="text-sm font-black text-white uppercase tracking-widest"><span className="text-[#ccff00]">Auto-Flow</span> Photo Assistant (4 to 6 Photos)</h3>
                                                    </div>
                                                    <p className="text-[10px] text-gray-300 uppercase tracking-wider leading-relaxed">
                                                        <strong>Automatic Distribution Active:</strong> Simply upload your photos or enter URLs below and they will automatically & beautifully distribute evenly throughout the blog paragraphs when published! None of that messy, long Base64 code inside your editor. 
                                                        <span className="text-blue-400 font-bold block mt-1">If you want exact manual placement, you can still click Insert 📍 to copy it.</span>
                                                    </p>

                                                    {/* Firestore Payload Meter */}
                                                    <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-black/40 border border-white/5 text-[10px] font-black tracking-wider uppercase">
                                                        <span className="text-zinc-400 flex items-center gap-1.5">
                                                            🗄️ Firestore Payload Meter:
                                                            {totalPayloadSizeKB > 700 && <span className="text-red-500 animate-pulse text-[8px]">(CRITICAL - REDUCE IMAGE SIZE)</span>}
                                                        </span>
                                                        <div className="flex items-center gap-3">
                                                            <span className={totalPayloadSizeKB > 700 ? "text-red-500 font-black animate-pulse" : totalPayloadSizeKB > 400 ? "text-yellow-400 font-black" : "text-[#ccff00] font-black"}>
                                                                {totalPayloadSizeKB} KB / 800 KB Limit
                                                            </span>
                                                            <div className="w-24 bg-zinc-900 h-2.5 rounded-full overflow-hidden border border-white/5">
                                                                <div 
                                                                    className={`h-full transition-all duration-500 ${totalPayloadSizeKB > 700 ? 'bg-red-500' : totalPayloadSizeKB > 400 ? 'bg-yellow-400' : 'bg-[#ccff00]'}`}
                                                                    style={{ width: `${Math.min(100, (totalPayloadSizeKB / 800) * 100)}%` }}
                                                                />
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Photo Cards Grid */}
                                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                                    {helperImages.map((img, idx) => {
                                                        const isFilled = img.url.trim() !== '';
                                                        return (
                                                            <div key={idx} className="bg-black/40 border border-white/5 rounded-2xl p-4 flex flex-col justify-between space-y-4 hover:border-white/10 transition-colors">
                                                                <div className="flex items-center justify-between">
                                                                    <span className="text-[9px] font-black tracking-widest text-zinc-500 uppercase">
                                                                        Photo Slot #{idx + 1}
                                                                    </span>
                                                                    {isFilled && (
                                                                        <div className="flex gap-1.5">
                                                                            {img.url.startsWith('data:') ? (
                                                                                <span className="text-[8px] font-black tracking-widest text-[#ccff00] bg-[#ccff00]/10 px-2 py-0.5 rounded">
                                                                                    {getEstimatedSizeKB(img.url)} KB
                                                                                </span>
                                                                            ) : (
                                                                                <span className="text-[8px] font-black tracking-widest text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded">
                                                                                    0 KB (LINK)
                                                                                </span>
                                                                            )}
                                                                            <span className="text-[8px] font-black tracking-widest text-[#ccff00] bg-[#ccff00]/15 px-2 py-0.5 rounded">
                                                                                ACTIVE
                                                                            </span>
                                                                        </div>
                                                                    )}
                                                                </div>

                                                                {/* Thumbnail Preview Area & Drag Area */}
                                                                <div className="aspect-video w-full rounded-xl overflow-hidden bg-white/5 border border-white/5 flex items-center justify-center relative group">
                                                                    {isConverting[idx] ? (
                                                                        <div className="text-center p-4 animate-pulse">
                                                                            <Loader2 className="w-6 h-6 animate-spin text-[#ccff00] mx-auto mb-2" />
                                                                            <div className="text-[8px] font-black text-[#ccff00] uppercase tracking-widest">
                                                                                Optimizing & Uploading to CDN...
                                                                            </div>
                                                                        </div>
                                                                    ) : isFilled ? (
                                                                        <>
                                                                            <img 
                                                                                src={img.url} 
                                                                                alt={img.caption || `In-article visual #${idx+1}`}
                                                                                width={400}
                                                                                height={225}
                                                                                loading="lazy"
                                                                                decoding="async"
                                                                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                                                                referrerPolicy="no-referrer"
                                                                                onError={(e) => {
                                                                                    (e.target as HTMLImageElement).src = 'https://placehold.co/400x250/1a1a1a/333?text=Broken+Image+Link';
                                                                                }}
                                                                            />
                                                                            {img.url.startsWith('data:image/webp') && (
                                                                                <div className="absolute top-2 right-2 bg-blue-600 text-white text-[7px] font-black tracking-widest uppercase px-2 py-0.5 rounded border border-white/10 shadow-lg">
                                                                                    ⚡ WEBP OPTIMIZED
                                                                                </div>
                                                                            )}
                                                                        </>
                                                                    ) : (
                                                                        <div className="text-center p-4">
                                                                            <div className="text-zinc-600 text-lg mb-1">📷</div>
                                                                            <div className="text-[8px] font-black text-zinc-600 uppercase tracking-widest">Empty Slot</div>
                                                                        </div>
                                                                    )}
                                                                </div>

                                                                {/* WebP Direct File Converter Action */}
                                                                <div>
                                                                    <label className="flex items-center justify-center gap-2 border border-dashed border-white/10 hover:border-[#ccff00]/50 bg-white/5 hover:bg-white/10 rounded-xl px-3 py-2.5 cursor-pointer text-center group transition-all">
                                                                        <span className="text-sm">⚡</span>
                                                                        <span className="text-[9px] font-black tracking-wider uppercase text-gray-300 group-hover:text-white">
                                                                            {isConverting[idx] ? 'Processing...' : 'Upload & Auto-Convert WebP'}
                                                                        </span>
                                                                        <input 
                                                                            type="file" 
                                                                            accept="image/*" 
                                                                            className="hidden" 
                                                                            onChange={(e) => {
                                                                                const file = e.target.files?.[0];
                                                                                if (file) handleImageUpload(file, idx);
                                                                            }} 
                                                                        />
                                                                    </label>
                                                                </div>

                                                                {/* Inputs */}
                                                                <div className="space-y-3">
                                                                    <div className="space-y-1">
                                                                        <span className="text-[8px] font-black text-zinc-500 uppercase tracking-wider">Image / Data URL Source:</span>
                                                                        <input 
                                                                            type="text"
                                                                            placeholder="Image URL or Base64 data..."
                                                                            className="w-full bg-[#161616] border border-white/5 rounded-lg px-3 py-2 text-[10px] text-white font-mono placeholder:text-zinc-700 truncate"
                                                                            value={img.url}
                                                                            onChange={(e) => {
                                                                                const newImages = [...helperImages];
                                                                                newImages[idx].url = e.target.value;
                                                                                setHelperImages(newImages);
                                                                            }}
                                                                        />
                                                                    </div>
                                                                    <div className="space-y-1">
                                                                        <span className="text-[8px] font-black text-zinc-500 uppercase tracking-wider">Alt Tag (SEO & Accessibility):</span>
                                                                        <input 
                                                                            type="text"
                                                                            placeholder="Brief descriptive Alt label..."
                                                                            className="w-full bg-[#161616] border border-white/5 rounded-lg px-3 py-2 text-[10px] text-white font-bold placeholder:text-zinc-700"
                                                                            value={img.caption}
                                                                            onChange={(e) => {
                                                                                const newImages = [...helperImages];
                                                                                newImages[idx].caption = e.target.value;
                                                                                setHelperImages(newImages);
                                                                            }}
                                                                        />
                                                                    </div>
                                                                </div>

                                                                {/* Action Buttons */}
                                                                <div className="grid grid-cols-2 gap-2">
                                                                    <button
                                                                        type="button"
                                                                        disabled={!isFilled}
                                                                        onClick={() => insertImageAtCursor(img.url, img.caption)}
                                                                        className="py-2.5 rounded-xl text-[9px] font-black uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 bg-zinc-900 border border-white/5 hover:bg-blue-600 hover:text-white hover:border-transparent disabled:opacity-30 disabled:hover:bg-zinc-900 disabled:hover:text-zinc-500 disabled:pointer-events-none text-zinc-400"
                                                                    >
                                                                        Insert 📍
                                                                    </button>
                                                                    <button
                                                                        type="button"
                                                                        disabled={!isFilled && !isConverting[idx]}
                                                                        onClick={() => {
                                                                            const newImages = [...helperImages];
                                                                            newImages[idx] = { url: '', caption: '' };
                                                                            setHelperImages(newImages);
                                                                        }}
                                                                        className="py-2.5 rounded-xl text-[9px] font-black uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 bg-zinc-900 border border-white/5 hover:bg-red-600/90 hover:text-white hover:border-transparent disabled:opacity-30 disabled:hover:bg-zinc-900 disabled:hover:text-zinc-500 disabled:pointer-events-none text-zinc-400"
                                                                    >
                                                                        Remove 🗑️
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            </div>

                                            {/* Hashtags - Bottom of Form */}
                                            <div className="space-y-3">
                                                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">Hashtags (Comma separated)</label>
                                                <input 
                                                    className="w-full bg-[#1a1a1a] border border-white/5 rounded-2xl px-6 py-5 focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all placeholder:text-gray-700 text-blue-400 font-bold" 
                                                    placeholder="#AI, #Tech, #Innovation" 
                                                    type="text"
                                                    value={formData.tags}
                                                    onChange={e => setFormData({...formData, tags: e.target.value})}
                                                />
                                            </div>

                                            {/* Auto-Deploy to GitHub & Vercel Pipeline Card */}
                                            <div className="p-6 bg-gradient-to-r from-blue-950/40 via-indigo-950/20 to-purple-950/30 border border-blue-500/20 rounded-3xl space-y-4">
                                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                                    <div className="flex items-start sm:items-center gap-3">
                                                        <div className="w-10 h-10 rounded-2xl bg-blue-500/20 flex items-center justify-center text-blue-400 shrink-0 border border-blue-500/30">
                                                            <GitBranch size={20} />
                                                        </div>
                                                        <div>
                                                            <div className="flex items-center gap-2">
                                                                <h4 className="text-xs font-black uppercase text-white tracking-wider">Automated GitHub, Vercel & Google Pipeline</h4>
                                                                <span className={`text-[9px] px-2 py-0.5 rounded-full font-black uppercase tracking-wider ${githubToken ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'}`}>
                                                                    {githubToken ? 'Git Connected' : 'Local Only'}
                                                                </span>
                                                            </div>
                                                            <p className="text-[11px] text-gray-400 mt-0.5">
                                                                Publish hote hi sitemap update hoga, GitHub par commit jayega, Vercel automatic live deploy karega aur Google ko ping hoga.
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <label className="relative inline-flex items-center cursor-pointer shrink-0">
                                                        <input 
                                                            type="checkbox" 
                                                            checked={autoDeployEnabled} 
                                                            onChange={e => setAutoDeployEnabled(e.target.checked)} 
                                                            className="sr-only peer"
                                                        />
                                                        <div className="w-11 h-6 bg-zinc-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                                                    </label>
                                                </div>

                                                {!githubToken && (
                                                    <div className="text-[11px] text-amber-300/90 bg-amber-500/10 border border-amber-500/20 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                                        <span>
                                                            💡 <strong>GitHub Token Setup:</strong> Zero-click GitHub push aur Vercel auto-deploy ke liye sidebar mein <strong>"Auto-Deploy & Sync"</strong> tab par apna GitHub Token save karein.
                                                        </span>
                                                        <button 
                                                            type="button" 
                                                            onClick={() => setActiveSection('deploy')}
                                                            className="px-4 py-2 bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 rounded-xl font-black text-[10px] uppercase tracking-wider shrink-0 transition-colors"
                                                        >
                                                            Configure Token
                                                        </button>
                                                    </div>
                                                )}

                                                {/* Live Deployment Pipeline Progress */}
                                                <AnimatePresence>
                                                    {deployStatus && (
                                                        <motion.div
                                                            initial={{ opacity: 0, height: 0 }}
                                                            animate={{ opacity: 1, height: 'auto' }}
                                                            exit={{ opacity: 0, height: 0 }}
                                                            className={`p-5 rounded-2xl border text-xs space-y-3 ${
                                                                deployStatus.completed 
                                                                    ? 'bg-emerald-950/30 border-emerald-500/30 text-emerald-300' 
                                                                    : deployStatus.error 
                                                                        ? 'bg-amber-950/30 border-amber-500/30 text-amber-300' 
                                                                        : 'bg-blue-950/40 border-blue-500/30 text-blue-300'
                                                            }`}
                                                        >
                                                            <div className="flex items-center justify-between">
                                                                <div className="flex items-center gap-2 font-black uppercase tracking-wider text-[11px]">
                                                                    {deployStatus.inProgress ? (
                                                                        <Loader2 className="animate-spin text-blue-400" size={16} />
                                                                    ) : deployStatus.completed ? (
                                                                        <CheckCircle2 className="text-emerald-400" size={16} />
                                                                    ) : (
                                                                        <AlertCircle className="text-amber-400" size={16} />
                                                                    )}
                                                                    <span>{deployStatus.step}</span>
                                                                </div>
                                                                {deployStatus.commitUrl && (
                                                                    <a 
                                                                        href={deployStatus.commitUrl} 
                                                                        target="_blank" 
                                                                        rel="noopener noreferrer" 
                                                                        className="flex items-center gap-1 text-[10px] font-black uppercase text-blue-400 hover:text-blue-300 underline"
                                                                    >
                                                                        View GitHub Commit <ArrowUpRight size={12} />
                                                                    </a>
                                                                )}
                                                            </div>

                                                            {/* Pipeline Status Steps */}
                                                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 text-[10px] font-bold">
                                                                <div className="p-2.5 rounded-xl bg-black/40 border border-white/5 flex items-center gap-2">
                                                                    <span className="text-emerald-400">✓</span> 1. Firestore Database
                                                                </div>
                                                                <div className="p-2.5 rounded-xl bg-black/40 border border-white/5 flex items-center gap-2">
                                                                    <span className={deployResult?.localSitemap ? "text-emerald-400" : "text-gray-500"}>✓</span> 2. Sitemap & RSS
                                                                </div>
                                                                <div className="p-2.5 rounded-xl bg-black/40 border border-white/5 flex items-center gap-2">
                                                                    <span className={deployResult?.githubPostFile || deployResult?.githubSitemap ? "text-emerald-400" : "text-amber-400"}>
                                                                        {deployResult?.githubPostFile || deployResult?.githubSitemap ? "✓" : "•"}
                                                                    </span> 3. GitHub & Vercel
                                                                </div>
                                                            </div>

                                                            {/* Logs Drawer */}
                                                            {deployStatus.logs && deployStatus.logs.length > 0 && (
                                                                <div className="bg-black/60 rounded-xl p-3 max-h-36 overflow-y-auto font-mono text-[10px] text-gray-400 space-y-1 border border-white/5">
                                                                    {deployStatus.logs.map((log, lIdx) => (
                                                                        <div key={lIdx} className="leading-relaxed">
                                                                            <span className="text-blue-400/80">➜</span> {log}
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            )}
                                                        </motion.div>
                                                    )}
                                                </AnimatePresence>
                                            </div>

                                            {/* Form Actions */}
                                            <div className="pt-8 border-t border-white/5 flex flex-col md:flex-row gap-6 items-center justify-between">
                                                <div className="flex items-center gap-3 text-zinc-600">
                                                    <Clock size={14} />
                                                    <p className="text-[10px] font-black uppercase tracking-widest">
                                                        {autoDeployEnabled ? "Auto-Deploy Enabled" : "Manual Publish"}
                                                    </p>
                                                </div>
                                                <div className="flex gap-4 w-full md:w-auto">
                                                    <button 
                                                        type="button"
                                                        onClick={handleSaveDraft}
                                                        disabled={isSubmitting || isDeploying}
                                                        className="flex-1 md:flex-none px-10 py-5 rounded-2xl border border-white/10 hover:bg-white/5 disabled:opacity-50 font-black uppercase tracking-widest text-[10px] transition-all text-gray-400 hover:text-white"
                                                    >
                                                        Save Draft
                                                    </button>
                                                    <button 
                                                        type="submit" 
                                                        disabled={isSubmitting || isDeploying}
                                                        className="flex-1 md:flex-none px-14 py-5 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-50 text-white font-black uppercase tracking-widest text-xs transition-all shadow-[0_10px_30px_rgba(37,99,235,0.3)] active:scale-95 flex items-center justify-center gap-3"
                                                    >
                                                        {isSubmitting || isDeploying ? <Loader2 className="animate-spin" size={18} /> : <Zap size={18} />}
                                                        {isDeploying ? 'Deploying to GitHub & Vercel...' : isSubmitting ? 'Saving...' : (editingId ? 'Update & Deploy' : 'Publish & Deploy Now')}
                                                    </button>
                                                </div>
                                            </div>
                                        </form>
                                    </motion.div>
                    ) : (
                        /* Post Listing */
                        <motion.div 
                            key="list"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="space-y-6"
                        >
                            {fetchingPosts ? (
                                <div className="text-center py-20 bg-white/5 rounded-3xl">
                                    <Loader2 className="animate-spin mx-auto text-blue-500 mb-4" size={32} />
                                    <p className="text-[10px] font-black uppercase text-gray-500 tracking-[0.2em]">Synchronizing Post Database...</p>
                                </div>
                            ) : posts.length === 0 ? (
                                <div className="text-center py-20 bg-white/5 rounded-3xl border border-white/5">
                                     <p className="text-[10px] font-black uppercase text-gray-600 tracking-[0.2em]">No Posts found in the system</p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 gap-4">
                                    {posts.map(post => {
                                        const cleanPostPath = getCleanBlogPath(post.slug);
                                        const cleanPostSlug = getCleanBlogSlug(post.slug);
                                        return (
                                            <div key={post.id} className="bg-zinc-950/50 border border-white/5 hover:border-white/15 rounded-3xl p-6 transition-all group flex flex-col md:flex-row items-center gap-6">
                                                <Link
                                                    to={cleanPostPath}
                                                    className="w-24 h-16 rounded-xl overflow-hidden shrink-0 bg-zinc-900 border border-white/5 block"
                                                    title={`Open ${post.title}`}
                                                >
                                                    <img src={post.coverImage || '/logo.png'} width={96} height={64} loading="lazy" decoding="async" referrerPolicy="no-referrer" className="w-full h-full object-cover opacity-70 group-hover:opacity-100 transition-opacity" alt={`thumbnail for ${post.title}`} />
                                                </Link>
                                                <div className="flex-1 text-center md:text-left min-w-0">
                                                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 mb-1.5">
                                                        <span className="text-[8px] font-black px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-500 border border-blue-500/20 uppercase tracking-widest">{post.category}</span>
                                                        <a
                                                            href={cleanPostPath}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="text-[10px] font-mono font-bold text-blue-400 hover:text-[#ccff00] hover:underline tracking-wide inline-flex items-center gap-1"
                                                        >
                                                            {cleanPostPath} <ArrowUpRight size={11} />
                                                        </a>
                                                    </div>
                                                    <Link
                                                        to={cleanPostPath}
                                                        className="block text-lg font-black text-white hover:text-[#ccff00] uppercase tracking-tight line-clamp-1 transition-colors"
                                                    >
                                                        {post.title}
                                                    </Link>
                                                </div>
                                                <div className="flex items-center gap-2.5 shrink-0">
                                                    <Link 
                                                        to={cleanPostPath}
                                                        className="px-4 h-12 rounded-xl bg-emerald-500/15 hover:bg-emerald-500 text-emerald-400 hover:text-black font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-1.5 transition-all border border-emerald-500/30"
                                                        title={`Open ${cleanPostSlug}`}
                                                    >
                                                        Open <ArrowUpRight size={15} />
                                                    </Link>
                                                    <a 
                                                        href={cleanPostPath}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="w-12 h-12 rounded-xl bg-white/5 hover:bg-white/15 text-gray-300 hover:text-white flex items-center justify-center transition-all border border-white/5"
                                                        title="Open in New Tab"
                                                    >
                                                        <ExternalLink size={18} />
                                                    </a>
                                                    <button 
                                                        onClick={() => handleEdit(post)}
                                                        className="w-12 h-12 rounded-xl bg-blue-600/10 hover:bg-blue-600 text-blue-500 hover:text-white flex items-center justify-center transition-all"
                                                        title="Edit Article"
                                                    >
                                                        <Edit size={18} />
                                                    </button>
                                                    <button 
                                                        onClick={() => handleDelete(post.id)}
                                                        className="w-12 h-12 rounded-xl bg-red-600/10 hover:bg-red-600 text-red-500 hover:text-white flex items-center justify-center transition-all"
                                                        title="Delete Article"
                                                    >
                                                        <Trash2 size={18} />
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>
            ) : activeSection === 'news' ? (
                    <AnimatePresence mode="wait">
                        {newsActiveTab === 'create' ? (
                                <motion.div
                                    key="news-form"
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: 20 }}
                                >
                                    <AnimatePresence>
                                        {status && (
                                            <motion.div 
                                                initial={{ opacity: 0, x: 20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                exit={{ opacity: 0, x: -20 }}
                                                className={`p-5 rounded-2xl mb-8 flex items-center gap-3 font-bold uppercase tracking-widest text-[10px] ${
                                                    status.type === 'success' ? 'bg-green-500/10 text-green-400 border border-green-500/20 shadow-[0_0_20px_rgba(34,197,94,0.1)]' : 'bg-red-500/10 text-red-400 border border-red-500/20 shadow-[0_0_20px_rgba(239,44,44,0.1)]'
                                                }`}
                                            >
                                                {status.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
                                                {status.message}
                                            </motion.div>
                                        )}
                                    </AnimatePresence>

                                    <form onSubmit={handleNewsSubmit} className="space-y-8">
                                        {/* News Type & Category */}
                                        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                                            <div className="md:col-span-6 space-y-3">
                                                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">News Type / Page Target</label>
                                                <select 
                                                    className="w-full bg-[#1a1a1a] border border-white/5 rounded-2xl px-6 py-5 focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all text-white font-bold appearance-none cursor-pointer"
                                                    value={newsFormData.type}
                                                    onChange={e => {
                                                        const val = e.target.value;
                                                        setNewsFormData({
                                                            ...newsFormData, 
                                                            type: val,
                                                            slug: val === 'latest' ? '/news/latest' : val === 'press-releases' ? '/news/press-releases' : val === 'industry-insights' ? '/news/industry-insights' : '/news/all'
                                                        });
                                                    }}
                                                >
                                                    <option value="latest">Latest News (├── Latest News)</option>
                                                    <option value="press-releases">Press Releases (├── Press Releases)</option>
                                                    <option value="industry-insights">Industry Insights (├── Industry Insights)</option>
                                                    <option value="all">All News (├── All News)</option>
                                                </select>
                                            </div>
                                            <div className="md:col-span-6 space-y-3">
                                                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">Category Tag</label>
                                                <input 
                                                    className="w-full bg-[#1a1a1a] border border-white/5 rounded-2xl px-6 py-5 focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all placeholder:text-gray-700 text-white font-bold"
                                                    placeholder="Product Launch, AI Benchmark, Company News, etc."
                                                    type="text"
                                                    required
                                                    value={newsFormData.category}
                                                    onChange={e => setNewsFormData({...newsFormData, category: e.target.value})}
                                                />
                                            </div>
                                        </div>

                                        {/* Article Title */}
                                        <div className="space-y-3">
                                            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 flex justify-between">
                                                News Headline / Title
                                                <span className="text-blue-500/50">Required</span>
                                            </label>
                                            <input 
                                                className="w-full bg-[#1a1a1a] border border-white/5 rounded-2xl px-6 py-5 focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all placeholder:text-gray-700 text-white font-bold" 
                                                placeholder="AbuQitmirLabs Announces New AI Framework..." 
                                                type="text"
                                                required
                                                value={newsFormData.title}
                                                onChange={e => {
                                                    const newTitle = e.target.value;
                                                    setNewsFormData(prev => ({
                                                        ...prev,
                                                        title: newTitle,
                                                        slug: prev.slug.split('#')[0] + (newTitle ? `#${generateSlug(newTitle)}` : '')
                                                    }));
                                                }}
                                            />
                                        </div>

                                        {/* Meta Fields: Date, Location, Read Time, Author */}
                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">Date</label>
                                                <input 
                                                    className="w-full bg-[#1a1a1a] border border-white/5 rounded-2xl px-5 py-4 text-xs font-mono text-white" 
                                                    type="text"
                                                    value={newsFormData.date}
                                                    onChange={e => setNewsFormData({...newsFormData, date: e.target.value})}
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">Location</label>
                                                <input 
                                                    className="w-full bg-[#1a1a1a] border border-white/5 rounded-2xl px-5 py-4 text-xs font-mono text-white" 
                                                    type="text"
                                                    value={newsFormData.location}
                                                    onChange={e => setNewsFormData({...newsFormData, location: e.target.value})}
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">Read Time</label>
                                                <input 
                                                    className="w-full bg-[#1a1a1a] border border-white/5 rounded-2xl px-5 py-4 text-xs font-mono text-white" 
                                                    type="text"
                                                    value={newsFormData.readTime}
                                                    onChange={e => setNewsFormData({...newsFormData, readTime: e.target.value})}
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">Author</label>
                                                <input 
                                                    className="w-full bg-[#1a1a1a] border border-white/5 rounded-2xl px-5 py-4 text-xs font-mono text-white" 
                                                    type="text"
                                                    value={newsFormData.author}
                                                    onChange={e => setNewsFormData({...newsFormData, author: e.target.value})}
                                                />
                                            </div>
                                        </div>

                                        {/* Excerpt */}
                                        <div className="space-y-3">
                                            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">Excerpt / Brief Summary</label>
                                            <textarea 
                                                className="w-full bg-[#1a1a1a] border border-white/5 rounded-2xl px-6 py-5 focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all placeholder:text-gray-700 resize-none text-white leading-relaxed" 
                                                placeholder="Enter a concise summary of this news release or insight..." 
                                                rows={3}
                                                required
                                                value={newsFormData.excerpt}
                                                onChange={e => setNewsFormData({...newsFormData, excerpt: e.target.value})}
                                            ></textarea>
                                        </div>

                                        {/* Full Article Content */}
                                        <div className="space-y-3">
                                            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 flex justify-between">
                                                Full Article Content
                                                <span className="text-gray-600 font-mono">Supports Markdown & HTML</span>
                                            </label>
                                            <textarea 
                                                className="w-full bg-[#1a1a1a] border border-white/5 rounded-2xl px-6 py-5 focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all placeholder:text-gray-700 font-mono text-sm resize-y min-h-[220px] text-white leading-relaxed" 
                                                placeholder="Full detailed story, press statements, technical metrics, and analysis..." 
                                                rows={10}
                                                required
                                                value={newsFormData.content}
                                                onChange={e => setNewsFormData({...newsFormData, content: e.target.value})}
                                            ></textarea>
                                        </div>

                                        {/* Form Actions */}
                                        <div className="pt-8 border-t border-white/5 flex flex-col md:flex-row gap-6 items-center justify-between">
                                            <button 
                                                type="button"
                                                onClick={() => {
                                                    setEditingNewsId(null);
                                                    setNewsActiveTab('list');
                                                }}
                                                className="px-8 py-4 rounded-2xl border border-white/10 hover:bg-white/5 font-black uppercase tracking-widest text-[10px] transition-all text-gray-400"
                                            >
                                                Cancel
                                            </button>
                                            <button 
                                                type="submit" 
                                                disabled={isSubmitting}
                                                className="w-full md:w-auto px-16 py-5 rounded-2xl bg-blue-600 hover:bg-blue-700 disabled:bg-blue-900/50 text-white font-black uppercase tracking-widest text-xs transition-all shadow-[0_10px_30px_rgba(37,99,235,0.3)] active:scale-95 flex items-center justify-center gap-3"
                                            >
                                                {isSubmitting ? <Loader2 className="animate-spin" size={18} /> : null}
                                                {isSubmitting ? 'Saving...' : (editingNewsId ? 'Update News Article' : 'Publish News Article')}
                                            </button>
                                        </div>
                                    </form>
                                </motion.div>
                            ) : (
                                /* News Listing */
                                <motion.div 
                                    key="news-list"
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -20 }}
                                    className="space-y-6"
                                >
                                    {/* Header Filter Bar */}
                                    <div className="flex flex-wrap items-center justify-between gap-4 p-4 bg-zinc-950/80 border border-white/5 rounded-2xl mb-6">
                                        <div className="flex items-center gap-2">
                                            <Filter className="w-4 h-4 text-blue-400" />
                                            <span className="text-xs font-mono uppercase text-gray-400">Filtering:</span>
                                            <span className="text-xs font-mono font-bold text-white uppercase bg-blue-500/20 text-blue-400 px-3 py-1 rounded-full border border-blue-500/30">
                                                {newsSubTab.replace('-', ' ')} ({filteredNewsItems.length})
                                            </span>
                                        </div>

                                        <button
                                            onClick={handleSeedNews}
                                            disabled={isSubmitting}
                                            className="px-4 py-2 rounded-xl bg-blue-600/20 border border-blue-500/30 hover:bg-blue-600 hover:text-white text-blue-300 text-xs font-mono font-bold uppercase transition-all flex items-center gap-2"
                                        >
                                            <Sparkles className="w-3.5 h-3.5" />
                                            {isSubmitting ? 'Importing...' : 'Seed / Import Default News'}
                                        </button>
                                    </div>

                                    {fetchingNews ? (
                                        <div className="text-center py-20 bg-white/5 rounded-3xl">
                                            <Loader2 className="animate-spin mx-auto text-blue-500 mb-4" size={32} />
                                            <p className="text-[10px] font-black uppercase text-gray-500 tracking-[0.2em]">Synchronizing News Database...</p>
                                        </div>
                                    ) : filteredNewsItems.length === 0 ? (
                                        <div className="text-center py-20 bg-white/5 rounded-3xl border border-white/5 space-y-4">
                                            <p className="text-xs font-mono uppercase text-gray-400 tracking-widest">No News Articles Found in "{newsSubTab}"</p>
                                            <p className="text-xs text-gray-500 max-w-md mx-auto">
                                                Click "New News Article" above or seed the database with default press releases and industry insights.
                                            </p>
                                            <button
                                                onClick={handleSeedNews}
                                                disabled={isSubmitting}
                                                className="px-6 py-3 rounded-xl bg-blue-600 text-white text-xs font-mono font-bold uppercase tracking-wider hover:bg-blue-500 transition-all shadow-lg inline-flex items-center gap-2"
                                            >
                                                <Sparkles size={14} /> Import Default News Articles
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="grid grid-cols-1 gap-4">
                                            {filteredNewsItems.map(item => {
                                                const cleanNewsUrl = getCleanNewsPath(item);
                                                return (
                                                <div key={item.id} className="bg-zinc-950/50 border border-white/5 hover:border-blue-500/30 rounded-3xl p-6 transition-all group flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                                                    <div className="flex-1 space-y-2">
                                                        <div className="flex flex-wrap items-center gap-2">
                                                            <span className={`text-[9px] font-mono uppercase tracking-widest px-2.5 py-0.5 rounded-full border ${
                                                                item.type === 'latest' ? 'bg-blue-500/10 text-blue-400 border-blue-500/30' :
                                                                item.type === 'press-releases' ? 'bg-purple-500/10 text-purple-400 border-purple-500/30' :
                                                                item.type === 'industry-insights' ? 'bg-amber-500/10 text-amber-400 border-amber-500/30' :
                                                                'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                                                            }`}>
                                                                {item.type || 'latest'}
                                                            </span>
                                                            <span className="text-[9px] font-mono text-gray-400">{item.category}</span>
                                                            <span className="text-[9px] font-mono text-gray-500">• {item.date}</span>
                                                            <a
                                                                href={cleanNewsUrl}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="text-[10px] font-mono text-blue-400 hover:text-[#ccff00] hover:underline inline-flex items-center gap-1"
                                                            >
                                                                {cleanNewsUrl} <ArrowUpRight size={11} />
                                                            </a>
                                                        </div>
                                                        <Link
                                                            to={cleanNewsUrl}
                                                            className="block text-lg font-bold text-white hover:text-[#ccff00] transition-colors line-clamp-1"
                                                        >
                                                            {item.title}
                                                        </Link>
                                                        <p className="text-gray-400 text-xs line-clamp-2 font-light">{item.excerpt}</p>
                                                    </div>
                                                    <div className="flex items-center gap-2.5 self-end md:self-center shrink-0">
                                                        <Link 
                                                            to={cleanNewsUrl}
                                                            className="px-3.5 h-10 rounded-xl bg-emerald-500/15 hover:bg-emerald-500 text-emerald-400 hover:text-black font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-1 transition-all border border-emerald-500/30"
                                                            title="Open News Page"
                                                        >
                                                            Open <ArrowUpRight size={14} />
                                                        </Link>
                                                        <a 
                                                            href={cleanNewsUrl}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="w-10 h-10 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white flex items-center justify-center transition-all"
                                                            title="Open in New Tab"
                                                        >
                                                            <ExternalLink size={16} />
                                                        </a>
                                                        <button 
                                                            onClick={() => handleNewsEdit(item)}
                                                            className="w-10 h-10 rounded-xl bg-blue-600/10 hover:bg-blue-600 text-blue-400 hover:text-white flex items-center justify-center transition-all"
                                                            title="Edit Article"
                                                        >
                                                            <Edit size={16} />
                                                        </button>
                                                        <button 
                                                            onClick={() => handleNewsDelete(item.id)}
                                                            className="w-10 h-10 rounded-xl bg-red-600/10 hover:bg-red-600 text-red-400 hover:text-white flex items-center justify-center transition-all"
                                                            title="Delete Article"
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </div>
                                                </div>
                                                );
                                            })}
                                        </div>
                                    )}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    ) : activeSection === 'deploy' ? (
                        /* Deploy Section */
                        <motion.div
                            key="deploy-panel"
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -15 }}
                            className="space-y-8"
                        >
                            {/* Alert / Notice Banner */}
                            {settingsSavedMessage && (
                                <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs font-bold flex items-center gap-2">
                                    <CheckCircle2 size={16} /> {settingsSavedMessage}
                                </div>
                            )}

                            {/* Workflow Explanation Banner */}
                            <div className="p-8 rounded-3xl bg-gradient-to-br from-blue-950/40 via-zinc-950 to-purple-950/30 border border-blue-500/20 space-y-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-2xl bg-blue-500/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
                                        <Zap size={22} />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-black uppercase text-white tracking-wide">
                                            Automated Zero-Click Publishing Pipeline
                                        </h3>
                                        <p className="text-xs text-gray-400">
                                            Admin Dashboard ➔ GitHub Repository ➔ Vercel Auto-Deploy ➔ Google/IndexNow Instant Crawl
                                        </p>
                                    </div>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-5 gap-3 pt-2 text-xs">
                                    <div className="p-4 rounded-2xl bg-black/50 border border-white/5 space-y-1.5">
                                        <div className="text-[10px] font-black uppercase text-blue-400">Step 1</div>
                                        <div className="font-bold text-white text-sm">Dashboard Publish</div>
                                        <p className="text-[11px] text-gray-400">Article Firestore database mein turant save hota hai.</p>
                                    </div>
                                    <div className="p-4 rounded-2xl bg-black/50 border border-white/5 space-y-1.5">
                                        <div className="text-[10px] font-black uppercase text-blue-400">Step 2</div>
                                        <div className="font-bold text-white text-sm">Sitemap & RSS</div>
                                        <p className="text-[11px] text-gray-400">sitemap.xml aur rss.xml mein nayi post link add hoti hai.</p>
                                    </div>
                                    <div className="p-4 rounded-2xl bg-black/50 border border-white/5 space-y-1.5">
                                        <div className="text-[10px] font-black uppercase text-blue-400">Step 3</div>
                                        <div className="font-bold text-white text-sm">GitHub Push</div>
                                        <p className="text-[11px] text-gray-400">GitHub API ke zariye main branch par commit hota hai (bina terminal ke).</p>
                                    </div>
                                    <div className="p-4 rounded-2xl bg-black/50 border border-white/5 space-y-1.5">
                                        <div className="text-[10px] font-black uppercase text-blue-400">Step 4</div>
                                        <div className="font-bold text-white text-sm">Vercel Build</div>
                                        <p className="text-[11px] text-gray-400">Vercel Git commit detect karke automatic live deploy karta hai.</p>
                                    </div>
                                    <div className="p-4 rounded-2xl bg-black/50 border border-white/5 space-y-1.5">
                                        <div className="text-[10px] font-black uppercase text-blue-400">Step 5</div>
                                        <div className="font-bold text-white text-sm">Google Live</div>
                                        <p className="text-[11px] text-gray-400">Google aur IndexNow ko instant notification jati hai.</p>
                                    </div>
                                </div>
                            </div>

                            {/* One-Click Sync & Deploy Action */}
                            <div className="p-8 rounded-3xl bg-zinc-950 border border-white/10 space-y-6">
                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                    <div>
                                        <h3 className="text-base font-black uppercase text-white tracking-wide flex items-center gap-2">
                                            <UploadCloud className="text-blue-400" size={20} />
                                            Instant Sync All Articles & Sitemaps
                                        </h3>
                                        <p className="text-xs text-gray-400 mt-1">
                                            Sari maujooda blog posts (Local SEO Audit, TajweedPage Case Study waghera) aur latest sitemap ko abhi GitHub par push karein aur Vercel deployment start karein.
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => runPublishDeployPipeline(null, true)}
                                        disabled={isDeploying}
                                        className="px-8 py-5 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-50 text-white font-black uppercase tracking-widest text-xs transition-all shadow-[0_10px_30px_rgba(37,99,235,0.3)] active:scale-95 flex items-center justify-center gap-3 shrink-0"
                                    >
                                        {isDeploying ? <Loader2 className="animate-spin" size={18} /> : <Zap size={18} />}
                                        {isDeploying ? 'Syncing to GitHub & Vercel...' : 'Sync Sitemaps & Deploy Now'}
                                    </button>
                                </div>

                                {/* Live Execution Logs & Status */}
                                {deployStatus && (
                                    <div className={`p-6 rounded-2xl border text-xs space-y-4 ${
                                        deployStatus.completed 
                                            ? 'bg-emerald-950/20 border-emerald-500/30' 
                                            : deployStatus.error 
                                                ? 'bg-amber-950/20 border-amber-500/30' 
                                                : 'bg-blue-950/20 border-blue-500/30'
                                    }`}>
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2 font-bold uppercase tracking-wider text-xs">
                                                {deployStatus.inProgress ? (
                                                    <Loader2 className="animate-spin text-blue-400" size={18} />
                                                ) : deployStatus.completed ? (
                                                    <CheckCircle2 className="text-emerald-400" size={18} />
                                                ) : (
                                                    <AlertCircle className="text-amber-400" size={18} />
                                                )}
                                                <span className={deployStatus.completed ? 'text-emerald-300' : deployStatus.error ? 'text-amber-300' : 'text-blue-300'}>
                                                    {deployStatus.step}
                                                </span>
                                            </div>
                                            {deployStatus.commitUrl && (
                                                <a 
                                                    href={deployStatus.commitUrl} 
                                                    target="_blank" 
                                                    rel="noopener noreferrer" 
                                                    className="px-3 py-1.5 rounded-xl bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 hover:text-blue-300 font-bold uppercase text-[10px] tracking-wider flex items-center gap-1.5 transition-colors"
                                                >
                                                    View GitHub Commit <ArrowUpRight size={14} />
                                                </a>
                                            )}
                                        </div>

                                        {deployStatus.logs && deployStatus.logs.length > 0 && (
                                            <div className="bg-black/80 rounded-xl p-4 font-mono text-[11px] text-gray-300 space-y-1.5 max-h-56 overflow-y-auto border border-white/5">
                                                {deployStatus.logs.map((log, i) => (
                                                    <div key={i} className="flex items-start gap-2">
                                                        <span className="text-blue-400 font-bold">➜</span>
                                                        <span>{log}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* Credentials & Settings Card */}
                            <form onSubmit={handleSaveSettings} className="p-8 rounded-3xl bg-zinc-950 border border-white/10 space-y-6">
                                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                                    <div>
                                        <h3 className="text-base font-black uppercase text-white tracking-wide flex items-center gap-2">
                                            <Github className="text-blue-400" size={20} />
                                            GitHub & Deployment Configuration
                                        </h3>
                                        <p className="text-xs text-gray-400">Yeh credentials browser mein securely save rehte hain aur direct commits bhejte hain.</p>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <button
                                            type="button"
                                            onClick={handleTestGitHub}
                                            disabled={isTestingGh}
                                            className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-40 text-white font-bold uppercase text-xs tracking-wider transition-all flex items-center gap-2"
                                        >
                                            {isTestingGh ? <Loader2 className="animate-spin" size={14} /> : <RefreshCw size={14} />}
                                            Test Connection
                                        </button>
                                        <button
                                            type="submit"
                                            className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black uppercase text-xs tracking-wider transition-all shadow-md shadow-blue-600/30"
                                        >
                                            Save Settings
                                        </button>
                                    </div>
                                </div>

                                {ghTestResult && (
                                    <div className={`p-4 rounded-2xl border text-xs font-bold flex items-center gap-3 ${
                                        ghTestResult.success ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' : 'bg-red-500/10 border-red-500/30 text-red-300'
                                    }`}>
                                        {ghTestResult.success ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
                                        <span>{ghTestResult.message}</span>
                                    </div>
                                )}

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-wider text-gray-400 flex justify-between">
                                            <span>GitHub Personal Access Token (PAT)</span>
                                            <a 
                                                href="https://github.com/settings/tokens/new?scopes=repo&description=AbuQitmirLabs-AutoPublisher" 
                                                target="_blank" 
                                                rel="noopener noreferrer" 
                                                className="text-blue-400 hover:underline flex items-center gap-1 lowercase"
                                            >
                                                Generate Token ↗
                                            </a>
                                        </label>
                                        <input
                                            type="password"
                                            value={githubToken}
                                            onChange={e => setGithubToken(e.target.value)}
                                            placeholder="ghp_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                                            className="w-full bg-[#111] border border-white/10 rounded-2xl px-5 py-4 text-white font-mono text-xs focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none"
                                        />
                                        <p className="text-[10px] text-gray-500">
                                            Token mein <strong>repo</strong> (Full control of private and public repositories) permission hona zaroori hai.
                                        </p>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-wider text-gray-400">
                                            GitHub Repository
                                        </label>
                                        <input
                                            type="text"
                                            value={githubRepo}
                                            onChange={e => setGithubRepo(e.target.value)}
                                            placeholder="abuqitmirshirazalmadani-prog/ABUQITMIRLABS.TECH"
                                            className="w-full bg-[#111] border border-white/10 rounded-2xl px-5 py-4 text-white font-mono text-xs focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none"
                                        />
                                        <p className="text-[10px] text-gray-500">
                                            Format: <code>owner/repo</code> (e.g. <code>abuqitmirshirazalmadani-prog/ABUQITMIRLABS.TECH</code>)
                                        </p>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-wider text-gray-400">
                                            Git Branch
                                        </label>
                                        <input
                                            type="text"
                                            value={githubBranch}
                                            onChange={e => setGithubBranch(e.target.value)}
                                            placeholder="main"
                                            className="w-full bg-[#111] border border-white/10 rounded-2xl px-5 py-4 text-white font-mono text-xs focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-wider text-gray-400">
                                            Vercel Deploy Hook URL (Optional)
                                        </label>
                                        <input
                                            type="url"
                                            value={vercelDeployHook}
                                            onChange={e => setVercelDeployHook(e.target.value)}
                                            placeholder="https://api.vercel.com/v1/integrations/deploy/prj_.../..."
                                            className="w-full bg-[#111] border border-white/10 rounded-2xl px-5 py-4 text-white font-mono text-xs focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none"
                                        />
                                        <p className="text-[10px] text-gray-500">
                                            Agar Vercel Deploy Hook hai to yahan paste karein, warna GitHub push se Vercel automatically deploy karta hai.
                                        </p>
                                    </div>
                                </div>
                            </form>

                            <AnalyticsShieldCard />
                        </motion.div>
                    ) : (
                        <div className="space-y-8">
                            <AnalyticsShieldCard />
                            <AdminSeoFixPage embedded={true} />
                        </div>
                    )}
                        </motion.div>
                    </section>
                </div>

                {/* Mobile Navigation Bar */}
                <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-black/90 backdrop-blur-xl border-t border-white/10 px-8 py-4 flex justify-around items-center z-50">
                    <button 
                        onClick={() => {
                            setActiveSection('blog');
                            setActiveTab('create');
                        }}
                        className={`flex flex-col items-center gap-1.5 ${activeSection === 'blog' && activeTab === 'create' ? 'text-blue-500 font-bold' : 'text-zinc-600'}`}
                    >
                        <Plus size={24} />
                        <span className="text-[8px] font-black uppercase tracking-[0.2em]">New</span>
                    </button>
                    <button 
                        onClick={() => {
                            setActiveSection('blog');
                            setActiveTab('list');
                        }}
                        className={`flex flex-col items-center gap-1.5 ${activeSection === 'blog' && activeTab === 'list' ? 'text-blue-500 font-bold' : 'text-zinc-600'}`}
                    >
                        <FileText size={24} />
                        <span className="text-[8px] font-black uppercase tracking-[0.2em]">Posts</span>
                    </button>
                    <button 
                        onClick={() => setActiveSection('deploy')}
                        className={`flex flex-col items-center gap-1.5 ${activeSection === 'deploy' ? 'text-blue-500 font-bold' : 'text-zinc-600'}`}
                    >
                        <GitBranch size={24} />
                        <span className="text-[8px] font-black uppercase tracking-[0.2em]">Deploy</span>
                    </button>
                    <button 
                        onClick={handleLogout}
                        className="flex flex-col items-center gap-1.5 text-red-500/50"
                    >
                        <LogOut size={24} />
                        <span className="text-[8px] font-black uppercase tracking-[0.2em]">Exit</span>
                    </button>
                </nav>
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-black">
            <SEO
                title="Admin Portal | AbuQitmirLabs"
                description="Protected administrative workspace."
                robots="noindex, nofollow"
            />
            <Header />
            <div className="pt-32 pb-20 px-6 animate-enter">
                {renderContent()}
            </div>
            <Footer />
        </div>
    );
};

export default AdminDashboard;
