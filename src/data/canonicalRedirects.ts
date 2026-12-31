/**
 * AbuQitmirLabs Master Canonical Redirects Map
 * 
 * Single source of truth for all slug redirects, legacy URLs, and alias mappings.
 * Ensures:
 * 1. 0 duplicate URLs indexed by Google Analytics, Google Search Console, or RSS feeds.
 * 2. Instant client-side and server-side 301/permanent redirection to canonical slugs.
 * 3. Prevention of duplicate posts being inserted in Firestore or markdown repositories.
 */

export const BLOG_SLUG_REDIRECTS: Record<string, string> = {
  'guest-posting-strategy-2026': 'guest-posting-in-2026-what-works-abuqitmirlabs',
  'the-2026-digital-marketing-stack-what-actually-moves-revenue': 'digital-marketing-stack-2026',
  'the-2026-digital-marketing-stack-what-moves-revenue': 'digital-marketing-stack-2026',
  'the-5-minute-technical-audit-what-every-founder-should-check-before-hiring-a-developer-in-2026': '5-minute-technical-audit-for-founders',
  'when-to-invest-in-an-ai-agent-in-2026-a-realistic-cost-benefit-analysis-for-founders': 'when-to-invest-in-ai-agent',
    '2026-static-site-comeback-jamstack-vs-dynamic-website': 'the-2026-static-site-comeback-why-jamstack-won-after-all',
  // SaaS Pricing Page Optimization
  'saas-pricing-page-optimization-7-decisions-backed-by-data': 'saas-pricing-page-optimization-7-structural-decisions',
  
  // AI Agents Cost Benefit Analysis
  'ai-agents-cost-benefit-analysis-when-they-actually-save-money-and-when-they-dont': 'ai-agents-cost-benefit-analysis',
  
  // Pakistan Offshore Advantage
  'pakistan-offshore-development-for-us-startups-2026': 'the-pakistan-advantage-why-us-startups-are-moving-dev-teams-offshore-2026',
  
  // AI Overviews Traffic Recovery
  'ai-overviews-killed-traffic-what-40-companies-did-next': 'ai-overviews-traffic-recovery-what-40-companies-did-next',
  
  // Mobile app stack & Agency guides
  'flutter-vs-react-native-choosing-your-mobile-app-stack-in-2026': 'flutter-vs-react-native-choosing-mobile-app-stack-2026',
  'flutter-vs-react-native-2026': 'flutter-vs-react-native-choosing-mobile-app-stack-2026',
  'flutter-vs-react-native': 'flutter-vs-react-native-choosing-mobile-app-stack-2026',
  'flutter-vs-native-2026': 'flutter-vs-native-mobile-app-development-2026',
  'flutter-vs-native-mobile-app-development': 'flutter-vs-native-mobile-app-development-2026',
  'app-development-agency-uk-what-to-ask-before-you-sign-2026-guide': 'app-development-agency-uk-what-to-ask-before-you-sign-2026',
  'app-development-agency-uk-2026': 'app-development-agency-uk-what-to-ask-before-you-sign-2026',
  'app-development-agency-uk': 'app-development-agency-uk-what-to-ask-before-you-sign-2026',
  'how-to-choose-mobile-app-development-company': 'how-to-choose-a-mobile-app-development-company-2026',
  'how-to-choose-mobile-app-development-company-2026': 'how-to-choose-a-mobile-app-development-company-2026',
  'native-mobile-app-development-ios-vs-android-cost-2026': 'native-mobile-app-development-ios-vs-android-cost',
  'native-mobile-app-development-ios-vs-android': 'native-mobile-app-development-ios-vs-android-cost',
  'ios-vs-android-cost-2026': 'native-mobile-app-development-ios-vs-android-cost',
  'tailor-made-software-solutions-when-off-the-shelf-fails-2026': 'tailor-made-software-solutions-when-off-the-shelf-fails',
  'tailor-made-software-solutions': 'tailor-made-software-solutions-when-off-the-shelf-fails',
  'when-off-the-shelf-software-fails': 'tailor-made-software-solutions-when-off-the-shelf-fails',
  'ecommerce-platform-development-custom-build-vs-shopify-plus-2026': 'ecommerce-platform-development',
  'e-commerce-platform-development-custom-build-vs-shopify-plus-2026': 'ecommerce-platform-development',
  'healthcare-software-development-solutions-2026': 'healthcare-software-development-solutions-2026-custom-ehr-clinical-software',
  
  // RAG and AI Agents Agency vs In-house
  'rag-ai-integration': 'rag-ai-integration-for-startups',
  'the-complete-guide-to-rag-ai-integration-for-startups': 'rag-ai-integration-for-startups',
  'rag-ai-integration-startups': 'rag-ai-integration-for-startups',
  'rag-ai-integration-for-startups-abuqitmirlabs': 'rag-ai-integration-for-startups',
  'the-go-to-guide-ai-agent-development-agency-vs-in-house': 'ai-agent-development-agency-vs-in-house',
  'the-go-to-guide-to-ai-agent-development-agency-vs-building-in-house': 'ai-agent-development-agency-vs-in-house',
  'ai-agent-development-agency-vs-in-house-abuqitmirlabs': 'ai-agent-development-agency-vs-in-house',
  
  // Custom Software & Web Development
  'custom-software-development-company-karachi-pakistan-abuqitmirlabs': 'custom-software-development-company-karachi-pakistan',
  'custom-web-development-company-2026': 'custom-web-development-company',
  'custom-web-development-company-2026-built-in-visibility': 'custom-web-development-company',
  'custom-web-development-vs-templates': 'custom-web-development-vs-website-templates-2026-guide',
  'custom-web-development-vs': 'custom-web-development-vs-website-templates-2026-guide',
  'what-does-a-custom-web-development-company-do': 'what-does-a-custom-web-development-company-do-2026-guide',
  'why-custom-web-development-matters-2026': 'why-custom-web-development-matters-in-2026-build-vs-buy-guide',
  '5-step-web-development-lifecycle-2026': '5-step-web-development-lifecycle-2026-custom-web-development-process-guide',
  'custom-ai-solutions-for-corporate-events': 'custom-ai-solutions-for-corporate-events-2026-guide',
  'local-business-visibility': 'local-business-visibility-2026-seo-geo-aio-aeo-sxo',
  'local-business-visibility-seo-geo-aio-aeo-sxo-2026': 'local-business-visibility-2026-seo-geo-aio-aeo-sxo',
  'what-seo-services-actually-means': 'what-seo-services-actually-mean-in-2026-abuqitmirlabs',
  'what-seo-services-actually-means-2026': 'what-seo-services-actually-mean-in-2026-abuqitmirlabs',
  'what-are-healthcare-ai-agents': 'what-are-healthcare-ai-agents-complete-guide-2026',
  'custom-ai-solutions-for-fintech-2026': 'custom-ai-solutions-for-fintech-2026-fraud-detection-underwriting',
  'ai-integration-with-legacy-systems-2026': 'ai-integration-with-legacy-systems-the-complete-2026-guide',
  'url-fragmentation-headless-spa': 'fix-url-fragmentation-in-headless-spas-abuqitmirlabs',
  'mvp-to-scale-roadmap-for-founders': 'mvp-to-scale-a-non-technical-founders-roadmap-for-version-20-2026',
  'how-to-brief-a-graphic-designer-a-practical-guide-for-founders-who-want-results': 'how-to-brief-graphic-designer',
  'brand-identity-vs-logo-design-pakistan-sme': 'brand-strategy-vs-logo-design-pakistan-sme',
  'brand-identity-vs-logo-design': 'brand-strategy-vs-logo-design-pakistan-sme',
  'ai-automation-for-regulated-industries-abuqitmirlabs': 'ai-automation-compliance',
  'edtech-software-development-9-features-every-lms-needs': 'edtech-software-development',
  'edtech-software-development-lms-features-every-platform-needs': 'edtech-software-development',
  'native-mobile-app-development-ios-vs-android-cost-2026-abuqitmirlabs': 'native-mobile-app-development-ios-vs-android-cost',
  'flutter-vs-native-choosing-your-mobile-app-stack-in-2026': 'flutter-vs-native-mobile-app-development-2026',
  'high-performance-web-apps-12-engineering-decisions': 'high-performance-web-applications-12-engineering-decisions',
  'ai-integration-with-legacy-systems': 'ai-integration-with-legacy-systems-the-complete-2026-guide',
  'ai-integration-pakistan-sme-existing-software': 'ai-integration-with-legacy-systems-the-complete-2026-guide'
};

