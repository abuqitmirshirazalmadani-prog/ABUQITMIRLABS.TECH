import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { ArrowDown, ArrowRight, ChevronRight, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import SEO from '../components/SEO';
import Header from '../components/Header';
import Footer from '../components/Footer';
import Breadcrumbs from '../components/Breadcrumbs';
import CountryMarquee from '../components/CountryMarquee';

interface CaseStudySummary {
  id: string;
  name: string;
  type: string;
  summary: string;
  title: string;
  statusNote: string;
  liveUrl: string;
  link: string;
  image: string;
  imageAlt: string;
  colorAccent: string;
  year: string;
  metrics: { label: string; value: string }[];
  problem: string;
  built: string[];
  technologies: string[];
  verifiedNote: string;
}

const CASE_STUDIES: CaseStudySummary[] = [
  {
    id: 'tajweedpage',
    name: 'TajweedPage',
    type: 'Online Quran learning academy',
    summary: 'Live class booking, course pages, progress reporting and an AI Tajweed teacher',
    title: 'TajweedPage — Online Quran Learning Academy',
    statusNote: 'Live Client Platform · Published With Written Permission',
    liveUrl: 'https://tajweedpage.com',
    link: '/case-studies/tajweedpage',
    image: '/images/case-study-tajweedpage.webp',
    imageAlt: 'TajweedPage online Quran learning academy platform preview',
    colorAccent: 'from-emerald-500/10 via-transparent to-black',
    year: '2026',
    metrics: [
      { label: 'Last 30d Clicks (GSC)', value: '14' },
      { label: 'Last 30d Impressions', value: '989' },
      { label: 'Avg Position (GSC)', value: '46.8' },
    ],
    problem:
      'Families abroad need to book, reschedule and track lessons across time zones. Courses, pricing, teacher profiles and trial booking need clear pages that load quickly on phones.',
    built: [
      'Course pages for Tajweed, Quran reading, Noorani Qaida, Hifz, Islamic studies for kids and beginner classes',
      'International timing pages (USA, UK, Europe) and a free trial booking route',
      'Teacher profiles, a pricing page with three monthly plans, and the Journal blog',
      'An AI Center page (/ai) powered by Gemini with an in-app local retrieval knowledge base',
      'A WhatsApp contact route and a contact form',
    ],
    technologies: ['Next.js 14.2.3', 'React 18', 'TypeScript 5', 'Firebase Firestore', 'Gemini 3.5 Flash', 'Tailwind CSS 3.4'],
    verifiedNote:
      'Search Console export verified 28 December 2026 (27 Sep – 26 Dec 2026): 16 clicks and 1,639 impressions over 91 days. Testimonials are excluded until verified, consented reviews are collected.',
  },
  {
    id: 'ghastlypages',
    name: 'GhastlyPages',
    type: 'Horror fiction publication',
    summary: 'Story library, category pages, submissions and an audio section',
    title: 'GhastlyPages — Horror Fiction Publication',
    statusNote: 'Verified Production Build · Original Database Record (28 Dec 2026)',
    liveUrl: 'https://www.ghastlypages.com/',
    link: '/case-studies/ghastlypages',
    image: '/images/case-study-ghastlypages.webp',
    imageAlt: 'GhastlyPages horror fiction publication platform preview',
    colorAccent: 'from-red-950/20 via-transparent to-black',
    year: '2026',
    metrics: [
      { label: 'Published Stories', value: '55' },
      { label: 'Visits (Last 30 Days)', value: '440' },
      { label: 'Facebook Followers', value: '2.7K' },
    ],
    problem:
      'A new fiction publication has to be found by readers, be easy to browse on a phone, and give writers a simple way to submit stories instead of relying solely on social media.',
    built: [
      'Home page with featured story grid and browsing across eight horror categories',
      'Submission page for writers, contact page and weekly newsletter sign-up block',
      'Audio section in English and Urdu plus original horror character pages',
      'Structured page titles, descriptions, social metadata and JSON-LD schema',
      'Admin and sign-in routes for the publishing team',
    ],
    technologies: ['React 19.2', 'TanStack Start 1.168', 'TypeScript 5.8', 'PostgreSQL (Supabase)', 'Nitro 3', 'Cloudflare Workers'],
    verifiedNote:
      'Database snapshot verified 28 December 2026: 55 published stories plus 6 blog posts (61 items total), 440 visits (29 Nov – 28 Dec 2026), and 8 active categories.',
  },
];

const CinematicCaseSection = ({ study, index }: { study: CaseStudySummary; index: number }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const yImage = useTransform(scrollYProgress, [0, 1], ['-10%', '10%']);
  const scaleImage = useTransform(scrollYProgress, [0, 0.45, 0.65, 1], [0.96, 1, 1, 0.96]);

  return (
    <article
      ref={containerRef}
      id={study.id}
      className="min-h-[85vh] relative flex items-center justify-center py-24 md:py-32 overflow-hidden border-b border-white/10 scroll-mt-20"
    >
      <div className={`absolute inset-0 bg-gradient-to-b ${study.colorAccent} opacity-80 z-0 pointer-events-none`} />

      <div className="max-w-7xl mx-auto px-6 md:px-12 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 relative z-10 items-center">
        {/* Left: Editorial Copy & Verified Metrics */}
        <div className="lg:col-span-6 space-y-8">
          <div className="flex items-center gap-4">
            <span className="font-mono text-xs tracking-widest text-[#ccff00] font-bold">
              0{index + 1} // CASE STUDY
            </span>
            <div className="h-px bg-zinc-800 flex-1" />
            <span className="font-serif italic text-sm text-zinc-400 font-light">{study.year}</span>
          </div>

          <div className="space-y-3">
            <p className="text-[11px] uppercase tracking-widest text-zinc-400 font-bold font-mono">
              {study.type}
            </p>
            <h2 className="font-serif italic font-light text-white text-4xl sm:text-5xl md:text-6xl tracking-tight leading-tight">
              {study.title}
            </h2>
            <p className="text-xs font-mono text-emerald-400 tracking-wide">
              {study.statusNote}
            </p>
          </div>

          {/* Verified Metrics */}
          <div className="pt-6 border-t border-white/10 space-y-3">
            <div className="grid grid-cols-3 gap-6">
              {study.metrics.map((metric) => (
                <div key={metric.label} className="space-y-1.5">
                  <span className="block font-mono text-[#ccff00] text-2xl sm:text-3xl font-bold tracking-tight">
                    {metric.value}
                  </span>
                  <span className="block text-[10px] uppercase tracking-wider text-zinc-400 font-semibold leading-tight">
                    {metric.label}
                  </span>
                </div>
              ))}
            </div>
            <p className="text-xs text-zinc-400 leading-relaxed pt-3 border-t border-white/5">
              {study.verifiedNote}
            </p>
          </div>

          {/* Problem & Implementation */}
          <div className="space-y-5 text-zinc-300 text-sm leading-relaxed font-light">
            <div>
              <h3 className="text-[#ccff00] font-bold font-mono text-[11px] tracking-widest uppercase mb-1.5">
                The Problem
              </h3>
              <p>{study.problem}</p>
            </div>
            <div>
              <h3 className="text-white font-bold font-mono text-[11px] tracking-widest uppercase mb-2">
                What Was Built
              </h3>
              <ul className="space-y-2.5 pl-4 border-l border-zinc-800">
                {study.built.map((item) => (
                  <li key={item} className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Tech Stack */}
          <div className="flex flex-wrap gap-2 pt-1">
            {study.technologies.map((tech) => (
              <span
                key={tech}
                className="px-3 py-1 bg-white/5 border border-white/10 text-zinc-200 font-mono text-[10px] uppercase tracking-wider"
              >
                {tech}
              </span>
            ))}
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link
              to={study.link}
              className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#ccff00] text-black font-bold uppercase text-xs tracking-widest hover:bg-white transition-colors"
            >
              Read Full Case Study <ChevronRight size={14} />
            </Link>
            <a
              href={study.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3.5 border border-white/20 text-white font-mono uppercase text-xs tracking-widest hover:border-[#ccff00] hover:text-[#ccff00] transition-colors"
            >
              Visit Live Site <ExternalLink size={13} />
            </a>
          </div>
        </div>

        {/* Right: Parallax Visual */}
        <div className="lg:col-span-6 h-[380px] sm:h-[480px] lg:h-[600px] relative rounded-3xl overflow-hidden border border-white/10 bg-[#050505] group">
          <motion.div style={{ y: yImage, scale: scaleImage }} className="w-full h-[120%] absolute top-[-10%]">
            <img
              src={study.image}
              alt={study.imageAlt}
              width="1200"
              height="800"
              loading={index === 0 ? 'eager' : 'lazy'}
              decoding="async"
              className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity duration-700"
            />
          </motion.div>
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent pointer-events-none" />
          <div className="absolute bottom-8 left-8 right-8 flex items-end justify-between gap-4">
            <div>
              <p className="font-serif italic text-white text-2xl sm:text-3xl leading-tight">{study.name}</p>
              <p className="text-[11px] font-mono text-zinc-300 uppercase tracking-widest mt-1">{study.type}</p>
            </div>
            <Link
              to={study.link}
              aria-label={`Open ${study.name} case study`}
              className="w-11 h-11 rounded-full border border-white/30 bg-black/50 backdrop-blur-md flex items-center justify-center text-white hover:border-[#ccff00] hover:text-[#ccff00] transition-colors shrink-0"
            >
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
};

export default function CaseStudiesPage() {
  const customBreadcrumbItems = [
    { name: 'Home', to: '/' },
    { name: 'Case Studies' },
  ];

  const pageSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': 'https://www.abuqitmirlabs.tech/case-studies#webpage',
    url: 'https://www.abuqitmirlabs.tech/case-studies',
    name: 'Case Studies: Websites and Platforms We Have Built',
    description:
      'Explore two live platforms built by AbuQitmirLabs — TajweedPage and GhastlyPages — with real problems, technical stacks, and verified metrics.',
    isPartOf: { '@id': 'https://www.abuqitmirlabs.tech/#website' },
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: CASE_STUDIES.map((study, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: study.title,
        url: `https://www.abuqitmirlabs.tech${study.link}`,
      })),
    },
  };

  return (
    <div className="min-h-screen bg-black text-white selection:bg-[#ccff00] selection:text-black font-sans">
      <SEO
        title="Case Studies: Websites & Platforms Built | AbuQitmirLabs"
        description="Explore two live platforms built by AbuQitmirLabs — TajweedPage and GhastlyPages — with real problems, technical stacks, and verified metrics."
        canonical="https://www.abuqitmirlabs.tech/case-studies"
        ogTitle="Case Studies: Websites & Platforms Built | AbuQitmirLabs"
        ogDescription="Explore two live platforms built by AbuQitmirLabs — TajweedPage and GhastlyPages — with real problems, technical stacks, and verified metrics."
        ogImage="https://www.abuqitmirlabs.tech/images/case-study-tajweedpage.webp"
        ogType="website"
        schema={pageSchema}
      />

      <Header />

      <div className="relative pt-24 bg-black">
        <Breadcrumbs customItems={customBreadcrumbItems} />
      </div>

      {/* Hero Section */}
      <section className="relative min-h-[78vh] flex flex-col justify-center overflow-hidden bg-black py-16 md:py-24 border-b border-white/10">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[700px] h-[300px] bg-gradient-to-r from-emerald-500/5 to-red-500/5 blur-[120px] pointer-events-none" />

        <div className="max-w-6xl mx-auto px-6 md:px-12 w-full text-center space-y-10 relative z-10">
          <div className="space-y-6 max-w-4xl mx-auto">
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#ccff00]">
              Live Product Case Studies · Updated 28 December 2026
            </p>
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="font-serif italic font-light text-4xl sm:text-6xl md:text-7xl lg:text-8xl text-white tracking-tight leading-[1.05]"
            >
              Case Studies: Websites and Platforms We Have Built
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-zinc-300 text-base sm:text-lg md:text-xl font-light max-w-3xl mx-auto leading-relaxed"
            >
              AbuQitmirLabs builds custom websites, learning platforms and AI features. The two case studies below are live products. Each one lists the problem, what we built, the technology and what can be measured today. Where a result is not yet verified, we say so.
            </motion.p>
          </div>

          {/* Case Study Comparison Table */}
          <div className="overflow-x-auto border border-white/10 bg-zinc-950/80 text-left max-w-5xl mx-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-white/10 bg-white/[0.03] font-mono text-[11px] uppercase tracking-wider text-[#ccff00]">
                  <th className="py-4 px-5">Case study</th>
                  <th className="py-4 px-5">Type</th>
                  <th className="py-4 px-5">What it is</th>
                  <th className="py-4 px-5 text-right">Link</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 text-zinc-200">
                {CASE_STUDIES.map((study) => (
                  <tr key={study.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="py-4 px-5 font-serif italic text-xl text-white whitespace-nowrap">
                      <Link to={study.link} className="hover:text-[#ccff00] transition-colors">
                        {study.name}
                      </Link>
                    </td>
                    <td className="py-4 px-5 text-zinc-300">{study.type}</td>
                    <td className="py-4 px-5 text-zinc-300 font-light">{study.summary}</td>
                    <td className="py-4 px-5 text-right whitespace-nowrap">
                      <Link
                        to={study.link}
                        className="inline-flex items-center gap-1.5 font-mono text-xs text-[#ccff00] hover:underline uppercase tracking-wider"
                      >
                        View <ArrowRight size={13} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col items-center justify-center gap-2 text-zinc-500 text-[10px] uppercase font-mono tracking-[0.25em] pt-2">
            <span>Scroll to inspect both builds</span>
            <ArrowDown size={14} className="text-[#ccff00]" />
          </div>
        </div>
      </section>

      <CountryMarquee />

      {/* Full-Screen Cinematic Reveals (Two Live Products) */}
      <section className="bg-black relative z-10">
        {CASE_STUDIES.map((study, idx) => (
          <CinematicCaseSection key={study.id} study={study} index={idx} />
        ))}
      </section>

      {/* Closing CTA */}
      <section className="bg-black py-32 md:py-40 border-b border-white/10 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 to-black pointer-events-none" />
        <div className="max-w-4xl mx-auto px-6 text-center space-y-10 relative z-10">
          <h2 className="font-serif italic font-light text-white text-4xl sm:text-6xl md:text-7xl tracking-tight leading-tight">
            Have a platform that needs to grow?
          </h2>
          <p className="text-zinc-300 text-sm md:text-base leading-relaxed max-w-2xl mx-auto font-light">
            Explore our core capabilities:{' '}
            <Link to="/custom-software" className="text-[#ccff00] hover:underline font-medium">Custom Software</Link> ·{' '}
            <Link to="/web-development" className="text-[#ccff00] hover:underline font-medium">Web Development</Link> ·{' '}
            <Link to="/ai-agent-development" className="text-[#ccff00] hover:underline font-medium">AI Agent Development</Link> ·{' '}
            <Link to="/seo-mastery" className="text-[#ccff00] hover:underline font-medium">Technical SEO</Link>.
          </p>
          <div className="pt-4">
            <Link
              to="/contact"
              className="inline-flex items-center gap-3 px-10 py-5 bg-[#ccff00] text-black font-bold uppercase text-xs tracking-widest hover:bg-white transition-colors"
            >
              Discuss your project <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
