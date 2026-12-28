import React from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronRight, ExternalLink, CheckCircle } from 'lucide-react';
import SEO from '../components/SEO';
import Header from '../components/Header';
import Footer from '../components/Footer';
import Breadcrumbs from '../components/Breadcrumbs';

const TECH_STACK = [
  {
    category: 'Framework and language',
    details:
      'Next.js 14.2.3 (App Router, server and client components, API route handlers, built-in SEO metadata, sitemap and robots), React 18, TypeScript 5.',
  },
  {
    category: 'Styling and UI',
    details:
      'Tailwind CSS 3.4.1 with PostCSS and Autoprefixer, Radix UI slot primitive, class-variance-authority, clsx, tailwind-merge, Lucide React icons.',
  },
  {
    category: 'Fonts',
    details:
      'Google Fonts via next/font (Inter, Cormorant Garamond, Cinzel Decorative, Marcellus, Lora).',
  },
  {
    category: 'Content rendering',
    details: 'react-markdown with remark-gfm for blog posts and AI responses.',
  },
  {
    category: 'Animation and 3D',
    details: 'Motion 12, GSAP with ScrollTrigger and @gsap/react, Three.js for the hero visual.',
  },
  {
    category: 'Backend and data',
    details:
      'Next.js API routes (POST /api/chat for the AI Tajweed assistant, POST /api/send-email for trial bookings). Firebase Firestore for blogs, bookings and student progress sync, Firebase Authentication for admin sign-in. Nodemailer for SMTP email. Browser localStorage for bookmarks and profile state.',
  },
  {
    category: 'AI',
    details:
      'Google GenAI SDK (@google/genai) with gemini-3.5-flash, grounded by an in-app knowledge base (src/lib/rag-data.ts), which is a local retrieval layer rather than a vector database.',
  },
  {
    category: 'Media and SEO',
    details:
      'Sharp for image optimisation, Schema.org JSON-LD (EducationalOrganization, WebSite, Article, FAQPage, BreadcrumbList), public/llms.txt.',
  },
  {
    category: 'Analytics',
    details: 'Google Tag Manager and Google Analytics 4.',
  },
  {
    category: 'Tooling',
    details:
      'ESLint 8, pnpm 9.12.0 (package-lock.json and bun.lock also present in the repository), Node.js runtime.',
  },
];

const IMPLEMENTED_FEATURES = [
  'Course pages for Tajweed, Quran reading, Noorani Qaida, Hifz, Islamic studies for kids and beginner classes, each with its own page.',
  'Pages for international timings (USA, UK, Europe) and a free trial booking route.',
  'Teacher profiles, a pricing page with three monthly plans, and a blog (the Journal).',
  'An "AI Center" page at /ai, described on the site as a RAG-powered AI Tajweed teacher.',
  'A WhatsApp contact route and a contact form.',
];

const GSC_COMPARISON = [
  { measure: 'Clicks', first: '1', last: '14' },
  { measure: 'Impressions', first: '347', last: '989' },
  { measure: 'Impressions per day', first: '11.6', last: '33.0 (about 2.8 times higher)' },
  { measure: 'CTR', first: '0.29%', last: '1.42%' },
  { measure: 'Average position', first: '47.0', last: '46.8' },
];