/**
 * Resolves any raw slug to its canonical slug.
 */
export function getCanonicalSlug(rawSlug: string): string {
  if (!rawSlug) return '';
  let clean = rawSlug.trim().replace(/^\/+/, '').replace(/^blog\//, '').replace(/\/+$/, '');
  const visited = new Set<string>();
  while (BLOG_SLUG_REDIRECTS[clean] && !visited.has(clean)) {
    visited.add(clean);
    clean = BLOG_SLUG_REDIRECTS[clean];
  }
  return clean;
}

/**
 * Resolves any full path (e.g. /blog/old-slug or /old-slug) to its canonical path.
 */
export function getCanonicalPath(pathname: string): string {
  if (!pathname) return '/';
  const clean = pathname.trim().replace(/\/+$/, '') || '/';
  if (clean.startsWith('/blog/')) {
    const slug = clean.slice('/blog/'.length);
    const canonicalSlug = getCanonicalSlug(slug);
    return `/blog/${canonicalSlug}`;
  }
  if (clean === '/ai-video-creator') {
    return '/ai-video-creation';
  }
  if (clean === '/atelier' || clean === '/luxury-showcase') {
    return '/luxury-brand-experience';
  }
  if (clean === '/brand-building-services' || clean === '/brand-building-services-for-small-businesses') {
    return '/brand-building';
  }
  if (clean === '/brand-banao-business-chalao' || clean === '/course') {
    return '/skills-academy';
  }
  if (clean === '/local-seo/small-business' || clean === '/local-seo-small-business' || clean === '/local-seo-services') {
    return '/local-seo-for-small-business';
  }
  if (clean === '/graphics-design') {
    return '/graphic-design';
  }
  if (clean === '/solutions/ai-automation/custom-software') {
    return '/solutions/ai-automation';
  }
  return clean;
}
