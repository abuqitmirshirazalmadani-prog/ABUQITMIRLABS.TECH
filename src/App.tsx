/**
 * @license
 * @SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { useState, useEffect, Suspense } from 'react';
import { lazyWithRetry } from './utils/lazyWithRetry';
import FacebookPixel from './components/FacebookPixel';
import ErrorBoundary from './components/ErrorBoundary';
import SEO from './components/SEO';
import TopLoadingBar from './components/TopLoadingBar';
import { getCanonicalPath } from './data/canonicalRedirects';
import { syncCustomPostsToServer } from './utils/blogCache';
import {
  GA_MEASUREMENT_ID,
  evaluateAnalyticsBlockReason,
  detectClientIpAndVerifyTeamFilter,
  isSuspiciousFacebookBotReferral,
  isUnwantedReferral,
  waitForVerifiedHumanEngagement,
} from './utils/analyticsShield';

// Core entry page loaded directly; secondary routes lazy-loaded with automatic retry
import HomePage from './pages/HomePage';
const AdminDashboard = lazyWithRetry(() => import('./pages/AdminDashboard'));

const BlogPostPage = lazyWithRetry(() => import('./pages/BlogPostPage'));
const GrowthEngineeringPage = lazyWithRetry(() => import('./pages/GrowthEngineeringPage'));
const CustomSoftwarePage = lazyWithRetry(() => import('./pages/CustomSoftwarePage'));
const MobileAppDevelopmentPage = lazyWithRetry(() => import('./pages/MobileAppDevelopmentPage'));
const WebDevelopmentPage = lazyWithRetry(() => import('./pages/WebDevelopmentPage'));
const AIAgentDevelopmentPage = lazyWithRetry(() => import('./pages/AIAgentDevelopmentPage'));
const AIVideoCreator = lazyWithRetry(() => import('./pages/AIVideoCreator'));
const SEOPage = lazyWithRetry(() => import('./pages/SEOPage'));
const DigitalMarketingPage = lazyWithRetry(() => import('./pages/DigitalMarketingPage'));
const LocalSEOSmallBusinessPage = lazyWithRetry(() => import('./pages/LocalSEOSmallBusinessPage'));
const LocalSEOCitationBuildingPage = lazyWithRetry(() => import('./pages/LocalSEOCitationBuildingPage'));
const WhiteLabelLocalSEOPage = lazyWithRetry(() => import('./pages/WhiteLabelLocalSEOPage'));
const LocalSEOAuditPage = lazyWithRetry(() => import('./pages/LocalSEOAuditPage'));
const GuestPostServicePage = lazyWithRetry(() => import('./pages/GuestPostServicePage'));
const GraphicsDesignPage = lazyWithRetry(() => import('./pages/GraphicsDesignPage'));
const ContentWritingPage = lazyWithRetry(() => import('./pages/ContentWritingPage'));
const AboutPage = lazyWithRetry(() => import('./pages/AboutPage'));
const ContactPage = lazyWithRetry(() => import('./pages/ContactPage'));
const BlogPage = lazyWithRetry(() => import('./pages/BlogPage'));
const CaseStudiesPage = lazyWithRetry(() => import('./pages/CaseStudiesPage'));
const CaseStudyTajweedPage = lazyWithRetry(() => import('./pages/CaseStudyTajweedPage'));
const CaseStudyGhastlyPagesPage = lazyWithRetry(() => import('./pages/CaseStudyGhastlyPagesPage'));
const LuxuryBrandExperiencePage = lazyWithRetry(() => import('./pages/LuxuryBrandExperiencePage'));
const BrandBuildingPage = lazyWithRetry(() => import('./pages/BrandBuildingPage'));
const BrandBuildingRestaurantsPage = lazyWithRetry(() => import('./pages/BrandBuildingRestaurantsPage'));
const BrandBuildingClinicsPage = lazyWithRetry(() => import('./pages/BrandBuildingClinicsPage'));
const BrandBuildingRealEstatePage = lazyWithRetry(() => import('./pages/BrandBuildingRealEstatePage'));
const BrandBuildingEcommerceCodPage = lazyWithRetry(() => import('./pages/BrandBuildingEcommerceCodPage'));
const SkillsAcademyPage = lazyWithRetry(() => import('./pages/SkillsAcademyPage'));
const FintechSolutionsPage = lazyWithRetry(() => import('./pages/solutions/FintechSolutionsPage'));
const HealthcarePlatformsPage = lazyWithRetry(() => import('./pages/solutions/HealthcarePlatformsPage'));
const AIAutomationPage = lazyWithRetry(() => import('./pages/solutions/AIAutomationPage'));
const ECommerceDevelopmentPage = lazyWithRetry(() => import('./pages/solutions/ECommerceDevelopmentPage'));
const EdTechPlatformsPage = lazyWithRetry(() => import('./pages/solutions/EdTechPlatformsPage'));
const ProgrammaticSEOPage = lazyWithRetry(() => import('./pages/ProgrammaticSEOPage'));
const OurCompanyPage = lazyWithRetry(() => import('./pages/about/OurCompanyPage'));
const OurTeamPage = lazyWithRetry(() => import('./pages/about/OurTeamPage'));
const OurProcessPage = lazyWithRetry(() => import('./pages/about/OurProcessPage'));
const CareersPage = lazyWithRetry(() => import('./pages/about/CareersPage'));
const LatestNewsPage = lazyWithRetry(() => import('./pages/news/LatestNewsPage'));
const PressReleasesPage = lazyWithRetry(() => import('./pages/news/PressReleasesPage'));
const IndustryInsightsPage = lazyWithRetry(() => import('./pages/news/IndustryInsightsPage'));
const AllNewsPage = lazyWithRetry(() => import('./pages/news/AllNewsPage'));
const NewsArticlePage = lazyWithRetry(() => import('./pages/news/NewsArticlePage'));
const USMarketPage = lazyWithRetry(() => import('./pages/USMarketPage'));
const UKMarketPage = lazyWithRetry(() => import('./pages/UKMarketPage'));
const PakistanMarketPage = lazyWithRetry(() => import('./pages/PakistanMarketPage'));
const CanadaMarketPage = lazyWithRetry(() => import('./pages/CanadaMarketPage'));
const PolandMarketPage = lazyWithRetry(() => import('./pages/PolandMarketPage'));
const AustraliaMarketPage = lazyWithRetry(() => import('./pages/AustraliaMarketPage'));
const SaudiArabiaMarketPage = lazyWithRetry(() => import('./pages/SaudiArabiaMarketPage'));
const UAEMarketPage = lazyWithRetry(() => import('./pages/UAEMarketPage'));
const QatarMarketPage = lazyWithRetry(() => import('./pages/QatarMarketPage'));
const KuwaitMarketPage = lazyWithRetry(() => import('./pages/KuwaitMarketPage'));
const TermsPage = lazyWithRetry(() => import('./pages/TermsPage'));
const PrivacyPage = lazyWithRetry(() => import('./pages/PrivacyPage'));
const EditorialPolicyPage = lazyWithRetry(() => import('./pages/EditorialPolicyPage'));
const WebsiteContractPage = lazyWithRetry(() => import('./pages/WebsiteContractPage'));
const BrandAssetsPage = lazyWithRetry(() => import('./pages/BrandAssetsPage'));
const ToolsIndexPage = lazyWithRetry(() => import('./pages/ToolsIndexPage'));
const ProjectCostEstimatorPage = lazyWithRetry(() => import('./pages/ProjectCostEstimatorPage'));
const WebsiteAuditPage = lazyWithRetry(() => import('./pages/WebsiteAuditPage'));
const SeoChecklistPage = lazyWithRetry(() => import('./pages/SeoChecklistPage'));
const AiReadinessScorePage = lazyWithRetry(() => import('./pages/AiReadinessScorePage'));
const TechStackRecommenderPage = lazyWithRetry(() => import('./pages/TechStackRecommenderPage'));
const WebsiteAuthorityAnalyzerPage = lazyWithRetry(() => import('./pages/WebsiteAuthorityAnalyzerPage'));
const NotFoundPage = lazyWithRetry(() => import('./pages/NotFoundPage'));
const AdminSeoFixPage = lazyWithRetry(() => import('./pages/AdminSeoFixPage'));

const PageLoader = () => (
  <div className="min-h-[60vh] bg-[#09090b] flex items-center justify-center py-24" role="status" aria-label="Loading page">
    <div className="flex flex-col items-center gap-3">
      <div className="w-8 h-8 border-2 border-[#ccff00]/20 border-t-[#ccff00] rounded-full animate-spin"></div>
      <span className="text-[10px] font-mono tracking-widest text-[#ccff00]/70 uppercase">Instant Loading</span>
    </div>
  </div>
);

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [pathname]);
  return null;
}

function RouteSEO() {
  const { pathname } = useLocation();
  const [routesMap, setRoutesMap] = useState<Record<string, any> | null>(null);

  useEffect(() => {
    let active = true;
    import('./data/seoRoutesMetadata')
      .then((mod) => {
        if (active && mod?.SEO_ROUTES_METADATA) {
          setRoutesMap(mod.SEO_ROUTES_METADATA);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const canonicalPath = getCanonicalPath(pathname);
  const normalizedPath =
    canonicalPath.endsWith('/') && canonicalPath !== '/'
      ? canonicalPath.slice(0, -1)
      : canonicalPath;

  // Individual blog post routes render their own <SEO /> inside BlogPostPage with full Article + FAQPage schema
  if (normalizedPath.startsWith('/blog/') && normalizedPath !== '/blog') {
    return null;
  }

  if (!routesMap) {
    return null;
  }

  const routeSeo =
    routesMap[canonicalPath] ||
    routesMap[normalizedPath] ||
    routesMap[pathname];

  return (
    <SEO
      title={routeSeo?.title}
      description={routeSeo?.description}
      canonical={routeSeo?.canonical}
      keywords={routeSeo?.keywords}
      ogTitle={routeSeo?.ogTitle}
      ogDescription={routeSeo?.ogDescription}
      ogImage={routeSeo?.ogImage}
      ogImageAlt={routeSeo?.ogImageAlt}
      ogType={routeSeo?.ogType}
      twitterCard={routeSeo?.twitterCard}
      twitterTitle={routeSeo?.twitterTitle}
      twitterDescription={routeSeo?.twitterDescription}
      twitterImage={routeSeo?.twitterImage}
      robots={routeSeo?.robots}
      schema={routeSeo?.schemaJsonLd || routeSeo?.schema}
    />
  );
}

function GoogleAnalyticsTracker() {
  const { pathname, search } = useLocation();

  useEffect(() => {
    let cancelled = false;

    const trackPageView = async () => {
      // 1. Synchronous check for Admin route, Internal flag, Tag Assistant, ghastlypages.com, or Headless Bot
      const immediateBlock = evaluateAnalyticsBlockReason(pathname);
      if (immediateBlock) {
        (window as any)[`ga-disable-${GA_MEASUREMENT_ID}`] = true;
        return;
      }

      // 2. Verify client IP against Team Internal Traffic IP filter
      const { isTeamIp } = await detectClientIpAndVerifyTeamFilter();
      if (cancelled || isTeamIp || evaluateAnalyticsBlockReason(pathname)) {
        (window as any)[`ga-disable-${GA_MEASUREMENT_ID}`] = true;
        return;
      }

      // 3. If traffic comes from m.facebook.com / facebook.com, require verified human engagement (>2.2s + real scroll/touch/pointer) to block 0s bots
      if (isSuspiciousFacebookBotReferral()) {
        const isRealHuman = await waitForVerifiedHumanEngagement(15000);
        if (cancelled || !isRealHuman) {
          return;
        }
      }

      if (cancelled) return;
      if (typeof window !== 'undefined' && typeof (window as any).gtag === 'function' && !(window as any)[`ga-disable-${GA_MEASUREMENT_ID}`]) {
        const canonicalPath = getCanonicalPath(pathname);
        const canonicalUrl = `https://www.abuqitmirlabs.tech${canonicalPath}`;
        const eventPayload: Record<string, any> = {
          page_title: document.title,
          page_location: canonicalUrl,
          page_path: canonicalPath,
        };
        if (isUnwantedReferral()) {
          eventPayload.page_referrer = '';
          eventPayload.ignore_referrer = true;
        }
        (window as any).gtag('event', 'page_view', eventPayload);
      }
    };

    const timer = setTimeout(() => {
      trackPageView();
    }, 250);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [pathname, search]);

  return null;
}

const FloatingWhatsApp = () => {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <aside aria-label="WhatsApp Support Widget" data-nosnippet="true" className="fixed bottom-8 right-8 z-[9999]">
      <a
        href="https://wa.me/923233260859"
        target="_blank"
        rel="noopener noreferrer"
        className="block group"
        aria-label="Contact AbuQitmirLabs on WhatsApp"
      >
        <span
          aria-hidden="true"
          data-nosnippet="true"
          data-tooltip="Chat with us"
          className="hidden group-hover:block absolute right-full mr-4 bottom-2 bg-black text-white px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider whitespace-nowrap pointer-events-none border border-white/20 shadow-lg after:content-[attr(data-tooltip)]"
        />
        <span
          aria-hidden="true"
          data-nosnippet="true"
          className="relative w-16 h-16 flex items-center justify-center transform transition-all group-hover:scale-105 active:scale-95 group-hover:-rotate-3"
        >
          <span className="absolute inset-0 bg-[#25D366] border-2 border-black rounded-2xl shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] group-hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] group-hover:translate-x-1 group-hover:translate-y-1 transition-all" />
          <span className="absolute inset-2 border-t border-black/10 animate-pulse pointer-events-none" />
          <span className="absolute inset-2 border-b border-black/10 animate-pulse delay-75 pointer-events-none" />
          <span className="absolute -top-1 -right-1 w-6 h-6 bg-red-600 border-2 border-black rounded-full flex items-center justify-center text-[10px] font-black text-white shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] z-20 after:content-['1']" />
          <svg viewBox="0 0 24 24" width="32" height="32" fill="black" className="relative z-10" aria-hidden="true" focusable="false">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.438 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.414 0 .018 5.394 0 12.03c0 2.122.541 4.193 1.57 6.05L0 24l6.117-1.605a11.845 11.845 0 005.932 1.583h.005c6.627 0 12.032-5.403 12.035-12.039.001-3.207-1.246-6.222-3.504-8.48z" />
          </svg>
        </span>
      </a>
    </aside>
  );
};

function AppRoutes() {
  const location = useLocation();
  return (
    <ErrorBoundary resetKey={location.pathname} key={`eb-${location.pathname}`}>
      <Suspense fallback={<PageLoader />} key={`suspense-${location.pathname}`}>
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/about/our-company" element={<OurCompanyPage />} />
          <Route path="/about/our-team" element={<OurTeamPage />} />
          <Route path="/about/our-process" element={<OurProcessPage />} />
          <Route path="/about/careers" element={<CareersPage />} />
          <Route path="/our-company" element={<Navigate to="/about/our-company" replace />} />
          <Route path="/our-team" element={<Navigate to="/about/our-team" replace />} />
          <Route path="/our-process" element={<Navigate to="/about/our-process" replace />} />
          <Route path="/careers" element={<Navigate to="/about/careers" replace />} />

          <Route path="/solutions/fintech" element={<FintechSolutionsPage />} />
          <Route path="/solutions/healthcare" element={<HealthcarePlatformsPage />} />
          <Route path="/solutions/ai-automation" element={<AIAutomationPage />} />
          <Route path="/solutions/e-commerce" element={<ECommerceDevelopmentPage />} />
          <Route path="/solutions/edtech" element={<EdTechPlatformsPage />} />
          <Route path="/solutions/:industry/:service" element={<ProgrammaticSEOPage />} />

          <Route path="/news" element={<Navigate to="/news/latest" replace />} />
          <Route path="/news/latest" element={<LatestNewsPage />} />
          <Route path="/news/press-releases" element={<PressReleasesPage />} />
          <Route path="/news/industry-insights" element={<IndustryInsightsPage />} />
          <Route path="/news/all" element={<AllNewsPage />} />
          <Route path="/news/article/:id" element={<NewsArticlePage />} />
          <Route path="/news/read/:id" element={<NewsArticlePage />} />
          <Route path="/news/latest/:id" element={<NewsArticlePage />} />
          <Route path="/news/industry-insights/:id" element={<NewsArticlePage />} />
          <Route path="/news/press-releases/:id" element={<NewsArticlePage />} />

          <Route path="/growth-engineering" element={<GrowthEngineeringPage />} />
          <Route path="/custom-software" element={<CustomSoftwarePage />} />
          <Route path="/custom-software-development" element={<Navigate to="/custom-software" replace />} />
          <Route path="/mobile-app-development" element={<MobileAppDevelopmentPage />} />
          <Route path="/web-development" element={<WebDevelopmentPage />} />
          <Route path="/ai-agent-development" element={<AIAgentDevelopmentPage />} />
          <Route path="/ai-video-creation" element={<AIVideoCreator />} />
          <Route path="/ai-video-creator" element={<Navigate to="/ai-video-creation" replace />} />
          <Route path="/seo-mastery" element={<SEOPage />} />
          <Route path="/digital-marketing" element={<DigitalMarketingPage />} />
          <Route path="/local-seo-services" element={<Navigate to="/seo-mastery" replace />} />
          <Route path="/local-seo-for-small-business" element={<LocalSEOSmallBusinessPage />} />
          <Route path="/local-seo-small-business" element={<Navigate to="/local-seo-for-small-business" replace />} />
          <Route path="/local-seo/small-business" element={<Navigate to="/local-seo-for-small-business" replace />} />
          <Route path="/local-seo-citation-building" element={<LocalSEOCitationBuildingPage />} />
          <Route path="/white-label-local-seo" element={<WhiteLabelLocalSEOPage />} />
          <Route path="/local-seo-audit" element={<LocalSEOAuditPage />} />
          <Route path="/guest-post-service" element={<GuestPostServicePage />} />
          <Route path="/guest-posting-service" element={<Navigate to="/guest-post-service" replace />} />
          <Route path="/guest-post-services" element={<Navigate to="/guest-post-service" replace />} />
          <Route path="/guest-posts" element={<Navigate to="/guest-post-service" replace />} />
          <Route path="/graphic-design" element={<GraphicsDesignPage />} />
          <Route path="/graphics-design" element={<Navigate to="/graphic-design" replace />} />
          <Route path="/brand-building" element={<BrandBuildingPage />} />
          <Route path="/brand-building/restaurants" element={<BrandBuildingRestaurantsPage />} />
          <Route path="/brand-building/clinics" element={<BrandBuildingClinicsPage />} />
          <Route path="/brand-building/real-estate" element={<BrandBuildingRealEstatePage />} />
          <Route path="/brand-building/ecommerce-cod" element={<BrandBuildingEcommerceCodPage />} />
          <Route path="/brand-building-services" element={<Navigate to="/brand-building" replace />} />
          <Route path="/brand-building-services-for-small-businesses" element={<Navigate to="/brand-building" replace />} />
          <Route path="/skills-academy" element={<SkillsAcademyPage />} />
          <Route path="/brand-banao-business-chalao" element={<Navigate to="/skills-academy" replace />} />
          <Route path="/course" element={<Navigate to="/skills-academy" replace />} />
          <Route path="/content-writing" element={<ContentWritingPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/us-market" element={<USMarketPage />} />
          <Route path="/saudi-arabia-market" element={<SaudiArabiaMarketPage />} />
          <Route path="/uae-market" element={<UAEMarketPage />} />
          <Route path="/qatar-market" element={<QatarMarketPage />} />
          <Route path="/kuwait-market" element={<KuwaitMarketPage />} />
          <Route path="/uk-market" element={<UKMarketPage />} />
          <Route path="/pakistan-market" element={<PakistanMarketPage />} />
          <Route path="/canada-market" element={<CanadaMarketPage />} />
          <Route path="/poland-market" element={<PolandMarketPage />} />
          <Route path="/australia-market" element={<AustraliaMarketPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/editorial-policy" element={<EditorialPolicyPage />} />
          <Route path="/blog" element={<BlogPage />} />

          {/* Blog Redirects */}
          <Route path="/rag-ai-integration-for-startups" element={<Navigate to="/blog/the-complete-guide-to-rag-ai-integration-for-startups" replace />} />
          <Route path="/blog/rag-ai-integration-for-startups" element={<Navigate to="/blog/the-complete-guide-to-rag-ai-integration-for-startups" replace />} />
          <Route path="/blog/rag-ai-integration-startups" element={<Navigate to="/blog/the-complete-guide-to-rag-ai-integration-for-startups" replace />} />
          <Route path="/blog/rag-ai-integration-for-startups-abuqitmirlabs" element={<Navigate to="/blog/the-complete-guide-to-rag-ai-integration-for-startups" replace />} />
          <Route path="/what-does-a-custom-web-development-company-do" element={<Navigate to="/blog/what-does-a-custom-web-development-company-do-2026-guide" replace />} />
          <Route path="/blog/what-does-a-custom-web-development-company-do" element={<Navigate to="/blog/what-does-a-custom-web-development-company-do-2026-guide" replace />} />
          <Route path="/custom-ai-solutions-for-corporate-events-2026-guide" element={<BlogPostPage overrideSlug="custom-ai-solutions-for-corporate-events-2026-guide" />} />
          <Route path="/blog/custom-ai-solutions-for-corporate-events-2026-guide" element={<BlogPostPage overrideSlug="custom-ai-solutions-for-corporate-events-2026-guide" />} />
          <Route path="/local-business-visibility-seo-geo-aio-aeo-sxo-2026" element={<Navigate to="/blog/local-business-visibility-2026-seo-geo-aio-aeo-sxo" replace />} />
          <Route path="/blog/local-business-visibility-seo-geo-aio-aeo-sxo-2026" element={<Navigate to="/blog/local-business-visibility-2026-seo-geo-aio-aeo-sxo" replace />} />
          <Route path="/what-seo-services-actually-means-2026" element={<Navigate to="/blog/what-seo-services-actually-mean-in-2026-abuqitmirlabs" replace />} />
          <Route path="/blog/what-seo-services-actually-means-2026" element={<Navigate to="/blog/what-seo-services-actually-mean-in-2026-abuqitmirlabs" replace />} />
          <Route path="/how-to-choose-mobile-app-development-company-2026" element={<Navigate to="/blog/how-to-choose-a-mobile-app-development-company-2026" replace />} />
          <Route path="/blog/how-to-choose-mobile-app-development-company-2026" element={<Navigate to="/blog/how-to-choose-a-mobile-app-development-company-2026" replace />} />
          <Route path="/custom-web-development-company-2026" element={<Navigate to="/blog/custom-web-development-company" replace />} />
          <Route path="/blog/custom-web-development-company-2026" element={<Navigate to="/blog/custom-web-development-company" replace />} />
          <Route path="/blog/custom-web-development-company-2026-built-in-visibility" element={<Navigate to="/blog/custom-web-development-company" replace />} />
          <Route path="/blog/custom-web-development-company" element={<BlogPostPage overrideSlug="custom-web-development-company" />} />
          <Route path="/custom-ai-solutions-for-fintech-2026" element={<Navigate to="/blog/custom-ai-solutions-for-fintech-2026-fraud-detection-underwriting" replace />} />
          <Route path="/blog/custom-ai-solutions-for-fintech-2026" element={<Navigate to="/blog/custom-ai-solutions-for-fintech-2026-fraud-detection-underwriting" replace />} />
          <Route path="/custom-web-development-vs-website-templates-2026-guide" element={<BlogPostPage overrideSlug="custom-web-development-vs-website-templates-2026-guide" />} />
          <Route path="/blog/custom-web-development-vs-website-templates-2026-guide" element={<BlogPostPage overrideSlug="custom-web-development-vs-website-templates-2026-guide" />} />
          <Route path="/custom-web-development-vs-templates" element={<Navigate to="/blog/custom-web-development-vs-website-templates-2026-guide" replace />} />
          <Route path="/blog/custom-web-development-vs-templates" element={<Navigate to="/blog/custom-web-development-vs-website-templates-2026-guide" replace />} />
          <Route path="/blog/custom-ai-solutions-for-corporate-events" element={<Navigate to="/blog/custom-ai-solutions-for-corporate-events-2026-guide" replace />} />
          <Route path="/blog/custom-software-development-company-karachi-pakistan-abuqitmirlabs" element={<Navigate to="/blog/custom-software-development-company-karachi-pakistan" replace />} />
          <Route path="/blog/healthcare-software-development-solutions-2026" element={<Navigate to="/blog/healthcare-software-development-solutions-2026-custom-ehr-clinical-software" replace />} />
          <Route path="/local-seo-citation-building-15-directory-checklist" element={<Navigate to="/blog/local-seo-citation-building-the-15-directory-checklist" replace />} />
          <Route path="/blog/local-seo-citation-building-15-directory-checklist" element={<Navigate to="/blog/local-seo-citation-building-the-15-directory-checklist" replace />} />
          <Route path="/blog/ai-agent-development-agency-vs-in-house" element={<Navigate to="/blog/the-go-to-guide-ai-agent-development-agency-vs-in-house" replace />} />
          <Route path="/ai-agent-development-agency-vs-in-house" element={<Navigate to="/blog/the-go-to-guide-ai-agent-development-agency-vs-in-house" replace />} />
          <Route path="/blog/generative-ai-chatbot-development-cost-2026" element={<Navigate to="/blog/generative-ai-chatbot-development-what-it-actually-costs-in-2026" replace />} />
          <Route path="/generative-ai-chatbot-development-cost-2026" element={<Navigate to="/blog/generative-ai-chatbot-development-what-it-actually-costs-in-2026" replace />} />
          <Route path="/ecommerce-platform-development-custom-build-vs-shopify-plus-2026" element={<Navigate to="/blog/ecommerce-platform-development" replace />} />
          <Route path="/e-commerce-platform-development-custom-build-vs-shopify-plus-2026" element={<Navigate to="/blog/ecommerce-platform-development" replace />} />
          <Route path="/blog/ecommerce-platform-development-custom-build-vs-shopify-plus-2026" element={<Navigate to="/blog/ecommerce-platform-development" replace />} />
          <Route path="/blog/e-commerce-platform-development-custom-build-vs-shopify-plus-2026" element={<Navigate to="/blog/ecommerce-platform-development" replace />} />
          <Route path="/blog/ecommerce-platform-development" element={<BlogPostPage overrideSlug="ecommerce-platform-development" />} />
          <Route path="/flutter-vs-native-mobile-app-development-2026" element={<Navigate to="/blog/flutter-vs-native-mobile-app-development-2026" replace />} />
          <Route path="/blog/flutter-vs-native-mobile-app-development-2026" element={<BlogPostPage overrideSlug="flutter-vs-native-mobile-app-development-2026" />} />
          <Route path="/enterprise-software-engineering-what-changes-at-scale" element={<Navigate to="/blog/enterprise-software-engineering-what-changes-at-scale" replace />} />
          <Route path="/blog/enterprise-software-engineering-what-changes-at-scale" element={<BlogPostPage overrideSlug="enterprise-software-engineering-what-changes-at-scale" />} />
          <Route path="/edtech-software-development-lms-features-every-platform-needs" element={<Navigate to="/blog/edtech-software-development" replace />} />
          <Route path="/blog/edtech-software-development-lms-features-every-platform-needs" element={<Navigate to="/blog/edtech-software-development" replace />} />
          <Route path="/blog/edtech-software-development-9-features-every-lms-needs" element={<Navigate to="/blog/edtech-software-development" replace />} />
          <Route path="/blog/edtech-software-development" element={<BlogPostPage overrideSlug="edtech-software-development" />} />
          <Route path="/flutter-vs-react-native-choosing-mobile-app-stack-2026" element={<Navigate to="/blog/flutter-vs-react-native-choosing-mobile-app-stack-2026" replace />} />
          <Route path="/blog/flutter-vs-react-native-choosing-mobile-app-stack-2026" element={<BlogPostPage overrideSlug="flutter-vs-react-native-choosing-mobile-app-stack-2026" />} />
          <Route path="/app-development-agency-uk-what-to-ask-before-you-sign-2026" element={<Navigate to="/blog/app-development-agency-uk-what-to-ask-before-you-sign-2026" replace />} />
          <Route path="/blog/app-development-agency-uk-what-to-ask-before-you-sign-2026" element={<BlogPostPage overrideSlug="app-development-agency-uk-what-to-ask-before-you-sign-2026" />} />
          <Route path="/high-performance-web-applications-12-engineering-decisions" element={<Navigate to="/blog/high-performance-web-applications-12-engineering-decisions" replace />} />
          <Route path="/blog/high-performance-web-applications-12-engineering-decisions" element={<BlogPostPage overrideSlug="high-performance-web-applications-12-engineering-decisions" />} />
          <Route path="/blog/ai-overviews-killed-traffic-what-40-companies-did-next" element={<Navigate to="/blog/ai-overviews-traffic-recovery-what-40-companies-did-next" replace />} />
          <Route path="/blog/ai-overviews-traffic-recovery-what-40-companies-did-next" element={<BlogPostPage overrideSlug="ai-overviews-traffic-recovery-what-40-companies-did-next" />} />
          <Route path="/ai-overviews-traffic-recovery-what-40-companies-did-next" element={<Navigate to="/blog/ai-overviews-traffic-recovery-what-40-companies-did-next" replace />} />
          <Route path="/blog/the-pakistan-advantage-why-us-startups-are-moving-dev-teams-offshore-2026" element={<BlogPostPage overrideSlug="the-pakistan-advantage-why-us-startups-are-moving-dev-teams-offshore-2026" />} />
          <Route path="/the-pakistan-advantage-why-us-startups-are-moving-dev-teams-offshore-2026" element={<Navigate to="/blog/the-pakistan-advantage-why-us-startups-are-moving-dev-teams-offshore-2026" replace />} />
          <Route path="/blog/pakistan-offshore-development-for-us-startups-2026" element={<Navigate to="/blog/the-pakistan-advantage-why-us-startups-are-moving-dev-teams-offshore-2026" replace />} />
          <Route path="/pakistan-offshore-development-for-us-startups-2026" element={<Navigate to="/blog/the-pakistan-advantage-why-us-startups-are-moving-dev-teams-offshore-2026" replace />} />
          <Route path="/blog/saas-pricing-page-optimization-7-structural-decisions" element={<BlogPostPage overrideSlug="saas-pricing-page-optimization-7-structural-decisions" />} />
          <Route path="/saas-pricing-page-optimization-7-structural-decisions" element={<Navigate to="/blog/saas-pricing-page-optimization-7-structural-decisions" replace />} />
          <Route path="/blog/saas-pricing-page-optimization-7-decisions-backed-by-data" element={<Navigate to="/blog/saas-pricing-page-optimization-7-structural-decisions" replace />} />
          <Route path="/saas-pricing-page-optimization-7-decisions-backed-by-data" element={<Navigate to="/blog/saas-pricing-page-optimization-7-structural-decisions" replace />} />
          <Route path="/blog/flutter-vs-react-native-choosing-your-mobile-app-stack-in-2026" element={<Navigate to="/blog/flutter-vs-react-native-choosing-mobile-app-stack-2026" replace />} />
          <Route path="/blog/app-development-agency-uk-what-to-ask-before-you-sign-2026-guide" element={<Navigate to="/blog/app-development-agency-uk-what-to-ask-before-you-sign-2026" replace />} />
          <Route path="/blog/ai-agents-cost-benefit-analysis" element={<BlogPostPage overrideSlug="ai-agents-cost-benefit-analysis" />} />
          <Route path="/ai-agents-cost-benefit-analysis" element={<Navigate to="/blog/ai-agents-cost-benefit-analysis" replace />} />
          <Route path="/blog/ai-agents-cost-benefit-analysis-when-they-actually-save-money-and-when-they-dont" element={<Navigate to="/blog/ai-agents-cost-benefit-analysis" replace />} />
          <Route path="/blog/guest-posting-in-2026-what-works-abuqitmirlabs" element={<BlogPostPage overrideSlug="guest-posting-in-2026-what-works-abuqitmirlabs" />} />
          <Route path="/blog/guest-posting-strategy-2026" element={<Navigate to="/blog/guest-posting-in-2026-what-works-abuqitmirlabs" replace />} />
          <Route path="/blog/measure-marketing-roi-without-tracking" element={<BlogPostPage overrideSlug="measure-marketing-roi-without-tracking" />} />
          <Route path="/measure-marketing-roi-without-tracking" element={<Navigate to="/blog/measure-marketing-roi-without-tracking" replace />} />
          <Route path="/blog/ai-is-quietly-stealing-your-ability-to-think" element={<BlogPostPage overrideSlug="ai-is-quietly-stealing-your-ability-to-think" />} />
          <Route path="/ai-is-quietly-stealing-your-ability-to-think" element={<Navigate to="/blog/ai-is-quietly-stealing-your-ability-to-think" replace />} />
          <Route path="/blog/brand-identity-vs-logo-design" element={<BlogPostPage overrideSlug="brand-identity-vs-logo-design" />} />
          <Route path="/brand-identity-vs-logo-design" element={<Navigate to="/blog/brand-identity-vs-logo-design" replace />} />
          <Route path="/blog/brand-strategy-vs-logo-design-pakistan-sme" element={<BlogPostPage overrideSlug="brand-strategy-vs-logo-design-pakistan-sme" />} />
          <Route path="/brand-strategy-vs-logo-design-pakistan-sme" element={<Navigate to="/blog/brand-strategy-vs-logo-design-pakistan-sme" replace />} />
          <Route path="/blog/ai-content-vs-human-content" element={<BlogPostPage overrideSlug="ai-content-vs-human-content" />} />
          <Route path="/ai-content-vs-human-content" element={<Navigate to="/blog/ai-content-vs-human-content" replace />} />
          <Route path="/blog/content-calendar-strategy" element={<BlogPostPage overrideSlug="content-calendar-strategy" />} />
          <Route path="/content-calendar-strategy" element={<Navigate to="/blog/content-calendar-strategy" replace />} />
          <Route path="/blog/ui-ux-design-conversion" element={<BlogPostPage overrideSlug="ui-ux-design-conversion" />} />
          <Route path="/ui-ux-design-conversion" element={<Navigate to="/blog/ui-ux-design-conversion" replace />} />

          {/* Dynamic Blog Route */}
          <Route path="/blog/:slug" element={<BlogPostPage />} />

          <Route path="/case-studies" element={<CaseStudiesPage />} />
          <Route path="/case-studies/tajweedpage" element={<CaseStudyTajweedPage />} />
          <Route path="/case-studies/ghastlypages" element={<CaseStudyGhastlyPagesPage />} />
          <Route path="/website-contract" element={<WebsiteContractPage />} />
          <Route path="/brand-assets" element={<BrandAssetsPage />} />
          <Route path="/brand-kit" element={<Navigate to="/brand-assets" replace />} />
          <Route path="/tools" element={<ToolsIndexPage />} />
          <Route path="/free-tools" element={<Navigate to="/tools" replace />} />
          <Route path="/tools/project-cost-estimator" element={<ProjectCostEstimatorPage />} />
          <Route path="/project-cost-estimator" element={<Navigate to="/tools/project-cost-estimator" replace />} />
          <Route path="/tools/website-audit" element={<WebsiteAuditPage />} />
          <Route path="/website-audit" element={<Navigate to="/tools/website-audit" replace />} />
          <Route path="/tools/seo-checklist" element={<SeoChecklistPage />} />
          <Route path="/seo-checklist" element={<Navigate to="/tools/seo-checklist" replace />} />
          <Route path="/luxury-brand-experience" element={<LuxuryBrandExperiencePage />} />
          <Route path="/atelier" element={<Navigate to="/luxury-brand-experience" replace />} />
          <Route path="/luxury-showcase" element={<Navigate to="/luxury-brand-experience" replace />} />
          <Route path="/tools/ai-readiness-score" element={<AiReadinessScorePage />} />
          <Route path="/ai-readiness-score" element={<Navigate to="/tools/ai-readiness-score" replace />} />
          <Route path="/tools/tech-stack-recommender" element={<TechStackRecommenderPage />} />
          <Route path="/tech-stack-recommender" element={<Navigate to="/tools/tech-stack-recommender" replace />} />
          <Route path="/tools/website-authority-analyzer" element={<WebsiteAuthorityAnalyzerPage />} />
          <Route path="/website-authority-analyzer" element={<Navigate to="/tools/website-authority-analyzer" replace />} />
          <Route path="/login" element={<AdminDashboard />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/seo" element={<AdminSeoFixPage />} />
          <Route path="/404" element={<NotFoundPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </ErrorBoundary>
  );
}

export default function App() {
  useEffect(() => {
    const trigger = () => {
      setTimeout(() => {
        document.dispatchEvent(new Event('x-render-trigger'));
      }, 300);
    };
    trigger();
    syncCustomPostsToServer().catch(() => {});
  }, []);

  return (
    <Router>
      <TopLoadingBar />
      <RouteSEO />
      <ScrollToTop />
      <FacebookPixel />
      <GoogleAnalyticsTracker />
      <AppRoutes />
      <FloatingWhatsApp />
    </Router>
  );
}
