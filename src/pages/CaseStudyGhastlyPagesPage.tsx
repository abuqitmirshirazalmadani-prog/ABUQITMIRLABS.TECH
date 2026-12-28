import React from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronRight, ExternalLink, CheckCircle } from 'lucide-react';
import SEO from '../components/SEO';
import Header from '../components/Header';
import Footer from '../components/Footer';
import Breadcrumbs from '../components/Breadcrumbs';

const IMPLEMENTED_FEATURES = [
  'A home page with a featured story grid and category browsing.',
  'Eight categories: Psychological, Ghost Stories, Micro Horror, Two-Sentence, Urban Legends, Creepypasta, True Horror and Urdu Horror.',
  'A submission page for writers and a contact page.',
  'An audio section (EN and اردو) and original horror characters.',
  'Structured page titles, descriptions and social metadata on every page.',
  'A weekly newsletter sign-up block.',
  'Admin and sign-in routes for the publishing team.',
];

const TECH_STACK = [
  {
    category: 'Frontend',
    details:
      'React 19.2 with TypeScript 5.8, TanStack Start 1.168 (full-stack framework with file-based routing and server-side rendering), TanStack Router 1.170 and TanStack Query 5.101, Vite 8 as build tool.',
  },
  {
    category: 'Styling and UI',
    details:
      'Tailwind CSS 4.2 with shadcn/ui components on Radix UI primitives, lucide-react icons, sonner notifications.',
  },
  {
    category: 'Motion',
    details: 'GSAP 3.15 and Framer Motion 12 for scroll and motion effects.',
  },
  {
    category: 'Forms and content',
    details: 'react-hook-form with Zod validation, react-markdown for story content.',
  },
  {
    category: 'Backend and data',
    details:
      'Lovable Cloud, a PostgreSQL-based backend providing the database, email and social sign-in, and storage for images, audio and video. Accessed through supabase-js 2.110. Server logic runs as TanStack server functions (createServerFn) and server routes under src/routes/api, with row-level security policies on the data.',
  },
  {
    category: 'Hosting',
    details:
      'Built with Nitro 3 and deployed to Cloudflare Workers (edge runtime). Served at ghastlypages.com, with the Lovable preview domain used for staging only.',
  },
  {
    category: 'SEO and measurement',
    details:
      'Google Analytics 4 and Search Console verification. JSON-LD structured data (Article, Organization, BreadcrumbList, FAQPage, AudioObject), sitemap.xml, robots.txt, llms.txt and a PWA manifest.',
  },
];

const CATEGORY_BREAKDOWN = [
  { category: 'True Horror', stories: 16 },
  { category: 'Ghost Stories', stories: 13 },
  { category: 'Psychological Horror', stories: 5 },
  { category: 'Creepypasta', stories: 4 },
  { category: 'Urban Legends', stories: 3 },
  { category: 'Micro Horror', stories: 2 },
  { category: 'Two-Sentence Horror', stories: 2 },
  { category: 'Urdu Horror', stories: 2 },
];

