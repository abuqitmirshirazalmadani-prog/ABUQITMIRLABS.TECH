/**
 * SEO & Dynamic Meta Tag Utilities
 * AbuQitmirLabs Engineering
 * 
 * Provides utility functions to generate unique, search-engine-optimized
 * meta tags, OpenGraph, Twitter card tags, and JSON-LD structured data
 * for dynamic blog posts fetched from Firestore or static fallbacks.
 */

import { calculateReadingTime, getReadingTimeStats, countReadableWords } from './readingTime';
import { resolveOptimizedCoverImage } from '../data/localCoverImageMap';
export { calculateReadingTime, getReadingTimeStats, countReadableWords };
export type { ReadingTimeResult } from './readingTime';

export interface BlogPostMetaInput {
  title: string;
  content?: string;
  excerpt?: string;
  metaDescription?: string;
  coverImage?: string;
  coverImageAlt?: string;
  category?: string;
  author?: string;
  tags?: string[];
  createdAt?: any;
  updatedAt?: any;
  published?: boolean;
  canonical?: string;
}

export interface BlogPostSeoData {
  title: string;
  description: string;
  canonicalUrl: string;
  ogTitle: string;
  ogDescription: string;
  ogUrl: string;
  ogImage: string;
  ogType: string;
  ogSiteName: string;
  twitterCard: string;
  twitterTitle: string;
  twitterDescription: string;
  twitterImage: string;
  articlePublishedTime: string;
  articleModifiedTime: string;
  articleAuthor: string;
  articleSection: string;
  keywords: string[];
  keywordsString: string;
  schemaJsonLd: Record<string, any>;
}

export interface SeoOptions {
  siteUrl?: string;
  siteName?: string;
  defaultCoverImage?: string;
  defaultAuthor?: string;
}

const DEFAULT_SITE_URL = 'https://www.abuqitmirlabs.tech';
const DEFAULT_SITE_NAME = 'AbuQitmirLabs';
const DEFAULT_COVER_IMAGE = 'https://www.abuqitmirlabs.tech/logo.png';
const DEFAULT_AUTHOR = 'AbuQitmirLabs .TECH';

/**
 * Strips markdown syntax, HTML tags, and redundant whitespace from content to produce a clean excerpt.
 */
export function cleanExcerpt(rawText?: string, maxLength = 160): string {
  if (!rawText) return '';
  const cleaned = rawText
    .replace(/<[^>]*>/g, '') // remove html tags
    .replace(/```[\s\S]*?```/g, '') // remove code blocks
    .replace(/`([^`]+)`/g, '$1') // inline code
    .replace(/!\[.*?\]\(.*?\)/g, '') // images
    .replace(/\[(.*?)\]\(.*?\)/g, '$1') // links
    .replace(/[#*`_~>]/g, '') // formatting characters
    .replace(/\s+/g, ' ') // collapse whitespaces
    .trim();

  if (cleaned.length <= maxLength) return cleaned;
  // Truncate cleanly at a whole word boundary to prevent cutting words mid-word
  const cut = cleaned.slice(0, maxLength);
  const lastSpace = cut.lastIndexOf(' ');
  const safeCut = lastSpace > 110 ? cut.slice(0, lastSpace) : cut;
  return safeCut.trim() + '...';
}

/**
 * Formats various date input types (Firestore Timestamp, Date, string, number) into an ISO 8601 string.
 */
export function formatIsoDate(dateVal: any, fallbackDate = new Date('2026-11-01T00:00:00.000Z')): string {
  const maxAllowed = Date.now() + 86400000;
  const clampDate = (d: Date, preserveStr?: string): string => {
    if (isNaN(d.getTime())) return fallbackDate.toISOString();
    if (d.getTime() > maxAllowed) {
      return new Date().toISOString();
    }
    return preserveStr || d.toISOString();
  };

  if (!dateVal) return clampDate(fallbackDate);
  if (typeof dateVal.toDate === 'function') {
    return clampDate(dateVal.toDate());
  }
  if (typeof dateVal.seconds === 'number') {
    return clampDate(new Date(dateVal.seconds * 1000));
  }
  if (typeof dateVal._seconds === 'number') {
    return clampDate(new Date(dateVal._seconds * 1000));
  }
  if (dateVal instanceof Date) {
    return clampDate(dateVal);
  }
  if (typeof dateVal === 'string') {
    const trimmed = dateVal.trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
      const parsed = new Date(`${trimmed}T00:00:00+05:00`);
      return clampDate(parsed, `${trimmed}T00:00:00+05:00`);
    }
    const d = new Date(trimmed);
    if (!isNaN(d.getTime())) return clampDate(d);
  } else if (typeof dateVal === 'number') {
    const d = new Date(dateVal);
    if (!isNaN(d.getTime())) return clampDate(d);
  }
  return clampDate(fallbackDate);
}

