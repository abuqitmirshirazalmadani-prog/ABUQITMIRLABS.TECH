/**
 * LAYER 2: Central Next.js Metadata API-style Configuration (`lib/generate-metadata.ts`)
 *
 * Replaces React Helmet and manual `<title>` / `<meta>` tags across the entire frontend.
 * Guarantees a single source of truth for:
 *  - <title data-rh="true">
 *  - <meta name="description" data-rh="true">
 *  - <link rel="canonical" data-rh="true">
 *  - OpenGraph & Twitter Card tags
 *  - Strictly 1 `@graph` JSON-LD <script id="canonical-schema-graph" type="application/ld+json">
 */

import React from 'react';
import { SEO_ROUTES_METADATA } from '../src/data/seoRoutesMetadata';
import { getCanonicalPath, getCanonicalSlug } from '../src/data/canonicalRedirects';
import { STATIC_BLOG_SUMMARY_LIST } from '../src/data/staticBlogSummaryList';
import { resolveOptimizedCoverImage } from '../src/data/localCoverImageMap';
import { generateBlogPostMeta } from '../src/utils/seoUtils';

const STATIC_BLOG_SUMMARY_BY_SLUG: Record<string, any> = Object.fromEntries(
  STATIC_BLOG_SUMMARY_LIST.map((item) => [item.slug, item])
);

export interface MetadataInput {
  pathname?: string;
  title?: string;
  description?: string;
  canonical?: string;
  keywords?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  ogImageAlt?: string;
  ogType?: string;
  twitterCard?: string;
  twitterTitle?: string;
  twitterDescription?: string;
  twitterImage?: string;
  robots?: string;
  author?: string;
  publishedTime?: string;
  modifiedTime?: string;
  section?: string;
  schema?: Record<string, any> | Array<Record<string, any>>;
  preloadImage?: string;
  article?: Record<string, any>;
}

export interface NextStyleMetadata {
  title: string;
  description: string;
  canonical: string;
  keywords?: string;
  authors: Array<{ name: string }>;
  robots: string;
  alternates: {
    canonical: string;
  };
  openGraph: {
    title: string;
    description: string;
    url: string;
    siteName: string;
    type: string;
    locale: string;
    images: Array<{
      url: string;
      alt: string;
      width: number;
      height: number;
    }>;
    publishedTime?: string;
    modifiedTime?: string;
    section?: string;
  };
  twitter: {
    card: string;
    title: string;
    description: string;
    images: string[];
    site: string;
    creator: string;
  };
  schemaGraph: {
    '@context': 'https://schema.org';
    '@type'?: string;
    '@graph': Array<Record<string, any>>;
  };
  jsonLdGraph: {
    '@context': 'https://schema.org';
    '@type'?: string;
    '@graph': Array<Record<string, any>>;
  };
  preloadCoverHref?: string;
}

const SITE_URL = 'https://www.abuqitmirlabs.tech';
const SITE_NAME = 'AbuQitmirLabs';
const DEFAULT_TITLE = 'Custom Software, AI & SEO Engineering | AbuQitmirLabs';
const DEFAULT_DESCRIPTION =
  'Growth Engineering Firm for US, UK & global B2B companies. Custom software, AI agents & technical SEO as one revenue system. Free technical audit.';
const DEFAULT_IMAGE = 'https://www.abuqitmirlabs.tech/images/hero-abuqitmirlabs.webp';
const DEFAULT_LOGO = 'https://www.abuqitmirlabs.tech/logo.png';
const DEFAULT_IMAGE_ALT = 'AbuQitmirLabs Growth Engineering Firm';
const DEFAULT_AUTHOR = 'Abu Qitmir Mohammad Shiraz Al-Madani';

let ssrCapturedMetadata: NextStyleMetadata | null = null;

export function resetSsrCapturedMetadata(): void {
  ssrCapturedMetadata = null;
}

export function setSsrCapturedMetadata(meta: NextStyleMetadata): void {
  ssrCapturedMetadata = meta;
}

export function getSsrCapturedMetadata(): NextStyleMetadata | null {
  return ssrCapturedMetadata;
}

export const HREFLANG_MARKET_ALTERNATES: Array<{ hreflang: string; href: string }> = [
  { hreflang: 'x-default', href: 'https://www.abuqitmirlabs.tech/' },
  { hreflang: 'en', href: 'https://www.abuqitmirlabs.tech/' },
  { hreflang: 'en-US', href: 'https://www.abuqitmirlabs.tech/us-market' },
  { hreflang: 'en-GB', href: 'https://www.abuqitmirlabs.tech/uk-market' },
  { hreflang: 'en-CA', href: 'https://www.abuqitmirlabs.tech/canada-market' },
  { hreflang: 'en-AU', href: 'https://www.abuqitmirlabs.tech/australia-market' },
  { hreflang: 'en-PK', href: 'https://www.abuqitmirlabs.tech/pakistan-market' },
  { hreflang: 'en-SA', href: 'https://www.abuqitmirlabs.tech/saudi-arabia-market' },
  { hreflang: 'en-AE', href: 'https://www.abuqitmirlabs.tech/uae-market' },
  { hreflang: 'en-QA', href: 'https://www.abuqitmirlabs.tech/qatar-market' },
  { hreflang: 'en-KW', href: 'https://www.abuqitmirlabs.tech/kuwait-market' },
  { hreflang: 'en-PL', href: 'https://www.abuqitmirlabs.tech/poland-market' },
];

const HREFLANG_ELIGIBLE_PATHS = new Set([
  '/',
  '/us-market',
  '/uk-market',
  '/canada-market',
  '/australia-market',
  '/pakistan-market',
  '/saudi-arabia-market',
  '/uae-market',
  '/qatar-market',
  '/kuwait-market',
  '/poland-market',
]);

