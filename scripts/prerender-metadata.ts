/**
 * @license
 * SPDX-License-Identifier: MIT
 */
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { CONFIG } from '../src/config.js';
import { getTranslations } from '../src/i18n/index.js';
import { PostData, PageData, AuthorData } from '../src/lib/blog.js';
import { getCoverImageSrc } from '../src/lib/images.js';
import { resolveImageUrl } from '../src/lib/utils.js';

dotenv.config();

const useTestContent =
  process.env.CONTENT_MODE === 'test' ||
  process.env.CONTENT_MODE === 'dev/test' ||
  process.env.CONTENT_MODE === 'dev';

const PUBLIC_DIR =
  process.env.CONTENT_MODE === 'test'
    ? path.join(process.cwd(), 'test-public')
    : path.join(process.cwd(), 'public');

const DIST_DIR =
  process.env.DIST_DIR || path.join(process.cwd(), 'dist');

export interface RouteMetadata {
  path: string; // e.g. "blog/my-post", "tietoa", "author/matti"
  title: string;
  description: string;
  imageUrl?: string;
  canonicalUrl: string;
}

/**
 * Escapes HTML characters in attributes and text content.
 */
function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/**
 * Injects metadata into an HTML string by replacing or adding meta/title/canonical tags.
 */
export function injectMetadata(html: string, meta: RouteMetadata): string {
  let result = html;

  const escapedTitle = escapeHtml(meta.title);
  const escapedDesc = escapeHtml(meta.description);
  const escapedUrl = escapeHtml(meta.canonicalUrl);
  const escapedImage = meta.imageUrl ? escapeHtml(meta.imageUrl) : `${CONFIG.baseUrl}/images/og-image.png`;

  // 1. Replace <title>
  if (/<title>.*?<\/title>/i.test(result)) {
    result = result.replace(/<title>.*?<\/title>/i, `<title>${escapedTitle}</title>`);
  } else {
    result = result.replace('</head>', `  <title>${escapedTitle}</title>\n</head>`);
  }

  // Helper to replace or inject meta tags
  const replaceOrInjectMeta = (pattern: RegExp, replacement: string) => {
    if (pattern.test(result)) {
      result = result.replace(pattern, replacement);
    } else {
      result = result.replace('</head>', `  ${replacement}\n</head>`);
    }
  };

  replaceOrInjectMeta(/<meta\s+name=["']description["'][^>]*>/i, `<meta name="description" content="${escapedDesc}" />`);
  replaceOrInjectMeta(/<meta\s+property=["']og:title["'][^>]*>/i, `<meta property="og:title" content="${escapedTitle}" />`);
  replaceOrInjectMeta(/<meta\s+property=["']og:description["'][^>]*>/i, `<meta property="og:description" content="${escapedDesc}" />`);
  replaceOrInjectMeta(/<meta\s+property=["']og:url["'][^>]*>/i, `<meta property="og:url" content="${escapedUrl}" />`);
  replaceOrInjectMeta(/<meta\s+property=["']og:image["'][^>]*>/i, `<meta property="og:image" content="${escapedImage}" />`);

  replaceOrInjectMeta(/<meta\s+property=["']twitter:title["'][^>]*>/i, `<meta property="twitter:title" content="${escapedTitle}" />`);
  replaceOrInjectMeta(/<meta\s+property=["']twitter:description["'][^>]*>/i, `<meta property="twitter:description" content="${escapedDesc}" />`);
  replaceOrInjectMeta(/<meta\s+property=["']twitter:url["'][^>]*>/i, `<meta property="twitter:url" content="${escapedUrl}" />`);
  replaceOrInjectMeta(/<meta\s+property=["']twitter:image["'][^>]*>/i, `<meta property="twitter:image" content="${escapedImage}" />`);

  // Canonical link
  const canonicalTag = `<link rel="canonical" href="${escapedUrl}" />`;
  if (/<link\s+rel=["']canonical["'][^>]*>/i.test(result)) {
    result = result.replace(/<link\s+rel=["']canonical["'][^>]*>/i, canonicalTag);
  } else {
    result = result.replace('</head>', `  ${canonicalTag}\n</head>`);
  }

  return result;
}

/**
 * Resolves an image URL to an absolute URL suitable for OpenGraph / Twitter cards.
 */
function toAbsoluteImageUrl(rawUrl: string | undefined): string {
  if (!rawUrl) return `${CONFIG.baseUrl}/images/og-image.png`;
  let resolved = rawUrl;
  if (resolved.startsWith('/')) {
    return `${CONFIG.baseUrl.replace(/\/$/, '')}${resolved}`;
  }
  if (!/^https?:\/\//i.test(resolved)) {
    return `${CONFIG.baseUrl.replace(/\/$/, '')}/${resolved.replace(/^\/+/, '')}`;
  }
  return resolved;
}

/**
 * Collects all routes from public content JSON files and generates RouteMetadata objects.
 */
export function collectRoutes(publicDir: string): RouteMetadata[] {
  const routes: RouteMetadata[] = [];
  const t = getTranslations('fi');
  const baseUrl = CONFIG.baseUrl.replace(/\/$/, '');
  const basePath = CONFIG.basePath.replace(/\/$/, '');

  const contentDir = path.join(publicDir, 'content');
  const postsIndexFile = path.join(contentDir, 'posts.json');
  const pagesIndexFile = path.join(contentDir, 'pages.json');
  const authorsIndexFile = path.join(contentDir, 'authors.json');
  const tagsIndexFile = path.join(contentDir, 'tags.json');

  // 1. Home Route
  routes.push({
    path: '',
    title: `Kaavatietomalli.fi | ${t.hero.subtitle}`,
    description: t.hero.description,
    imageUrl: `${baseUrl}/images/og-image.png`,
    canonicalUrl: `${baseUrl}${basePath ? `${basePath}/` : '/'}`,
  });

  // 2. Static Application Routes
  routes.push({
    path: 'validate',
    title: `${t.validation.title} | Kaavatietomalli.fi`,
    description: t.validation.apiInfoDesc,
    imageUrl: `${baseUrl}/images/og-image.png`,
    canonicalUrl: `${baseUrl}${basePath}/validate`,
  });

  routes.push({
    path: 'planExplorer',
    title: `${t.planBrowser.title} | Kaavatietomalli.fi`,
    description: t.planBrowser.description,
    imageUrl: `${baseUrl}/images/og-image.png`,
    canonicalUrl: `${baseUrl}${basePath}/planExplorer`,
  });

  // Support legacy /planExplorer/index path in S3 to prevent 403 on existing bookmarks/links
  routes.push({
    path: 'planExplorer/index',
    title: `${t.planBrowser.title} | Kaavatietomalli.fi`,
    description: t.planBrowser.description,
    imageUrl: `${baseUrl}/images/og-image.png`,
    canonicalUrl: `${baseUrl}${basePath}/planExplorer`,
  });

  // 3. Pages
  if (fs.existsSync(pagesIndexFile)) {
    try {
      const pages: PageData[] = JSON.parse(fs.readFileSync(pagesIndexFile, 'utf-8'));
      pages.forEach(page => {
        if (!page.slug) return;
        let img = '';
        if (page.coverImage) {
          img = toAbsoluteImageUrl(getCoverImageSrc(page.coverImage, 1200));
        }
        routes.push({
          path: page.slug,
          title: `${page.title} | Kaavatietomalli.fi`,
          description: t.hero.description,
          imageUrl: img || `${baseUrl}/images/og-image.png`,
          canonicalUrl: `${baseUrl}${basePath}/${page.slug}`,
        });
      });
    } catch (e) {
      console.warn('[prerender-metadata] Could not read pages.json:', e);
    }
  }

  // 4. Posts (Journal / Blog)
  if (fs.existsSync(postsIndexFile)) {
    try {
      const posts: PostData[] = JSON.parse(fs.readFileSync(postsIndexFile, 'utf-8'));
      posts.forEach(post => {
        if (!post.slug || post.placeholder) return;
        let img = '';
        if (post.coverImage) {
          img = toAbsoluteImageUrl(getCoverImageSrc(post.coverImage, 1200));
        }
        routes.push({
          path: `blog/${post.slug}`,
          title: `${post.title} | Kaavatietomalli.fi`,
          description: post.excerpt || t.hero.description,
          imageUrl: img || `${baseUrl}/images/og-image.png`,
          canonicalUrl: `${baseUrl}${basePath}/blog/${post.slug}`,
        });
      });
    } catch (e) {
      console.warn('[prerender-metadata] Could not read posts.json:', e);
    }
  }

  // 5. Authors
  if (fs.existsSync(authorsIndexFile)) {
    try {
      const authors: AuthorData[] = JSON.parse(fs.readFileSync(authorsIndexFile, 'utf-8'));
      authors.forEach(author => {
        if (!author.slug) return;
        let img = '';
        if (author.image) {
          img = toAbsoluteImageUrl(resolveImageUrl(author.image));
        }
        routes.push({
          path: `author/${author.slug}`,
          title: `${author.name} | Kaavatietomalli.fi`,
          description: author.shortBio || t.hero.description,
          imageUrl: img || `${baseUrl}/images/og-image.png`,
          canonicalUrl: `${baseUrl}${basePath}/author/${author.slug}`,
        });
      });
    } catch (e) {
      console.warn('[prerender-metadata] Could not read authors.json:', e);
    }
  }

  // 6. Tags
  if (fs.existsSync(tagsIndexFile)) {
    try {
      const tagsData = JSON.parse(fs.readFileSync(tagsIndexFile, 'utf-8'));
      const tagList = Array.isArray(tagsData) ? tagsData : Object.keys(tagsData);
      tagList.forEach((tagItem: any) => {
        const tagSlug = typeof tagItem === 'string' ? tagItem : tagItem.name || tagItem.slug;
        if (!tagSlug) return;
        routes.push({
          path: `tag/${tagSlug}`,
          title: `#${tagSlug} | Kaavatietomalli.fi`,
          description: `${t.blog.relatedArticles}: #${tagSlug}`,
          imageUrl: `${baseUrl}/images/og-image.png`,
          canonicalUrl: `${baseUrl}${basePath}/tag/${tagSlug}`,
        });
      });
    } catch (e) {
      console.warn('[prerender-metadata] Could not read tags.json:', e);
    }
  }

  // 7. Data Models
  const modelsIndexFile = path.join(publicDir, 'data', 'suomi.fi', 'tietomallit', 'index.json');
  if (fs.existsSync(modelsIndexFile)) {
    try {
      const modelsIndex = JSON.parse(fs.readFileSync(modelsIndexFile, 'utf-8'));
      if (Array.isArray(modelsIndex)) {
        const modelNames = new Set<string>();
        modelsIndex.forEach((m: any) => {
          if (m.path) {
            const name = m.path.split('-')[0];
            if (name) modelNames.add(name);
          }
        });
        modelNames.forEach(modelName => {
          routes.push({
            path: `data-model/${modelName}`,
            title: `${modelName} | Kaavatietomalli.fi`,
            description: `Tietomallin ${modelName} kuvaus ja määrittelyt.`,
            imageUrl: `${baseUrl}/images/og-image.png`,
            canonicalUrl: `${baseUrl}${basePath}/data-model/${modelName}`,
          });
        });
      }
    } catch (e) {
      console.warn('[prerender-metadata] Could not read tietomallit index.json:', e);
    }
  }

  return routes;
}

/**
 * Main execution function: reads dist/index.html and outputs pre-rendered HTML for every route.
 */
export async function prerenderMetadata(distDir: string = DIST_DIR, publicDir: string = PUBLIC_DIR) {
  const indexHtmlPath = path.join(distDir, 'index.html');
  if (!fs.existsSync(indexHtmlPath)) {
    console.warn(`[prerender-metadata] Template file ${indexHtmlPath} not found. Skipping prerender.`);
    return;
  }

  const templateHtml = fs.readFileSync(indexHtmlPath, 'utf-8');
  const routes = collectRoutes(publicDir);

  console.log(`[prerender-metadata] Pre-rendering metadata for ${routes.length} routes...`);

  let count = 0;
  for (const route of routes) {
    const customizedHtml = injectMetadata(templateHtml, route);

    if (!route.path) {
      // Root index.html
      fs.writeFileSync(indexHtmlPath, customizedHtml, 'utf-8');
      count++;
      continue;
    }

    const routeDir = path.join(distDir, route.path);
    if (!fs.existsSync(routeDir)) {
      fs.mkdirSync(routeDir, { recursive: true });
    }
    const targetFile = path.join(routeDir, 'index.html');
    fs.writeFileSync(targetFile, customizedHtml, 'utf-8');
    count++;
  }

  console.log(`[prerender-metadata] Successfully pre-rendered ${count} route HTML files in ${distDir}`);
}

if (process.env.NODE_ENV !== 'test' && !process.env.VITEST) {
  prerenderMetadata().catch(err => {
    console.error('[prerender-metadata] Error:', err);
    process.exit(1);
  });
}