/**
 * Dynamically generates unique SEO metadata and structured JSON-LD schemas for a blog post.
 */
export function stripSurroundingQuotes(raw?: string): string {
  if (!raw || typeof raw !== 'string') return '';
  return raw
    .trim()
    .replace(/^(?:&quot;|["'“”])+|(?:&quot;|["'“”])+$/gi, '')
    .trim();
}

export function formatConciseSeoTitle(rawTitle?: string, slug?: string, siteName = DEFAULT_SITE_NAME): string {
  if (slug === 'ecommerce-brand-identity-checklist-pakistan' || (rawTitle && /Ecommerce Brand Identity Checklist Pakistan/i.test(rawTitle))) {
    return 'Ecommerce Brand Identity Checklist Pakistan for COD 2027 | AbuQitmirLabs';
  }
  if (slug === 'ai-coding-agents-secure-agentic-software-development') {
    return 'How to Secure AI Coding Agents | AbuQitmirLabs';
  }
  if (slug === 'lead-generation-content-strategy-google-meta' || (rawTitle && rawTitle.includes('B2B Lead Generation Content Strategy'))) {
    return 'B2B Lead Generation Content Strategy: Google + Meta';
  }
  if (slug === 'arabic-ux-design-rtl' || (rawTitle && /Arabic UX Design RTL/i.test(rawTitle))) {
    return 'Arabic UX Design RTL: Why Western Agencies Get It Wrong';
  }
  if (slug === 'ai-readiness-uae-gcc' || (rawTitle && /GCC AI Readiness Gap/i.test(rawTitle))) {
    return 'GCC AI Readiness Gap: Why 64% of UAE IT Leaders Worry';
  }
  if (slug === 'brand-consistency-checklist' || (rawTitle && /Brand Consistency Checklist/i.test(rawTitle))) {
    return 'Brand Consistency Checklist: Find Gaps First';
  }
  if (slug === 'mobile-app-development-arabic-rtl' || (rawTitle && /Mobile App Development for GCC Markets/i.test(rawTitle))) {
    return 'Mobile App Development for GCC Markets: Arabic RTL Guide';
  }
  if (slug === 'zatca-erp-integration-saudi-arabia' || (rawTitle && /ZATCA ERP Integration in Saudi Arabia/i.test(rawTitle))) {
    return 'ZATCA ERP Integration Saudi Arabia: Practical Guide';
  }
  if (slug === 'social-media-brand-kit' || (rawTitle && /Social Media Brand Kit/i.test(rawTitle))) {
    return 'Social Media Brand Kit: The 5-Step Guide to Consistency';
  }
  if (slug === 'raast-payment-integration-pakistan' || (rawTitle && /Raast Payment Integration/i.test(rawTitle))) {
    return 'Raast Payment Integration in Pakistan: Merchant Guide';
  }
  if (slug === 'website-visibility-right-audience' || (rawTitle && /Website Visibility:\s*Reach the Right Audience/i.test(rawTitle))) {
    return 'Website Visibility: Reach the Right Audience (2026) | AbuQitmirLabs';
  }
  if (slug === 'whatsapp-business-branding-pakistan' || (rawTitle && /WhatsApp Business Branding/i.test(rawTitle))) {
    return 'WhatsApp Business Branding Pakistan | AbuQitmirLabs';
  }
  
  if (slug === 'whatsapp-appointment-booking-qatar' || (rawTitle && /WhatsApp Booking Qatar/i.test(rawTitle))) {
    return 'WhatsApp Booking Qatar: Reliable Flow Guide';
  }
  if (slug === 'qatar-pdppl-compliant-crm' || (rawTitle && /PDPPL-Compliant CRM in Qatar/i.test(rawTitle))) {
    return 'PDPPL-Compliant CRM in Qatar: Build Guide | AbuQitmirLabs';
  }
  if (slug === 'most-expensive-manual-workflow-small-business' || (rawTitle && /Most Expensive Manual Workflow/i.test(rawTitle))) {
    return 'Most Expensive Manual Workflow | AbuQitmirLabs';
  }
  if (slug === 'what-are-healthcare-ai-agents-complete-guide-2026' || (rawTitle && /Healthcare AI Agents/i.test(rawTitle))) {
    return 'Healthcare AI Agents: Uses, RAG, EHRs & Costs | AbuQitmirLabs';
  }
  if (slug === 'digital-transformation-roadmap-pakistan-smes' || (rawTitle && /Digital Transformation Roadmap for Pakistani SMEs/i.test(rawTitle))) {
    return 'Digital Transformation Roadmap for Pakistani SMEs: A Guide';
  }
  const cleaned = stripSurroundingQuotes(rawTitle || '')
    .replace(/&amp;/gi, '&')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return `Software, AI & SEO Engineering | ${siteName}`;
  if (/Abu\s*Qitmir\s*Labs/i.test(cleaned) && cleaned.length >= 30 && cleaned.length <= 60) {
    return cleaned;
  }

  const core = cleaned
    .replace(/\s*[|–—-]\s*Abu\s*Qitmir\s*Labs(?:\s*\.?\s*TECH)?.*$/i, '')
    .trim();
  if (!core) return `Software, AI & SEO Engineering | ${siteName}`;

  const withBrand = `${core} | ${siteName}`;
  if (withBrand.length >= 30 && withBrand.length <= 60) return withBrand;
  if (withBrand.length < 30) {
    const padded = `${core} — Engineering Guide | ${siteName}`;
    if (padded.length <= 60) return padded;
  }

  const colonParts = core.split(/\s*[:|—–]\s*/);
  if (colonParts.length > 1 && colonParts[0].trim().length >= 15) {
    const firstPart = colonParts[0].trim();
    const firstWithBrand = `${firstPart} | ${siteName}`;
    if (firstWithBrand.length >= 30 && firstWithBrand.length <= 60) return firstWithBrand;
    if (firstPart.length >= 30 && firstPart.length <= 60) return firstPart;
  }

  const maxCoreWithBrand = 60 - ` | ${siteName}`.length;
  const words = core.split(' ');
  let acc = '';
  for (const w of words) {
    const next = acc ? `${acc} ${w}` : w;
    if (next.length <= maxCoreWithBrand) {
      acc = next;
    } else {
      break;
    }
  }
  acc = acc.replace(/[,;:\-–—&]+$/, '').trim();
  if (acc.length >= 16) {
    return `${acc} | ${siteName}`;
  }

  let standalone = '';
  for (const w of words) {
    const next = standalone ? `${standalone} ${w}` : w;
    if (next.length <= 58) {
      standalone = next;
    } else {
      break;
    }
  }
  const finalStandalone = standalone.replace(/[,;:\-–—&]+$/, '').trim() || core.slice(0, 57).trim();
  if (finalStandalone.length < 30) {
    return `${finalStandalone.slice(0, 42).trim()} | ${siteName}`;
  }
  return finalStandalone;
}

export function generateBlogPostMeta(
  post: BlogPostMetaInput,
  slug: string,
  options: SeoOptions = {}
): BlogPostSeoData {
  const siteUrl = (options.siteUrl || DEFAULT_SITE_URL).replace(/\/$/, '');
  const siteName = options.siteName || DEFAULT_SITE_NAME;
  const defaultImage = options.defaultCoverImage || DEFAULT_COVER_IMAGE;
  const authorName = post.author?.trim() || options.defaultAuthor || DEFAULT_AUTHOR;

  let currentUrl = `${siteUrl}/blog/${encodeURIComponent(slug)}`;
  if (slug === 'e-commerce-platform-development-custom-build-vs-shopify-plus-2026' || slug === 'ecommerce-platform-development-custom-build-vs-shopify-plus-2026') {
    currentUrl = `${siteUrl}/blog/ecommerce-platform-development`;
  } else if (slug === 'edtech-software-development-lms-features-every-platform-needs' || slug === 'edtech-software-development-9-features-every-lms-needs') {
    currentUrl = `${siteUrl}/blog/edtech-software-development`;
  } else if (post.canonical) {
    currentUrl = post.canonical;
  }
  
  // 1. Unique Dynamic Title strictly between 30 and 60 characters
  const rawTitle = post.title?.trim() || 'Journal Article';
  const pageTitle = formatConciseSeoTitle((post as any).seoTitle || rawTitle, slug, siteName);
  const schemaHeadline =
    rawTitle.length >= 30 && rawTitle.length <= 60
      ? rawTitle
      : formatConciseSeoTitle(rawTitle, slug, siteName);

  // 2. Unique Dynamic Description: Prioritize explicit metaDescription or description field, then post excerpt, then fallback to content
  let description = '';
  const clampTo155 = (str: string) => {
    const s = stripSurroundingQuotes(str).replace(/\s+/g, ' ').trim();
    if (s.length <= 155) return s;
    const within = s.slice(0, 155);
    const lastPeriod = Math.max(within.lastIndexOf('. '), within.endsWith('.') ? within.length - 1 : -1);
    if (lastPeriod >= 90) return within.slice(0, lastPeriod + 1).trim();
    return cleanExcerpt(s, 152);
  };
  const explicitDesc = stripSurroundingQuotes(post.metaDescription || (post as any).description);
  if (slug === 'content-audit-pakistan-smes' && explicitDesc) {
    description = explicitDesc.replace(/\s+/g, ' ').trim();
  } else if (explicitDesc) {
    description = clampTo155(explicitDesc);
  } else if (post.excerpt?.trim()) {
    description = clampTo155(post.excerpt);
  } else {
    description = clampTo155(post.content || rawTitle);
  }

  // 3. Media and Taxonomy
  const rawCover = post.coverImage?.trim() || defaultImage;
  const localOrRemoteCover = resolveOptimizedCoverImage(rawCover, slug) || rawCover;
  const coverImage = localOrRemoteCover.startsWith('/')
    ? `${siteUrl}${localOrRemoteCover}`
    : localOrRemoteCover;
  const publishedTime = formatIsoDate(post.createdAt);
  const modifiedTime = formatIsoDate(post.updatedAt || post.createdAt);
  const categoryName =
    slug === 'ai-content-vs-human-content'
      ? 'Content Writing'
      : post.category?.trim() || 'Software & AI Engineering';
  
  const keywords = (post.tags && Array.isArray(post.tags) && post.tags.length > 0)
    ? post.tags.map(t => t.trim()).filter(Boolean)
    : [
        'custom software development',
        'AI agent development',
        'web development',
        'mobile app development',
        'tech insights'
      ];
  const keywordsString = keywords.join(', ');

  // 4. Authoritative Schema.org Graph JSON-LD
  const schemaJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${siteUrl}/#organization`,
        "name": "AbuQitmirLabs",
        "alternateName": siteName,
        "url": `${siteUrl}/`,
        "logo": {
          "@type": "ImageObject",
          "@id": `${siteUrl}/#logo`,
          "url": `${siteUrl}/logo.png`,
          "caption": "AbuQitmirLabs Logo"
        },
        "description": "AbuQitmirLabs is a custom software, mobile app, AI agent, web development, SEO, graphics, and content writing studio serving startups, SMEs, and enterprises globally.",
        "sameAs": [
          "https://www.linkedin.com/in/abu-qitmir-697423390/",
          "https://www.facebook.com/profile.php?id=61583768706452",
          "https://www.instagram.com/abuqitmirshirazalmadani/",
          "https://x.com/AbuQitmir",
          "https://www.youtube.com/@AbuQitmir"
        ],
        "contactPoint": {
          "@type": "ContactPoint",
          "contactType": "sales",
          "telephone": "+923233260859",
          "url": `${siteUrl}/contact`
        }
      },
      {
        "@type": "LocalBusiness",
        "@id": `${siteUrl}/#localbusiness`,
        "name": "AbuQitmirLabs",
        "url": `${siteUrl}/`,
        "image": defaultImage,
        "telephone": "+923233260859",
        "email": "hello@abuqitmirlabs.tech",
        "priceRange": "$$",
        "address": {
          "@type": "PostalAddress",
          "streetAddress": "8/15, 37-A/3, Shah Khalid Colony, Sector 37-A, Landhi Town",
          "addressLocality": "Karachi",
          "addressRegion": "Sindh",
          "postalCode": "75160",
          "addressCountry": "PK"
        },
        "geo": {
          "@type": "GeoCoordinates",
          "latitude": 24.842691448838718,
          "longitude": 67.1862014846566
        },
        "openingHoursSpecification": [
          {
            "@type": "OpeningHoursSpecification",
            "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
            "opens": "10:00",
            "closes": "20:00"
          }
        ],
        "areaServed": {
          "@type": "Country",
          "name": "Pakistan"
        }
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        "url": `${siteUrl}/`,
        "name": siteName,
        "publisher": { "@id": `${siteUrl}/#organization` },
        "inLanguage": "en-US"
      },
      {
        "@type": "WebPage",
        "@id": `${currentUrl}#webpage`,
        "url": currentUrl,
        "name": pageTitle,
        "isPartOf": { "@id": `${siteUrl}/#website` },
        "primaryImageOfPage": coverImage,
        "datePublished": publishedTime,
        "dateModified": modifiedTime,
        "description": description,
        "breadcrumb": { "@id": `${currentUrl}#breadcrumb` },
        "inLanguage": "en-US"
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${currentUrl}#breadcrumb`,
        "itemListElement": [
          {
            "@type": "ListItem",
            "position": 1,
            "name": "Home",
            "item": `${siteUrl}/`
          },
          {
            "@type": "ListItem",
            "position": 2,
            "name": "Blog",
            "item": `${siteUrl}/blog`
          },
          {
            "@type": "ListItem",
            "position": 3,
            "name": schemaHeadline.replace(/\s*\|\s*AbuQitmirLabs.*$/i, '').trim(),
            "item": currentUrl
          }
        ]
      },
      {
        "@type": "Article",
        "@id": `${currentUrl}#article`,
        "headline": schemaHeadline,
        "description": description,
        "image": coverImage,
        "author": {
          "@type": "Person",
          "name": "Abu Qitmir Mohammad Shiraz Al-Madani",
          "jobTitle": "Founder & Lead Systems Architect",
          "description": "Founder & Lead Systems Architect at AbuQitmirLabs (founded 2021 in Karachi; M.B.A. Commerce, University of Karachi) specializing in custom software, brand systems, AI agents, and technical SEO.",
          "sameAs": [
            "https://www.linkedin.com/in/abu-qitmir-697423390/",
            "https://x.com/AbuQitmir",
            "https://www.instagram.com/abuqitmirshirazalmadani/"
          ],
          "worksFor": {
            "@type": "Organization",
            "name": "AbuQitmirLabs",
            "url": "https://www.abuqitmirlabs.tech/"
          },
          "url": "https://www.abuqitmirlabs.tech/about/our-team"
        },
        "publisher": { "@id": `${siteUrl}/#organization` },
        "datePublished": publishedTime,
        "dateModified": modifiedTime,
        "mainEntityOfPage": { "@id": `${currentUrl}#webpage` },
        "articleSection": categoryName,
        "keywords": keywords,
        "wordCount": countReadableWords(post.content || '') || 1500,
        "inLanguage": "en-US",
        "isAccessibleForFree": true
      },
      ...(extractFaqEntitiesFromMarkdown(post.content).length > 0
        ? [
            {
              "@type": "FAQPage",
              "@id": `${currentUrl}#faq`,
              "mainEntity": extractFaqEntitiesFromMarkdown(post.content)
            }
          ]
        : [])
    ]
  };

  return {
    title: pageTitle,
    description,
    canonicalUrl: currentUrl,
    ogTitle: pageTitle,
    ogDescription: description,
    ogUrl: currentUrl,
    ogImage: coverImage,
    ogType: 'article',
    ogSiteName: siteName,
    twitterCard: 'summary_large_image',
    twitterTitle: pageTitle,
    twitterDescription: description,
    twitterImage: coverImage,
    articlePublishedTime: publishedTime,
    articleModifiedTime: modifiedTime,
    articleAuthor: authorName,
    articleSection: categoryName,
    keywords,
    keywordsString,
    schemaJsonLd
  };
}