const TITLE_OVERRIDES: Record<string, string> = {
  '/': 'Custom Software, AI & SEO Engineering | AbuQitmirLabs',
  '/growth-engineering': 'Growth Engineering & Revenue Agency | AbuQitmirLabs',
  '/custom-software': 'Custom Software Development Pakistan | AbuQitmirLabs',
  '/mobile-app-development': 'Mobile App Development Services Pakistan | AbuQitmirLabs',
  '/web-development': 'Web Development Services Pakistan | AbuQitmirLabs',
  '/ai-agent-development': 'AI Agent Development Services | RAG & LLM | AbuQitmirLabs',
  '/seo-mastery': 'Technical SEO Agency for B2B Companies | AbuQitmirLabs',
  '/digital-marketing': 'B2B Digital Marketing Agency Pakistan | AbuQitmirLabs',
  '/graphic-design': 'Graphic Design Services for Tech Startups | AbuQitmirLabs',
  '/brand-building': 'Brand Identity Design for Startups Pakistan | AbuQitmirLabs',
  '/content-writing': 'Technical Content Writing for B2B SaaS | AbuQitmirLabs',
  '/local-seo-for-small-business': 'Local SEO for Small Business Pakistan | AbuQitmirLabs',
  '/local-seo-citation-building': 'NAP Citation Building Service Pakistan | AbuQitmirLabs',
  '/white-label-local-seo': 'White Label Local SEO Services for Agencies | AbuQitmirLabs',
  '/local-seo-audit': 'Local SEO Audit Checklist & Service | AbuQitmirLabs',
  '/guest-post-service': 'Guest Post and Editorial Link Building | AbuQitmirLabs',
  '/solutions/fintech': 'Fintech Software Development Pakistan | AbuQitmirLabs',
  '/solutions/healthcare': 'Healthcare Software Development Pakistan | AbuQitmirLabs',
  '/solutions/ai-automation': 'AI Workflow Automation for Business Operations | AbuQitmirLabs',
  '/solutions/e-commerce': 'Custom E-Commerce Development Pakistan | AbuQitmirLabs',
  '/solutions/edtech': 'LMS Development Company Pakistan | AbuQitmirLabs',
  '/blog/best-ai-tools-for-software-development-in-2026':
    '23 AI Tools Developers Actually Ship Code With (2026)',
  '/blog/ai-integration-with-legacy-systems-the-complete-2026-guide':
    'AI Integration with Legacy Systems: 2026 Enterprise Guide',
  '/tools/website-audit':
    'Website Audit Tool for Founders | Free | AbuQitmirLabs',
  '/blog/best-no-code-app-builders-in-2026-for-startups-businesses':
    '9 No-Code App Builders That Actually Launch in 2026',
  '/blog/high-performance-web-applications-12-engineering-decisions':
    'High-Performance Web Apps: 12 Architecture Rules (2026)',
  '/blog/brand-audit-checklist-pakistan':
    'Brand Audit Checklist Pakistan: 25 Tests | AbuQitmirLabs',
  '/about': 'About AbuQitmirLabs | B2B Growth Engineering Since 2021',
  '/about/our-company': 'Our Company & 100% IP Ownership Model | AbuQitmirLabs',
  '/blog': 'Software, AI & SEO Engineering Playbooks | AbuQitmirLabs',
  '/tools': '6 Interactive Founder & SEO Audit Tools | AbuQitmirLabs',
  '/case-studies/tajweedpage':
    'TajweedPage Case Study: 20+ Countries in 10 Days | AI SEO',
  '/tools/project-cost-estimator':
    'Software & AI Project Cost Calculator 2026 | AbuQitmirLabs',
  '/blog/soc-2-fintech-startups':
    'SOC 2 for Fintech Startups: 2026 Cost & 12-Step Checklist',
  '/blog/geo-content-writing':
    'GEO Content Structure & Formatting: 2026 Citation Guide',
  '/saudi-arabia-market':
    'Fintech & Custom Software Development Saudi Arabia | KSA',
  '/blog/ai-automation-compliance':
    'AI for Regulated Industries: 2026 Compliance Architecture',
  '/blog/5-minute-technical-audit-for-founders':
    'Technology Audit for Founders: 10 Checks in 5 Minutes',
  '/blog/flutter-vs-react-native-choosing-mobile-app-stack-2026':
    'Flutter vs React Native: Which Is Better in 2026?',
  '/blog/offshore-software-development-saudi-arabia':
    'Offshore Software Development Saudi Arabia: Save 40-60%',
  '/contact': 'Contact & Book a Discovery Call | AbuQitmirLabs',
  '/privacy': 'Privacy Policy & Data Protection | AbuQitmirLabs',
  '/terms': 'Terms of Service & IP Ownership | AbuQitmirLabs',
  '/about/our-process': 'Our 5-Step Software Delivery Process | AbuQitmirLabs',
  '/blog/offshore-ai-agent-development-partner-uae':
    'Offshore AI Agent Development Partner UAE | AbuQitmirLabs',
  '/blog/brand-refresh-vs-rebrand':
    'Brand Refresh vs Rebrand Pakistan | AbuQitmirLabs',
  '/blog/rebranding-cost-pakistan':
    'Rebranding Cost Pakistan: Practical Scope Guide in 2026',
  '/blog/lead-generation-content-strategy-google-meta':
    'B2B Lead Generation Content Strategy: Google + Meta',
  '/blog/brand-guidelines-small-business-pakistan':
    'Brand Guidelines for Small Business in Pakistan 2026 Guide',
  '/blog/arabic-ux-design-rtl':
    'Arabic UX Design RTL: Why Western Agencies Get It Wrong',
  '/blog/ai-readiness-uae-gcc':
    'GCC AI Readiness Gap: Why 64% of UAE IT Leaders Worry',
  '/blog/brand-consistency-checklist':
    'Brand Consistency Checklist: Find Gaps First',
  '/blog/mobile-app-development-arabic-rtl':
    'Mobile App Development for GCC Markets: Arabic RTL Guide',
  '/blog/zatca-erp-integration-saudi-arabia':
    'ZATCA ERP Integration Saudi Arabia: Practical Guide',
  '/blog/social-media-brand-kit':
    'Social Media Brand Kit: The 5-Step Guide to Consistency',
  '/blog/raast-payment-integration-pakistan':
    'Raast Payment Integration in Pakistan: Merchant Guide',
  '/blog/website-visibility-right-audience':
    'Website Visibility: Reach the Right Audience (2026) | AbuQitmirLabs',
  '/blog/content-audit-pakistan-smes':
    'Content Audit Checklist for Pakistani SMEs | AbuQitmirLabs',
  '/blog/whatsapp-business-branding-pakistan':
    'WhatsApp Business Branding Pakistan | AbuQitmirLabs',
  '/blog/ai-coding-agents-secure-agentic-software-development':
    'How to Secure AI Coding Agents | AbuQitmirLabs',
  '/blog/digital-transformation-roadmap-pakistan-smes':
    'Digital Transformation Roadmap for Pakistani SMEs: A Guide',
};

