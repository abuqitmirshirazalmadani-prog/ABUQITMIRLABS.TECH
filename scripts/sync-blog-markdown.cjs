/**
 * Automatic Build-Time & Audit-Time Blog Markdown Synchronizer
 *
 * Ensures every canonical article in content/blog/*.md (including articles
 * synced from Admin Dashboard / localStorage / GitHub commits) is:
 * 1. Registered in src/data/staticBlogPosts.ts
 * 2. Registered in src/data/staticBlogSummaryList.ts (lightweight summary list for fast / and /blog loading)
 * 3. Registered in src/data/seoRoutesMetadata.ts with full @graph JSON-LD (WebPage, BreadcrumbList, Article, FAQPage)
 * 4. Registered in src/data/localCoverImageMap.ts with a guaranteed local WebP cover image in public/images/blog-covers/
 * 5. Registered in public/sitemap.xml, sitemap.xml, pages-sitemap.xml, and public/rss.xml
 */

const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const contentBlogDir = path.join(rootDir, 'content', 'blog');
const staticBlogPath = path.join(rootDir, 'src', 'data', 'staticBlogPosts.ts');
const staticSummaryPath = path.join(rootDir, 'src', 'data', 'staticBlogSummaryList.ts');
const seoRoutesPath = path.join(rootDir, 'src', 'data', 'seoRoutesMetadata.ts');
const localCoverMapPath = path.join(rootDir, 'src', 'data', 'localCoverImageMap.ts');
const redirectsPath = path.join(rootDir, 'src', 'data', 'canonicalRedirects.ts');

// 1. Load canonical redirects map
const redirects = {};
if (fs.existsSync(redirectsPath)) {
  const rContent = fs.readFileSync(redirectsPath, 'utf8');
  const matches = rContent.matchAll(/['"]([^'"]+)['"]\s*:\s*['"]([^'"]+)['"]/g);
  for (const m of matches) {
    redirects[m[1]] = m[2];
  }
}

