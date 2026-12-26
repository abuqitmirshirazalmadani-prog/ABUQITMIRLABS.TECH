import React from 'react';
import { Link } from 'react-router-dom';

export default function HomeCaseStudiesSection() {
  return (
    <section className="bg-black text-white py-20 md:py-28 border-t border-white/5 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="text-center md:text-left space-y-3 mb-12">
          <p className="text-xs text-[#ccff00] font-mono font-bold uppercase tracking-[0.2em]">
            Proven Client Results.
          </p>
          <h2 className="font-serif italic font-light text-3xl sm:text-5xl text-white tracking-tight">
            Case Studies: <span className="text-[#ccff00]">Custom Software &amp; AI Development Results</span>
          </h2>
        </div>

        <div className="rounded-3xl border border-white/10 bg-zinc-950 p-8 md:p-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6">
              <p className="text-xs text-[#ccff00] font-mono uppercase tracking-wider font-bold">
                Proof
              </p>

              <div className="space-y-2">
                <h3 className="font-serif italic text-3xl sm:text-4xl text-white tracking-tight">
                  TajweedPage.com
                </h3>
              </div>

              <p className="text-neutral-300 text-sm md:text-base font-light leading-relaxed">
                <strong>TajweedPage.com:</strong> an online Quran learning platform built with Next.js and RAG-based AI features for students in more than 20 countries.
              </p>

              <div className="flex flex-wrap gap-4 pt-2">
                <Link
                  to="/case-studies/tajweedpage"
                  className="inline-flex items-center bg-[#ccff00] text-black font-black uppercase text-xs tracking-widest px-7 py-3.5 rounded-full hover:bg-white transition-all"
                >
                  Read the case study →
                </Link>
                <a
                  href="https://www.tajweedpage.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Visit TajweedPage live website"
                  className="inline-flex items-center bg-white/5 text-white border border-white/15 px-7 py-3.5 rounded-full hover:bg-white/10 transition-all font-bold text-xs tracking-widest uppercase"
                >
                  Visit Live Site ↗
                </a>
              </div>
            </div>

            <div className="lg:col-span-5 relative rounded-2xl overflow-hidden bg-black border border-white/10">
              <img
                src="/images/case-study-tajweedpage.webp"
                alt="TajweedPage AI Recitation & Voice Diagnostics Platform by AbuQitmirLabs"
                width={1200}
                height={675}
                loading="lazy"
                decoding="async"
                className="w-full h-auto object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