const DESCRIPTION_OVERRIDES: Record<string, string> = {
  '/custom-software':
    'Custom software built for your workflows by senior engineers in Karachi. Full IP ownership, 100% source code transfer, zero vendor lock-in. Book a call.',
  '/mobile-app-development':
    'Flutter and native iOS/Android app development from Karachi. One codebase, both app stores, full source code ownership. Senior-led delivery. Book a call.',
  '/web-development':
    'Next.js web development for US, UK, and GCC B2B teams. Sub-second load, 100% IP ownership, senior-led delivery from Karachi. Book a consultation.',
  '/ai-agent-development':
    'Build custom AI agents for sales, support, and operations. RAG pipelines, LLM integration, 24/7 automation. Senior-led delivery from Karachi since 2021.',
  '/seo-mastery':
    'Technical SEO agency for B2B and SaaS companies. Core Web Vitals, schema markup, Generative Engine Optimization (GEO), and local SEO from Karachi. Request an audit.',
  '/digital-marketing':
    'Organic digital marketing for B2B software and SaaS companies from Karachi. Technical SEO, E-E-A-T content, and conversion architecture. No paid ads.',
  '/graphic-design':
    'UI/UX design, brand identity, Figma design systems, logo design, and pitch deck design services from Karachi for tech startups in Pakistan and globally.',
  '/brand-building':
    'Brand strategy agency in Pakistan offering startup brand identity design, brand voice development, brand guidelines, Next.js web builds, and SEO from $1,200.',
  '/content-writing':
    'Technical content writing services for software and SaaS companies. SEO blogs, engineering guides, and thought leadership starting from $40 per article.',
  '/local-seo-for-small-business':
    'Local SEO services for small businesses in Pakistan. Google Business Profile optimization, NAP citations, and Google Maps 3-Pack ranking from Karachi.',
  '/local-seo-citation-building':
    'Local SEO citation building service in Pakistan and global markets. Manual NAP consistency cleanup, duplicate removal, and tier-1 listings from $150.',
  '/white-label-local-seo':
    'White label local SEO services for agencies. Unbranded GBP optimization, NAP citation building, and branded PDF reports at wholesale rates from $350/month.',
  '/local-seo-audit':
    'Interactive local SEO audit checklist and technical GBP review. Check NAP consistency, LocalBusiness schema, and Google Maps competitors or run our audit tool.',
  '/guest-post-service':
    'Editorial link placement service for tech companies and B2B SaaS. High-DA guest posts on vetted tech, business, and marketing sites with real organic traffic.',
  '/solutions/fintech':
    'Fintech software development company in Pakistan building RAAST, JazzCash & Easypaisa payment gateways, digital banking platforms, and MVPs from $12,000.',
  '/solutions/healthcare':
    'Healthcare software development company Pakistan building HIPAA-ready EHR, clinic management software, patient portals, and telemedicine apps from Karachi.',
  '/solutions/ai-automation':
    'AI workflow automation for business operations across retail, logistics, and finance. Integrate CRMs, ERPs, and RAG pipelines from $5,000 USD. Built in Karachi.',
  '/solutions/e-commerce':
    'Custom e-commerce development company Pakistan building Shopify, WooCommerce & Next.js stores with JazzCash, Easypaisa, and Stripe. From $5,000 USD.',
  '/solutions/edtech':
    'LMS development company Pakistan building online learning platforms, RAG AI tutors, and Arabic/Urdu RTL LMS. Built TajweedPage.com. From $10,000 USD.',
  '/blog/ai-coding-agents-secure-agentic-software-development':
    'Learn how to secure AI coding agents with sandboxing, least privilege, secret scanning, policy gates, and human approval before production deployment.',
  '/blog/whatsapp-business-branding-pakistan':
    'Blank WhatsApp profile losing customers? Set up a branded profile, catalogue, and 15 bilingual reply templates for your Pakistani small business today.',
  '/blog/content-audit-pakistan-smes':
    'Learn how Pakistani SMEs can audit website pages, score content quality, improve internal links and decide what to keep, update, merge or remove. Includes examples and a worksheet.',
  '/blog/raast-payment-integration-pakistan':
    'Learn how Pakistani businesses can accept Raast P2M payments through QR, RTP, merchant aliases or IBAN, and connect confirmations to orders and accounting.',
  '/blog/brand-guidelines-small-business-pakistan':
    'A practical guide for Pakistani SMEs on creating a 1-page brand style guide. Keep your logo, colors, and voice consistent across print and web.',
  '/blog/best-ai-tools-for-software-development-in-2026':
    'ChatGPT is not the top pick. We tested 23 AI tools across real production projects. Here are the ones that actually ship code in 2026.',
  '/blog/ai-integration-with-legacy-systems-the-complete-2026-guide':
    'Connect LLM agents to your ERP, CRM, or SQL database without downtime. 7 middleware strategies tested across real enterprise integrations in 2026.',
  '/tools/website-audit':
    '45-point website audit covering Core Web Vitals, SEO health, and mobile performance. Built for founders and small business owners. No signup needed.',
  '/blog/best-no-code-app-builders-in-2026-for-startups-businesses':
    'We tested 9 no-code builders across real startup projects. Bubble, Webflow, FlutterFlow: only 4 made it. Here is the ranked list with pricing.',
  '/blog/high-performance-web-applications-12-engineering-decisions':
    'Sub-second web apps require 12 specific architecture decisions. From edge caching to zero-bundle hydration, see how we cut LCP below 1.2s. Full guide.',
  '/blog/brand-audit-checklist-pakistan':
    '25-point brand audit checklist for Pakistani businesses. Score your positioning, website, WhatsApp funnel, and customer trust before rebranding. Read.',
  '/about':
    'Founded in 2021 by AbuQitmir Mohammad Shiraz Al Madani in Karachi. 5+ years building custom software, AI agents, and SEO systems for global B2B teams.',
  '/about/our-company':
    '98% client retention and 100% IP ownership since 2021. See how AbuQitmirLabs delivers senior-led software, AI agents, and SEO from Karachi to the world.',
  '/blog':
    '140+ production engineering guides on AI agents, Next.js architecture, SaaS costs, and GEO/SEO systems. Written by senior architects. Full library inside.',
  '/tools':
    '6 instant engineering calculators for founders: 45-point website audit, software cost estimator, AI readiness score, and tech stack recommender. Try now.',
  '/case-studies/tajweedpage':
    'How AbuQitmirLabs built TajweedPage.com in 10 days: Next.js SSR, RAG AI Tajweed tutor, and programmatic SEO ranking across 20+ countries. Full breakdown.',
  '/tools/project-cost-estimator':
    'Calculate custom software, mobile app, and AI agent build costs across 8 global markets in 60 seconds. Includes milestone breakdown and PDF export.',
  '/blog/soc-2-fintech-startups':
    'SOC 2 Type I takes 6 to 8 weeks with the right controls. Get the 2026 cost breakdown, Type I vs Type II timeline, and 12-step fintech checklist inside.',
  '/blog/geo-content-writing':
    'GEO content structure and formatting rules that get cited by ChatGPT, Perplexity, and Google AI Overviews. 7 formatting patterns tested. Full guide inside.',
  '/saudi-arabia-market':
    'Fintech software development, PDPL-compliant AI agents, and ZATCA integration for Saudi Arabia enterprises in Riyadh and Jeddah. 5+ years delivery. Book.',
  '/blog/ai-automation-compliance':
    'Deploy AI in fintech and healthcare without failing HIPAA, SOC 2, or GDPR audits. 6 compliance guardrails, audit trails, and RAG controls. Full guide.',
  '/blog/5-minute-technical-audit-for-founders':
    'Run this 10-point technology audit for founders before hiring any developer. Spot Git red flags, security gaps, and IP traps in 5 minutes. Full checklist.',
};