/**
 * Extracts FAQ Question/Answer pairs from a markdown "## Frequently Asked Questions" or "## FAQ" section.
 */
export function extractFaqEntitiesFromMarkdown(markdownContent?: string): Array<{
  "@type": "Question";
  name: string;
  acceptedAnswer: {
    "@type": "Answer";
    text: string;
  };
}> {
  if (!markdownContent) return [];
  const faqSectionMatch = markdownContent.match(
    /(?:^|\n)##\s+(?:Frequently Asked Questions|FAQs?)\b[^\n]*\n([\s\S]*?)(?=\n##\s+|\n---\s*\n##\s+|(?![\s\S]))/i
  );
  if (!faqSectionMatch || !faqSectionMatch[1]) return [];

  const faqBlock = faqSectionMatch[1].replace(/\n---\s*$/g, '').trim();
  const entities: Array<{
    "@type": "Question";
    name: string;
    acceptedAnswer: {
      "@type": "Answer";
      text: string;
    };
  }> = [];

  const questionRegex = /(?:^|\n)###\s+([^\n]+)\n+([\s\S]*?)(?=\n###\s+|\n##\s+|\n---\s*(?:\n|(?![\s\S]))|(?![\s\S]))/g;
  let match: RegExpExecArray | null;
  while ((match = questionRegex.exec(faqBlock)) !== null) {
    const rawQ = match[1]
      .replace(/^\d+\.\s*/, '')
      .replace(/[*_`~]/g, '')
      .trim();
    const rawA = match[2]
      .replace(/^---+\s*$/gm, '')
      .replace(/<[^>]*>/g, '')
      .replace(/!\[.*?\]\(.*?\)/g, '')
      .replace(/\[(.*?)\]\(.*?\)/g, '$1')
      .replace(/[*_`~>]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (rawQ && rawA) {
      entities.push({
        "@type": "Question",
        name: rawQ,
        acceptedAnswer: {
          "@type": "Answer",
          text: rawA
        }
      });
    }
  }

  return entities;
}

import { getCanonicalPath, getCanonicalSlug } from '../data/canonicalRedirects';
export { getCanonicalPath, getCanonicalSlug };

export const SITE_ORIGIN = 'https://www.abuqitmirlabs.tech';
export const DEFAULT_OG_IMAGE = 'https://www.abuqitmirlabs.tech/logo.png';

export interface BreadcrumbItem {
  name: string;
  url?: string;
  to?: string;
}

export function clampMetaDescription(raw?: string, maxLen = 158): string {
  const stripped = stripSurroundingQuotes(cleanExcerpt(raw || '', maxLen + 20));
  if (!stripped) return '';
  if (stripped.length <= maxLen) return stripped;
  const cut = stripped.slice(0, maxLen - 3);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > 100 ? cut.slice(0, lastSpace) : cut).trim()}...`;
}

export function ensureUniqueTitle(candidateTitle?: string, pathname = '/'): string {
  const clean = stripSurroundingQuotes(candidateTitle || '').trim();
  const slugFromPath = pathname.startsWith('/blog/') ? pathname.replace(/^\/blog\//, '').replace(/\/+$/, '') : undefined;
  if (clean) {
    return formatConciseSeoTitle(clean, slugFromPath);
  }
  if (pathname === '/' || !pathname) {
    return 'Custom Software, AI & SEO Engineering | AbuQitmirLabs';
  }
  const slugPart = pathname
    .replace(/^\/+|\/+$/g, '')
    .split('/')
    .pop() || 'Insights';
  const humanized = slugPart
    .split('-')
    .map((w) => (w ? w.charAt(0).toUpperCase() + w.slice(1) : ''))
    .join(' ');
  return formatConciseSeoTitle(`${humanized} | AbuQitmirLabs`);
}

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with',
  'by', 'from', 'up', 'about', 'into', 'over', 'after', 'is', 'are', 'was', 'were',
  'be', 'been', 'being', 'have', 'has', 'had', 'do', 'does', 'did', 'what', 'how',
  'why', 'when', 'where', 'which', 'who', 'whom', 'this', 'that', 'these', 'those',
  'your', 'our', 'their', 'its', 'vs', 'versus'
]);

export function cleanAndNormalizeTags(
  rawTags?: string[] | string,
  fallbackCategory = 'Software Engineering'
): string[] {
  const rawList: string[] = Array.isArray(rawTags)
    ? rawTags.map((t) => String(t || ''))
    : typeof rawTags === 'string'
    ? rawTags.split(',')
    : [];

  const seen = new Set<string>();
  const cleaned: string[] = [];

  for (const item of rawList) {
    const phrase = item
      .replace(/^#+/, '')
      .replace(/["'“”`]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (!phrase || phrase.length < 3) continue;
    const words = phrase.split(' ');
    if (words.length === 1 && STOP_WORDS.has(words[0].toLowerCase())) continue;
    const key = phrase.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      cleaned.push(phrase);
    }
    if (cleaned.length >= 12) break;
  }

  if (cleaned.length === 0) {
    return [fallbackCategory, 'AbuQitmirLabs', 'Enterprise Engineering'];
  }
  return cleaned;
}

