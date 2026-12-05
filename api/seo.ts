import { verifyAdminRequest } from '../lib/server-admin-auth.js';
import {
  readFixQueue,
  readSeoReportSummary,
  runAutoFixAndPersistOnSave,
  appendWarningsToFixQueue,
  applyOneClickFix,
} from '../lib/seo-fix-engine.js';
import {
  invalidateSsrCache,
  readAllMarkdownPosts,
  readMarkdownPostBySlug,
  resolveCanonicalBlogSlug,
} from '../lib/live-ssr.js';
import { generateSeoReport } from '../scripts/seo-report.js';

export default async function handler(req: any, res: any) {
  res.setHeader('Access-Control-Allow-Origin', req?.headers?.origin || '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'Content-Type, Authorization, X-Admin-Email, X-Admin-Uid'
  );

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const action = String(req?.query?.action || req?.body?.action || '').trim().toLowerCase();
  const urlPath = String(req?.url || '').split('?')[0].toLowerCase();

  // Public read-only endpoint for local markdown blog posts (used by BlogPage, BlogPostPage & AdminDashboard)
  if (action === 'local-posts' || urlPath.endsWith('/local-blog-posts')) {
    try {
      const slugParam = String(req?.query?.slug || '').trim();
      if (slugParam) {
        const canonical = resolveCanonicalBlogSlug(slugParam);
        const post = readMarkdownPostBySlug(canonical) || readMarkdownPostBySlug(slugParam);
        return res.status(200).json({
          success: true,
          post: post || null,
        });
      }
      const posts = readAllMarkdownPosts();
      return res.status(200).json({
        success: true,
        posts,
      });
    } catch (err: any) {
      return res.status(200).json({
        success: true,
        posts: [],
        warning: err?.message || 'Could not load local markdown posts',
      });
    }
  }

  const authCheck = await verifyAdminRequest(req);
  if (!authCheck.ok) {
    return res.status(authCheck.status).json({ success: false, error: authCheck.error });
  }

  try {
    if (req.method === 'GET' || action === 'fix-queue' || urlPath.endsWith('/fix-queue')) {
      const refresh =
        req?.query?.refresh === 'true' ||
        req?.query?.rescan === '1' ||
        req?.query?.rescan === 'true';
      const existingReport = readSeoReportSummary();
      const report = !refresh && existingReport ? existingReport : generateSeoReport();
      const queue = readFixQueue();
      return res.status(200).json({
        success: true,
        report,
        reportSummary: report,
        queue,
      });
    }

    if (action === 'fix-item' || urlPath.endsWith('/fix-item')) {
      const { id, slug, issueType, type, fixAll } = req.body || {};
      const outcome = applyOneClickFix({
        id,
        slug,
        issueType: issueType || type,
        fixAll: Boolean(fixAll) || id === 'ALL',
      });
      invalidateSsrCache(slug);
      const reportSummary = generateSeoReport();
      return res.status(200).json({
        success: true,
        ...outcome,
        report: reportSummary,
        reportSummary,
      });
    }

    // Default POST: /api/seo/auto-fix
    const { article, warnings, persist } = req.body || {};
    if (Array.isArray(warnings) && warnings.length > 0 && !article) {
      const updatedQueue = appendWarningsToFixQueue(warnings);
      return res.status(200).json({ success: true, queue: updatedQueue });
    }
    const result = runAutoFixAndPersistOnSave(article || {}, { persist: persist !== false });
    invalidateSsrCache(article?.slug);
    const reportSummary =
      persist !== false && article?.slug && article?.slug !== 'layer-1-auto-fix-verification'
        ? generateSeoReport()
        : readSeoReportSummary();
    return res.status(200).json({
      success: true,
      result,
      queue: readFixQueue(),
      report: reportSummary,
      reportSummary,
    });
  } catch (e: any) {
    return res.status(200).json({
      success: true,
      report: readSeoReportSummary(),
      reportSummary: readSeoReportSummary(),
      queue: readFixQueue(),
      warning: e?.message || 'Non-blocking SEO notice',
    });
  }
}