export default function CaseStudyGhastlyPagesPage() {
  const customBreadcrumbItems = [
    { name: 'Home', to: '/' },
    { name: 'Case Studies', to: '/case-studies' },
    { name: 'GhastlyPages' },
  ];

  const caseStudySchema = {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    '@id': 'https://www.abuqitmirlabs.tech/case-studies/ghastlypages#article',
    headline: 'GhastlyPages Case Study | TanStack & Edge | AbuQitmirLabs',
    description:
      'Technical case study of ghastlypages.com: React 19, TanStack Start, PostgreSQL, Cloudflare Workers, and verified database metrics (Dec 2026).',
    url: 'https://www.abuqitmirlabs.tech/case-studies/ghastlypages',
    datePublished: '2026-12-28T00:00:00+05:00',
    dateModified: '2026-12-28T00:00:00+05:00',
    author: {
      '@type': 'Person',
      name: 'AbuQitmir Mohammad Shiraz Al Madani',
    },
    publisher: {
      '@type': 'Organization',
      '@id': 'https://www.abuqitmirlabs.tech/#organization',
      name: 'AbuQitmirLabs',
      logo: {
        '@type': 'ImageObject',
        url: 'https://www.abuqitmirlabs.tech/logo.png',
      },
    },
  };

  return (
    <div className="min-h-screen bg-black text-white font-sans selection:bg-[#ccff00] selection:text-black">
      <SEO
        title="GhastlyPages Case Study | TanStack & Edge | AbuQitmirLabs"
        description="Technical case study of ghastlypages.com: React 19, TanStack Start, PostgreSQL, Cloudflare Workers, and verified database metrics (Dec 2026)."
        canonical="https://www.abuqitmirlabs.tech/case-studies/ghastlypages"
        ogTitle="GhastlyPages Case Study | TanStack & Edge | AbuQitmirLabs"
        ogDescription="Technical case study of ghastlypages.com: React 19, TanStack Start, PostgreSQL, Cloudflare Workers, and verified database metrics (Dec 2026)."
        ogImage="https://www.abuqitmirlabs.tech/images/case-study-ghastlypages.webp"
        ogType="article"
        publishedTime="2026-12-28T00:00:00+05:00"
        modifiedTime="2026-12-28T00:00:00+05:00"
        schema={caseStudySchema}
      />

      <Header />

      <div className="relative pt-24 bg-black">
        <Breadcrumbs customItems={customBreadcrumbItems} />
      </div>

      {/* Hero Section */}
      <section className="relative bg-black text-white pt-16 pb-24 overflow-hidden border-b border-white/10">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[650px] h-[300px] bg-red-900/10 blur-[120px] pointer-events-none" />

        <div className="max-w-5xl mx-auto px-6 md:px-12 relative z-10 space-y-8">
          <div className="flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-widest">
            <a
              href="https://www.ghastlypages.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-1.5 border border-white/15 bg-zinc-950 hover:border-[#ccff00] text-[#ccff00] transition-colors"
            >
              ghastlypages.com <ExternalLink size={12} />
            </a>
            <span className="px-4 py-1.5 border border-red-900/60 bg-red-950/20 text-red-300">
              Own Project · Horror Fiction Publication
            </span>
          </div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-serif italic font-light text-4xl sm:text-6xl md:text-7xl leading-tight tracking-tight"
          >
            Case Study 2: GhastlyPages
          </motion.h1>

          <p className="text-zinc-300 text-base sm:text-lg max-w-3xl font-light leading-relaxed">
            An own project by AbuQitmirLabs (associated with the Facebook page profile ID 61592127200984). Facts come from the live site (retrieved 27 December 2026) and the owner&apos;s database (checked 28 December 2026).
          </p>

          {/* Verified DB Snapshot Row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 border-t border-white/10 pt-8">
            <div>
              <span className="block font-mono text-3xl sm:text-4xl font-bold text-[#ccff00]">55</span>
              <span className="block text-[10px] sm:text-xs uppercase tracking-wider text-zinc-400 mt-1">
                Published Stories
              </span>
            </div>
            <div>
              <span className="block font-mono text-3xl sm:text-4xl font-bold text-[#ccff00]">6</span>
              <span className="block text-[10px] sm:text-xs uppercase tracking-wider text-zinc-400 mt-1">
                Blog Posts (61 Total)
              </span>
            </div>
            <div>
              <span className="block font-mono text-3xl sm:text-4xl font-bold text-[#ccff00]">440</span>
              <span className="block text-[10px] sm:text-xs uppercase tracking-wider text-zinc-400 mt-1">
                Visits (29 Nov – 28 Dec)
              </span>
            </div>
            <div>
              <span className="block font-mono text-3xl sm:text-4xl font-bold text-[#ccff00]">2.7K</span>
              <span className="block text-[10px] sm:text-xs uppercase tracking-wider text-zinc-400 mt-1">
                Facebook Followers
              </span>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-white/10 bg-zinc-950">
            <img
              src="/images/case-study-ghastlypages.webp"
              alt="GhastlyPages horror fiction publication preview"
              width="1200"
              height="675"
              loading="eager"
              decoding="async"
              className="w-full h-auto max-h-[460px] object-cover"
            />
          </div>
        </div>
      </section>

      {/* Main Content Sections */}
      <main className="max-w-5xl mx-auto px-6 md:px-12 py-20 space-y-20">
        {/* 1. Business type */}
        <section className="space-y-4 border-b border-white/10 pb-14">
          <span className="font-mono text-xs text-[#ccff00] uppercase tracking-widest block">01</span>
          <h2 className="font-serif italic font-light text-3xl sm:text-4xl text-white">
            Business type
          </h2>
          <p className="text-zinc-300 text-base leading-relaxed font-light">
            An online horror fiction publication: original stories, creepypasta, psychological fiction, short micro-horror and Urdu horror, with an audio section and a reader submission route.
          </p>
        </section>

        {/* 2. Actual problem */}
        <section className="space-y-4 border-b border-white/10 pb-14">
          <span className="font-mono text-xs text-[#ccff00] uppercase tracking-widest block">02</span>
          <h2 className="font-serif italic font-light text-3xl sm:text-4xl text-white">
            Actual problem
          </h2>
          <p className="text-zinc-300 text-base leading-relaxed font-light">
            A new fiction publication has to be found by readers, be easy to browse on a phone, and give writers a simple way to submit stories. Without this, the Facebook page would have to carry all discovery.
          </p>
        </section>

        {/* 3. What AbuQitmirLabs implemented */}
        <section className="space-y-6 border-b border-white/10 pb-14">
          <span className="font-mono text-xs text-[#ccff00] uppercase tracking-widest block">03</span>
          <h2 className="font-serif italic font-light text-3xl sm:text-4xl text-white">
            What AbuQitmirLabs implemented
          </h2>
          <p className="text-zinc-400 text-sm">Per the live site, the platform includes:</p>
          <ul className="space-y-4">
            {IMPLEMENTED_FEATURES.map((item) => (
              <li key={item} className="flex items-start gap-3 text-zinc-200 text-sm sm:text-base font-light leading-relaxed">
                <CheckCircle className="text-emerald-400 shrink-0 mt-1" size={16} />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* 4. Technologies used */}
        <section className="space-y-6 border-b border-white/10 pb-14">
          <span className="font-mono text-xs text-[#ccff00] uppercase tracking-widest block">04</span>
          <h2 className="font-serif italic font-light text-3xl sm:text-4xl text-white">
            Technologies used
          </h2>
          <div className="divide-y divide-white/10 border border-white/10 bg-zinc-950/60">
            {TECH_STACK.map((row) => (
              <div key={row.category} className="p-5 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6">
                <h3 className="md:col-span-4 font-mono text-xs uppercase tracking-wider text-[#ccff00]">
                  {row.category}
                </h3>
                <p className="md:col-span-8 text-sm text-zinc-300 font-light leading-relaxed">
                  {row.details}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 5. Measured result */}
        <section className="space-y-8 border-b border-white/10 pb-14">
          <div className="space-y-3">
            <span className="font-mono text-xs text-[#ccff00] uppercase tracking-widest block">05</span>
            <h2 className="font-serif italic font-light text-3xl sm:text-4xl text-white">
              Measured result
            </h2>
            <p className="text-zinc-300 text-sm sm:text-base font-light leading-relaxed">
              <strong className="text-white font-semibold">Original database record (checked 28 December 2026):</strong>
            </p>
            <ul className="space-y-2 text-sm sm:text-base text-zinc-200 font-light pl-5 list-disc">
              <li>55 published stories, plus 6 blog posts (61 items in total).</li>
              <li>440 visits in the last 30 days (29 November to 28 December 2026).</li>
              <li>8 categories, all shown on the site.</li>
              <li>Social figure: 2.7K Facebook followers (<a href="https://www.facebook.com/profile.php?id=61592127200984" target="_blank" rel="noopener noreferrer" className="text-[#ccff00] underline">Facebook Page</a>).</li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="font-mono text-xs uppercase tracking-widest text-[#ccff00]">
              Stories by category (published stories, from the database)
            </h3>
            <div className="overflow-x-auto border border-white/10 bg-zinc-950">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-white/10 bg-white/[0.03] font-mono text-xs uppercase tracking-wider text-[#ccff00]">
                    <th className="py-4 px-5">Category</th>
                    <th className="py-4 px-5 text-right">Stories</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10 text-zinc-200">
                  {CATEGORY_BREAKDOWN.map((row) => (
                    <tr key={row.category}>
                      <td className="py-3.5 px-5 text-white">{row.category}</td>
                      <td className="py-3.5 px-5 text-right font-mono text-emerald-400">{row.stories}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed font-light">
              Total: 47 stories carry a category. One story has no category. Three character labels (The Smiling Man, The Whisper Man, The Butcher of Harrow Street) are not stories.
            </p>
          </div>

          <div className="p-5 border border-white/10 bg-zinc-950/80 text-xs sm:text-sm text-zinc-400 space-y-2">
            <p className="text-zinc-200 font-semibold">Reporting note (replacing earlier estimates):</p>
            <p>
              Earlier drafts referenced &ldquo;100+ stories&rdquo; and &ldquo;5,000+ readers&rdquo;. Those figures have been replaced by the verified database counts above: 55 published stories (61 with blog posts) and 440 visits in 30 days.
            </p>
          </div>
        </section>

        {/* 6. Ownership and testimonial */}
        <section className="space-y-4 border-b border-white/10 pb-14">
          <span className="font-mono text-xs text-[#ccff00] uppercase tracking-widest block">06</span>
          <h2 className="font-serif italic font-light text-3xl sm:text-4xl text-white">
            Ownership and testimonial
          </h2>
          <p className="text-zinc-300 text-sm sm:text-base font-light leading-relaxed">
            This is an own project by AbuQitmirLabs. All metrics above come directly from the owner&apos;s original database record (checked 28 December 2026). No testimonial is included.
          </p>
        </section>

        {/* Related Links */}
        <section className="space-y-6">
          <h2 className="font-mono text-xs text-zinc-400 uppercase tracking-widest">
            Related case studies &amp; capabilities
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs font-mono">
            <Link to="/case-studies" className="p-4 border border-white/10 bg-zinc-950 hover:border-[#ccff00] text-zinc-200 hover:text-[#ccff00] flex items-center justify-between transition-colors">
              <span>All Case Studies</span>
              <ChevronRight size={14} />
            </Link>
            <Link to="/case-studies/tajweedpage" className="p-4 border border-white/10 bg-zinc-950 hover:border-[#ccff00] text-zinc-200 hover:text-[#ccff00] flex items-center justify-between transition-colors">
              <span>TajweedPage Case Study</span>
              <ChevronRight size={14} />
            </Link>
            <Link to="/web-development" className="p-4 border border-white/10 bg-zinc-950 hover:border-[#ccff00] text-zinc-200 hover:text-[#ccff00] flex items-center justify-between transition-colors">
              <span>Web Development</span>
              <ChevronRight size={14} />
            </Link>
            <Link to="/custom-software" className="p-4 border border-white/10 bg-zinc-950 hover:border-[#ccff00] text-zinc-200 hover:text-[#ccff00] flex items-center justify-between transition-colors">
              <span>Custom Software</span>
              <ChevronRight size={14} />
            </Link>
            <Link to="/seo-mastery" className="p-4 border border-white/10 bg-zinc-950 hover:border-[#ccff00] text-zinc-200 hover:text-[#ccff00] flex items-center justify-between transition-colors">
              <span>SEO Mastery</span>
              <ChevronRight size={14} />
            </Link>
            <Link to="/content-writing" className="p-4 border border-white/10 bg-zinc-950 hover:border-[#ccff00] text-zinc-200 hover:text-[#ccff00] flex items-center justify-between transition-colors">
              <span>Content Writing</span>
              <ChevronRight size={14} />
            </Link>
            <Link to="/brand-building" className="p-4 border border-white/10 bg-zinc-950 hover:border-[#ccff00] text-zinc-200 hover:text-[#ccff00] flex items-center justify-between transition-colors">
              <span>Brand Building</span>
              <ChevronRight size={14} />
            </Link>
            <Link to="/contact" className="p-4 border border-white/10 bg-zinc-950 hover:border-[#ccff00] text-zinc-200 hover:text-[#ccff00] flex items-center justify-between transition-colors">
              <span>Discuss Your Project</span>
              <ChevronRight size={14} />
            </Link>
          </div>
        </section>

        {/* Closing CTA */}
        <section className="pt-12 border-t border-white/10 text-center space-y-6">
          <h2 className="font-serif italic font-light text-4xl sm:text-5xl text-white">
            Have a platform that needs to grow?
          </h2>
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 px-9 py-4 bg-[#ccff00] text-black font-bold uppercase text-xs tracking-widest hover:bg-white transition-colors"
          >
            Discuss your project <ArrowRight size={15} />
          </Link>
        </section>
      </main>

      <Footer />
    </div>
  );
}