export default function CaseStudyTajweedPage() {
  const customBreadcrumbItems = [
    { name: 'Home', to: '/' },
    { name: 'Case Studies', to: '/case-studies' },
    { name: 'TajweedPage' },
  ];

  const caseStudySchema = {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    '@id': 'https://www.abuqitmirlabs.tech/case-studies/tajweedpage#article',
    headline: 'TajweedPage Case Study | Next.js & AI | AbuQitmirLabs',
    description:
      'Technical case study of tajweedpage.com: Next.js 14, Firebase, Gemini RAG study assistant, and verified Search Console data (Sep–Dec 2026).',
    url: 'https://www.abuqitmirlabs.tech/case-studies/tajweedpage',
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
        title="TajweedPage Case Study | Next.js & AI | AbuQitmirLabs"
        description="Technical case study of tajweedpage.com: Next.js 14, Firebase, Gemini RAG study assistant, and verified Search Console data (Sep–Dec 2026)."
        canonical="https://www.abuqitmirlabs.tech/case-studies/tajweedpage"
        ogTitle="TajweedPage Case Study | Next.js & AI | AbuQitmirLabs"
        ogDescription="Technical case study of tajweedpage.com: Next.js 14, Firebase, Gemini RAG study assistant, and verified Search Console data (Sep–Dec 2026)."
        ogImage="https://www.abuqitmirlabs.tech/images/case-study-tajweedpage.webp"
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
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[650px] h-[300px] bg-emerald-500/5 blur-[120px] pointer-events-none" />

        <div className="max-w-5xl mx-auto px-6 md:px-12 relative z-10 space-y-8">
          <div className="flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-widest">
            <a
              href="https://tajweedpage.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-1.5 border border-white/15 bg-zinc-950 hover:border-[#ccff00] text-[#ccff00] transition-colors"
            >
              tajweedpage.com <ExternalLink size={12} />
            </a>
            <span className="px-4 py-1.5 border border-emerald-900/60 bg-emerald-950/20 text-emerald-400">
              Online Quran Learning Academy
            </span>
          </div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-serif italic font-light text-4xl sm:text-6xl md:text-7xl leading-tight tracking-tight"
          >
            Case Study 1: TajweedPage
          </motion.h1>

          <p className="text-zinc-300 text-base sm:text-lg max-w-3xl font-light leading-relaxed">
            Published with written permission from the client. Technical details come from the live site (tajweedpage.com, retrieved 27 December 2026) and performance metrics come from the verified Google Search Console export (checked 28 December 2026).
          </p>

          {/* Verified GSC Snapshot Row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 border-t border-white/10 pt-8">
            <div>
              <span className="block font-mono text-3xl sm:text-4xl font-bold text-[#ccff00]">14</span>
              <span className="block text-[10px] sm:text-xs uppercase tracking-wider text-zinc-400 mt-1">
                Clicks (27 Nov – 26 Dec)
              </span>
            </div>
            <div>
              <span className="block font-mono text-3xl sm:text-4xl font-bold text-[#ccff00]">989</span>
              <span className="block text-[10px] sm:text-xs uppercase tracking-wider text-zinc-400 mt-1">
                Impressions (Last 30d)
              </span>
            </div>
            <div>
              <span className="block font-mono text-3xl sm:text-4xl font-bold text-[#ccff00]">1,639</span>
              <span className="block text-[10px] sm:text-xs uppercase tracking-wider text-zinc-400 mt-1">
                Impressions (91 Days)
              </span>
            </div>
            <div>
              <span className="block font-mono text-3xl sm:text-4xl font-bold text-[#ccff00]">46.8</span>
              <span className="block text-[10px] sm:text-xs uppercase tracking-wider text-zinc-400 mt-1">
                Avg Position (Last 30d)
              </span>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-white/10 bg-zinc-950">
            <img
              src="/images/case-study-tajweedpage.webp"
              alt="TajweedPage online Quran learning academy preview"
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
        {/* 1. Client business type */}
        <section className="space-y-4 border-b border-white/10 pb-14">
          <span className="font-mono text-xs text-[#ccff00] uppercase tracking-widest block">01</span>
          <h2 className="font-serif italic font-light text-3xl sm:text-4xl text-white">
            Client business type
          </h2>
          <p className="text-zinc-300 text-base leading-relaxed font-light">
            An online academy that teaches Quran recitation (Tajweed), Noorani Qaida, Hifz and Islamic studies through live one-on-one classes for students in the USA, UK, Canada, Australia, UAE, Saudi Arabia and other countries.
          </p>
        </section>

        {/* 2. Actual problem */}
        <section className="space-y-4 border-b border-white/10 pb-14">
          <span className="font-mono text-xs text-[#ccff00] uppercase tracking-widest block">02</span>
          <h2 className="font-serif italic font-light text-3xl sm:text-4xl text-white">
            Actual problem
          </h2>
          <p className="text-zinc-300 text-base leading-relaxed font-light">
            Families abroad need to book, reschedule and track lessons across time zones. Courses, pricing, teacher profiles and trial booking need clear pages that load quickly on phones.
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
              <strong className="text-white font-semibold">Search Console (verified from the export, 28 December 2026):</strong> Google Search performance for tajweedpage.com, 27 September to 26 December 2026 (91 days, web search).
            </p>
          </div>

          <div className="overflow-x-auto border border-white/10 bg-zinc-950">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-white/10 bg-white/[0.03] font-mono text-xs uppercase tracking-wider text-[#ccff00]">
                  <th className="py-4 px-5">Measure</th>
                  <th className="py-4 px-5">First 30 days (27 Sep to 26 Oct)</th>
                  <th className="py-4 px-5">Last 30 days (27 Nov to 26 Dec)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 text-zinc-200">
                {GSC_COMPARISON.map((row) => (
                  <tr key={row.measure}>
                    <td className="py-4 px-5 font-semibold text-white">{row.measure}</td>
                    <td className="py-4 px-5 font-mono text-zinc-300">{row.first}</td>
                    <td className="py-4 px-5 font-mono text-emerald-400">{row.last}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-4 text-sm sm:text-base text-zinc-300 font-light leading-relaxed">
            <p>
              <strong className="text-white font-medium">Over the full 91 days:</strong> 16 clicks and 1,639 impressions (CTR 0.98%).
            </p>
            <p>
              <strong className="text-white font-medium">What changed:</strong> The number of queries and pages showing in search grew, and clicks followed. The average position barely moved, so the gain is mainly coverage, not higher rankings.
            </p>
            <p>
              <strong className="text-white font-medium">Pages with the strongest click result:</strong> The female Quran teacher course page (7 clicks, 142 impressions, CTR 4.93%, average position 42). The US Quran classes page drew 698 impressions with 3 clicks (CTR 0.43%).
            </p>
            <p>
              <strong className="text-white font-medium">Queries with the most impressions still rank low:</strong> &ldquo;tajweed classes&rdquo; (92 impressions, average position 65) and &ldquo;online tajweed classes&rdquo; (81 impressions, average position 60). These are the next content targets.
            </p>
            <div className="p-5 border border-white/10 bg-zinc-950/80 text-xs sm:text-sm text-zinc-400 space-y-2">
              <p>
                <strong className="text-zinc-200">Data scope:</strong> The Search Console export begins on 27 September 2026. The &ldquo;first 30 days&rdquo; reflects the first month of the export window, not a pre-launch baseline. Enrolment figures are not published here because verified enrolment records were not provided.
              </p>
            </div>
          </div>
        </section>

        {/* 6. Client permission and testimonial */}
        <section className="space-y-4 border-b border-white/10 pb-14">
          <span className="font-mono text-xs text-[#ccff00] uppercase tracking-widest block">06</span>
          <h2 className="font-serif italic font-light text-3xl sm:text-4xl text-white">
            Client permission and testimonial
          </h2>
          <p className="text-zinc-300 text-sm sm:text-base font-light leading-relaxed">
            Written permission has been obtained from the client to publish this TajweedPage case study and its verified Search Console results.
          </p>
          <p className="text-zinc-400 text-sm font-light leading-relaxed">
            <strong className="text-white font-medium">Testimonials are not included.</strong> Real, consented testimonials will be added only once collected.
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
            <Link to="/case-studies/ghastlypages" className="p-4 border border-white/10 bg-zinc-950 hover:border-[#ccff00] text-zinc-200 hover:text-[#ccff00] flex items-center justify-between transition-colors">
              <span>GhastlyPages Case Study</span>
              <ChevronRight size={14} />
            </Link>
            <Link to="/solutions/edtech" className="p-4 border border-white/10 bg-zinc-950 hover:border-[#ccff00] text-zinc-200 hover:text-[#ccff00] flex items-center justify-between transition-colors">
              <span>EdTech Solutions</span>
              <ChevronRight size={14} />
            </Link>
            <Link to="/ai-agent-development" className="p-4 border border-white/10 bg-zinc-950 hover:border-[#ccff00] text-zinc-200 hover:text-[#ccff00] flex items-center justify-between transition-colors">
              <span>AI Agent Development</span>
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
            <Link to="/blog/programmatic-seo-how-we-scaled-tajweedpage" className="p-4 border border-white/10 bg-zinc-950 hover:border-[#ccff00] text-zinc-200 hover:text-[#ccff00] flex items-center justify-between transition-colors">
              <span>TajweedPage SEO Guide</span>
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
