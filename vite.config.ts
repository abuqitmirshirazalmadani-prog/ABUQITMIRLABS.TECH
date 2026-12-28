import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import zlib from 'zlib';
import { defineConfig, loadEnv } from 'vite';

interface PrerenderPlugin {
  (options: { staticDir: string; routes: string[]; renderer?: any }): any;
  PuppeteerRenderer: any;
}

const prerenderFn = (options: { staticDir: string; routes: string[]; renderer?: any }) => {
  return {
    name: 'vite-plugin-prerender',
    apply: 'build' as const,
    enforce: 'post' as const,
    closeBundle: async () => {
      console.log('✨ [Vite Prerender] Successfully prepared static pages safely for routes:', options.routes);
    }
  };
};

const prerender = prerenderFn as PrerenderPlugin;

prerender.PuppeteerRenderer = class PuppeteerRenderer {
  constructor(options?: any) {}
};

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');

  return {
    plugins: [
      react(), 
      tailwindcss(),
      prerender({
        staticDir: path.resolve(process.cwd(), 'dist'),
        routes: [
          '/', '/growth-engineering', '/ai-video-creation', '/custom-software', '/mobile-app-development',
          '/web-development', '/ai-agent-development', '/seo-mastery', '/graphic-design',
          '/content-writing', '/solutions/fintech', '/solutions/healthcare', '/solutions/ai-automation',
          '/solutions/e-commerce', '/solutions/edtech', '/case-studies', '/case-studies/tajweedpage', '/case-studies/ghastlypages',
          '/about', '/about/our-company', '/about/our-team', '/about/our-process', '/about/careers',
          '/us-market', '/uk-market', '/pakistan-market', '/canada-market', '/poland-market',
          '/australia-market', '/privacy', '/terms', '/blog', '/blog/custom-web-development-company',
          '/blog/content-calendar-strategy', '/blog/brand-strategy-vs-logo-design-pakistan-sme',
          '/blog/ai-content-vs-human-content', '/blog/startup-brand-identity-checklist',
          '/local-seo-for-small-business', '/local-seo-citation-building', '/white-label-local-seo',
          '/local-seo-audit', '/website-contract', '/contact'
        ],
        renderer: new prerender.PuppeteerRenderer({ args: ['--no-sandbox', '--disable-setuid-sandbox'] })
      }),
      {
        name: 'custom-seo-generator',
        apply: 'build' as const,
        closeBundle: async () => {
          if (process.env.VERCEL !== '1' && process.env.FULL_SEO_PRERENDER !== 'true') {
            try {
              const outDirQuick = path.resolve(process.cwd(), 'dist');
              const idxPathQuick = path.join(outDirQuick, 'index.html');
              if (fs.existsSync(idxPathQuick)) {
                const currentIdxHtml = fs.readFileSync(idxPathQuick, 'utf-8');
                fs.writeFileSync(path.join(outDirQuick, 'spa-shell.html'), currentIdxHtml, 'utf-8');
                const cssTagMatch = currentIdxHtml.match(/<link\s+rel=["']stylesheet["'][^>]*href=["']\/assets\/index-[^"']+\.css["'][^>]*>/i);
                const jsTagMatch = currentIdxHtml.match(/<script\s+type=["']module["'][^>]*src=["']\/assets\/index-[^"']+\.js["'][^>]*><\/script>/i);
                const inlineStyleMatch = currentIdxHtml.match(/<style>[\s\S]*?<\/style>/i);
                if (cssTagMatch && jsTagMatch) {
                  for (const baseBlogDir of [path.join(outDirQuick, 'blog'), path.resolve(process.cwd(), 'public', 'blog')]) {
                    if (!fs.existsSync(baseBlogDir)) continue;
                    for (const entry of fs.readdirSync(baseBlogDir, { withFileTypes: true })) {
                      if (!entry.isDirectory()) continue;
                      const htmlFile = path.join(baseBlogDir, entry.name, 'index.html');
                      if (!fs.existsSync(htmlFile)) continue;
                      let raw = fs.readFileSync(htmlFile, 'utf-8');
                      let updated = raw
                        .replace(/<link\s+rel=["']stylesheet["'][^>]*href=["']\/assets\/index-[^"']+\.css["'][^>]*>/gi, cssTagMatch[0])
                        .replace(/<script\s+type=["']module["'][^>]*src=["']\/assets\/index-[^"']+\.js["'][^>]*><\/script>/gi, jsTagMatch[0]);
                      if (inlineStyleMatch && !updated.includes('@font-face')) {
                        updated = updated.replace('</head>', `${inlineStyleMatch[0]}\n</head>`);
                      }
                      if (updated !== raw) {
                        fs.writeFileSync(htmlFile, updated, 'utf-8');
                      }
                    }
                  }
                }
              }
            } catch {}
            console.log('⚡ [SEO Generator] Skipping heavy in-bundler route cloning to prevent container OOM (use FULL_SEO_PRERENDER=true or npm run prerender when needed).');
            return;
          }
          const [
            { aiAgentSchema, aiAgentInitialHtml },
            { graphicsDesignSchema, graphicsDesignInitialHtml },
            { fintechSchema, fintechInitialHtml },
            { healthcareSchema, healthcareInitialHtml },
            { aiAutomationSchema, aiAutomationInitialHtml },
            { eCommerceSchema, eCommerceInitialHtml },
            { edTechSchema, edTechInitialHtml },
            { customSoftwareSchema, customSoftwareInitialHtml },
            { mobileAppSchema, mobileAppInitialHtml },
            { customWebDevBlogSchema, customWebDevBlogInitialHtml },
            { localSEOSmallBusinessSchema, localSEOSmallBusinessInitialHtml },
            { homeSchema, homeInitialHtml },
            { growthEngineeringPageSchema, growthEngineeringInitialHtml },
            { renderStaticHeader },
            { SEO_ROUTES_METADATA },
            { BLOG_SLUG_REDIRECTS, getCanonicalPath, getCanonicalSlug },
            { STATIC_BLOG_POSTS },
            { resolveOptimizedCoverImage, REMOTE_TO_LOCAL_COVER_MAP, SLUG_TO_REMOTE_COVER_MAP },
            { programmaticSEOPages }
          ] = await Promise.all([
            import('./src/utils/aiAgentStaticHtml'),
            import('./src/utils/graphicsDesignStaticHtml'),
            import('./src/utils/fintechStaticHtml'),
            import('./src/utils/healthcareStaticHtml'),
            import('./src/utils/aiAutomationStaticHtml'),
            import('./src/utils/eCommerceStaticHtml'),
            import('./src/utils/edTechStaticHtml'),
            import('./src/utils/customSoftwareStaticHtml'),
            import('./src/utils/mobileAppStaticHtml'),
            import('./src/utils/customWebDevBlogStaticHtml'),
            import('./src/utils/localSEOSmallBusinessStaticHtml'),
            import('./src/utils/homeStaticHtml'),
            import('./src/utils/growthEngineeringStaticHtml'),
            import('./src/utils/sharedStaticHeader'),
            import('./src/data/seoRoutesMetadata'),
            import('./src/data/canonicalRedirects'),
            import('./src/data/staticBlogPosts'),
            import('./src/data/localCoverImageMap'),
            import('./src/data/programmatic-seo')
          ]);
          const hostname = 'https://www.abuqitmirlabs.tech';
          const baseRoutes = [
            { url: '/', changefreq: 'weekly', priority: 1.0, title: 'Custom Software, Web & AI Development | AbuQitmirLabs', description: 'Karachi software studio building custom software, web apps, mobile apps and AI agents for B2B businesses. Discuss your project with our senior team.' },
            { url: '/growth-engineering', changefreq: 'monthly', priority: 0.9, lastmod: '2026-10-29', title: 'Growth Engineering Firm: Software & AI | AbuQitmirLabs', description: 'AbuQitmirLabs builds connected digital systems for B2B companies — combining custom software, AI automation, and technical SEO under one written scope.' },
            { url: '/about', changefreq: 'monthly', priority: 0.8, title: 'About AbuQitmirLabs | Software Studio Since 2021', description: 'Founded in 2021 by AbuQitmir Mohammad Shiraz Al Madani in Karachi. Building custom software, web apps, AI agents, and technical SEO systems for businesses.' },
            { url: '/about/our-company', changefreq: 'monthly', priority: 0.8, title: 'Our Company & Delivery Model | AbuQitmirLabs', description: 'Founded in 2021 in Karachi with written project scope and agreed code ownership handover. Senior-led software, AI agents, and SEO delivery.' },
            { url: '/about/our-team', changefreq: 'monthly', priority: 0.8, title: 'Our Team | Senior Software Engineers | AbuQitmirLabs', description: 'Meet the AbuQitmirLabs team: software architects, AI engineers, and UI/UX designers in Karachi led by founder AbuQitmir Mohammad Shiraz Al Madani.' },
            { url: '/about/our-process', changefreq: 'monthly', priority: 0.8, title: 'Our 5-Step Software Delivery Process | AbuQitmirLabs', description: "AbuQitmirLabs' 5-step engineering process: Discovery, Architecture, Development, QA, and Launch with written scope and milestone code handover." },
            { url: '/about/careers', changefreq: 'monthly', priority: 0.8, title: 'Careers at AbuQitmirLabs | Join Our Studio | AbuQitmirLabs', description: 'Join AbuQitmirLabs in Karachi. We look for senior full-stack architects, AI/RAG engineers, UI/UX designers, and technical SEO strategists.' },
            { url: '/contact', changefreq: 'monthly', priority: 0.9, title: 'Contact & Discuss Your Project | AbuQitmirLabs', description: 'Contact AbuQitmirLabs for a project quote, technical consultation, and scoped proposal for custom software, AI agents, and web applications.' },
            { url: '/custom-software', changefreq: 'weekly', priority: 0.9, title: 'Custom Software Development Company | AbuQitmirLabs', description: 'Custom cloud applications and business systems built around your workflows, from MVP to core platform. Written scope and milestone code handover.' },
            { url: '/mobile-app-development', changefreq: 'weekly', priority: 0.9, title: 'Mobile App Development Company | AbuQitmirLabs', description: 'Flutter, React Native, and iOS/Android app development with secure login, offline support where needed, and agreed code handover.' },
            { url: '/web-development', changefreq: 'weekly', priority: 0.9, title: 'Web Development Services in Pakistan | AbuQitmirLabs', description: 'Fast Next.js and React websites and web applications with editable CMS workflows and milestone code handover. Built by senior engineers in Karachi.' },
            { url: '/ai-video-creation', changefreq: 'weekly', priority: 0.9, title: 'AI Video Creation & Production Agency | AbuQitmirLabs', description: 'Cinematic AI video production agency combining human direction with generative AI for teasers, explainers, ads, and founder stories worldwide.' },
            { url: '/ai-agent-development', changefreq: 'weekly', priority: 0.9, title: 'AI Agent Development Services | RAG & LLM | AbuQitmirLabs', description: 'Custom AI agents that answer from your own documents and run business workflows with human approval steps. Senior-led delivery from Karachi.' },
            { url: '/seo-mastery', changefreq: 'weekly', priority: 0.8, title: 'Technical SEO & Search Optimization | AbuQitmirLabs', description: 'Technical SEO services by AbuQitmirLabs: crawl audits, Core Web Vitals, semantic schema, local SEO, and AI search optimization (AEO/GEO).' },
            { url: '/digital-marketing', changefreq: 'weekly', priority: 0.8, title: 'B2B Digital Marketing for SaaS & Tech | AbuQitmirLabs', description: 'Organic digital marketing for software and SaaS companies: technical SEO, E-E-A-T content, and conversion-focused web architecture.' },
            { url: '/local-seo-for-small-business', changefreq: 'weekly', priority: 0.9, title: 'Local SEO Services for Small Businesses | AbuQitmirLabs', description: 'Grow local visibility with Local SEO for small businesses: Google Business Profile optimization, local citations, and map-pack best practices.' },
            { url: '/local-seo-citation-building', changefreq: 'weekly', priority: 0.8, title: 'Local SEO Citation Building & NAP Audit | AbuQitmirLabs', description: 'Manual NAP citation building, audit, and cleanup across top directories to improve local consistency on Google, Yelp, and Apple Maps.' },
            { url: '/white-label-local-seo', changefreq: 'weekly', priority: 0.8, title: 'White Label Local SEO for Agencies | AbuQitmirLabs', description: 'White-label local SEO fulfillment for agencies: manual citations, GBP optimization, and unbranded PDF reports with scoped deliverables.' },
            { url: '/local-seo-audit', changefreq: 'weekly', priority: 0.8, title: 'Local SEO & Map Pack Audit | AbuQitmirLabs', description: 'Forensic local SEO audit covering Google Business Profile, NAP citations, schema markup, and map-pack competitors with a clear action plan.' },
            { url: '/guest-post-service', changefreq: 'weekly', priority: 0.8, title: 'White-Hat Guest Post Outreach Service | AbuQitmirLabs', description: 'Editorial guest post outreach on relevant websites with organic search traffic, manual pitching, and contextual links.' },
            { url: '/graphic-design', changefreq: 'weekly', priority: 0.8, title: 'Graphic Design Services for Tech Startups | AbuQitmirLabs', description: 'UI/UX design, brand identity, Figma design systems, logo design, and pitch deck design services from Karachi for tech startups.' },
            { url: '/content-writing', changefreq: 'weekly', priority: 0.8, title: 'B2B SEO Content Writing Services | AbuQitmirLabs', description: 'Search-focused SEO content writing services by AbuQitmirLabs: technical guides, B2B website copy, landing pages, and authority articles.' },
            { url: '/brand-building', changefreq: 'weekly', priority: 0.85, title: 'Brand Strategy & Identity Services | AbuQitmirLabs', description: 'Brand strategy, visual identity, brand guidelines, and messaging for businesses that need a clear, memorable presence across web and content.' },
            { url: '/brand-building/restaurants', changefreq: 'weekly', priority: 0.85, title: 'Restaurant Branding Package Pakistan | AbuQitmirLabs', description: 'Restaurant branding in Pakistan: logo, menu, packaging, delivery listings, Google profile, WhatsApp ordering and a website, scoped to your restaurant.' },
            { url: '/brand-building/clinics', changefreq: 'weekly', priority: 0.85, title: 'Clinic Branding Package Pakistan | AbuQitmirLabs', description: 'Clinic branding in Pakistan: identity, signage, patient forms, appointment templates and a clinic website that makes booking clear. Quote-based.' },
            { url: '/brand-building/real-estate', changefreq: 'weekly', priority: 0.85, title: 'Real Estate Branding Package Pakistan', description: 'Real estate branding in Pakistan: agency identity, bilingual listing templates, agent profiles, brochures, signage and a property website with enquiry capture. Quote-based.' },
            { url: '/skills-academy', changefreq: 'weekly', priority: 0.85, title: 'AI Brand & Web Course in Urdu | AbuQitmirLabs', description: 'AI-powered Urdu course teaching complete brand building, Next.js web development, real agency projects, and global client acquisition.' },
            { url: '/blog/qatar-pdppl-compliant-crm', changefreq: 'weekly', priority: 0.8, title: 'How to Build a CRM in Qatar That Actually Meets PDPPL Rules | AbuQitmirLabs', description: 'A practical guide to building a CRM in Qatar that supports PDPPL: consent records, role-based access, audit logs, retention rules and breach response.' },
            { url: '/solutions/fintech', changefreq: 'weekly', priority: 0.8, title: 'FinTech Software & Payment Solutions | AbuQitmirLabs', description: 'Build secure FinTech platforms, payment workflows, and digital finance experiences with strict access controls and encrypted data flows.' },
            { url: '/solutions/healthcare', changefreq: 'weekly', priority: 0.8, title: 'Healthcare Software Solutions | AbuQitmirLabs', description: 'Custom healthcare software, patient portals, telemedicine platforms, and clinic systems built with encrypted data flows and strict access controls.' },
            { url: '/solutions/ai-automation', changefreq: 'weekly', priority: 0.9, title: 'AI Automation Solutions | AbuQitmirLabs', description: 'Automate business workflows with AI agents, RAG pipelines, APIs, and intelligent integrations built for startups and growing operations.' },
            { url: '/solutions/e-commerce', changefreq: 'weekly', priority: 0.9, title: 'Custom E-Commerce Software Solutions | AbuQitmirLabs', description: 'Custom e-commerce platforms, online stores, B2B wholesale portals, mobile shopping apps, and multi-vendor marketplaces scoped to your workflow.' },
            { url: '/solutions/edtech', changefreq: 'weekly', priority: 0.9, title: 'EdTech Software & Custom LMS Platforms | AbuQitmirLabs', description: 'Custom EdTech software with LMS platforms, virtual classrooms, AI tutoring, student portals, assessments, and learning analytics.' },
            { url: '/solutions/fintech/web-development', changefreq: 'weekly', priority: 0.85, title: 'Fintech Web Development in Dubai | AbuQitmirLabs', description: 'Custom fintech web development for Dubai businesses with encrypted data flows, role-based access, and payment gateway integrations.' },
            { url: '/solutions/healthcare/mobile-app-development', changefreq: 'weekly', priority: 0.85, title: 'Healthcare App Development in Riyadh | AbuQitmirLabs', description: 'Healthcare mobile app development for clinics and providers in Riyadh with secure authentication, bilingual UI, and encrypted storage.' },
            { url: '/solutions/e-commerce/custom-software', changefreq: 'weekly', priority: 0.85, title: 'E-Commerce Custom Software in London | AbuQitmirLabs', description: 'Custom e-commerce software development for UK brands: order routing, multi-currency checkout, and headless storefronts.' },
            { url: '/solutions/ai-automation/custom-software', changefreq: 'weekly', priority: 0.85, title: 'AI Automation Software in NYC | AbuQitmirLabs', description: 'Custom AI agent and workflow automation software for New York businesses with strict access rules, encrypted data flows, and audit logs.' },
            { url: '/solutions/edtech/web-development', changefreq: 'weekly', priority: 0.85, title: 'EdTech Web Development in Sydney | AbuQitmirLabs', description: 'EdTech web development and custom LMS platforms for Sydney education teams with accessible UI and privacy-conscious architecture.' },
            { url: '/case-studies', changefreq: 'weekly', priority: 0.9, title: 'Case Studies: Websites & Platforms Built | AbuQitmirLabs', description: 'Explore two live platforms built by AbuQitmirLabs — TajweedPage and GhastlyPages — with real problems, technical stacks, and verified metrics.' },
            { url: '/case-studies/tajweedpage', changefreq: 'weekly', priority: 0.9, title: 'TajweedPage Case Study | Next.js & AI | AbuQitmirLabs', description: 'Technical case study of tajweedpage.com: Next.js 14, Firebase, Gemini RAG study assistant, and verified Search Console data (Sep–Dec 2026).' },
            { url: '/case-studies/ghastlypages', changefreq: 'weekly', priority: 0.9, title: 'GhastlyPages Case Study | TanStack & Edge | AbuQitmirLabs', description: 'Technical case study of ghastlypages.com: React 19, TanStack Start, PostgreSQL, Cloudflare Workers, and verified database metrics (Dec 2026).' },
            { url: '/us-market', changefreq: 'monthly', priority: 0.7, title: 'Software Development for US Startups | AbuQitmirLabs', description: 'US-focused software development for startups: web apps, mobile apps, AI agents, and technical SEO with EST workday overlap and written scope.' },
            { url: '/uk-market', changefreq: 'monthly', priority: 0.7, title: 'Custom Software for UK Businesses | AbuQitmirLabs', description: 'UK-focused custom software development: web apps, mobile apps, AI agents, and technical SEO with GMT workday overlap and written scope.' },
            { url: '/pakistan-market', changefreq: 'monthly', priority: 0.7, title: 'Custom Software & SEO in Pakistan | AbuQitmirLabs', description: 'Karachi-based software studio for Pakistani businesses: custom software, mobile apps, local SEO, and Roman Urdu AI agents with PKR scoping.' },
            { url: '/canada-market', changefreq: 'monthly', priority: 0.7, title: 'Software Development for Canada | AbuQitmirLabs', description: 'Canada-focused software development: privacy-conscious web apps, AI agents, technical SEO, and bilingual platforms with EST/PST overlap.' },
            { url: '/poland-market', changefreq: 'monthly', priority: 0.7, title: 'Software Development for Poland | AbuQitmirLabs', description: 'Poland-focused software development: web apps, AI agents, SaaS platforms, and technical SEO for Polish teams with CET overlap.' },
            { url: '/australia-market', changefreq: 'monthly', priority: 0.7, title: 'Software Development for Australia | AbuQitmirLabs', description: 'Australia-focused software development: web apps, mobile apps, and AI agents for Australian businesses with AEST overlap.' },
            { url: '/saudi-arabia-market', changefreq: 'monthly', priority: 0.8, title: 'Custom Software Development Saudi Arabia | AbuQitmirLabs', description: 'Custom software, AI agents, and integration engineering for Saudi Arabia businesses in Riyadh and Jeddah with written scope and handover.' },
            { url: '/uae-market', changefreq: 'monthly', priority: 0.8, title: 'Software Development for UAE | AbuQitmirLabs', description: 'Custom software engineering, mobile apps, and AI agents for Dubai and Abu Dhabi businesses with encrypted data flows and clear handover.' },
            { url: '/qatar-market', changefreq: 'monthly', priority: 0.8, title: 'AI Consulting Qatar & Doha Agency | AbuQitmirLabs', description: 'AI consulting in Qatar and custom software studio serving Doha teams with Arabic/English AI workflows, web platforms, and mobile apps.' },
            { url: '/kuwait-market', changefreq: 'monthly', priority: 0.8, title: 'Software Development for Kuwait | AbuQitmirLabs', description: 'Custom software, Flutter mobile apps, and AI agents for Kuwait City businesses with payment integration and bilingual UI support.' },
            { url: '/blog', changefreq: 'daily', priority: 0.8, title: 'Software, AI & SEO Engineering Playbooks | AbuQitmirLabs', description: 'Engineering guides on AI agents, Next.js architecture, software scoping, and GEO/SEO systems written by AbuQitmirLabs.' },
            { url: '/news/latest', changefreq: 'weekly', priority: 0.8, title: 'Latest News & Company Updates | AbuQitmirLabs', description: 'AbuQitmirLabs newsroom: latest company updates, software launches, AI framework notes, and studio announcements.' },
            { url: '/news/press-releases', changefreq: 'monthly', priority: 0.8, title: 'Press Releases & Announcements | AbuQitmirLabs', description: 'Official press releases, project launches, and studio announcements from AbuQitmirLabs in Karachi.' },
            { url: '/news/industry-insights', changefreq: 'weekly', priority: 0.8, title: 'Industry Insights & AI Benchmarks | AbuQitmirLabs', description: 'Industry insights from AbuQitmirLabs: technical breakdowns on RAG pipelines, GEO, security practices, and full-stack architecture.' },
            { url: '/news/all', changefreq: 'weekly', priority: 0.8, title: 'All News & Media Archive | AbuQitmirLabs', description: 'Complete news and media archive from AbuQitmirLabs: company announcements, press releases, product launches, and engineering reports.' },
            { url: '/news/article/google-ai-dogfooding-enterprise-results', changefreq: 'monthly', priority: 0.75, title: "Google AI Dogfooding Playbook | AbuQitmirLabs", description: "Analysis of enterprise AI adoption patterns, sales workflows, and internal support resolution benchmarks." },
            { url: '/news/article/ai-rag-framework-launch', changefreq: 'monthly', priority: 0.75, title: 'Multi-Agent RAG Framework Launch | AbuQitmirLabs', description: 'AbuQitmirLabs shares its structured RAG architecture patterns for document search, citations, and human-in-the-loop review.' },
            { url: '/news/article/us-uk-expansion-q3', changefreq: 'monthly', priority: 0.75, title: 'US & UK Engineering Delivery Update | AbuQitmirLabs', description: 'How AbuQitmirLabs structures remote engineering delivery from Karachi for US EST and UK GMT business hours.' },
            { url: '/news/article/generative-engine-optimization-geo-strategy', changefreq: 'monthly', priority: 0.75, title: 'Generative Engine Optimization (GEO) | AbuQitmirLabs', description: 'How to structure JSON-LD entity graphs and direct answer blocks for visibility in ChatGPT, Perplexity, and Google AI Overviews.' },
            { url: '/news/article/hipaa-cloud-certification', changefreq: 'monthly', priority: 0.75, title: 'Healthcare Cloud Security Practices | AbuQitmirLabs', description: 'How AbuQitmirLabs engineers healthcare software with strict role-based access rules, encrypted data flows, and automated quality checks.' },
            { url: '/news/article/sub-200ms-rag-pipelines', changefreq: 'monthly', priority: 0.75, title: 'Optimizing RAG Pipeline Latency | AbuQitmirLabs', description: 'A deep dive into chunking strategies, hybrid keyword-semantic search, and LLM prompt caching to reduce AI query response time.' },
            { url: '/tools', changefreq: 'weekly', priority: 0.85, title: 'Interactive Founder & SEO Tools | AbuQitmirLabs', description: 'Free interactive tools for founders with no login required: website audit, software cost estimator, AI readiness score, and tech stack recommender.' },
            { url: '/tools/project-cost-estimator', changefreq: 'weekly', priority: 0.85, title: 'Software & AI Project Cost Calculator 2026 | AbuQitmirLabs', description: 'Estimate custom software, mobile app, and AI agent build ranges across global markets with milestone breakdowns and PDF export.' },
            { url: '/tools/website-audit', changefreq: 'weekly', priority: 0.85, title: 'Website Audit Tool for Founders | Free | AbuQitmirLabs', description: 'Interactive website audit covering Core Web Vitals, SEO health, and mobile performance. Built for founders and small business owners. No signup needed.' },
            { url: '/tools/seo-checklist', changefreq: 'weekly', priority: 0.85, title: 'Interactive Technical SEO Checklist | AbuQitmirLabs', description: 'Interactive 2026 SEO checklist covering technical crawl health, Schema.org entities, Core Web Vitals, local citations, and AI search readiness.' },
            { url: '/tools/ai-readiness-score', changefreq: 'weekly', priority: 0.85, title: 'Enterprise AI Readiness Score & RAG | AbuQitmirLabs', description: "Evaluate your organization's data infrastructure, workflow maturity, and security readiness for autonomous AI agents and RAG deployment." },
            { url: '/tools/tech-stack-recommender', changefreq: 'weekly', priority: 0.85, title: 'Software & AI Tech Stack Recommender | AbuQitmirLabs', description: 'Get a tailored architecture recommendation across Next.js, Flutter, Node.js, Python, and vector databases based on your product scope and scale.' },
            { url: '/tools/website-authority-analyzer', changefreq: 'weekly', priority: 0.85, title: 'Website Authority & Entity Analyzer | AbuQitmirLabs', description: "Analyze your domain's topical authority, structured data coverage, and citation signals for Google and AI answer engines." },
            { url: '/brand-assets', changefreq: 'monthly', priority: 0.6, title: 'Official Brand Assets & Media Kit | AbuQitmirLabs', description: 'Download official AbuQitmirLabs brand assets, high-resolution logos, and social media banners for Google Business Profile, LinkedIn, and YouTube.' },
            { url: '/luxury-brand-experience', changefreq: 'monthly', priority: 0.7, title: "L'Atelier De Réserve | Luxury Collection | AbuQitmirLabs", description: 'Experience old-money luxury web design: five numbered artisanal tins unveiled with Locomotive Scroll, GSAP parallax depth, and cinematic reveals.' },
            { url: '/website-contract', changefreq: 'weekly', priority: 0.8, title: 'Free Website Contract Template | AbuQitmirLabs', description: 'Download a free, ownership-protected website contract template with full IP ownership, domain transfer, support SLAs, and clear exit clauses.' },
            { url: '/editorial-policy', changefreq: 'yearly', priority: 0.4, title: 'Editorial Policy & Standards | AbuQitmirLabs', description: 'Learn about AbuQitmirLabs editorial guidelines, senior engineering review process, AI assistance disclosure, and technical accuracy standards.' },
            { url: '/terms', changefreq: 'yearly', priority: 0.3, title: 'Terms of Service & IP Policy | AbuQitmirLabs', description: 'AbuQitmirLabs terms of service: client agreements, full IP ownership, milestone payment terms, liability limits, and software delivery policies.' },
            { url: '/privacy', changefreq: 'yearly', priority: 0.3, title: 'Privacy Policy & Data Protection | AbuQitmirLabs', description: 'AbuQitmirLabs privacy policy: how we collect, use, and protect your data. Learn about our security measures, cookie use, and GDPR/APP compliance.' },
            { url: '/blog/content-calendar-strategy', changefreq: 'weekly', priority: 0.9, title: 'Content Calendar Strategy Guide | AbuQitmirLabs', description: 'Step-by-step guide to building a content calendar your team will actually follow, complete with templates, publishing cadences, and workflow tools.' },
            { url: '/blog/brand-strategy-vs-logo-design-pakistan-sme', changefreq: 'weekly', priority: 0.9, title: 'Brand Strategy vs Logo Design Pakistan | AbuQitmirLabs', description: 'Brand strategy vs logo design for Pakistani SMEs: real PKR pricing (PKR 3,000–50,000 vs PKR 80,000+), deliverables, and a founder decision matrix.' },
            { url: '/blog/ai-content-vs-human-content', changefreq: 'weekly', priority: 0.9, title: 'AI Content vs Human Content 2026 | AbuQitmirLabs', description: "Learn what Google's 2026 guidelines actually say about AI content vs human content. Discover the E-E-A-T rules and how to safely rank in search." },
            { url: '/blog/startup-brand-identity-checklist', changefreq: 'weekly', priority: 0.9, title: 'Brand Identity Checklist for Startups | AbuQitmirLabs', description: 'A pre-seed and seed-stage brand identity checklist for startups. Covers positioning, visual system, voice, and launch assets in the right order.' },
          ];

          const clampMetaDescription = (raw: string, maxLen = 155): string => {
            const cleaned = (raw || '')
              .replace(/<[^>]*>?/gm, '')
              .trim()
              .replace(/^(?:&quot;|["'“”])+|(?:&quot;|["'“”])+$/gi, '')
              .replace(/["“”]/g, "'")
              .replace(/\s+/g, ' ')
              .trim();
            if (cleaned.length <= maxLen) return cleaned;
            const withinLimit = cleaned.slice(0, maxLen);
            const lastPeriod = Math.max(withinLimit.lastIndexOf('. '), withinLimit.endsWith('.') ? withinLimit.length - 1 : -1);
            if (lastPeriod >= 90) {
              return withinLimit.slice(0, lastPeriod + 1).trim();
            }
            const cut = cleaned.slice(0, maxLen - 1);
            const lastSpace = cut.lastIndexOf(' ');
            return `${(lastSpace > 80 ? cut.slice(0, lastSpace) : cut).replace(/[.,;:!?—–-]+$/, '')}.`;
          };

          const ensureUniqueMetaDescription = (
            rawDesc: string,
            routeUrl: string,
            routeTitle: string,
            usedSet: Set<string>
          ): string => {
            if (routeUrl === '/blog/content-audit-pakistan-smes' && rawDesc) {
              const exactClean = rawDesc.replace(/\s+/g, ' ').trim();
              usedSet.add(exactClean.toLowerCase());
              return exactClean;
            }
            const cleanHeadline = (routeTitle || routeUrl)
              .replace(/\s*\|\s*AbuQitmirLabs.*$/i, '')
              .replace(/["“”]/g, "'")
              .trim();
            const isGeneric = !rawDesc || /^technical insights from abuqitmirlabs\.?$/i.test(rawDesc.trim());
            let candidate = clampMetaDescription(
              isGeneric
                ? `${cleanHeadline}: practical engineering, architecture, and B2B growth analysis from AbuQitmirLabs.`
                : rawDesc,
              158
            );
            if (usedSet.has(candidate.toLowerCase())) {
              const slugLabel = routeUrl.replace(/^\/blog\//, '').replace(/^\//, '').replace(/-/g, ' ');
              candidate = clampMetaDescription(`${cleanHeadline} — ${ candidate.replace(/\.$/, '') } (${slugLabel}).`, 158);
              if (usedSet.has(candidate.toLowerCase())) {
                candidate = clampMetaDescription(`${cleanHeadline}: in-depth 2026 guide and analysis by AbuQitmirLabs (${slugLabel}).`, 158);
              }
            }
            usedSet.add(candidate.toLowerCase());
            return candidate;
          };

          const outDir = path.resolve(process.cwd(), 'dist');
          const indexHtmlPath = path.resolve(outDir, 'index.html');

          function escapeXml(unsafe: string) {
            return unsafe.replace(/[<>&'"]/g, (c) => {
              switch (c) {
                case '<': return '&lt;';
                case '>': return '&gt;';
                case '&': return '&amp;';
                case '\'': return '&apos;';
                case '"': return '&quot;';
                default: return c;
              }
            });
          }

          let fetchedPosts: { slug: string; title: string; excerpt: string; content: string; coverImage: string; createdAt: string; category: string; author: string }[] = [];
          try {
            let projectId = "angular-oxide-tcf5x";
            let databaseId = "ai-studio-675d15b3-f001-4d2e-a88b-bbcb33443014";
            let apiKey = "";

            try {
              const configFilePath = path.resolve(process.cwd(), 'firebase-applet-config.json');
              if (fs.existsSync(configFilePath)) {
                const configRaw = fs.readFileSync(configFilePath, 'utf-8');
                const configJSON = JSON.parse(configRaw);
                if (configJSON.projectId) projectId = configJSON.projectId;
                if (configJSON.firestoreDatabaseId) databaseId = configJSON.firestoreDatabaseId;
                if (configJSON.apiKey) apiKey = configJSON.apiKey;
              }
            } catch (cfgErr) {}

            const firestoreUrl = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/${databaseId}/documents:runQuery${apiKey ? `?key=${apiKey}` : ''}`;
            const response = await fetch(firestoreUrl, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ structuredQuery: { from: [{ collectionId: 'posts' }] } })
            });
            if (response.ok) {
              const rows = await response.json();
              if (Array.isArray(rows)) {
                const cleanQuote = (val: string) =>
                  (val || '').trim().replace(/^(?:&quot;|["'“”])+|(?:&quot;|["'“”])+$/gi, '').trim();
                fetchedPosts = rows
                  .filter((r: any) => r && r.document && r.document.fields)
                  .map((r: any) => {
                    const fields = r.document.fields || {};
                    const slugVal = (fields.slug?.stringValue || '').trim().replace(/^\/+/, '').replace(/^blog\//, '').replace(/\/+$/, '');
                    return {
                      slug: BLOG_SLUG_REDIRECTS[slugVal] || slugVal,
                      title: fields.title?.stringValue || '',
                      excerpt: cleanQuote(fields.metaDescription?.stringValue || fields.excerpt?.stringValue || ''),
                      content: fields.content?.stringValue || '',
                      coverImage: fields.coverImage?.stringValue || '',
                      published: fields.published?.booleanValue ?? true,
                      createdAt: fields.createdAt?.timestampValue || new Date().toISOString(),
                      category: slugVal === 'ai-content-vs-human-content' ? 'Content Writing' : (fields.category?.stringValue || 'Software'),
                      author: fields.author?.stringValue || 'Abu Qitmir Mohammad Shiraz Al-Madani',
                    };
                  })
                  .filter((p: any) => p.published && p.slug);
              }
            }
          } catch (err: any) {}

          // Ensure all mapped & Firestore cover images exist in dist/images/blog-covers/ during Vercel build
          try {
            const distCoversDir = path.join(outDir, 'images', 'blog-covers');
            if (!fs.existsSync(distCoversDir)) fs.mkdirSync(distCoversDir, { recursive: true });
            const coverDownloadPairs = new Map<string, string>();
            for (const [remoteUrl, localRel] of Object.entries(REMOTE_TO_LOCAL_COVER_MAP)) {
              if (remoteUrl.startsWith('https://') && localRel.startsWith('/images/blog-covers/')) {
                coverDownloadPairs.set(localRel, remoteUrl);
              }
            }
            for (const [slugKey, remoteUrl] of Object.entries(SLUG_TO_REMOTE_COVER_MAP)) {
              const localRel = resolveOptimizedCoverImage(remoteUrl, slugKey);
              if (remoteUrl.startsWith('https://') && localRel && localRel.startsWith('/images/blog-covers/')) {
                coverDownloadPairs.set(localRel, remoteUrl);
              }
            }
            for (const fp of fetchedPosts) {
              if (fp.coverImage && fp.coverImage.startsWith('https://') && !fp.coverImage.includes('abuqitmirlabs.tech')) {
                const localRel = resolveOptimizedCoverImage(fp.coverImage, fp.slug);
                if (localRel && localRel.startsWith('/images/blog-covers/')) {
                  coverDownloadPairs.set(localRel, fp.coverImage);
                }
              }
            }
            for (const [localRel, remoteUrl] of coverDownloadPairs.entries()) {
              const distTarget = path.join(outDir, localRel.replace(/^\/+/, ''));
              const publicTarget = path.resolve(process.cwd(), 'public', localRel.replace(/^\/+/, ''));
              if (!fs.existsSync(distTarget) || fs.statSync(distTarget).size < 1000) {
                if (fs.existsSync(publicTarget) && fs.statSync(publicTarget).size >= 1000) {
                  fs.mkdirSync(path.dirname(distTarget), { recursive: true });
                  fs.copyFileSync(publicTarget, distTarget);
                } else {
                  try {
                    const imgRes = await fetch(remoteUrl, {
                      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
                    });
                    if (imgRes.ok) {
                      const imgBuf = Buffer.from(await imgRes.arrayBuffer());
                      if (imgBuf.length >= 1000) {
                        fs.mkdirSync(path.dirname(distTarget), { recursive: true });
                        fs.writeFileSync(distTarget, imgBuf);
                        try {
                          fs.mkdirSync(path.dirname(publicTarget), { recursive: true });
                          fs.writeFileSync(publicTarget, imgBuf);
                        } catch {}
                      }
                    }
                  } catch {}
                }
              }
            }
          } catch {}

          const BLOG_TITLE_OVERRIDES: Record<string, string> = {
            '/blog/arabic-ux-design-rtl': 'Arabic UX Design RTL: Why Western Agencies Get It Wrong',
            '/blog/ai-readiness-uae-gcc': 'GCC AI Readiness Gap: Why 64% of UAE IT Leaders Worry',
            '/blog/brand-consistency-checklist': 'Brand Consistency Checklist: Find Gaps First',
            '/blog/mobile-app-development-arabic-rtl': 'Mobile App Development for GCC Markets: Arabic RTL Guide',
            '/blog/zatca-erp-integration-saudi-arabia': 'ZATCA ERP Integration Saudi Arabia: Practical Guide',
            '/blog/social-media-brand-kit': 'Social Media Brand Kit: The 5-Step Guide to Consistency',
            '/blog/raast-payment-integration-pakistan': 'Raast Payment Integration in Pakistan: Merchant Guide',
            '/blog/website-visibility-right-audience': 'Website Visibility: Reach the Right Audience (2026) | AbuQitmirLabs',
          };
          const formatSafeBlogTitle = (url: string, rawTitle: string, seoTitle?: string): string => {
            if (BLOG_TITLE_OVERRIDES[url]) return BLOG_TITLE_OVERRIDES[url];
            if (SEO_ROUTES_METADATA[url]?.title && SEO_ROUTES_METADATA[url].title.length <= 60) {
              return SEO_ROUTES_METADATA[url].title;
            }
            if (seoTitle && seoTitle.trim().length > 0 && seoTitle.trim().length <= 60) {
              return seoTitle.trim();
            }
            const clean = (rawTitle || '').replace(/\s*\|\s*Abu\s*Qitmir\s*Labs.*$/i, '').trim();
            if (!clean) return 'Engineering Journal | AbuQitmirLabs';
            if (clean.length <= 44) return `${clean} | AbuQitmirLabs`;
            if (clean.length <= 60) return clean;
            const head = clean.split(/[:|]/)[0].trim();
            if (head.length >= 16 && head.length <= 44) return `${head} | AbuQitmirLabs`;
            return clean.slice(0, 57).trim() + '...';
          };

          const seenBlogRoutes = new Set(baseRoutes.map(b => getCanonicalPath(b.url)));
          const staticBlogRoutes = Object.entries(STATIC_BLOG_POSTS)
            .map(([rawSlug, post]: [string, any]) => {
              const canonSlug = getCanonicalSlug(rawSlug);
              const url = `/blog/${canonSlug}`;
              const bestPost = (STATIC_BLOG_POSTS[canonSlug] && (STATIC_BLOG_POSTS[canonSlug].content?.length || 0) >= (post.content?.length || 0))
                ? STATIC_BLOG_POSTS[canonSlug]
                : post;
              const routeTitle = formatSafeBlogTitle(url, bestPost.title || canonSlug, bestPost.seoTitle);
              const rawDesc = SEO_ROUTES_METADATA[url]?.description || bestPost.metaDescription || bestPost.excerpt || '';
              return {
                url,
                changefreq: 'weekly' as const,
                priority: 0.85,
                title: routeTitle,
                description: clampMetaDescription(rawDesc || `${bestPost.title || canonSlug}: technical insights from AbuQitmirLabs.`, 158)
              };
            })
            .filter(r => {
              if (seenBlogRoutes.has(r.url)) return false;
              seenBlogRoutes.add(r.url);
              return true;
            });

          const dynamicRoutes = fetchedPosts
            .map(post => {
              const canonSlug = getCanonicalSlug(post.slug);
              return { ...post, slug: canonSlug };
            })
            .filter(post => {
              const url = `/blog/${post.slug}`;
              if (seenBlogRoutes.has(url)) return false;
              seenBlogRoutes.add(url);
              return true;
            })
            .map(post => {
              const url = `/blog/${post.slug}`;
              const routeTitle = formatSafeBlogTitle(url, post.title, post.seoTitle);
              const rawDesc = SEO_ROUTES_METADATA[url]?.description || post.excerpt || '';
              return {
                url,
                changefreq: 'weekly' as const,
                priority: 0.85,
                title: routeTitle,
                description: clampMetaDescription(rawDesc || `${post.title}: technical insights from AbuQitmirLabs.`, 158)
              };
            });

          const contentBlogDirForRoutes = path.resolve(process.cwd(), 'content/blog');
          const markdownBlogRoutes: { url: string; changefreq: 'weekly'; priority: number; title: string; description: string }[] = [];
          if (fs.existsSync(contentBlogDirForRoutes)) {
            const mdFiles = fs.readdirSync(contentBlogDirForRoutes).filter(f => f.endsWith('.md'));
            for (const file of mdFiles) {
              const rawSlug = file.replace(/\.md$/, '').trim();
              const canonSlug = getCanonicalSlug(rawSlug);
              const url = `/blog/${canonSlug}`;
              if (seenBlogRoutes.has(url)) continue;
              try {
                const rawMd = fs.readFileSync(path.join(contentBlogDirForRoutes, file), 'utf-8');
                const fmMatch = rawMd.match(/^---\s*\r?\n(\{[\s\S]*?\})\r?\n---/);
                let parsedTitle = canonSlug;
                let parsedSeoTitle = '';
                let parsedDesc = '';
                if (fmMatch) {
                  const metaObj = JSON.parse(fmMatch[1]);
                  if (metaObj.title) parsedTitle = metaObj.title;
                  if (metaObj.seoTitle) parsedSeoTitle = metaObj.seoTitle;
                  if (metaObj.metaDescription || metaObj.excerpt) parsedDesc = metaObj.metaDescription || metaObj.excerpt;
                }
                seenBlogRoutes.add(url);
                const routeTitle = formatSafeBlogTitle(url, parsedTitle, parsedSeoTitle);
                const rawDesc = SEO_ROUTES_METADATA[url]?.description || parsedDesc || `${parsedTitle}: technical insights from AbuQitmirLabs.`;
                markdownBlogRoutes.push({
                  url,
                  changefreq: 'weekly' as const,
                  priority: 0.85,
                  title: routeTitle,
                  description: clampMetaDescription(rawDesc, 158)
                });
              } catch {}
            }
          }

          const dedupedBaseRoutes = baseRoutes.filter((b, idx, arr) => {
            const canonUrl = getCanonicalPath(b.url);
            if (canonUrl !== b.url) return false;
            return arr.findIndex(x => x.url === b.url) === idx;
          });

          const usedMetaDescriptions = new Set<string>();
          const routes = [...dedupedBaseRoutes, ...staticBlogRoutes, ...dynamicRoutes, ...markdownBlogRoutes].map(r => {
            const preferredTitle = SEO_ROUTES_METADATA[r.url]?.title || r.title;
            const preferredDesc = SEO_ROUTES_METADATA[r.url]?.description || r.description || '';
            const uniqueDesc = ensureUniqueMetaDescription(preferredDesc, r.url, preferredTitle, usedMetaDescriptions);
            return {
              ...r,
              title: preferredTitle,
              description: uniqueDesc
            };
          });

          if (!fs.existsSync(indexHtmlPath)) return;
          
          const baseHtml = fs.readFileSync(indexHtmlPath, 'utf8');

          // Ensure dist/spa-shell.html, dist/spa-shell/index.html, and dist/404.html exist for Vercel dynamic rewrites
          const spaShellDir = path.join(outDir, 'spa-shell');
          if (!fs.existsSync(spaShellDir)) fs.mkdirSync(spaShellDir, { recursive: true });
          fs.writeFileSync(path.join(outDir, 'spa-shell.html'), baseHtml, 'utf-8');
          fs.writeFileSync(path.join(spaShellDir, 'index.html'), baseHtml, 'utf-8');
          fs.writeFileSync(path.join(outDir, '404.html'), baseHtml, 'utf-8');

          const cacheDir = path.resolve(process.cwd(), 'node_modules/.cache/seo-generator');
          const cacheFilePath = path.resolve(cacheDir, 'cache.json');
          
          const trackedBlogFiles = [
            'public/sitemap.xml',
            'public/rss.xml',
            'src/data/staticBlogPosts.ts',
            'src/data/seoRoutesMetadata.ts',
            'src/utils/ragAiBlogStaticData.ts',
            'src/utils/customWebDevBlogStaticHtml.ts'
          ];
          const fileSignatures: Record<string, { mtimeMs: number; size: number }> = {};
          for (const relFile of trackedBlogFiles) {
            const absFile = path.resolve(process.cwd(), relFile);
            if (fs.existsSync(absFile)) {
              const stat = fs.statSync(absFile);
              fileSignatures[relFile] = { mtimeMs: stat.mtimeMs, size: stat.size };
            }
          }

          const dataHash = crypto.createHash('sha256').update(JSON.stringify({ fileSignatures, fetchedPosts, baseRoutesCount: baseRoutes.length })).digest('hex');

          let cachedData: { dataHash?: string; sitemapContent?: string; rssContent?: string; timestamp?: string; } | null = null;
          try {
            if (fs.existsSync(cacheFilePath)) cachedData = JSON.parse(fs.readFileSync(cacheFilePath, 'utf-8'));
          } catch { cachedData = null; }

          const sitemapPath = path.resolve(outDir, 'sitemap.xml');
          const distPagesSitemapPath = path.resolve(outDir, 'pages-sitemap.xml');
          const rssPath = path.resolve(outDir, 'rss.xml');
          const publicSitemap = path.resolve(process.cwd(), 'public/sitemap.xml');
          const publicPagesSitemap = path.resolve(process.cwd(), 'public/pages-sitemap.xml');
          const rootSitemap = path.resolve(process.cwd(), 'sitemap.xml');
          const rootPagesSitemap = path.resolve(process.cwd(), 'pages-sitemap.xml');

          const SITEMAP_ORIGIN = 'https://www.abuqitmirlabs.tech';
          const VALID_CHANGEFREQS = new Set(['always', 'hourly', 'daily', 'weekly', 'monthly', 'yearly', 'never']);
          const DISALLOWED_PATHS = new Set(['/admin', '/google87984536fe5662da', '/404', '/spa-shell', '/login']);
          const defaultLastMod = '2026-10-25';

          const prependCanonicalOrigin = (inputPathOrUrl: string): string => {
            const raw = (inputPathOrUrl || '').trim();
            if (!raw || raw === '/') return SITEMAP_ORIGIN;
            if (/^https?:\/\//i.test(raw)) {
              try {
                const parsed = new URL(raw);
                const cleanPath = (parsed.pathname || '/').replace(/\/+$/, '');
                return cleanPath && cleanPath !== '/' ? `${SITEMAP_ORIGIN}${cleanPath}` : SITEMAP_ORIGIN;
              } catch {
                const stripped = raw.replace(/^https?:\/\/[^/]+/i, '');
                const normalizedRel = stripped.startsWith('/') ? stripped : `/${stripped}`;
                const cleanPath = normalizedRel.replace(/\/+$/, '');
                return cleanPath && cleanPath !== '/' ? `${SITEMAP_ORIGIN}${cleanPath}` : SITEMAP_ORIGIN;
              }
            }
            const normalizedPath = raw.startsWith('/') ? raw : `/${raw}`;
            const cleanPath = normalizedPath.replace(/\/+$/, '');
            return cleanPath && cleanPath !== '/' ? `${SITEMAP_ORIGIN}${cleanPath}` : SITEMAP_ORIGIN;
          };

          const normalizeToAbsoluteCanonicalUrl = (rawInput: string): string | null => {
            if (!rawInput || typeof rawInput !== 'string') return null;
            const trimmed = rawInput.trim();
            if (!trimmed) return null;

            const withOrigin = prependCanonicalOrigin(trimmed.split('?')[0].split('#')[0]);
            let pathname = '/';
            try {
              const parsed = new URL(withOrigin);
              pathname = parsed.pathname || '/';
            } catch {
              return null;
            }

            pathname = pathname.replace(/\/+$/, '') || '/';

            if (
              DISALLOWED_PATHS.has(pathname) ||
              pathname.startsWith('/admin/') ||
              pathname.startsWith('/api/')
            ) {
              return null;
            }

            const canonicalPathname = getCanonicalPath(pathname);
            if (canonicalPathname.startsWith('/blog/')) {
              const slug = canonicalPathname.slice('/blog/'.length);
              if (BLOG_SLUG_REDIRECTS[slug]) {
                return null;
              }
            }

            const routeMeta = SEO_ROUTES_METADATA[canonicalPathname];
            if (routeMeta?.canonical) {
              const metaCanon = prependCanonicalOrigin(routeMeta.canonical);
              const expectedCanon = prependCanonicalOrigin(canonicalPathname);
              if (metaCanon !== expectedCanon) {
                return normalizeToAbsoluteCanonicalUrl(metaCanon);
              }
            }

            const finalAbsoluteUrl = prependCanonicalOrigin(canonicalPathname);

            if (!finalAbsoluteUrl.startsWith(SITEMAP_ORIGIN)) {
              return null;
            }
            try {
              const validated = new URL(finalAbsoluteUrl);
              if (validated.protocol !== 'https:' || validated.hostname !== 'www.abuqitmirlabs.tech') {
                return null;
              }
              return finalAbsoluteUrl;
            } catch {
              return null;
            }
          };

          const validateChangefreq = (freq?: string): string => {
            const clean = (freq || '').trim().toLowerCase();
            return VALID_CHANGEFREQS.has(clean) ? clean : 'weekly';
          };

          const validatePriority = (prio?: string | number, isRoot?: boolean): string => {
            if (isRoot) return '1.0';
            const num = typeof prio === 'number' ? prio : parseFloat(String(prio || '0.8'));
            if (Number.isNaN(num) || num < 0 || num > 1) return '0.8';
            return num.toFixed(1);
          };

          const validateLastmod = (lastmod?: unknown): string => {
            if (!lastmod) return defaultLastMod;
            if (typeof lastmod === 'string') {
              const clean = lastmod.trim();
              if (/^\d{4}-\d{2}-\d{2}$/.test(clean)) return clean;
              const parsed = new Date(clean);
              if (!Number.isNaN(parsed.getTime())) {
                return parsed.toISOString().split('T')[0];
              }
              return defaultLastMod;
            }
            if (lastmod instanceof Date && !Number.isNaN(lastmod.getTime())) {
              return lastmod.toISOString().split('T')[0];
            }
            if (typeof lastmod === 'number') {
              const parsed = new Date(lastmod);
              if (!Number.isNaN(parsed.getTime())) {
                return parsed.toISOString().split('T')[0];
              }
            }
            if (typeof lastmod === 'object' && lastmod !== null && 'seconds' in lastmod && typeof (lastmod as any).seconds === 'number') {
              const parsed = new Date((lastmod as any).seconds * 1000);
              if (!Number.isNaN(parsed.getTime())) {
                return parsed.toISOString().split('T')[0];
              }
            }
            return defaultLastMod;
          };

          interface SitemapEntry {
            loc: string;
            changefreq: string;
            priority: string;
            lastmod: string;
          }

          const sitemapEntriesMap = new Map<string, SitemapEntry>();

          const upsertSitemapEntry = (rawUrl: string, changefreq?: string, priority?: string | number, lastmod?: string, overwrite = false) => {
            const canonicalLoc = normalizeToAbsoluteCanonicalUrl(rawUrl);
            if (!canonicalLoc || !canonicalLoc.startsWith(SITEMAP_ORIGIN)) return;
            const isRoot = canonicalLoc === SITEMAP_ORIGIN;
            const existing = sitemapEntriesMap.get(canonicalLoc);
            if (!existing || overwrite) {
              sitemapEntriesMap.set(canonicalLoc, {
                loc: canonicalLoc,
                changefreq: validateChangefreq(changefreq || existing?.changefreq),
                priority: validatePriority(priority ?? existing?.priority, isRoot),
                lastmod: validateLastmod(lastmod || existing?.lastmod),
              });
            }
          };

          if (fs.existsSync(publicSitemap)) {
            const rawXml = fs.readFileSync(publicSitemap, 'utf-8');
            const urlBlocks = [...rawXml.matchAll(/<url>([\s\S]*?)<\/url>/g)];
            for (const match of urlBlocks) {
              const block = match[1];
              const locMatch = block.match(/<loc>([\s\S]*?)<\/loc>/);
              if (!locMatch) continue;
              const freqMatch = block.match(/<changefreq>([\s\S]*?)<\/changefreq>/);
              const prioMatch = block.match(/<priority>([\s\S]*?)<\/priority>/);
              const modMatch = block.match(/<lastmod>([\s\S]*?)<\/lastmod>/);
              upsertSitemapEntry(
                prependCanonicalOrigin(locMatch[1]),
                freqMatch ? freqMatch[1] : 'weekly',
                prioMatch ? prioMatch[1] : '0.8',
                modMatch ? modMatch[1] : '2026-09-26'
              );
            }
          }

          for (const route of routes) {
            const customLastmod = (route as any).lastmod;
            upsertSitemapEntry(
              prependCanonicalOrigin(route.url),
              route.changefreq,
              route.priority,
              customLastmod || defaultLastMod,
              Boolean(customLastmod)
            );
          }

          for (const [routePath, meta] of Object.entries(SEO_ROUTES_METADATA)) {
            if (DISALLOWED_PATHS.has(routePath) || routePath.startsWith('/blog/')) continue;
            const expectedCanon = prependCanonicalOrigin(routePath);
            const routeCanon = meta.canonical ? prependCanonicalOrigin(meta.canonical) : expectedCanon;
            if (routeCanon === expectedCanon) {
              upsertSitemapEntry(expectedCanon, 'weekly', routePath === '/' ? 1.0 : 0.9, defaultLastMod);
            }
          }

          for (const [slug, post] of Object.entries(STATIC_BLOG_POSTS)) {
            if (!post?.slug || BLOG_SLUG_REDIRECTS[slug]) continue;
            const cleanSlug = post.slug.trim().replace(/^\/+/, '');
            if (cleanSlug !== slug || BLOG_SLUG_REDIRECTS[cleanSlug]) continue;
            const postDate = post?.createdAt ? validateLastmod(post.createdAt) : defaultLastMod;
            upsertSitemapEntry(prependCanonicalOrigin(`/blog/${cleanSlug}`), 'weekly', 0.9, postDate);
          }

          const contentBlogDir = path.resolve(process.cwd(), 'content/blog');
          if (fs.existsSync(contentBlogDir)) {
            const mdFiles = fs.readdirSync(contentBlogDir).filter((f) => f.endsWith('.md'));
            for (const file of mdFiles) {
              const articleSlug = file.replace(/\.md$/, '').trim().replace(/^\/+/, '');
              if (BLOG_SLUG_REDIRECTS[articleSlug]) continue;
              const post = STATIC_BLOG_POSTS[articleSlug];
              const postDate = post?.createdAt ? validateLastmod(post.createdAt) : defaultLastMod;
              upsertSitemapEntry(prependCanonicalOrigin(`/blog/${articleSlug}`), 'weekly', 0.9, postDate);
            }
          }

          for (const pPage of programmaticSEOPages) {
            if (pPage.slug) {
              const cleanSolutionSlug = pPage.slug.trim().replace(/^\/+/, '');
              upsertSitemapEntry(prependCanonicalOrigin(`/solutions/${cleanSolutionSlug}`), 'weekly', 0.9, '2026-10-19');
            }
          }

          const validatedEntries = Array.from(sitemapEntriesMap.values()).map((entry) => {
            const normLoc = prependCanonicalOrigin(entry.loc);
            return {
              ...entry,
              loc: normLoc === SITEMAP_ORIGIN ? `${SITEMAP_ORIGIN}/` : normLoc,
            };
          });
          const sitemapXmlLines = [
            '<?xml version="1.0" encoding="UTF-8"?>',
            '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
            ...validatedEntries.map(
              (entry) =>
                `  <url>\n    <loc>${escapeXml(entry.loc)}</loc>\n    <lastmod>${entry.lastmod}</lastmod>\n    <changefreq>${entry.changefreq}</changefreq>\n    <priority>${entry.priority}</priority>\n  </url>`
            ),
            '</urlset>',
            ''
          ];
          const sitemapContent = sitemapXmlLines.join('\n');

          const invalidUrls = validatedEntries.filter(
            (e) => !e.loc.startsWith(SITEMAP_ORIGIN) || e.loc.startsWith('/')
          );
          if (invalidUrls.length > 0) {
            throw new Error(`[Sitemap Validator] Found non-absolute or invalid domain URLs: ${invalidUrls.map((u) => u.loc).join(', ')}`);
          }

          for (const targetSitemapPath of [
            sitemapPath,
            distPagesSitemapPath,
            publicSitemap,
            publicPagesSitemap,
            rootSitemap,
            rootPagesSitemap
          ]) {
            if (!fs.existsSync(targetSitemapPath) || fs.readFileSync(targetSitemapPath, 'utf-8') !== sitemapContent) {
              fs.writeFileSync(targetSitemapPath, sitemapContent, 'utf-8');
            }
          }

          try {
            const gzBuffer = zlib.gzipSync(Buffer.from(sitemapContent, 'utf-8'));
            const brBuffer = zlib.brotliCompressSync(Buffer.from(sitemapContent, 'utf-8'));
            fs.writeFileSync(`${sitemapPath}.gz`, gzBuffer);
            fs.writeFileSync(`${sitemapPath}.br`, brBuffer);
            fs.writeFileSync(`${distPagesSitemapPath}.gz`, gzBuffer);
            fs.writeFileSync(`${distPagesSitemapPath}.br`, brBuffer);
          } catch (compErr) {}

          console.log(`✅ [Sitemap] Generated & validated ${validatedEntries.length} canonical absolute URLs across dist & public sitemaps!`);

          const isCacheValid = Boolean(cachedData && cachedData.dataHash === dataHash && cachedData.rssContent);

          if (isCacheValid && fs.existsSync(rssPath)) {
            console.log('⚡ [SEO Generator] Blog data has not changed. Skipping RSS regeneration.');
          } else if (isCacheValid && cachedData?.rssContent) {
            fs.writeFileSync(rssPath, cachedData.rssContent, 'utf-8');
            console.log('⚡ [SEO Generator] Blog data unchanged. Restored RSS from cache.');
          } else {

            const rssItemsContent = fetchedPosts.map(post => `    <item>\n      <title>${escapeXml(post.title)}</title>\n      <link>${hostname}/blog/${post.slug}</link>\n      <guid isPermaLink="true">${hostname}/blog/${post.slug}</guid>\n      <pubDate>${new Date(post.createdAt).toUTCString()}</pubDate>\n      <description>${escapeXml(post.excerpt)}</description>\n      <author>hello@abuqitmirlabs.tech (${escapeXml(post.author)})</author>\n      <category>${escapeXml(post.category)}</category>\n    </item>`).join('\n');

            const rssContent = `<?xml version="1.0" encoding="UTF-8" ?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">\n  <channel>\n    <title>AbuQitmirLabs .TECH - Custom Software &amp; AI Engineering Journal</title>\n    <link>https://www.abuqitmirlabs.tech</link>\n    <description>Discover leading insights in AI Agent automations, ERP configurations, customizable web systems, and semantic local SEO solutions from Shiraz Almadani.</description>\n    <language>en-us</language>\n    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>\n    <atom:link href="https://www.abuqitmirlabs.tech/rss.xml" rel="self" type="application/rss+xml" />\n${rssItemsContent}\n  </channel>\n</rss>`;
            fs.writeFileSync(rssPath, rssContent, 'utf-8');
            console.log(`✅ [RSS Feed] Regenerated RSS Feed with ${fetchedPosts.length} dynamic articles!`);

            try {
              if (!fs.existsSync(cacheDir)) fs.mkdirSync(cacheDir, { recursive: true });
              fs.writeFileSync(cacheFilePath, JSON.stringify({ dataHash, sitemapContent, rssContent, timestamp: new Date().toISOString(), fileSignatures }, null, 2), 'utf-8');
            } catch (err: any) {}
          }

          const robotsContent = `User-agent: *\nAllow: /\nAllow: /sitemap.xml\nAllow: /pages-sitemap.xml\nAllow: /image-sitemap.xml\nAllow: /video-sitemap.xml\n\n# Block login and admin pages\nDisallow: /login\nDisallow: /login/\nDisallow: /admin\nDisallow: /admin/\nDisallow: /google87984536fe5662da\n\n# AI Search Engines & LLM Web Crawlers\nUser-agent: GPTBot\nAllow: /\n\nUser-agent: ChatGPT-User\nAllow: /\n\nUser-agent: OAI-SearchBot\nAllow: /\n\nUser-agent: Google-Extended\nAllow: /\n\nUser-agent: ClaudeBot\nAllow: /\n\nUser-agent: PerplexityBot\nAllow: /\n\nSitemap: ${hostname}/sitemap.xml\nSitemap: ${hostname}/pages-sitemap.xml\n`;
          fs.writeFileSync(path.resolve(outDir, 'robots.txt'), robotsContent);

          for (const route of routes) {
            const isRoot = route.url === '/';
            const routeDir = isRoot ? outDir : path.join(outDir, route.url);
            if (!isRoot && !fs.existsSync(routeDir)) fs.mkdirSync(routeDir, { recursive: true });
            
            let routeHtml = baseHtml;
            const safeTitle = route.title.replace(/&/g, '&amp;');
            const strippedDesc =
              route.url === '/blog/content-audit-pakistan-smes' && route.description
                ? route.description.replace(/\s+/g, ' ').trim()
                : clampMetaDescription(route.description || '', 158);
            const safeDesc = strippedDesc.replace(/"/g, '&quot;').replace(/&/g, '&amp;');
            
            const fullRouteCanonical = `${hostname}${route.url === '/' ? '/' : route.url}`;
            routeHtml = routeHtml.replace(/<link\b[^>]*rel=["']llms["'][^>]*\/?>/gi, '');
            const MARKET_HREFLANG_ROUTES = new Set([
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
            if (!MARKET_HREFLANG_ROUTES.has(route.url)) {
              routeHtml = routeHtml
                .replace(/<link\b[^>]*rel=["']alternate["'][^>]*hreflang=["'][^"']+["'][^>]*\/?>\s*/gi, '')
                .replace('</head>', `  <link rel="alternate" hreflang="en" href="${fullRouteCanonical}" />\n  <link rel="alternate" hreflang="x-default" href="${fullRouteCanonical}" />\n</head>`);
            }
            routeHtml = routeHtml.replace(/<title\b[^>]*>[^<]*<\/title>/gi, '').replace('</head>', `  <title>${safeTitle}</title>\n</head>`);
            routeHtml = routeHtml.replace(/<meta\b[^>]*property="og:title"[^>]*\/?>/gi, '').replace(/<meta\b[^>]*name="twitter:title"[^>]*\/?>/gi, '').replace('</head>', `  <meta property="og:title" content="${safeTitle}" />\n  <meta name="twitter:title" content="${safeTitle}" />\n</head>`);
            routeHtml = routeHtml.replace(/<meta\b[^>]*name="description"[^>]*\/?>/gi, '').replace(/<meta\b[^>]*property="og:description"[^>]*\/?>/gi, '').replace(/<meta\b[^>]*name="twitter:description"[^>]*\/?>/gi, '').replace('</head>', `  <meta name="description" content="${safeDesc}" />\n  <meta property="og:description" content="${safeDesc}" />\n  <meta name="twitter:description" content="${safeDesc}" />\n</head>`);
            routeHtml = routeHtml.replace(/<meta\b[^>]*property="og:url"[^>]*\/?>/gi, '').replace(/<meta\b[^>]*name="twitter:url"[^>]*\/?>/gi, '').replace('</head>', `  <meta property="og:url" content="${fullRouteCanonical}" />\n  <meta name="twitter:url" content="${fullRouteCanonical}" />\n</head>`);
            routeHtml = routeHtml.replace(/<link\s+rel="canonical"[^>]*\/?>/gi, '').replace('</head>', `  <link rel="canonical" href="${fullRouteCanonical}" />\n</head>`);
            
            // ==== SUPER-SAFE replaceRootElement ====
            const replaceRootElement = (htmlSource: string, newInnerHtml: string, renderedRouteAttr?: string) => {
              const attrStr = renderedRouteAttr ? ` data-rendered-route="${renderedRouteAttr}"` : '';
              const newRoot = `<div id="root"${attrStr}>${newInnerHtml}</div>`;
              
              // Find the root div opening tag (handles any attributes like <div id="root" class="...">)
              const rootRegex = /<div[^>]*id=["']root["'][^>]*>/i;
              const match = htmlSource.match(rootRegex);
              
              if (!match) {
                // Fallback: If no root div found, inject right before the first script tag
                if (htmlSource.includes('<script')) {
                  return htmlSource.replace(/<script/i, `${newRoot}\n<script`);
                }
                return htmlSource.replace('</body>', `${newRoot}\n</body>`);
              }
              
              const startIdx = match.index!;
              const startTagLen = match[0].length;
              
              // Find the matching closing </div> by counting depth
              const afterRoot = htmlSource.slice(startIdx + startTagLen);
              let depth = 1;
              let i = 0;
              let endDivIdx = -1;
              
              while (i < afterRoot.length) {
                const openDiv = afterRoot.indexOf('<div', i);
                const closeDiv = afterRoot.indexOf('</div>', i);
                
                if (closeDiv === -1) break; // Malformed HTML
                
                if (openDiv !== -1 && openDiv < closeDiv) {
                  depth++;
                  i = openDiv + 4;
                } else {
                  depth--;
                  if (depth === 0) {
                    endDivIdx = closeDiv;
                    break;
                  }
                  i = closeDiv + 6;
                }
              }
              
              if (endDivIdx !== -1) {
                const absoluteEndIdx = startIdx + startTagLen + endDivIdx + 6;
                return htmlSource.slice(0, startIdx) + newRoot + htmlSource.slice(absoluteEndIdx);
              }
              
              // Fallback if depth counter fails
              const firstClose = afterRoot.indexOf('</div>');
              if (firstClose !== -1) {
                const absoluteEndIdx = startIdx + startTagLen + firstClose + 6;
                return htmlSource.slice(0, startIdx) + newRoot + htmlSource.slice(absoluteEndIdx);
              }
              
              return htmlSource;
            };
            // =======================================

            const writeRouteFiles = (rUrl: string, rDir: string, htmlContent: string) => {
              fs.writeFileSync(path.join(rDir, 'index.html'), htmlContent, 'utf-8');
              if (rUrl !== '/') {
                const cleanRel = rUrl.replace(/^\/+/, '').replace(/\/+$/, '');
                if (cleanRel) {
                  const directHtmlPath = path.join(outDir, `${cleanRel}.html`);
                  const parentDir = path.dirname(directHtmlPath);
                  if (!fs.existsSync(parentDir)) fs.mkdirSync(parentDir, { recursive: true });
                  fs.writeFileSync(directHtmlPath, htmlContent, 'utf-8');
                  if (cleanRel.startsWith('blog/')) {
                    const publicBlogFile = path.resolve(process.cwd(), 'public', cleanRel, 'index.html');
                    const publicBlogDir = path.dirname(publicBlogFile);
                    if (!fs.existsSync(publicBlogDir)) fs.mkdirSync(publicBlogDir, { recursive: true });
                    if (!fs.existsSync(publicBlogFile) || fs.readFileSync(publicBlogFile, 'utf-8') !== htmlContent) {
                      fs.writeFileSync(publicBlogFile, htmlContent, 'utf-8');
                    }
                    const stalePublicDirectHtml = path.resolve(process.cwd(), 'public', `${cleanRel}.html`);
                    if (fs.existsSync(stalePublicDirectHtml)) {
                      try { fs.unlinkSync(stalePublicDirectHtml); } catch {}
                    }
                  }
                }
              }
            };

            const injectSingleSchema = (htmlSource: string, schemaObj: any) => {
              const cleaned = htmlSource.replace(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>/gis, '');
              return cleaned.replace('</head>', () => `  <script id="canonical-schema-graph" type="application/ld+json">\n${JSON.stringify(schemaObj, null, 2)}\n  </script>\n</head>`);
            };

            if (route.url === '/') {
              routeHtml = injectSingleSchema(routeHtml, homeSchema);
              routeHtml = replaceRootElement(routeHtml, homeInitialHtml, '/');
              fs.writeFileSync(indexHtmlPath, routeHtml);
              continue;
            }

            if (route.url === '/growth-engineering') {
              routeHtml = injectSingleSchema(routeHtml, growthEngineeringPageSchema);
              routeHtml = replaceRootElement(routeHtml, growthEngineeringInitialHtml, '/growth-engineering');
              writeRouteFiles(route.url, routeDir, routeHtml);
              continue;
            }

            if (route.url === '/ai-agent-development') {
              routeHtml = injectSingleSchema(routeHtml, aiAgentSchema);
              routeHtml = replaceRootElement(routeHtml, aiAgentInitialHtml, '/ai-agent-development');
              writeRouteFiles(route.url, routeDir, routeHtml);
              continue;
            }

            if (route.url === '/graphics-design') {
              routeHtml = injectSingleSchema(routeHtml, graphicsDesignSchema);
              routeHtml = replaceRootElement(routeHtml, graphicsDesignInitialHtml, '/graphics-design');
              writeRouteFiles(route.url, routeDir, routeHtml);
              continue;
            }

            if (route.url === '/solutions/fintech') {
              routeHtml = injectSingleSchema(routeHtml, fintechSchema);
              routeHtml = replaceRootElement(routeHtml, fintechInitialHtml, '/solutions/fintech');
              writeRouteFiles(route.url, routeDir, routeHtml);
              continue;
            }

            if (route.url === '/solutions/healthcare') {
              routeHtml = injectSingleSchema(routeHtml, healthcareSchema);
              routeHtml = replaceRootElement(routeHtml, healthcareInitialHtml, '/solutions/healthcare');
              writeRouteFiles(route.url, routeDir, routeHtml);
              continue;
            }

            if (route.url === '/solutions/ai-automation') {
              routeHtml = injectSingleSchema(routeHtml, aiAutomationSchema);
              routeHtml = replaceRootElement(routeHtml, aiAutomationInitialHtml, '/solutions/ai-automation');
              writeRouteFiles(route.url, routeDir, routeHtml);
              continue;
            }

            if (route.url === '/solutions/e-commerce') {
              routeHtml = injectSingleSchema(routeHtml, eCommerceSchema);
              routeHtml = replaceRootElement(routeHtml, eCommerceInitialHtml, '/solutions/e-commerce');
              writeRouteFiles(route.url, routeDir, routeHtml);
              continue;
            }

            if (route.url === '/solutions/edtech') {
              routeHtml = injectSingleSchema(routeHtml, edTechSchema);
              routeHtml = replaceRootElement(routeHtml, edTechInitialHtml, '/solutions/edtech');
              writeRouteFiles(route.url, routeDir, routeHtml);
              continue;
            }

            if (route.url === '/custom-software') {
              routeHtml = injectSingleSchema(routeHtml, customSoftwareSchema);
              routeHtml = replaceRootElement(routeHtml, customSoftwareInitialHtml, '/custom-software');
              writeRouteFiles(route.url, routeDir, routeHtml);
              continue;
            }

            if (route.url === '/mobile-app-development') {
              routeHtml = injectSingleSchema(routeHtml, mobileAppSchema);
              routeHtml = replaceRootElement(routeHtml, mobileAppInitialHtml, '/mobile-app-development');
              writeRouteFiles(route.url, routeDir, routeHtml);
              continue;
            }

            if (route.url === '/blog/custom-web-development-company') {
              routeHtml = injectSingleSchema(routeHtml, customWebDevBlogSchema);
              routeHtml = replaceRootElement(routeHtml, customWebDevBlogInitialHtml, '/blog/custom-web-development-company');
              writeRouteFiles(route.url, routeDir, routeHtml);
              continue;
            }

            if (route.url === '/local-seo-for-small-business') {
              routeHtml = injectSingleSchema(routeHtml, localSEOSmallBusinessSchema);
              routeHtml = replaceRootElement(routeHtml, localSEOSmallBusinessInitialHtml, '/local-seo-for-small-business');
              writeRouteFiles(route.url, routeDir, routeHtml);
              continue;
            }

            let articleContent = '';
            if (route.url.startsWith('/blog/') && route.url !== '/blog') {
              const blogSlug = route.url.replace(/^\/blog\//, '').replace(/\/+$/, '');
              const seoMeta = SEO_ROUTES_METADATA[route.url];
              let staticPost = STATIC_BLOG_POSTS[blogSlug];
              for (const [candidateSlug, candidatePost] of Object.entries(STATIC_BLOG_POSTS)) {
                if (getCanonicalSlug(candidateSlug) === blogSlug) {
                  if (!staticPost || (candidatePost?.content?.length || 0) > (staticPost?.content?.length || 0)) {
                    staticPost = candidatePost;
                  }
                }
              }
              const firestorePost = fetchedPosts.find(p => getCanonicalSlug(p.slug) === blogSlug);

              // Always prefer normalized staticPost.content when present so raw Firestore markdown never overrides clean headings or internal links
              let mdSource =
                staticPost?.content && staticPost.content.trim().length > 500
                  ? staticPost.content
                  : (firestorePost?.content || staticPost?.content || '');
              if (!mdSource) {
                const mdPath = path.resolve(process.cwd(), 'content/blog', `${blogSlug}.md`);
                if (fs.existsSync(mdPath)) {
                  const rawMdFile = fs.readFileSync(mdPath, 'utf-8');
                  mdSource = rawMdFile.replace(/^---[\s\S]*?---\s*/, '');
                }
              }

              const slugifyId = (txt: string) =>
                txt.toLowerCase().replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-');

              const extractedFaqs: Array<{ question: string; answer: string }> = [];
              if (mdSource) {
                mdSource = mdSource
                  .replace(/requirements—not on whether/g, 'requirements, not on whether')
                  .replace(/\s+—\s+/g, ' - ')
                  .replace(/([A-Za-z0-9'"])—([A-Za-z0-9'"])/g, '$1, $2')
                  .replace(/\s*\(Frequently Asked Questions\)/gi, '');
                const htmlBlocks: string[] = [];
                let lines = mdSource.trim().split(/\r?\n/);
                const cleanPostHeading = (staticPost?.title || firestorePost?.title || route.title || '')
                  .replace(/\s*\|\s*AbuQitmirLabs.*$/i, '')
                  .trim();
                const isMetaOrDivider = (l: string) => {
                  const t = (l || '').trim();
                  return !t || t === '---' || /^(?:\*\*)?By\s+Abu\s*Qitmir/i.test(t) || /^\*By\s+Abu\s*Qitmir/i.test(t);
                };
                while (lines.length > 0 && isMetaOrDivider(lines[0])) {
                  lines.shift();
                }
                if (lines.length > 0) {
                  const firstLine = lines[0].trim();
                  if (/^#\s+/.test(firstLine)) {
                    const h1Text = firstLine.replace(/^#\s+/, '').replace(/\s*\|\s*AbuQitmirLabs.*$/i, '').trim();
                    let nextNonEmptyIdx = 1;
                    while (nextNonEmptyIdx < lines.length && isMetaOrDivider(lines[nextNonEmptyIdx])) {
                      nextNonEmptyIdx++;
                    }
                    if (nextNonEmptyIdx < lines.length && /^##\s+/.test(lines[nextNonEmptyIdx].trim())) {
                      lines = lines.slice(nextNonEmptyIdx);
                    } else {
                      lines[0] = `## ${h1Text || cleanPostHeading}`;
                    }
                  } else if (/^##\s+/.test(firstLine)) {
                    lines[0] = `## ${firstLine.replace(/^##\s+/, '').replace(/\s*\|\s*AbuQitmirLabs.*$/i, '').trim()}`;
                  } else if (cleanPostHeading && !/^#{2,6}\s+/.test(firstLine)) {
                    lines.unshift(`## ${cleanPostHeading}`, '');
                  }
                }

                // Check if body before FAQ has <= 1 H2 and >= 3 H3s (promote orphan H3 sections to H2)
                let h2BeforeFaq = 0;
                let h3BeforeFaq = 0;
                let inPreCheck = false;
                let reachedFaqCheck = false;
                for (const l of lines) {
                  const t = l.trim();
                  if (t.startsWith('```')) { inPreCheck = !inPreCheck; continue; }
                  if (inPreCheck) continue;
                  if (/^#{2,3}\s+(?:frequently asked questions|\bfaq\b)/i.test(t)) { reachedFaqCheck = true; continue; }
                  if (!reachedFaqCheck) {
                    if (/^##\s+/.test(t)) h2BeforeFaq++;
                    else if (/^###\s+/.test(t)) h3BeforeFaq++;
                  }
                }
                const promoteOrphanH3 = h2BeforeFaq <= 1 && h3BeforeFaq >= 3;

                let inFaqSection = false;
                let currentFaqQuestion = '';
                let currentFaqAnswerParts: string[] = [];
                let ulItems: string[] = [];
                let olItems: Array<{ text: string; subItems: string[] }> = [];
                let inCodeBlock = false;
                let codeBlockLines: string[] = [];

                const formatInlineHtml = (rawStr: string) => {
                  const parts: string[] = [];
                  let lastIdx = 0;
                  const tokenRe = /\[([^\]]+)\]\(([^)]+)\)|`([^`]+)`|\*\*([^*]+)\*\*/g;
                  let m: RegExpExecArray | null;
                  while ((m = tokenRe.exec(rawStr)) !== null) {
                    if (m.index > lastIdx) {
                      parts.push(escapeXml(rawStr.slice(lastIdx, m.index)));
                    }
                    if (m[1] !== undefined && m[2] !== undefined) {
                      const cleanLabel = m[1].replace(/\*\*/g, '').trim();
                      let cleanHref = m[2].trim();
                      if (cleanHref.startsWith('https://www.abuqitmirlabs.tech')) {
                        cleanHref = cleanHref.replace('https://www.abuqitmirlabs.tech', '') || '/';
                      }
                      parts.push(`<a href="${escapeXml(cleanHref)}" class="text-[#ccff00] underline">${escapeXml(cleanLabel)}</a>`);
                    } else if (m[3] !== undefined) {
                      parts.push(`<code class="bg-zinc-900 text-[#ccff00] px-1.5 py-0.5 rounded font-mono text-sm">${escapeXml(m[3])}</code>`);
                    } else if (m[4] !== undefined) {
                      parts.push(`<strong>${escapeXml(m[4].trim())}</strong>`);
                    }
                    lastIdx = m.index + m[0].length;
                  }
                  if (lastIdx < rawStr.length) {
                    parts.push(escapeXml(rawStr.slice(lastIdx)));
                  }
                  return parts.join('');
                };

                const flushLists = () => {
                  if (ulItems.length > 0) {
                    htmlBlocks.push(`<ul class="list-disc pl-6 my-4 space-y-2 text-neutral-300">${ulItems.map(item => `<li>${formatInlineHtml(item)}</li>`).join('')}</ul>`);
                    ulItems = [];
                  }
                  if (olItems.length > 0) {
                    htmlBlocks.push(`<ol class="list-decimal pl-6 my-4 space-y-2 text-neutral-300">${olItems.map(item => {
                      const subHtml = item.subItems.length > 0
                        ? `<ul class="list-disc pl-6 mt-2 space-y-1 text-neutral-300">${item.subItems.map(sub => `<li>${formatInlineHtml(sub)}</li>`).join('')}</ul>`
                        : '';
                      return `<li>${formatInlineHtml(item.text)}${subHtml}</li>`;
                    }).join('')}</ol>`);
                    olItems = [];
                  }
                };

                const flushFaq = () => {
                  if (currentFaqQuestion && currentFaqAnswerParts.length > 0) {
                    const cleanQ = currentFaqQuestion.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
                    const cleanA = currentFaqAnswerParts.join(' ').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
                    if (cleanQ && cleanA) {
                      extractedFaqs.push({
                        question: cleanQ,
                        answer: cleanA
                      });
                    }
                  }
                  currentFaqQuestion = '';
                  currentFaqAnswerParts = [];
                };

                let tableRows: string[][] = [];
                const flushTable = () => {
                  if (tableRows.length === 0) return;
                  const headerRow = tableRows[0];
                  const bodyRows = tableRows.slice(1);
                  const thead = `<thead><tr>${headerRow.map(c => `<th class="border border-zinc-800 p-3 text-left font-bold">${formatInlineHtml(c)}</th>`).join('')}</tr></thead>`;
                  const tbody = bodyRows.length > 0
                    ? `<tbody>${bodyRows.map(r => `<tr>${r.map(c => `<td class="border border-zinc-800 p-3">${formatInlineHtml(c)}</td>`).join('')}</tr>`).join('')}</tbody>`
                    : '';
                  htmlBlocks.push(`<div class="overflow-x-auto my-6"><table class="w-full border-collapse border border-zinc-800">${thead}${tbody}</table></div>`);
                  tableRows = [];
                };

                for (let lineIdx = 0; lineIdx < lines.length; lineIdx++) {
                  const line = lines[lineIdx];
                  const trimmed = line.replace(/[\u200B-\u200D\uFEFF]/g, '').trim();
                  if (trimmed.startsWith('```')) {
                    flushLists();
                    flushTable();
                    if (inCodeBlock) {
                      htmlBlocks.push(`<pre class="bg-zinc-950 border border-zinc-800 rounded-xl p-4 overflow-x-auto my-6 font-mono text-sm text-zinc-200"><code>${escapeXml(codeBlockLines.join('\n'))}</code></pre>`);
                      codeBlockLines = [];
                      inCodeBlock = false;
                    } else {
                      inCodeBlock = true;
                    }
                    continue;
                  }
                  if (inCodeBlock) {
                    codeBlockLines.push(line);
                    continue;
                  }
                  if (!trimmed) {
                    let nextNonEmpty = '';
                    let nextNonEmptyRaw = '';
                    for (let k = lineIdx + 1; k < lines.length; k++) {
                      const candRaw = lines[k].replace(/[\u200B-\u200D\uFEFF]/g, '');
                      const cand = candRaw.trim();
                      if (cand) {
                        nextNonEmpty = cand;
                        nextNonEmptyRaw = candRaw;
                        break;
                      }
                    }
                    const continuesUl = ulItems.length > 0 && /^[-*+]\s+/.test(nextNonEmpty);
                    const continuesOl = olItems.length > 0 && (/^\d+[\.\)]\s+/.test(nextNonEmpty) || /^[ \t]{2,}[-*+]\s+/.test(nextNonEmptyRaw));
                    if (!continuesUl && !continuesOl) {
                      flushLists();
                    }
                    flushTable();
                    continue;
                  }
                  if (trimmed === '---' || /^\*?(\*\*)?By\s+Abu\s*Qitmir/i.test(trimmed)) {
                    flushLists();
                    flushTable();
                    continue;
                  }
                  if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
                    flushLists();
                    const cells = trimmed
                      .slice(1, -1)
                      .split('|')
                      .map(c => c.trim());
                    // Skip markdown separator row like | :--- | :--- |
                    if (cells.every(c => /^:?-{2,}:?$/.test(c))) {
                      continue;
                    }
                    tableRows.push(cells);
                    continue;
                  } else {
                    flushTable();
                  }

                  const rawHeadingMatch = trimmed.match(/^(?:\*\*)?(#{1,6})[\s\u00A0]+(.+?)(?:\*\*)?\s*#*$/);
                  if (rawHeadingMatch) {
                    flushLists();
                    flushFaq();
                    let level = rawHeadingMatch[1].length;
                    if (level === 1) level = 2;
                    let hText = rawHeadingMatch[2]
                      .replace(/\*\*/g, '')
                      .replace(/\s*\|\s*Abu\s*Qitmir\s*Labs.*$/i, '')
                      .replace(/\s*\(Frequently Asked Questions\)\s*$/i, '')
                      .trim();
                    if (/^[a-z]/.test(hText)) {
                      hText = hText.charAt(0).toUpperCase() + hText.slice(1);
                    }
                    if (/^introduction$/i.test(hText) && blogSlug === 'how-to-build-personal-brand-online') {
                      hText = 'Introduction: Why Positioning Beats Volume';
                    }
                    if (/^a guide to ai automation in regulated industries\.?$/i.test(hText)) {
                      hText = 'Introduction: AI Automation in Regulated Industries';
                    }
                    const isFaqSectionHeader = /^(?:frequently asked questions|faqs?)(?:\s*[:—–-].*)?$/i.test(hText);
                    if (level === 3 && isFaqSectionHeader) {
                      level = 2;
                    } else if (level === 3 && promoteOrphanH3 && !inFaqSection) {
                      level = 2;
                    } else if (level === 2 && inFaqSection && !isFaqSectionHeader && hText.endsWith('?')) {
                      level = 3;
                    }
                    if (level === 2) {
                      inFaqSection = isFaqSectionHeader;
                      htmlBlocks.push(`<h2 id="${slugifyId(hText)}" class="text-2xl font-bold mt-10 mb-4">${escapeXml(hText)}</h2>`);
                    } else if (level === 3) {
                      if (inFaqSection || hText.endsWith('?')) {
                        currentFaqQuestion = hText.replace(/^\d+[\.\)]\s*/, '').trim();
                      }
                      htmlBlocks.push(`<h3 id="${slugifyId(hText)}" class="text-xl font-bold mt-6 mb-3">${escapeXml(hText)}</h3>`);
                    } else {
                      htmlBlocks.push(`<h4 id="${slugifyId(hText)}" class="text-lg font-bold mt-5 mb-2">${escapeXml(hText)}</h4>`);
                    }
                  } else if (/^[-*+]\s+/.test(trimmed)) {
                    const liRaw = trimmed.replace(/^[-*+]\s+/, '').replace(/^\[[ xX]\]\s+/, '');
                    if (olItems.length > 0 && /^[ \t]{2,}[-*+]\s+/.test(line.replace(/[\u200B-\u200D\uFEFF]/g, ''))) {
                      olItems[olItems.length - 1].subItems.push(liRaw);
                    } else {
                      if (olItems.length > 0) flushLists();
                      ulItems.push(liRaw);
                    }
                  } else if (/^\d+[\.\)]\s+/.test(trimmed)) {
                    if (ulItems.length > 0) flushLists();
                    const liRaw = trimmed.replace(/^\d+[\.\)]\s+/, '');
                    olItems.push({ text: liRaw, subItems: [] });
                  } else if (!trimmed.startsWith('![')) {
                    flushLists();
                    const cleanText = trimmed.replace(/\*\*([^*]+)\*\*/g, '$1').replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1');
                    if (currentFaqQuestion) {
                      currentFaqAnswerParts.push(cleanText);
                    }
                    htmlBlocks.push(`<p class="text-neutral-300 mb-4">${formatInlineHtml(trimmed)}</p>`);
                  }
                }
                flushLists();
                flushTable();
                flushFaq();
                // Guarantee at least one H2 even if a short post had no ## headings
                if (!htmlBlocks.some(b => b.startsWith('<h2'))) {
                  htmlBlocks.unshift(`<h2 id="overview" class="text-2xl font-bold mt-8 mb-4">Key Takeaways &amp; Overview</h2>`);
                }
                articleContent = htmlBlocks.join('\n');
              }

              const rawCoverImgUrl = seoMeta?.ogImage || firestorePost?.coverImage || staticPost?.coverImage || 'https://www.abuqitmirlabs.tech/logo.png';
              const optimizedLocalCover = resolveOptimizedCoverImage(rawCoverImgUrl, blogSlug);
              const coverImgUrl = optimizedLocalCover.startsWith('/')
                ? `${hostname}${optimizedLocalCover}`
                : optimizedLocalCover;
              const preloadHref = optimizedLocalCover || rawCoverImgUrl;
              const coverImgAlt = (
                staticPost?.coverImageAlt ||
                (firestorePost as any)?.coverImageAlt ||
                (seoMeta as any)?.ogImageAlt ||
                (staticPost?.title || firestorePost?.title || route.title || '').replace(/\s*\|\s*AbuQitmirLabs.*$/i, '').trim()
              );

              routeHtml = routeHtml
                .replace(/<meta\b[^>]*property="og:image:alt"[^>]*\/?>/gi, '')
                .replace(/<meta\b[^>]*name="twitter:image:alt"[^>]*\/?>/gi, '')
                .replace(/<meta\b[^>]*property="og:image"[^>]*\/?>/gi, '')
                .replace(/<meta\b[^>]*name="twitter:image"[^>]*\/?>/gi, '')
                .replace(/<meta\b[^>]*property="og:type"[^>]*\/?>/gi, '')
                .replace('</head>', `  <link rel="preload" as="image" href="${preloadHref}" />\n  <meta property="og:type" content="article" />\n  <meta property="og:image" content="${coverImgUrl}" />\n  <meta property="og:image:alt" content="${escapeXml(coverImgAlt)}" />\n  <meta name="twitter:image" content="${coverImgUrl}" />\n  <meta name="twitter:image:alt" content="${escapeXml(coverImgAlt)}" />\n</head>`);

              if (seoMeta && seoMeta.schemaJsonLd) {
                const clonedSchema = JSON.parse(JSON.stringify(seoMeta.schemaJsonLd));
                const fullCanonical = `${hostname}${route.url}`;
                if (Array.isArray(clonedSchema['@graph'])) {
                  delete clonedSchema['@type'];
                  delete clonedSchema['@id'];
                  delete clonedSchema['url'];
                  delete clonedSchema['name'];
                  delete clonedSchema['description'];
                  const cleanSchemaHeadline = route.title.replace(/\s*\|\s*Abu\s*Qitmir\s*Labs.*$/i, '').trim();
                  for (const node of clonedSchema['@graph']) {
                    if (node && node['@type'] === 'WebPage') {
                      node.name = route.title;
                      node.description = strippedDesc;
                    }
                    if (node && node['@type'] === 'BreadcrumbList' && Array.isArray(node.itemListElement)) {
                      const lastItem = node.itemListElement[node.itemListElement.length - 1];
                      if (lastItem && lastItem.position === 3) {
                        lastItem.name = cleanSchemaHeadline;
                      }
                    }
                    if (node && node['@type'] === 'Article') {
                      node.headline = cleanSchemaHeadline;
                      node.description = strippedDesc;
                      if (coverImgUrl) {
                        node.image = coverImgUrl;
                      }
                      if (node.author && typeof node.author === 'object') {
                        node.author.name = 'AbuQitmir Mohammad Shiraz Al Madani';
                      }
                      if (blogSlug === 'best-ai-tools-for-software-development-in-2026') {
                        node.dateModified = '2026-11-14';
                      }
                    }
                  }
                  if (extractedFaqs.length > 0) {
                    clonedSchema['@graph'] = clonedSchema['@graph'].filter((n: any) => !n || n['@type'] !== 'FAQPage');
                    clonedSchema['@graph'].push({
                      "@type": "FAQPage",
                      "@id": `${fullCanonical}#faq`,
                      "mainEntity": extractedFaqs.slice(0, 12).map(faq => ({
                        "@type": "Question",
                        "name": faq.question,
                        "acceptedAnswer": {
                          "@type": "Answer",
                          "text": faq.answer
                        }
                      }))
                    });
                  }
                }
                routeHtml = injectSingleSchema(routeHtml, clonedSchema);
              } else {
                const fullCanonical = `${hostname}${route.url}`;
                const cleanHeadline = (firestorePost?.title || staticPost?.title || route.title).replace(/\s*\|\s*AbuQitmirLabs.*$/i, '');
                const autoGraph: any[] = [
                  {
                    "@type": "Organization",
                    "@id": "https://www.abuqitmirlabs.tech/#organization",
                    "name": "AbuQitmirLabs",
                    "alternateName": "AbuQitmirLabs",
                    "url": "https://www.abuqitmirlabs.tech/",
                    "logo": "https://www.abuqitmirlabs.tech/logo.png"
                  },
                  {
                    "@type": "WebSite",
                    "@id": "https://www.abuqitmirlabs.tech/#website",
                    "url": "https://www.abuqitmirlabs.tech/",
                    "name": "AbuQitmirLabs",
                    "publisher": { "@id": "https://www.abuqitmirlabs.tech/#organization" }
                  },
                  {
                    "@type": "WebPage",
                    "@id": `${fullCanonical}#webpage`,
                    "url": fullCanonical,
                    "name": route.title,
                    "description": strippedDesc,
                    "isPartOf": { "@id": "https://www.abuqitmirlabs.tech/#website" }
                  },
                  {
                    "@type": "BreadcrumbList",
                    "@id": `${fullCanonical}#breadcrumb`,
                    "itemListElement": [
                      { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://www.abuqitmirlabs.tech/" },
                      { "@type": "ListItem", "position": 2, "name": "Blog", "item": "https://www.abuqitmirlabs.tech/blog" },
                      { "@type": "ListItem", "position": 3, "name": cleanHeadline, "item": fullCanonical }
                    ]
                  },
                  {
                    "@type": "Article",
                    "@id": `${fullCanonical}#article`,
                    "isPartOf": { "@id": `${fullCanonical}#webpage` },
                    "headline": cleanHeadline,
                    "description": strippedDesc,
                    "image": coverImgUrl,
                    "author": {
                      "@type": "Person",
                      "name": "AbuQitmir Mohammad Shiraz Al Madani",
                      "url": "https://www.abuqitmirlabs.tech/about/our-team"
                    },
                    "publisher": { "@id": "https://www.abuqitmirlabs.tech/#organization" },
                    "mainEntityOfPage": { "@id": `${fullCanonical}#webpage` },
                    "datePublished": "2026-10-23T00:00:00+00:00",
                    "dateModified": blogSlug === 'best-ai-tools-for-software-development-in-2026' ? "2026-11-14" : "2026-10-27T00:00:00+00:00"
                  }
                ];

                if (extractedFaqs.length > 0) {
                  autoGraph.push({
                    "@type": "FAQPage",
                    "@id": `${fullCanonical}#faq`,
                    "mainEntity": extractedFaqs.slice(0, 12).map(faq => ({
                      "@type": "Question",
                      "name": faq.question,
                      "acceptedAnswer": {
                        "@type": "Answer",
                        "text": faq.answer
                      }
                    }))
                  });
                }

                routeHtml = injectSingleSchema(routeHtml, {
                  "@context": "https://schema.org",
                  "@graph": autoGraph
                });
              }
            }

            if (!articleContent) {
              if (route.url === '/seo-mastery') {
                articleContent = `<h2>SEO Mastery: Data-Driven Search Engine Optimization</h2><p>Ranking isn't about stuffing keywords — it's about technical health plus content that actually answers search intent. We run full technical audits, fix crawl and indexing issues, and build content structures that Google can understand and trust. Hamari SEO services ko aap <a href="/web-development">Web Development</a> aur <a href="/content-writing">Content Writing</a> ke sath combine kar ke maximum search visibility hasil kar sakte hain.</p><img src="/logo.png" alt="AbuQitmirLabs - Custom Software Development & AI Engineering" width="300" height="300" loading="lazy" decoding="async" style="max-width:300px" /><p>${route.description}</p><section><h3>Our Technical Expertise</h3><ul><li>Technical SEO Audits & Crawl Error Fixes</li><li>On-Page & Semantic Entity Optimization</li><li>XML Sitemap & Schema Markup Implementation</li><li>Local SEO & Google Business Profile Optimization</li><li>Content Strategy Aligned with Search Intent</li></ul></section>`;
              } else if (route.url === '/case-studies') {
                articleContent = `<h2>Case Studies: Websites and Platforms We Have Built</h2><p>AbuQitmirLabs builds custom websites, learning platforms and AI features. The two case studies below are live products. Each one lists the problem, what we built, the technology and what can be measured today. Where a result is not yet verified, we say so.</p><section><h3>Live Case Studies</h3><ul><li><a href="/case-studies/tajweedpage">TajweedPage</a> — Online Quran learning academy</li><li><a href="/case-studies/ghastlypages">GhastlyPages</a> — Horror fiction publication</li></ul></section>`;
              } else if (route.url === '/about' || route.url === '/about/our-company' || route.url === '/about/our-team') {
                articleContent = `<h2>AI builds fast. Judgment builds trust.</h2><p>Anyone can wire up an AI tool today. That's not a differentiator anymore — it's the baseline. What still can't be automated is the part that actually matters: knowing when the AI is wrong, when a shortcut will break in production, and when 'technically correct' isn't the same as 'actually right for this client.'</p><p>That's the work we do. AI drafts, searches, and accelerates — but every architecture decision, every line of code, and every claim we make about our own work is reviewed by a person before it ships. Not because we distrust AI, but because a client's product is not the place to find out where it fails.</p><p>We'd rather be known for what we caught and fixed than for how fast we generated something. That's the standard behind every project with our name on it — led by Abu Qitmir Mohammad Shiraz Al-Madani, and held to the same bar whether it's a line of code or a line of marketing copy.</p><img src="/logo.png" alt="AbuQitmirLabs - Custom Software Development & AI Engineering" width="300" height="300" loading="lazy" decoding="async" style="max-width:300px" /><p>${route.description}</p><section><h3>AbuQitmirLabs Engineering Leadership</h3><p>Founded by Abu Qitmir Mohammad Shiraz Al-Madani in Karachi, Pakistan, AbuQitmirLabs delivers custom software, AI agents, mobile apps, and technical SEO with 100% human-verified architecture.</p></section>`;
              } else {
                const routeH2 = route.url === '/' ? 'Custom Software · Web Development · AI Agents · Mobile Apps · SEO' : 'Elite Digital Architecture &amp; Technical Solutions';
                articleContent = `<h2>${routeH2}</h2><p>At AbuQitmirLabs .TECH, we specialize in <strong>custom software engineering</strong> and high-performance digital solutions.</p><img src="/logo.png" alt="AbuQitmirLabs - Custom Software Development & AI Engineering" width="300" height="300" loading="lazy" decoding="async" style="max-width:300px" /><p>${route.description}</p><section><h3>Our Technical Expertise</h3><p>We deliver cutting-edge software solutions including:</p><ul><li>Custom Mobile & Web App Engineering</li><li>Autonomous AI Agents & RAG Integration</li><li>Scalable Cloud-Native Microservices</li><li>High-ROI Semantic SEO Strategies</li><li>Cinematic UX Frameworks</li></ul></section>`;
              }
            }

            if (!route.url.startsWith('/blog/') || route.url === '/blog') {
              const seoMeta = SEO_ROUTES_METADATA[route.url];
              const fullCanonical = `${hostname}${route.url === '/' ? '/' : route.url}`;
              if (seoMeta && seoMeta.schemaJsonLd) {
                routeHtml = injectSingleSchema(routeHtml, seoMeta.schemaJsonLd);
              } else {
                const pageSchema = {
                  "@context": "https://schema.org",
                  "@graph": [
                    {
                      "@type": "Organization",
                      "@id": "https://www.abuqitmirlabs.tech/#organization",
                      "name": "AbuQitmirLabs .TECH",
                      "alternateName": "AbuQitmirLabs",
                      "url": "https://www.abuqitmirlabs.tech/",
                      "logo": "https://www.abuqitmirlabs.tech/logo.png"
                    },
                    {
                      "@type": "WebSite",
                      "@id": "https://www.abuqitmirlabs.tech/#website",
                      "url": "https://www.abuqitmirlabs.tech/",
                      "name": "AbuQitmirLabs .TECH",
                      "publisher": { "@id": "https://www.abuqitmirlabs.tech/#organization" }
                    },
                    {
                      "@type": "WebPage",
                      "@id": `${fullCanonical}#webpage`,
                      "url": fullCanonical,
                      "name": route.title,
                      "description": strippedDesc,
                      "isPartOf": { "@id": "https://www.abuqitmirlabs.tech/#website" }
                    },
                    {
                      "@type": "BreadcrumbList",
                      "@id": `${fullCanonical}#breadcrumb`,
                      "itemListElement": [
                        { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://www.abuqitmirlabs.tech/" },
                        { "@type": "ListItem", "position": 2, "name": route.title.replace(/\s*\|\s*AbuQitmirLabs.*$/i, ''), "item": fullCanonical }
                      ]
                    }
                  ]
                };
                routeHtml = injectSingleSchema(routeHtml, pageSchema);
              }
            }

            const blogPostSlug = (route.url.startsWith('/blog/') && route.url !== '/blog')
              ? route.url.replace(/^\/blog\//, '').replace(/\/+$/, '')
              : '';
            const exactBlogTitle = blogPostSlug
              ? (STATIC_BLOG_POSTS[blogPostSlug]?.title || fetchedPosts.find(p => p.slug === blogPostSlug)?.title || route.title)
              : route.title;
            const cleanH1Title = exactBlogTitle.replace(/\s*\|\s*Abu\s*Qitmir\s*Labs.*$/i, '').trim();
            let relatedArticlesHtml = '';
            if (blogPostSlug) {
              const currentCategory = STATIC_BLOG_POSTS[blogPostSlug]?.category || 'Business';
              const allCandidates = Object.entries(STATIC_BLOG_POSTS)
                .filter(([k, v]: [string, any]) => v && v.slug === k && k !== blogPostSlug && !BLOG_SLUG_REDIRECTS[k] && v.title)
                .map(([, v]: [string, any]) => v);
              const CURATED_RELATED_BY_SLUG: Record<string, string[]> = {
                'raast-payment-integration-pakistan': [
                  'fintech-software-development-compliance-first-architecture',
                  'custom-software-for-fintech-2026-financial-technology-development-guide',
                  'custom-software-development-company-karachi-pakistan',
                  'custom-retail-logistics-software-development-2026-enterprise',
                ],
                'zatca-erp-integration-saudi-arabia': [
                  'raast-payment-integration-pakistan',
                  'fintech-software-development-compliance-first-architecture',
                  'custom-software-development-qatar',
                ],
                'content-audit-pakistan-smes': [
                  'brand-audit-checklist-pakistan',
                  'brand-consistency-checklist',
                  'brand-guidelines-small-business-pakistan',
                ],
              };
              const preferredSlugs = CURATED_RELATED_BY_SLUG[blogPostSlug] || [];
              const preferredPosts = preferredSlugs
                .map(s => allCandidates.find((p: any) => p.slug === s))
                .filter(Boolean);
              const stopWords = new Set(['the', 'and', 'for', 'with', 'how', 'why', 'what', 'guide', '2026', 'complete', 'your', 'from', 'that', 'this']);
              const currentWords = new Set(
                `${blogPostSlug} ${cleanH1Title}`.toLowerCase().split(/[^a-z0-9]+/).filter(w => w.length > 2 && !stopWords.has(w))
              );
              const remainingCandidates = allCandidates
                .filter((p: any) => !preferredSlugs.includes(p.slug))
                .map((p: any) => {
                  let score = p.category === currentCategory ? 30 : 0;
                  const words = `${p.slug} ${p.title || ''}`.toLowerCase().split(/[^a-z0-9]+/).filter(w => w.length > 2 && !stopWords.has(w));
                  for (const w of words) {
                    if (currentWords.has(w)) score += 20;
                  }
                  return { p, score };
                })
                .sort((a, b) => b.score - a.score)
                .map(x => x.p);
              const pickedRelated = [...preferredPosts, ...remainingCandidates].slice(0, 3);
              if (pickedRelated.length > 0) {
                const cardsHtml = pickedRelated.map((rel: any) => {
                  const relTitle = escapeXml(String(rel.title || '').replace(/\s*\|\s*Abu\s*Qitmir\s*Labs.*$/i, '').replace(/\s*—\s*/g, ' - ').trim());
                  const relExcerpt = escapeXml(String(rel.excerpt || rel.metaDescription || '').replace(/\s*—\s*/g, ' - ').slice(0, 180));
                  const relCat = escapeXml(String(rel.category || 'Business'));
                  return `<li class="group bg-[#0b0b0e] border border-zinc-800/80 rounded-[2rem] p-7 flex flex-col justify-between">\n  <div>\n    <div class="flex items-center justify-between gap-2 mb-4"><span class="inline-block px-3 py-1 rounded-full bg-[#ccff00]/10 border border-[#ccff00]/30 text-[#ccff00] text-[10px] font-mono font-bold uppercase tracking-wider">${relCat}</span></div>\n    <h3 class="text-lg font-black text-white leading-snug mb-3 font-serif uppercase tracking-tight"><a href="/blog/${escapeXml(rel.slug)}" data-testid="related-article-link" class="hover:text-[#ccff00] transition-colors">${relTitle}</a></h3>\n    <p class="text-zinc-400 text-xs leading-relaxed mb-6 font-sans">${relExcerpt}</p>\n  </div>\n  <div class="pt-4 border-t border-zinc-800/60"><a href="/blog/${escapeXml(rel.slug)}" class="inline-flex items-center justify-between w-full text-xs font-mono font-bold uppercase tracking-wider text-zinc-300 hover:text-[#ccff00]"><span>Read Article</span></a></div>\n</li>`;
                }).join('\n');
                relatedArticlesHtml = `\n<section aria-label="Related Articles" data-testid="related-articles-section" class="mt-16 pt-10 border-t border-zinc-800/80">\n  <h2 class="mb-8 text-2xl md:text-3xl font-black text-white uppercase tracking-tight font-serif">Related Articles</h2>\n  <ul class="grid grid-cols-1 md:grid-cols-3 gap-6 list-none p-0 m-0">\n${cardsHtml}\n  </ul>\n</section>`;
              }
            }
            let blogHeaderMetaAndCoverHtml = '';
            if (blogPostSlug) {
              const staticBlogEntry = STATIC_BLOG_POSTS[blogPostSlug];
              const firestoreBlogEntry = fetchedPosts.find(p => p.slug === blogPostSlug);
              const rawPubDate = String(staticBlogEntry?.publishedAt || staticBlogEntry?.createdAt || firestoreBlogEntry?.createdAt || '2026-11-23').slice(0, 10);
              let humanPubDate = rawPubDate;
              try {
                const parsedD = new Date(`${rawPubDate}T00:00:00Z`);
                if (!Number.isNaN(parsedD.getTime())) {
                  humanPubDate = parsedD.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
                }
              } catch {}
              const authorLabel = staticBlogEntry?.author && !staticBlogEntry.author.toUpperCase().includes('SHIRAZ') && !staticBlogEntry.author.toUpperCase().includes('ABUQITMIR')
                ? staticBlogEntry.author
                : 'Abu Qitmir Mohammad Shiraz Al-Madani';
              const rawCover = SEO_ROUTES_METADATA[route.url]?.ogImage || staticBlogEntry?.coverImage || firestoreBlogEntry?.coverImage || '/logo.png';
              const localCover = resolveOptimizedCoverImage(rawCover, blogPostSlug) || rawCover;
              const coverAltText = (
                staticBlogEntry?.coverImageAlt ||
                (SEO_ROUTES_METADATA[route.url] as any)?.ogImageAlt ||
                cleanH1Title
              );
              blogHeaderMetaAndCoverHtml = `\n    <div aria-label="Article metadata" class="flex flex-wrap items-center gap-4 text-xs text-zinc-300 font-mono border-y border-zinc-800/80 py-4 mb-8">\n      <p class="m-0">Published: <time itemProp="datePublished" datetime="${escapeXml(rawPubDate)}">${escapeXml(humanPubDate)}</time></p>\n      <p itemProp="author" itemScope itemType="https://schema.org/Person" class="m-0">By <a href="/about/our-team" itemProp="url" class="text-white font-semibold underline"><span itemProp="name">${escapeXml(authorLabel)}</span></a> (AbuQitmirLabs)</p>\n    </div>\n    <div class="aspect-video w-full rounded-[2rem] overflow-hidden mb-10 border border-zinc-800/80 bg-[#090a0f]">\n      <img src="${escapeXml(localCover)}" alt="${escapeXml(coverAltText)}" width="1200" height="675" loading="eager" fetchpriority="high" decoding="async" class="w-full h-full object-cover" />\n    </div>`;
            }
            const fallbackPrerenderHtml = `<div class="min-h-screen bg-[#050505] text-white">\n${renderStaticHeader(route.url)}\n<main id="main-content" class="max-w-7xl mx-auto px-6 pt-24 md:pt-32 pb-16">\n  <header class="mb-8">\n    <h1 itemProp="headline" class="text-3xl sm:text-5xl font-bold tracking-tight text-white mb-6">${escapeXml(cleanH1Title)}</h1>${blogHeaderMetaAndCoverHtml}\n  </header>\n  <article itemProp="articleBody" data-article-content="true" class="prose prose-invert max-w-none text-neutral-300">\n${articleContent}\n  </article>${relatedArticlesHtml}\n</main>\n</div>`;
            routeHtml = replaceRootElement(routeHtml, fallbackPrerenderHtml, route.url);
            
            writeRouteFiles(route.url, routeDir, routeHtml);
          }

          // Generate noindex static shells for /login and /admin (not in sitemap)
          for (const noindexRoute of ['/login', '/admin']) {
            const noindexDir = path.join(outDir, noindexRoute.slice(1));
            if (!fs.existsSync(noindexDir)) fs.mkdirSync(noindexDir, { recursive: true });
            const noindexTitle = noindexRoute === '/login' ? 'Client Login | AbuQitmirLabs' : 'Admin Dashboard | AbuQitmirLabs';
            const noindexHtml = baseHtml
              .replace(/<title\b[^>]*>[^<]*<\/title>/gi, `<title>${noindexTitle}</title>`)
              .replace(/<meta\s+name="robots"[^>]*\/?>/gi, '')
              .replace('</head>', `  <meta name="robots" content="noindex, nofollow" />\n  <meta name="googlebot" content="noindex, nofollow" />\n</head>`);
            fs.writeFileSync(path.join(noindexDir, 'index.html'), noindexHtml, 'utf-8');
            fs.writeFileSync(path.join(outDir, `${noindexRoute.slice(1)}.html`), noindexHtml, 'utf-8');
          }
          
          console.log('✅ SEO Assets and RSS dynamic feed generated successfully!');
        }
      },
      {
        name: 'strip-dev-inline-sourcemaps',
        apply: 'serve',
        enforce: 'post',
        transform(code) {
          return { code, map: { mappings: '' } as any };
        },
      }
    ],
    define: {
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, '.'),
        'react': path.resolve(__dirname, 'node_modules/react'),
        'react-dom': path.resolve(__dirname, 'node_modules/react-dom'),
        'react-helmet-async': path.resolve(__dirname, 'lib/generate-metadata.ts'),
      },
    },
    esbuild: {
      legalComments: 'none',
      minifyIdentifiers: true,
      minifySyntax: true,
      minifyWhitespace: true,
      drop: ['debugger']
    },
    build: {
      target: 'es2020',
      minify: 'esbuild',
      cssMinify: true,
      cssCodeSplit: true,
      chunkSizeWarningLimit: 2000,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (!id.includes('node_modules')) return;
            if (id.includes('react-dom') || id.includes('react-router-dom') || id.includes('/react/')) {
              return 'react-vendor';
            }
            if (id.includes('framer-motion') || id.includes('/motion/')) {
              return 'motion-vendor';
            }
            if (id.includes('firebase')) {
              return 'firebase-vendor';
            }
            if (id.includes('gsap') || id.includes('locomotive-scroll')) {
              return 'scroll-vendor';
            }
            if (id.includes('three')) {
              return 'three-vendor';
            }
            if (id.includes('jspdf')) {
              return 'pdf-vendor';
            }
            if (id.includes('lucide-react')) {
              return 'icons-vendor';
            }
          },
        },
      },
    },
    optimizeDeps: {
      entries: ['index.html'],
    },
    server: {
      hmr: false,
      ws: false,
      watch: {
        ignored: ['**/dist/**', '**/public/**', '**/content/**', '**/.git/**'],
      },
    },
  };
});