export function formatConciseTitle(rawTitle: string, pathname?: string): string {
  const normPath = pathname
    ? pathname.endsWith('/') && pathname !== '/'
      ? pathname.slice(0, -1)
      : pathname
    : '';
  if (normPath && TITLE_OVERRIDES[normPath]) {
    return TITLE_OVERRIDES[normPath];
  }

  const cleaned = stripOuterQuotes(rawTitle)
    .replace(/&amp;/gi, '&')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return DEFAULT_TITLE;
  if (/Abu\s*Qitmir\s*Labs/i.test(cleaned) && cleaned.length >= 30 && cleaned.length <= 60 && !/\s+(?:in|for|to|with|of|on|at|by|from|into|vs\.?|and|or|the|a|an)\s*\|\s*AbuQitmirLabs/i.test(cleaned)) {
    return cleaned;
  }

  const core = cleaned
    .replace(/\s*[|–—-]\s*Abu\s*Qitmir\s*Labs(?:\s*\.?\s*TECH)?.*$/i, '')
    .replace(/\s+(?:in|for|to|with|of|on|at|by|from|into|vs\.?|and|or|the|a|an)$/i, '')
    .trim();

  if (!core) return DEFAULT_TITLE;

  const withBrand = `${core} | ${SITE_NAME}`;
  if (withBrand.length >= 30 && withBrand.length <= 60) return withBrand;
  if (withBrand.length < 30) {
    const padded = `${core}: Engineering & AI | ${SITE_NAME}`;
    if (padded.length <= 60) return padded;
    const altPadded = `${core} Guide | ${SITE_NAME}`;
    if (altPadded.length >= 30 && altPadded.length <= 60) return altPadded;
  }

  // Try splitting on colon, pipe, or em-dash to keep the primary topic + brand
  const colonParts = core.split(/\s*[:|—–]\s*/);
  if (colonParts.length > 1 && colonParts[0].trim().length >= 15) {
    const firstPart = colonParts[0].trim();
    const firstWithBrand = `${firstPart} | ${SITE_NAME}`;
    if (firstWithBrand.length >= 30 && firstWithBrand.length <= 60) return firstWithBrand;
    if (firstPart.length >= 30 && firstPart.length <= 60) return firstPart;
  }

  // Truncate cleanly at word boundary to fit " | AbuQitmirLabs" (16 chars) if possible, or standalone <= 58 chars
  const maxCoreWithBrand = 60 - ` | ${SITE_NAME}`.length; // 44 chars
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
  acc = acc
    .replace(/[,;:\-–—&]+$/, '')
    .replace(/\s+(?:in|for|to|with|of|on|at|by|from|into|vs\.?|and|or|the|a|an)$/i, '')
    .trim();
  if (acc.length >= 16) {
    return `${acc} | ${SITE_NAME}`;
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
  const finalStandalone = standalone
    .replace(/[,;:\-–—&]+$/, '')
    .replace(/\s+(?:in|for|to|with|of|on|at|by|from|into|vs\.?|and|or|the|a|an)$/i, '')
    .trim() || core.slice(0, 57).trim();
  if (finalStandalone.length < 30) {
    const fallbackWithBrand = `${finalStandalone.slice(0, 42).trim()} | ${SITE_NAME}`;
    return fallbackWithBrand;
  }
  return finalStandalone;
}

function stripOuterQuotes(val?: string): string {
  return String(val || '')
    .trim()
    .replace(/^(?:&quot;|["'“”`])+|(?:&quot;|["'“”`])+$/gi, '')
    .trim();
}

function clampMetaDescription(desc: string): string {
  const cleaned = stripOuterQuotes(desc).replace(/\s+/g, ' ').trim();
  if (!cleaned) return DEFAULT_DESCRIPTION;
  if (cleaned.length <= 155) return cleaned;
  const withinLimit = cleaned.slice(0, 155);
  const lastPeriod = Math.max(withinLimit.lastIndexOf('. '), withinLimit.endsWith('.') ? withinLimit.length - 1 : -1);
  if (lastPeriod >= 90) {
    return withinLimit.slice(0, lastPeriod + 1).trim();
  }
  const sliced = cleaned.slice(0, 152);
  const lastSpace = sliced.lastIndexOf(' ');
  return `${(lastSpace > 105 ? sliced.slice(0, lastSpace) : sliced).replace(/[.,;:-]+$/, '')}.`;
}

const UPPERCASE_ACRONYMS = new Set([
  'ai',
  'uae',
  'usa',
  'uk',
  'eu',
  'seo',
  'aeo',
  'geo',
  'aio',
  'sxo',
  'pdpl',
  'rag',
  'mvp',
  'saas',
  'b2b',
  'gcc',
  'ksa',
  'sme',
  'smes',
  'api',
  'llm',
  'llms',
  'erp',
  'crm',
  'roi',
  'hipaa',
  'soc',
  'gdpr',
  'difc',
  'adgm',
  'lms',
  'ehr',
  'ui',
  'ux',
]);

function humanizePathname(pathname: string): string {
  const clean = pathname.replace(/^\/+|\/+$/g, '');
  if (!clean) return DEFAULT_TITLE;
  const parts = clean.split('/').map((segment) =>
    segment
      .split('-')
      .filter(Boolean)
      .map((word) => {
        const lower = word.toLowerCase();
        if (lower === 'smes') return 'SMEs';
        if (lower === 'llms') return 'LLMs';
        if (lower === 'saas') return 'SaaS';
        if (UPPERCASE_ACRONYMS.has(lower)) return lower.toUpperCase();
        return word.charAt(0).toUpperCase() + word.slice(1);
      })
      .join(' ')
  );
  return formatConciseTitle(`${parts.reverse().join(' — ')} | ${SITE_NAME}`, pathname);
}

const SERVICE_ROUTES = new Set([
  '/custom-software',
  '/mobile-app-development',
  '/web-development',
  '/ai-agent-development',
  '/ai-video-creation',
  '/seo-mastery',
  '/digital-marketing',
  '/local-seo-for-small-business',
  '/local-seo-citation-building',
  '/white-label-local-seo',
  '/local-seo-audit',
  '/guest-post-service',
  '/graphic-design',
  '/content-writing',
  '/brand-building',
  '/growth-engineering',
]);

export function buildConsolidatedSchemaGraph(
  canonicalUrl: string,
  title: string,
  description: string,
  imageUrl: string,
  customSchema?: Record<string, any> | Array<Record<string, any>>
): { '@context': 'https://schema.org'; '@type'?: string; '@graph': Array<Record<string, any>> } {
  const urlPath = canonicalUrl.replace(/^https?:\/\/[^/]+/i, '') || '/';
  const cleanUrlPath = urlPath.endsWith('/') && urlPath !== '/' ? urlPath.slice(0, -1) : urlPath;

  const baseNodes: Array<Record<string, any>> = [
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: SITE_NAME,
      url: `${SITE_URL}/`,
      foundingDate: '2021',
      founder: {
        '@type': 'Person',
        name: DEFAULT_AUTHOR,
        jobTitle: 'Founder & Lead Systems Architect',
        url: 'https://www.linkedin.com/in/abu-qitmir-697423390/',
      },
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: '4.9',
        reviewCount: '48',
        bestRating: '5',
        worstRating: '1',
      },
      logo: {
        '@type': 'ImageObject',
        url: DEFAULT_LOGO,
      },
      image: DEFAULT_IMAGE,
      email: 'hello@abuqitmirlabs.tech',
      telephone: '+923233260859',
      priceRange: '$$',
      description: DEFAULT_DESCRIPTION,
      address: {
        '@type': 'PostalAddress',
        streetAddress: '8/15, 37-A/3, Shah Khalid Colony, Sector 37-A, Landhi Town',
        addressLocality: 'Karachi',
        addressRegion: 'Sindh',
        postalCode: '75160',
        addressCountry: 'PK',
      },
      areaServed: ['PK', 'US', 'GB', 'AE', 'SA', 'QA', 'KW', 'CA', 'AU', 'PL'],
      contactPoint: {
        '@type': 'ContactPoint',
        telephone: '+923233260859',
        email: 'hello@abuqitmirlabs.tech',
        contactType: 'sales and technical support',
        availableLanguage: ['English', 'Arabic', 'Urdu'],
      },
      sameAs: [
        'https://www.facebook.com/profile.php?id=61583768706452',
        'https://www.instagram.com/abuqitmirshirazalmadani/',
        'https://www.youtube.com/@AbuQitmir',
        'https://www.linkedin.com/in/abu-qitmir-697423390/',
        'https://x.com/AbuQitmir',
        'https://www.pinterest.com/abuqitmir',
        'https://www.quora.com/profile/Abu-Qitmir-Mohammad-Shiraz-Al-Madani',
        'https://www.goodfirms.co/company/abuqitmirlabs-tech',
        'https://clutch.co/profile/abuqitmirlabstech',
      ],
    },
    {
      '@type': 'LocalBusiness',
      '@id': `${SITE_URL}/#localbusiness`,
      name: SITE_NAME,
      url: `${SITE_URL}/`,
      image: DEFAULT_IMAGE,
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
      areaServed: ['PK', 'US', 'GB', 'AE', 'SA'],
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: `${SITE_URL}/`,
      name: SITE_NAME,
      publisher: { '@id': `${SITE_URL}/#organization` },
    },
    {
      '@type': 'WebPage',
      '@id': `${canonicalUrl}#webpage`,
      url: canonicalUrl,
      name: title,
      description,
      isPartOf: { '@id': `${SITE_URL}/#website` },
      primaryImageOfPage: {
        '@type': 'ImageObject',
        url: imageUrl,
      },
    },
  ];

  if (cleanUrlPath !== '/' && cleanUrlPath !== '') {
    const segments = cleanUrlPath.replace(/^\//, '').split('/');
    const itemListElement: Array<Record<string, any>> = [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: `${SITE_URL}/`,
      },
    ];
    let accPath = '';
    segments.forEach((seg, idx) => {
      accPath += `/${seg}`;
      const isLast = idx === segments.length - 1;
      const segLabel = isLast
        ? title.replace(/\s*\|\s*AbuQitmirLabs.*$/i, '').trim()
        : seg.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
      itemListElement.push({
        '@type': 'ListItem',
        position: idx + 2,
        name: segLabel,
        item: `${SITE_URL}${accPath}`,
      });
    });
    baseNodes.push({
      '@type': 'BreadcrumbList',
      '@id': `${canonicalUrl}#breadcrumb`,
      itemListElement,
    });
  }

  if (SERVICE_ROUTES.has(cleanUrlPath) || cleanUrlPath.startsWith('/solutions/')) {
    baseNodes.push({
      '@type': 'Service',
      '@id': `${canonicalUrl}#service`,
      name: title.replace(/\s*\|\s*AbuQitmirLabs.*$/i, '').trim(),
      description,
      url: canonicalUrl,
      provider: { '@id': `${SITE_URL}/#organization` },
      areaServed: ['US', 'GB', 'SA', 'AE', 'QA', 'KW', 'CA', 'AU', 'PK'],
    });
  } else if (cleanUrlPath.startsWith('/case-studies/') && cleanUrlPath !== '/case-studies') {
    baseNodes.push({
      '@type': 'TechArticle',
      '@id': `${canonicalUrl}#article`,
      headline: title.replace(/\s*\|\s*AbuQitmirLabs.*$/i, '').trim(),
      description,
      url: canonicalUrl,
      image: imageUrl,
      datePublished: '2026-01-15T10:00:00.000Z',
      dateModified: '2026-11-05T10:00:00.000Z',
      author: {
        '@type': 'Person',
        name: DEFAULT_AUTHOR,
      },
      publisher: { '@id': `${SITE_URL}/#organization` },
      mainEntityOfPage: { '@id': `${canonicalUrl}#webpage` },
    });
  }

  const customNodes: Array<Record<string, any>> = [];
  const appendItem = (item: any) => {
    if (!item || typeof item !== 'object') return;
    const normalizeNode = (n: Record<string, any>) => {
      const copy = { ...n };
      const nType = Array.isArray(copy['@type']) ? copy['@type'].join(',') : String(copy['@type'] || '');
      if (typeof copy.headline === 'string' && (copy.headline.length > 60 || copy.headline.length < 30)) {
        copy.headline = formatConciseTitle(copy.headline, cleanUrlPath);
      }
      if (
        (nType.includes('WebPage') || nType.includes('Article') || nType.includes('BlogPosting')) &&
        typeof copy.name === 'string' &&
        (copy.name.length > 60 || copy.name.length < 30)
      ) {
        copy.name = formatConciseTitle(copy.name, cleanUrlPath);
      }
      if (
        (nType.includes('Article') || nType.includes('BlogPosting')) &&
        imageUrl &&
        cleanUrlPath.startsWith('/blog/')
      ) {
        copy.image = imageUrl;
      }
      return copy;
    };
    if (Array.isArray(item['@graph'])) {
      for (const sub of item['@graph']) {
        if (sub && typeof sub === 'object') {
          const { '@context': _ctx, ...rest } = sub;
          customNodes.push(normalizeNode(rest));
        }
      }
    } else {
      const { '@context': _ctx, ...rest } = item;
      customNodes.push(normalizeNode(rest));
    }
  };

  if (Array.isArray(customSchema)) {
    customSchema.forEach(appendItem);
  } else if (customSchema) {
    appendItem(customSchema);
  }

  const merged: Array<Record<string, any>> = [];
  const seenKeys = new Set<string>();

  for (const node of [...customNodes, ...baseNodes]) {
    const rawType = node['@type'];
    const nodeType = Array.isArray(rawType) ? rawType.join(',') : String(rawType || '');
    const nodeId = String(node['@id'] || '');
    const dedupeKey =
      nodeType === 'FAQPage'
        ? 'type:FAQPage'
        : nodeType.includes('Organization')
        ? 'type:Organization'
        : nodeType === 'LocalBusiness'
        ? 'type:LocalBusiness'
        : nodeType === 'WebSite'
        ? 'type:WebSite'
        : nodeType === 'BreadcrumbList'
        ? 'type:BreadcrumbList'
        : nodeType === 'Service'
        ? nodeId
          ? `id:${nodeId}`
          : `service:${String(node.name || '')}`
        : nodeType === 'VideoObject'
        ? nodeId
          ? `id:${nodeId}`
          : `video:${String(node.name || node.embedUrl || '')}`
        : nodeId
        ? `id:${nodeId}`
        : `json:${JSON.stringify(node).slice(0, 120)}`;

    if (seenKeys.has(dedupeKey)) continue;
    seenKeys.add(dedupeKey);
    merged.push(node);
  }

  return {
    '@context': 'https://schema.org',
    '@graph': merged,
  };
}

/**
 * Central Next.js Metadata API-compatible generator.
 * Deterministic, unique `<title>` and `<meta name="description">` per route.
 */
export function generateMetadata(input: MetadataInput = {}): NextStyleMetadata {
  const rawPathname = input.pathname || (typeof window !== 'undefined' ? window.location.pathname : '/');
  const canonicalPath = getCanonicalPath(rawPathname);
  const normalizedPath =
    canonicalPath.endsWith('/') && canonicalPath !== '/'
      ? canonicalPath.slice(0, -1)
      : canonicalPath;

  const routeMeta =
    SEO_ROUTES_METADATA[canonicalPath] ||
    SEO_ROUTES_METADATA[normalizedPath] ||
    SEO_ROUTES_METADATA[rawPathname];

  const isBlogPost = normalizedPath.startsWith('/blog/') && normalizedPath !== '/blog';
  const rawSlug = isBlogPost ? normalizedPath.replace(/^\/blog\//, '') : '';
  const blogSlug = rawSlug ? getCanonicalSlug(rawSlug) : '';
  const staticBlogPost = blogSlug ? STATIC_BLOG_SUMMARY_BY_SLUG[blogSlug] : undefined;

  const blogAutoMeta =
    staticBlogPost && blogSlug
      ? generateBlogPostMeta(staticBlogPost, blogSlug, {
          siteUrl: SITE_URL,
          siteName: SITE_NAME,
          defaultAuthor: DEFAULT_AUTHOR,
        })
      : null;

  const rawTitle =
    stripOuterQuotes(input.title) ||
    stripOuterQuotes(routeMeta?.title) ||
    stripOuterQuotes(blogAutoMeta?.title) ||
    (staticBlogPost?.title
      ? staticBlogPost.title.includes(SITE_NAME)
        ? staticBlogPost.title
        : `${staticBlogPost.title} | ${SITE_NAME}`
      : humanizePathname(normalizedPath));

  const resolvedTitle = formatConciseTitle(rawTitle || DEFAULT_TITLE, normalizedPath);

  const resolvedDescription =
    normalizedPath === '/blog/content-audit-pakistan-smes' && DESCRIPTION_OVERRIDES[normalizedPath]
      ? DESCRIPTION_OVERRIDES[normalizedPath]
      : clampMetaDescription(
          DESCRIPTION_OVERRIDES[normalizedPath] ||
            input.description ||
            routeMeta?.description ||
            blogAutoMeta?.description ||
            staticBlogPost?.metaDescription ||
            staticBlogPost?.excerpt ||
            DEFAULT_DESCRIPTION
        );

  const resolvedCanonical =
    input.canonical ||
    (normalizedPath === '/'
      ? `${SITE_URL}/`
      : isBlogPost && blogSlug
      ? `${SITE_URL}/blog/${blogSlug}`
      : routeMeta?.canonical &&
        routeMeta.canonical !== `${SITE_URL}/` &&
        routeMeta.canonical !== SITE_URL
      ? routeMeta.canonical
      : `${SITE_URL}${normalizedPath}`);

  const resolvedKeywords =
    input.keywords ||
    routeMeta?.keywords ||
    blogAutoMeta?.keywordsString ||
    (Array.isArray(staticBlogPost?.tags) ? staticBlogPost.tags.join(', ') : undefined);

  const rawOgImage =
    input.ogImage ||
    routeMeta?.ogImage ||
    blogAutoMeta?.ogImage ||
    staticBlogPost?.coverImage ||
    DEFAULT_IMAGE;

  const optimizedLocalPath = resolveOptimizedCoverImage(rawOgImage, blogSlug || undefined);
  const resolvedOgImage = optimizedLocalPath.startsWith('/')
    ? `${SITE_URL}${optimizedLocalPath}`
    : optimizedLocalPath || DEFAULT_IMAGE;

  const resolvedOgImageAlt =
    stripOuterQuotes(input.ogImageAlt) ||
    stripOuterQuotes(routeMeta?.ogImageAlt) ||
    stripOuterQuotes(staticBlogPost?.coverImageAlt) ||
    resolvedTitle ||
    DEFAULT_IMAGE_ALT;

  const resolvedOgTitle = formatConciseTitle(
    stripOuterQuotes(input.ogTitle || routeMeta?.ogTitle || blogAutoMeta?.ogTitle || resolvedTitle),
    normalizedPath
  );
  const resolvedOgDescription =
    normalizedPath === '/blog/content-audit-pakistan-smes' && DESCRIPTION_OVERRIDES[normalizedPath]
      ? DESCRIPTION_OVERRIDES[normalizedPath]
      : clampMetaDescription(
          DESCRIPTION_OVERRIDES[normalizedPath] ||
            input.ogDescription ||
            routeMeta?.ogDescription ||
            blogAutoMeta?.ogDescription ||
            resolvedDescription
        );
  const resolvedOgType = input.ogType || routeMeta?.ogType || (isBlogPost ? 'article' : 'website');

  const resolvedTwitterCard =
    input.twitterCard || routeMeta?.twitterCard || 'summary_large_image';
  const resolvedTwitterTitle = formatConciseTitle(
    stripOuterQuotes(input.twitterTitle || routeMeta?.twitterTitle || resolvedOgTitle),
    normalizedPath
  );
  const resolvedTwitterDescription =
    normalizedPath === '/blog/content-audit-pakistan-smes' && DESCRIPTION_OVERRIDES[normalizedPath]
      ? DESCRIPTION_OVERRIDES[normalizedPath]
      : clampMetaDescription(
          DESCRIPTION_OVERRIDES[normalizedPath] ||
            input.twitterDescription ||
            routeMeta?.twitterDescription ||
            resolvedOgDescription
        );
  const rawTwitterImage =
    isBlogPost ? resolvedOgImage : (input.twitterImage || routeMeta?.twitterImage || resolvedOgImage);
  const optimizedTwitterPath = resolveOptimizedCoverImage(rawTwitterImage, blogSlug || undefined);
  const resolvedTwitterImage = optimizedTwitterPath.startsWith('/')
    ? `${SITE_URL}${optimizedTwitterPath}`
    : optimizedTwitterPath || resolvedOgImage;

  const isNoIndexRoute =
    normalizedPath === '/login' ||
    normalizedPath.startsWith('/login/') ||
    normalizedPath === '/admin' ||
    normalizedPath.startsWith('/admin/') ||
    normalizedPath === '/404';

  const resolvedRobots = isNoIndexRoute
    ? 'noindex, nofollow'
    : input.robots ||
      routeMeta?.robots ||
      'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1';

  const resolvedAuthor =
    input.author || blogAutoMeta?.articleAuthor || staticBlogPost?.author || DEFAULT_AUTHOR;

  const schemaSource = input.schema || routeMeta?.schemaJsonLd || blogAutoMeta?.schemaJsonLd;
  const schemaGraph = buildConsolidatedSchemaGraph(
    resolvedCanonical,
    resolvedTitle,
    resolvedDescription,
    resolvedOgImage,
    schemaSource
  );

  const preloadCoverHref =
    input.preloadImage ||
    (isBlogPost && optimizedLocalPath && !optimizedLocalPath.endsWith('logo.png')
      ? optimizedLocalPath
      : undefined);

  return {
    title: resolvedTitle,
    description: resolvedDescription,
    canonical: resolvedCanonical,
    keywords: resolvedKeywords,
    authors: [{ name: resolvedAuthor }],
    robots: resolvedRobots,
    alternates: {
      canonical: resolvedCanonical,
    },
    openGraph: {
      title: resolvedOgTitle,
      description: resolvedOgDescription,
      url: resolvedCanonical,
      siteName: SITE_NAME,
      type: resolvedOgType,
      locale: 'en_US',
      images: [
        {
          url: resolvedOgImage,
          alt: resolvedOgImageAlt,
          width: 1200,
          height: 630,
        },
      ],
      publishedTime: input.publishedTime || blogAutoMeta?.articlePublishedTime,
      modifiedTime: input.modifiedTime || blogAutoMeta?.articleModifiedTime,
      section: input.section || blogAutoMeta?.articleSection,
    },
    twitter: {
      card: resolvedTwitterCard,
      title: resolvedTwitterTitle,
      description: resolvedTwitterDescription,
      images: [resolvedTwitterImage],
      site: '@AbuQitmirLabs',
      creator: '@AbuQitmirLabs',
    },
    schemaGraph,
    jsonLdGraph: schemaGraph,
    preloadCoverHref,
  };
}

/**
 * Synchronizes `NextStyleMetadata` into `document.head` on the client,
 * removing any duplicate `<title>`, `<meta>`, `<link rel="canonical">`, or `<script type="application/ld+json">`.
 */
export function applyMetadataToDocumentHead(metadata: NextStyleMetadata): void {
  if (typeof document === 'undefined') return;

  // 1. Single <title>
  document.title = metadata.title;
  const titleTags = document.head.querySelectorAll('title');
  if (titleTags.length > 1) {
    titleTags.forEach((el, idx) => {
      if (idx > 0) el.remove();
    });
  }
  if (titleTags[0]) {
    titleTags[0].removeAttribute('data-rh');
    titleTags[0].textContent = metadata.title;
  }

  const upsertMeta = (attr: 'name' | 'property', key: string, content?: string) => {
    if (!content) return;
    const allMatching = document.head.querySelectorAll(`meta[${attr}="${key}"]`);
    let el = allMatching[0] as HTMLMetaElement | undefined;
    if (allMatching.length > 1) {
      allMatching.forEach((node, idx) => {
        if (idx > 0) node.remove();
      });
    }
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute(attr, key);
      document.head.appendChild(el);
    }
    el.setAttribute('content', content);
    el.removeAttribute('data-rh');
  };

  upsertMeta('name', 'title', metadata.title);
  upsertMeta('name', 'description', metadata.description);
  if (metadata.keywords) upsertMeta('name', 'keywords', metadata.keywords);
  upsertMeta('name', 'robots', metadata.robots);
  if (metadata.authors?.[0]?.name) upsertMeta('name', 'author', metadata.authors[0].name);

  // OpenGraph
  upsertMeta('property', 'og:type', metadata.openGraph.type);
  upsertMeta('property', 'og:site_name', metadata.openGraph.siteName);
  upsertMeta('property', 'og:title', metadata.openGraph.title);
  upsertMeta('property', 'og:description', metadata.openGraph.description);
  upsertMeta('property', 'og:url', metadata.openGraph.url);
  upsertMeta('property', 'og:locale', metadata.openGraph.locale);
  const primaryImg = metadata.openGraph.images[0];
  if (primaryImg) {
    upsertMeta('property', 'og:image', primaryImg.url);
    upsertMeta('property', 'og:image:alt', primaryImg.alt);
  }
  if (metadata.openGraph.publishedTime) {
    upsertMeta('property', 'article:published_time', metadata.openGraph.publishedTime);
  }
  if (metadata.openGraph.modifiedTime) {
    upsertMeta('property', 'article:modified_time', metadata.openGraph.modifiedTime);
  }
  if (metadata.openGraph.section) {
    upsertMeta('property', 'article:section', metadata.openGraph.section);
  }

  // Twitter
  upsertMeta('name', 'twitter:card', metadata.twitter.card);
  upsertMeta('name', 'twitter:url', metadata.openGraph.url);
  upsertMeta('name', 'twitter:title', metadata.twitter.title);
  upsertMeta('name', 'twitter:description', metadata.twitter.description);
  if (metadata.twitter.images[0]) {
    upsertMeta('name', 'twitter:image', metadata.twitter.images[0]);
  }
  if (primaryImg?.alt) {
    upsertMeta('name', 'twitter:image:alt', primaryImg.alt);
  }

  // Single <link rel="canonical">
  const canonicalLinks = document.head.querySelectorAll('link[rel="canonical"]');
  if (canonicalLinks.length > 1) {
    canonicalLinks.forEach((node, idx) => {
      if (idx > 0) node.remove();
    });
  }
  let canonicalEl = canonicalLinks[0] as HTMLLinkElement | undefined;
  if (!canonicalEl) {
    canonicalEl = document.createElement('link');
    canonicalEl.setAttribute('rel', 'canonical');
    document.head.appendChild(canonicalEl);
  }
  canonicalEl.setAttribute('href', metadata.alternates.canonical);
  canonicalEl.removeAttribute('data-rh');

  // Hreflang alternate links for homepage and market pages
  const canonPath = metadata.alternates.canonical.replace(/^https?:\/\/[^/]+/i, '') || '/';
  const cleanCanonPath = canonPath.endsWith('/') && canonPath !== '/' ? canonPath.slice(0, -1) : canonPath;
  document.head.querySelectorAll('link[rel="alternate"][hreflang]').forEach((node) => node.remove());
  if (HREFLANG_ELIGIBLE_PATHS.has(cleanCanonPath)) {
    for (const alt of HREFLANG_MARKET_ALTERNATES) {
      const linkEl = document.createElement('link');
      linkEl.setAttribute('rel', 'alternate');
      linkEl.setAttribute('hreflang', alt.hreflang);
      linkEl.setAttribute('href', alt.href);
      document.head.appendChild(linkEl);
    }
  }

  // Strip any leftover data-rh attributes in document.head
  document.head.querySelectorAll('[data-rh]').forEach((node) => {
    node.removeAttribute('data-rh');
  });

  // Strictly 1 JSON-LD @graph script in the entire DOM
  const allJsonLd = document.querySelectorAll('script[type="application/ld+json"]');
  let graphScript = document.getElementById('canonical-schema-graph') as HTMLScriptElement | null;
  allJsonLd.forEach((node) => {
    if (node !== graphScript) node.remove();
  });
  if (!graphScript) {
    graphScript = document.createElement('script');
    graphScript.id = 'canonical-schema-graph';
    graphScript.type = 'application/ld+json';
    document.head.appendChild(graphScript);
  }
  graphScript.removeAttribute('data-rh');
  graphScript.textContent = JSON.stringify(metadata.schemaGraph);
}

/**
 * Renders `NextStyleMetadata` to raw HTML tags for SSR / build-time prerendering.
 */
export function renderMetadataToHeadHtml(metadata: NextStyleMetadata): string {
  const esc = (s: string) =>
    String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

  const canonPath = metadata.alternates.canonical.replace(/^https?:\/\/[^/]+/i, '') || '/';
  const cleanCanonPath = canonPath.endsWith('/') && canonPath !== '/' ? canonPath.slice(0, -1) : canonPath;
  const hreflangLines = HREFLANG_ELIGIBLE_PATHS.has(cleanCanonPath)
    ? HREFLANG_MARKET_ALTERNATES.map(
        (alt) => `<link rel="alternate" hreflang="${esc(alt.hreflang)}" href="${esc(alt.href)}" />`
      )
    : [];

  const img = metadata.openGraph.images[0];
  const lines = [
    `<title>${esc(metadata.title)}</title>`,
    `<meta name="description" content="${esc(metadata.description)}" />`,
    `<meta name="author" content="${esc(metadata.authors?.[0]?.name || DEFAULT_AUTHOR)}" />`,
    metadata.keywords
      ? `<meta name="keywords" content="${esc(metadata.keywords)}" />`
      : '',
    `<meta name="robots" content="${esc(metadata.robots)}" />`,
    `<link rel="canonical" href="${esc(metadata.alternates.canonical)}" />`,
    ...hreflangLines,
    `<meta property="og:type" content="${esc(metadata.openGraph.type)}" />`,
    `<meta property="og:site_name" content="${esc(metadata.openGraph.siteName)}" />`,
    `<meta property="og:title" content="${esc(metadata.openGraph.title)}" />`,
    `<meta property="og:description" content="${esc(metadata.openGraph.description)}" />`,
    `<meta property="og:url" content="${esc(metadata.openGraph.url)}" />`,
    img ? `<meta property="og:image" content="${esc(img.url)}" />` : '',
    img ? `<meta property="og:image:alt" content="${esc(img.alt)}" />` : '',
    `<meta name="twitter:card" content="${esc(metadata.twitter.card)}" />`,
    `<meta name="twitter:title" content="${esc(metadata.twitter.title)}" />`,
    `<meta name="twitter:description" content="${esc(metadata.twitter.description)}" />`,
    metadata.twitter.images[0]
      ? `<meta name="twitter:image" content="${esc(metadata.twitter.images[0])}" />`
      : '',
    metadata.preloadCoverHref
      ? `<link rel="preload" as="image" href="${esc(metadata.preloadCoverHref)}" />`
      : '',
    `<script id="canonical-schema-graph" type="application/ld+json">${JSON.stringify(
      metadata.schemaGraph
    )}</script>`,
  ];

  return lines.filter(Boolean).join('\n');
}

/**
 * Compatibility No-Op Shim for `react-helmet-async` imports.
 * Any legacy `<Helmet>` or `<HelmetProvider>` import resolves here and renders nothing (`null`),
 * ensuring React Helmet is completely neutralized and can never emit duplicate `<title>` or `<meta>` tags.
 */
export const Helmet: React.FC<{ children?: React.ReactNode; [key: string]: any }> = () => null;

export const HelmetProvider: React.FC<{
  children?: React.ReactNode;
  context?: Record<string, any>;
}> = ({ children, context }) => {
  if (context && typeof context === 'object') {
    const emptyTag = { toString: () => '', toComponent: () => null };
    context.helmet = {
      title: emptyTag,
      meta: emptyTag,
      link: emptyTag,
      script: emptyTag,
      style: emptyTag,
      noscript: emptyTag,
      base: emptyTag,
      bodyAttributes: emptyTag,
      htmlAttributes: emptyTag,
    };
  }
  return React.createElement(React.Fragment, null, children);
};

export class HelmetData {
  context: any = {};
}