export function stripDuplicateLeadingTitleAndHeadings(
  content: string,
  articleTitle?: string
): string {
  if (!content) return '';
  const normTitle = (articleTitle || '')
    .toLowerCase()
    .replace(/\s*\|\s*abuqitmirlabs.*$/i, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

  const lines = content.split(/\r?\n/);
  while (lines.length > 0 && lines[0].trim() === '') {
    lines.shift();
  }
  if (lines.length > 0 && normTitle) {
    const first = lines[0].trim();
    const match = first.match(/^#{1,2}\s+(.+?)\s*#*\s*$/);
    if (match) {
      const normFirst = match[1]
        .toLowerCase()
        .replace(/\s*\|\s*abuqitmirlabs.*$/i, '')
        .replace(/[^a-z0-9]+/g, ' ')
        .trim();
      if (normFirst === normTitle) {
        lines.shift();
        while (lines.length > 0 && lines[0].trim() === '') {
          lines.shift();
        }
      }
    }
  }
  return lines.join('\n');
}

export function deduplicateMarkdownHeadings(
  content: string,
  articleTitle?: string
): string {
  if (!content) return '';
  const seenHeadings = new Map<string, number>();
  const normTitle = (articleTitle || '')
    .toLowerCase()
    .replace(/\s*\|\s*abuqitmirlabs.*$/i, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
  if (normTitle) {
    seenHeadings.set(normTitle, 1);
  }

  let inCodeBlock = false;
  const lines = content.split(/\r?\n/);
  const result: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith('```')) {
      inCodeBlock = !inCodeBlock;
      result.push(line);
      continue;
    }
    if (!inCodeBlock) {
      const hMatch = trimmed.match(/^(#{1,3})\s+(.+?)\s*#*\s*$/);
      if (hMatch) {
        const hashes = hMatch[1] === '#' ? '##' : hMatch[1];
        const rawHeadingText = hMatch[2].trim();
        const normKey = rawHeadingText
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, ' ')
          .trim();
        if (normKey) {
          const count = seenHeadings.get(normKey) || 0;
          seenHeadings.set(normKey, count + 1);
          if (count > 0) {
            result.push(`${hashes} ${rawHeadingText} (Part ${count + 1})`);
            continue;
          }
        }
        result.push(`${hashes} ${rawHeadingText}`);
        continue;
      }
    }
    result.push(line);
  }

  return result.join('\n');
}

export function buildCanonicalGraphSchema(params: {
  pathname: string;
  title: string;
  description: string;
  canonical: string;
  ogImage: string;
  ogType?: string;
  breadcrumbs?: BreadcrumbItem[];
  articleMeta?: {
    publishedTime?: string;
    modifiedTime?: string;
    author?: string;
    section?: string;
    tags?: string[];
  };
  extraSchema?: any;
  faqs?: { question: string; answer: string }[];
}): Record<string, any> {
  // If extraSchema is already a complete @graph object, return it directly
  if (
    params.extraSchema &&
    typeof params.extraSchema === 'object' &&
    Array.isArray(params.extraSchema['@graph'])
  ) {
    return params.extraSchema;
  }

  const cleanHeadingTitle = params.title.replace(/\s*\|\s*AbuQitmirLabs.*$/i, '').trim();
  const concisePageTitle = formatConciseSeoTitle(params.title);
  const conciseHeadline = formatConciseSeoTitle(cleanHeadingTitle);
  const breadcrumbItems =
    params.breadcrumbs && params.breadcrumbs.length > 0
      ? params.breadcrumbs.map((b, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: b.name,
          item: b.url || (b.to ? `${SITE_ORIGIN}${b.to}` : params.canonical),
        }))
      : [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: `${SITE_ORIGIN}/`,
          },
          ...(params.pathname !== '/'
            ? [
                {
                  '@type': 'ListItem',
                  position: 2,
                  name: conciseHeadline.replace(/\s*\|\s*AbuQitmirLabs.*$/i, '').trim(),
                  item: params.canonical,
                },
              ]
            : []),
        ];

  const graphNodes: Record<string, any>[] = [
    {
      '@type': 'Organization',
      '@id': `${SITE_ORIGIN}/#organization`,
      name: 'AbuQitmirLabs',
      url: `${SITE_ORIGIN}/`,
      logo: DEFAULT_OG_IMAGE,
      sameAs: [
        'https://www.linkedin.com/in/abu-qitmir-697423390/',
        'https://www.facebook.com/profile.php?id=61583768706452',
        'https://www.instagram.com/abuqitmirshirazalmadani/',
        'https://x.com/AbuQitmir',
        'https://www.youtube.com/@AbuQitmir',
      ],
    },
    {
      '@type': 'LocalBusiness',
      '@id': `${SITE_ORIGIN}/#localbusiness`,
      name: 'AbuQitmirLabs',
      url: `${SITE_ORIGIN}/`,
      image: DEFAULT_OG_IMAGE,
      telephone: '+923233260859',
      email: 'hello@abuqitmirlabs.tech',
      priceRange: '$$',
      address: {
        '@type': 'PostalAddress',
        streetAddress: '8/15, 37-A/3, Shah Khalid Colony, Sector 37-A, Landhi Town',
        addressLocality: 'Karachi',
        addressRegion: 'Sindh',
        postalCode: '75160',
        addressCountry: 'PK',
      },
      geo: {
        '@type': 'GeoCoordinates',
        latitude: 24.842691448838718,
        longitude: 67.1862014846566,
      },
      openingHoursSpecification: [
        {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
          opens: '10:00',
          closes: '20:00',
        },
      ],
      areaServed: {
        '@type': 'Country',
        name: 'Pakistan',
      },
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_ORIGIN}/#website`,
      url: `${SITE_ORIGIN}/`,
      name: 'AbuQitmirLabs',
      publisher: { '@id': `${SITE_ORIGIN}/#organization` },
      inLanguage: 'en-US',
    },
    {
      '@type': 'WebPage',
      '@id': `${params.canonical}#webpage`,
      url: params.canonical,
      name: concisePageTitle,
      description: params.description,
      isPartOf: { '@id': `${SITE_ORIGIN}/#website` },
      breadcrumb: { '@id': `${params.canonical}#breadcrumb` },
      inLanguage: 'en-US',
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${params.canonical}#breadcrumb`,
      itemListElement: breadcrumbItems,
    },
  ];

  if (params.ogType === 'article' || params.pathname.startsWith('/blog/')) {
    graphNodes.push({
      '@type': 'Article',
      '@id': `${params.canonical}#article`,
      headline: conciseHeadline,
      description: params.description,
      image: params.ogImage,
      author: {
        '@type': 'Person',
        name: params.articleMeta?.author || 'Abu Qitmir Mohammad Shiraz Al-Madani',
      },
      publisher: { '@id': `${SITE_ORIGIN}/#organization` },
      datePublished: params.articleMeta?.publishedTime || '2026-03-15',
      dateModified:
        params.articleMeta?.modifiedTime ||
        params.articleMeta?.publishedTime ||
        '2026-03-15',
      mainEntityOfPage: { '@id': `${params.canonical}#webpage` },
      inLanguage: 'en-US',
    });
  }

  if (Array.isArray(params.faqs) && params.faqs.length > 0) {
    graphNodes.push({
      '@type': 'FAQPage',
      '@id': `${params.canonical}#faq`,
      mainEntity: params.faqs.map((f) => ({
        '@type': 'Question',
        name: String(f.question || '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim(),
        acceptedAnswer: {
          '@type': 'Answer',
          text: String(f.answer || '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim(),
        },
      })),
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graphNodes,
  };
}


