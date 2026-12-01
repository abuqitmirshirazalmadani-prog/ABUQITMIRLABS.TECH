const fs = require('fs');
const path = require('path');
const blogDir = path.join(__dirname, '../content/blog');
const files = fs.readdirSync(blogDir).filter(f => f.endsWith('.md'));
let posts = [];
files.forEach(file => {
  const raw = fs.readFileSync(path.join(blogDir, file), 'utf8');
  const parts = raw.split('---');
  if (parts.length >= 3) {
    try {
      const meta = JSON.parse(parts[1].trim());
      const content = parts.slice(2).join('---').trim();
      const dateVal = meta.publishedAt || '2026-11-28';
      const postTitle = meta.title || meta.seoTitle || file.replace('.md', '').split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
      posts.push({
        slug: meta.slug || file.replace('.md', ''),
        title: postTitle,
        seoTitle: meta.seoTitle,
        category: meta.category || 'Business',
        author: meta.author || 'Abu Qitmir Mohammad Shiraz Al-Madani',
        createdAt: dateVal,
        publishedAt: dateVal,
        tags: meta.tags || [],
        coverImage: meta.coverImage || '',
        coverImageAlt: meta.coverImageAlt || '',
        metaDescription: meta.metaDescription || meta.excerpt || '',
        excerpt: meta.excerpt || '',
        content: content
      });
    } catch(e) {}
  }
});

let fileContent = `export interface StaticBlogPost {
  id?: string;
  slug?: string;
  title: string;
  seoTitle?: string;
  heroSubtitle?: string;
  content: string;
  excerpt?: string;
  coverImage?: string;
  coverImageAlt?: string;
  category?: string;
  createdAt: any;
  publishedAt?: any;
  updatedAt?: any;
  published?: boolean;
  author: string;
  tags?: string[];
  canonical?: string;
  metaDescription?: string;
}

export const STATIC_BLOG_POSTS: Record<string, StaticBlogPost> = {};

`;

posts.forEach(p => {
  fileContent += `STATIC_BLOG_POSTS["${p.slug}"] = ${JSON.stringify(p, null, 2)};\n\n`;
});

fileContent += `
export function getStaticBlogList(): any[] {
  const seen = new Set();
  const list = [];
  for (const [slug, post] of Object.entries(STATIC_BLOG_POSTS)) {
    if (!post || !post.title) continue;
    const norm = post.title.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (seen.has(norm)) continue;
    seen.add(norm);
    list.push({
      id: slug,
      slug: slug,
      title: post.seoTitle || post.title,
      excerpt: post.excerpt || post.metaDescription || '',
      category: post.category || 'Business',
      createdAt: post.publishedAt || post.createdAt || '2026-11-28',
      author: post.author || 'Abu Qitmir Mohammad Shiraz Al-Madani',
      coverImage: post.coverImage || '',
      coverImageAlt: post.coverImageAlt || post.title,
      tags: post.tags || []
    });
  }
  return list;
}
`;

fs.writeFileSync(path.join(__dirname, '../src/data/staticBlogPosts.ts'), fileContent, 'utf8');
console.log('Successfully regenerated src/data/staticBlogPosts.ts with ' + posts.length + ' posts safely!');