const getCanonicalSlug = (rawSlug) => {
  const clean = String(rawSlug || '')
    .trim()
    .replace(/^\/+/, '')
    .replace(/^blog\//, '')
    .replace(/\/+$/, '');
  return redirects[clean] || clean;
};

const stripQuotes = (s) =>
  String(s || '')
    .trim()
    .replace(/^(?:&quot;|["'“”])+|(?:&quot;|["'“”])+$/gi, '')
    .trim();

const extractFaqsFromMarkdown = (md) => {
  const faqs = [];
  const lines = String(md || '').split(/\r?\n/);
  let inFaq = false;
  let currentQ = '';
  let currentA = [];

  const flush = () => {
    if (currentQ && currentA.length > 0) {
      const answerText = currentA
        .join(' ')
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .replace(/[*_`>#]/g, '')
        .replace(/\s+/g, ' ')
        .trim();
      if (answerText.length > 15) {
        faqs.push({
          '@type': 'Question',
          name: currentQ,
          acceptedAnswer: {
            '@type': 'Answer',
            text: answerText,
          },
        });
      }
    }
    currentQ = '';
    currentA = [];
  };

  for (const line of lines) {
    const t = line.trim();
    if (/^##\s+(?:frequently asked questions|faq\b)/i.test(t)) {
      inFaq = true;
      continue;
    }
    if (inFaq && /^##\s+/.test(t)) {
      flush();
      inFaq = false;
      continue;
    }
    if (!inFaq) continue;
    const h3Match = t.match(/^###\s+(.+)$/);
    if (h3Match) {
      flush();
      currentQ = h3Match[1].replace(/^\d+[\.\)]\s*/, '').trim();
      continue;
    }
    if (currentQ && t) {
      currentA.push(t);
    }
  }
  flush();
  return faqs;
};

// 2. Load existing STATIC_BLOG_POSTS
let staticPostsMap = {};
if (fs.existsSync(staticBlogPath)) {
  const rawStatic = fs.readFileSync(staticBlogPath, 'utf8');
  const m = rawStatic.match(/export const STATIC_BLOG_POSTS:\s*Record<string,\s*BlogPost>\s*=\s*(\{[\s\S]*?\n\});/);
  if (m) {
    try {
      staticPostsMap = JSON.parse(m[1]);
    } catch (e) {
      console.warn('⚠️ Failed parsing existing STATIC_BLOG_POSTS JSON:', e.message);
    }
  }
}

// 3. Scan content/blog/*.md and merge into staticPostsMap
const mdPostsBySlug = {};
if (fs.existsSync(contentBlogDir)) {
  const files = fs.readdirSync(contentBlogDir).filter((f) => f.endsWith('.md'));
  for (const file of files) {
    const rawSlug = file.replace(/\.md$/, '');
    if (rawSlug === 'layer-1-auto-fix-verification') continue;
    const rawContent = fs.readFileSync(path.join(contentBlogDir, file), 'utf8');
    const fmMatch = rawContent.match(/^---\s*\r?\n(\{[\s\S]*?\})\r?\n---\s*\r?\n?([\s\S]*)$/);
    if (!fmMatch) continue;
    try {
      const meta = JSON.parse(fmMatch[1]);
      const body = fmMatch[2].trim();
      const canonicalSlug = getCanonicalSlug(meta.slug || rawSlug);
      if (!canonicalSlug || redirects[rawSlug]) continue;

      // Ensure local WebP cover image exists on disk
      let coverImage = meta.coverImage || `/images/blog-covers/${canonicalSlug}.webp`;
      if (coverImage.startsWith('/images/blog-covers/')) {
        const absCoverPath = path.join(rootDir, 'public', coverImage.replace(/^\//, ''));
        if (!fs.existsSync(absCoverPath)) {
          const fallbackCandidate = path.join(
            rootDir,
            'public',
            'images',
            'blog-covers',
            'ai-readiness-uae-gcc.webp'
          );
          const heroCandidate = path.join(rootDir, 'public', 'images', 'hero-abuqitmirlabs.webp');
          const sourceToCopy = fs.existsSync(fallbackCandidate)
            ? fallbackCandidate
            : fs.existsSync(heroCandidate)
            ? heroCandidate
            : null;
          if (sourceToCopy) {
            fs.mkdirSync(path.dirname(absCoverPath), { recursive: true });
            fs.copyFileSync(sourceToCopy, absCoverPath);
            console.log(`🖼️ Created local WebP cover image: public${coverImage}`);
          }
        }
      }

      const existing = staticPostsMap[canonicalSlug] || {};
      const publishedAt = String(
        meta.publishedAt || existing.publishedAt || existing.createdAt || '2026-12-05'
      ).slice(0, 10);

      const mergedPost = {
        slug: canonicalSlug,
        title: stripQuotes(meta.title || existing.title || canonicalSlug),
        excerpt: stripQuotes(meta.excerpt || existing.excerpt || meta.metaDescription || ''),
        metaDescription: stripQuotes(
          meta.metaDescription || existing.metaDescription || meta.excerpt || ''
        ),
        category:
          canonicalSlug === 'ai-content-vs-human-content'
            ? 'Content Writing'
            : meta.category || existing.category || 'Software',
        author: meta.author || existing.author || 'Abu Qitmir Mohammad Shiraz Al-Madani',
        tags: Array.isArray(meta.tags) ? meta.tags : existing.tags || [],
        publishedAt,
        createdAt: publishedAt,
        cmsUpdatedAt: meta.cmsUpdatedAt || existing.cmsUpdatedAt || publishedAt,
        ...(meta.syncedAt || existing.syncedAt
          ? { syncedAt: meta.syncedAt || existing.syncedAt }
          : {}),
        coverImage: existing.coverImage && existing.coverImage.startsWith('/images/blog-covers/')
          ? existing.coverImage
          : coverImage,
        coverImageAlt:
          meta.coverImageAlt ||
          existing.coverImageAlt ||
          `${stripQuotes(meta.title || canonicalSlug)} | AbuQitmirLabs`,
        content: body || existing.content || '',
      };

      staticPostsMap[canonicalSlug] = mergedPost;
      mdPostsBySlug[canonicalSlug] = mergedPost;
    } catch (e) {
      console.warn(`⚠️ Skipping malformed markdown frontmatter in ${file}:`, e.message);
    }
  }
}

// Sort keys alphabetically for deterministic output
const sortedSlugs = Object.keys(staticPostsMap).sort();
const sortedPostsMap = {};
const summaryList = [];

for (const slug of sortedSlugs) {
  const post = staticPostsMap[slug];
  sortedPostsMap[slug] = post;
  summaryList.push({
    slug: post.slug,
    title: post.title,
    excerpt: post.excerpt || post.metaDescription || '',
    metaDescription: post.metaDescription || post.excerpt || '',
    category: post.category || 'Development',
    author: post.author || 'Abu Qitmir Mohammad Shiraz Al-Madani',
    tags: post.tags || [],
    publishedAt: post.publishedAt || post.createdAt || '2026-11-15',
    createdAt: post.createdAt || post.publishedAt || '2026-11-15',
    cmsUpdatedAt: post.cmsUpdatedAt || post.publishedAt || '2026-11-15',
    coverImage: post.coverImage || '/images/hero-abuqitmirlabs.webp',
    coverImageAlt: post.coverImageAlt || `${post.title} | AbuQitmirLabs`,
  });
}

// 4. Write src/data/staticBlogPosts.ts
const staticBlogTs = `// AUTO-GENERATED by scripts/sync-blog-markdown.cjs
// Do not edit manually. Edit content/blog/*.md instead.

export interface BlogPost {
  slug: string;
  title: string;
  excerpt?: string;
  category?: string;
  author?: string;
  tags?: string[];
  publishedAt?: string;
  createdAt?: string;
  cmsUpdatedAt?: string;
  syncedAt?: string;
  coverImage?: string;
  coverImageAlt?: string;
  content: string;
  metaDescription?: string;
  seoTitle?: string;
}

export const STATIC_BLOG_POSTS: Record<string, BlogPost> = ${JSON.stringify(sortedPostsMap, null, 2)};

export const staticBlogPosts: BlogPost[] = Object.values(STATIC_BLOG_POSTS);

export const getStaticBlogList = (): BlogPost[] => Object.values(STATIC_BLOG_POSTS);
`;

fs.writeFileSync(staticBlogPath, staticBlogTs, 'utf8');

// 5. Write lightweight src/data/staticBlogSummaryList.ts (~85 KB instead of 3.2 MB)
const staticSummaryTs = `// AUTO-GENERATED by scripts/sync-blog-markdown.cjs
// Lightweight blog summary index (excludes full markdown bodies for instant / and /blog load)

export interface BlogPostSummaryItem {
  slug: string;
  title: string;
  excerpt: string;
  metaDescription: string;
  category: string;
  author: string;
  tags: string[];
  publishedAt: string;
  createdAt: string;
  cmsUpdatedAt?: string;
  coverImage: string;
  coverImageAlt: string;
}

export const STATIC_BLOG_SUMMARY_LIST: BlogPostSummaryItem[] = ${JSON.stringify(summaryList, null, 2)};

export const getStaticBlogSummaryList = (): BlogPostSummaryItem[] => STATIC_BLOG_SUMMARY_LIST;
`;

fs.writeFileSync(staticSummaryPath, staticSummaryTs, 'utf8');
console.log(`✅ Synchronized ${sortedSlugs.length} posts into staticBlogPosts.ts and staticBlogSummaryList.ts`);

// 6. Ensure SLUG_TO_LOCAL_COVER_MAP in src/data/localCoverImageMap.ts includes any new blog covers
if (fs.existsSync(localCoverMapPath)) {
  let coverMapRaw = fs.readFileSync(localCoverMapPath, 'utf8');
  let coverMapChanged = false;
  for (const slug of sortedSlugs) {
    const post = sortedPostsMap[slug];
    if (
      post.coverImage &&
      post.coverImage.startsWith('/images/blog-covers/') &&
      !coverMapRaw.includes(`"${slug}":`)
    ) {
      coverMapRaw = coverMapRaw.replace(
        'export const SLUG_TO_LOCAL_COVER_MAP: Record<string, string> = {',
        `export const SLUG_TO_LOCAL_COVER_MAP: Record<string, string> = {\n  "${slug}": "${post.coverImage}",`
      );
      coverMapChanged = true;
    }
  }
  if (coverMapChanged) {
    fs.writeFileSync(localCoverMapPath, coverMapRaw, 'utf8');
    console.log('✅ Updated src/data/localCoverImageMap.ts with new blog cover mapping(s)');
  }
}

// 7. Ensure src/data/seoRoutesMetadata.ts includes every canonical blog route
if (fs.existsSync(seoRoutesPath)) {
  let seoRaw = fs.readFileSync(seoRoutesPath, 'utf8');
  let addedSeoCount = 0;

  for (const slug of sortedSlugs) {
    const routeKey = `/blog/${slug}`;
    if (seoRaw.includes(`"${routeKey}":`) || seoRaw.includes(`'${routeKey}':`)) {
      continue;
    }
    const post = sortedPostsMap[slug];
    const cleanH1 = String(post.title || slug).replace(/\s*\|\s*Abu\s*Qitmir\s*Labs.*$/i, '').trim();
    const seoTitle = cleanH1.includes('AbuQitmirLabs') ? cleanH1 : `${cleanH1} | AbuQitmirLabs`;
    const desc = (post.metaDescription || post.excerpt || '').slice(0, 160);
    const canonUrl = `https://www.abuqitmirlabs.tech/blog/${slug}`;
    const ogImg = post.coverImage?.startsWith('http')
      ? post.coverImage
      : `https://www.abuqitmirlabs.tech${post.coverImage || '/images/hero-abuqitmirlabs.webp'}`;
    const pubDateIso = `${post.publishedAt || '2026-12-05'}T00:00:00+05:00`;
    const faqs = extractFaqsFromMarkdown(post.content);

    const graphNodes = [
      {
        '@type': 'WebPage',
        '@id': `${canonUrl}#webpage`,
        url: canonUrl,
        name: seoTitle,
        description: desc,
        isPartOf: { '@id': 'https://www.abuqitmirlabs.tech/#website' },
        breadcrumb: { '@id': `${canonUrl}#breadcrumb` },
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${canonUrl}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.abuqitmirlabs.tech/' },
          { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://www.abuqitmirlabs.tech/blog' },
          { '@type': 'ListItem', position: 3, name: cleanH1, item: canonUrl },
        ],
      },
      {
        '@type': 'Article',
        '@id': `${canonUrl}#article`,
        isPartOf: { '@id': `${canonUrl}#webpage` },
        headline: cleanH1,
        description: desc,
        image: ogImg,
        author: {
          '@type': 'Person',
          name: 'Abu Qitmir Mohammad Shiraz Al-Madani',
          jobTitle: 'Founder & Lead Systems Architect',
          url: 'https://www.abuqitmirlabs.tech/about/our-team',
          sameAs: [
            'https://www.linkedin.com/in/abu-qitmir-697423390/',
            'https://x.com/AbuQitmir',
          ],
        },
        publisher: { '@id': 'https://www.abuqitmirlabs.tech/#organization' },
        mainEntityOfPage: { '@id': `${canonUrl}#webpage` },
        datePublished: pubDateIso,
        dateModified: pubDateIso,
      },
    ];

    if (faqs.length > 0) {
      graphNodes.push({
        '@type': 'FAQPage',
        '@id': `${canonUrl}#faq`,
        mainEntity: faqs,
      });
    }

    const routeEntryObj = {
      title: seoTitle,
      description: desc,
      canonical: canonUrl,
      keywords: (post.tags || []).join(', '),
      ogTitle: seoTitle,
      ogDescription: desc,
      ogImage: ogImg,
      ogImageAlt: post.coverImageAlt || cleanH1,
      ogType: 'article',
      twitterCard: 'summary_large_image',
      twitterTitle: seoTitle,
      twitterDescription: desc,
      twitterImage: ogImg,
      h1: cleanH1,
      schemaJsonLd: {
        '@context': 'https://schema.org',
        '@graph': graphNodes,
      },
    };

    const serializedEntry = `  ${JSON.stringify(routeKey)}: ${JSON.stringify(routeEntryObj, null, 2).replace(/\n/g, '\n  ')},\n`;
    const lastClosingIdx = seoRaw.lastIndexOf('\n};');
    if (lastClosingIdx !== -1) {
      const before = seoRaw.slice(0, lastClosingIdx).replace(/\s+$/, '');
      const needsComma = !before.endsWith(',');
      seoRaw = `${before}${needsComma ? ',' : ''}\n${serializedEntry}};\n`;
      addedSeoCount++;
    }
  }

  if (addedSeoCount > 0) {
    fs.writeFileSync(seoRoutesPath, seoRaw, 'utf8');
    console.log(`✅ Added ${addedSeoCount} missing blog route(s) to src/data/seoRoutesMetadata.ts`);
  }
}

// 8. Ensure public/sitemap.xml, sitemap.xml, pages-sitemap.xml, and public/rss.xml include all canonical blog posts
const sitemapFiles = [
  path.join(rootDir, 'public', 'sitemap.xml'),
  path.join(rootDir, 'sitemap.xml'),
  path.join(rootDir, 'public', 'pages-sitemap.xml'),
  path.join(rootDir, 'pages-sitemap.xml'),
  path.join(rootDir, 'public', 'sitemap-pages.xml'),
];

for (const smPath of sitemapFiles) {
  if (!fs.existsSync(smPath)) continue;
  let xml = fs.readFileSync(smPath, 'utf8');
  let addedSm = 0;
  for (const slug of sortedSlugs) {
    if (redirects[slug]) continue;
    const loc = `https://www.abuqitmirlabs.tech/blog/${slug}`;
    if (!xml.includes(`<loc>${loc}</loc>`)) {
      const lastmod = sortedPostsMap[slug]?.publishedAt || '2026-12-05';
      const entry = `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.9</priority>\n  </url>\n</urlset>`;
      xml = xml.replace('</urlset>', entry);
      addedSm++;
    }
  }
  if (addedSm > 0) {
    fs.writeFileSync(smPath, xml, 'utf8');
    console.log(`✅ Added ${addedSm} blog URL(s) to ${path.relative(rootDir, smPath)}`);
  }
}

const rssPath = path.join(rootDir, 'public', 'rss.xml');
if (fs.existsSync(rssPath)) {
  let rss = fs.readFileSync(rssPath, 'utf8');
  let rssAdded = 0;
  for (const slug of sortedSlugs) {
    if (redirects[slug]) continue;
    const loc = `https://www.abuqitmirlabs.tech/blog/${slug}`;
    if (!rss.includes(`<link>${loc}</link>`)) {
      const post = sortedPostsMap[slug];
      const titleEsc = String(post.title || slug)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
      const descEsc = String(post.excerpt || post.metaDescription || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
      const pubDate = new Date(`${post.publishedAt || '2026-12-05'}T00:00:00Z`).toUTCString();
      const itemXml = `    <item>\n      <title>${titleEsc}</title>\n      <link>${loc}</link>\n      <guid isPermaLink="true">${loc}</guid>\n      <pubDate>${pubDate}</pubDate>\n      <description>${descEsc}</description>\n    </item>\n`;
      if (rss.includes('<item>')) {
        rss = rss.replace('<item>', `${itemXml.trimStart()}    <item>`);
      } else {
        rss = rss.replace('</channel>', `${itemXml}  </channel>`);
      }
      rssAdded++;
    }
  }
  if (rssAdded > 0) {
    fs.writeFileSync(rssPath, rss, 'utf8');
    console.log(`✅ Added ${rssAdded} item(s) to public/rss.xml`);
  }
}
