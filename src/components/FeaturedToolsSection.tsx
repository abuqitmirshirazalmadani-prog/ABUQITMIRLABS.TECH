import React from 'react';
import { Link } from 'react-router-dom';
import { preloadRoute } from '../utils/preloader';

interface ToolCardData {
  slug: string;
  title: string;
  description: string;
  badge: string;
  metric: string;
}

const FEATURED_TOOLS: ToolCardData[] = [
  {
    slug: '/tools/project-cost-estimator',
    title: 'Project cost estimator',
    description: 'An estimate range for a custom software, web or mobile build.',
    badge: 'Free',
    metric: 'Budget Range'
  },
  {
    slug: '/tools/website-audit',
    title: 'Website audit',
    description: 'A check of speed, mobile layout and search basics.',
    badge: 'Free',
    metric: 'Site Check'
  },
  {
    slug: '/tools/seo-checklist',
    title: 'SEO launch checklist',
    description: 'A checklist to run before and after a site launch.',
    badge: 'Free',
    metric: 'Launch Check'
  },
  {
    slug: '/tools/ai-readiness-score',
    title: 'AI readiness score',
    description: 'A quick view of data and process readiness for AI.',
    badge: 'Free',
    metric: 'AI Readiness'
  },
  {
    slug: '/tools/tech-stack-recommender',
    title: 'Tech stack recommender',
    description: 'Suggested tools for a new build.',
    badge: 'Free',
    metric: 'Stack Guide'
  },
  {
    slug: '/tools/website-authority-analyzer',
    title: 'Website authority analyzer',
    description: 'A check of domain and site signals.',
    badge: 'Free',
    metric: 'Domain Signals'
  }
];

export const FeaturedToolsSection: React.FC = () => {
  return (
    <section
      id="featured-tools"
      aria-label="Six Free Tools for Modern Businesses"
      className="featured-tools-section py-20 bg-[#070707] border-y border-white/10"
    >
      <div className="container max-w-7xl mx-auto px-6">
        <div className="text-center max-w-3xl mx-auto mb-12 space-y-3">
          <p className="text-[#ccff00] text-xs font-mono uppercase tracking-[0.2em] font-bold">
            Free tools
          </p>
          <h3 className="text-3xl sm:text-5xl font-serif italic text-white tracking-tight leading-tight">
            Free tools
          </h3>
          <p className="text-neutral-300 font-sans text-base sm:text-lg font-light leading-relaxed">
            The tools below are free to use, and none needs a login.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
          {FEATURED_TOOLS.map((tool) => (
            <Link
              key={tool.slug}
              to={tool.slug}
              onMouseEnter={() => preloadRoute(tool.slug)}
              onTouchStart={() => preloadRoute(tool.slug)}
              className="group p-6 rounded-2xl bg-neutral-900/50 hover:bg-neutral-900/90 border border-white/10 hover:border-[#ccff00]/60 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3 text-xs font-mono">
                  <span className="text-neutral-400">{tool.metric}</span>
                  <span className="text-[#ccff00] font-bold">{tool.badge}</span>
                </div>
                <h3 className="text-xl font-bold text-white group-hover:text-[#ccff00] transition-colors mb-2">
                  {tool.title}
                </h3>
                <p className="text-sm text-neutral-300 font-sans leading-relaxed font-light">
                  {tool.description}
                </p>
              </div>
              <p className="mt-5 pt-3 border-t border-white/5 text-xs font-mono font-bold text-[#ccff00]">
                Launch Free Tool →
              </p>
            </Link>
          ))}
        </div>

        <div className="text-center">
          <Link
            to="/tools"
            className="inline-flex items-center px-8 py-4 rounded-xl bg-[#ccff00] hover:bg-white text-black font-extrabold text-sm font-mono tracking-wider transition-all"
          >
            All tools →
          </Link>
        </div>
      </div>
    </section>
  );
};

export default FeaturedToolsSection;
