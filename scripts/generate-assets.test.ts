// @vitest-environment node
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import fs from 'fs';
import path from 'path';
import {
  generateAssets,
  getGitHistoryOfContent,
  loadAndParsePosts,
  loadAndParsePages,
  loadAndParseAuthors,
  generateTagIndex,
  generateRobotsTxt,
  loadAllContent,
  ensureOutputDirectories,
  writeMetadataIndexes,
  runGenerators,
  downloadAndEmbedInteractiveImages,
  copyImages,
} from './generate-assets';
import { escapeXml, parseVideoConfig, validateVideoBlock, validateMarkdownVideoBlocks } from './content-utils';
import { CONFIG } from '../src/config';

describe('Content Utilities', () => {
  describe('escapeXml', () => {
    it('should correctly escape XML special characters', () => {
      expect(escapeXml('<hello> & "world" - \'spatineo\'')).toBe('&lt;hello&gt; &amp; &quot;world&quot; - &apos;spatineo&apos;');
    });

    it('should handle strings with no special characters', () => {
      expect(escapeXml('Simple text')).toBe('Simple text');
    });
  });

  describe('parseVideoConfig', () => {
    it('should parse standard key-value line formats', () => {
      const configStr = `
        id: video123
        title: "Test Video"
        autoplay: true
        controls: 1
        aspectRatio: '16:9'
      `;
      const config = parseVideoConfig(configStr);
      expect(config.id).toBe('video123');
      expect(config.title).toBe('Test Video');
      expect(config.autoplay).toBe(true);
      expect(config.controls).toBe(1);
      expect(config.aspectRatio).toBe('16:9');
    });

    it('should fallback/support JSON strings if enclosed in curly brackets', () => {
      const configStr = '{"id": "abc_123-xyz", "fs": 0}';
      const config = parseVideoConfig(configStr);
      expect(config.id).toBe('abc_123-xyz');
      expect(config.fs).toBe(0);
    });

    it('should throw an error for malformed key-value pairs lacking colons', () => {
      const badStr = 'id: 123\nmalformed_line_no_colon';
      expect(() => parseVideoConfig(badStr)).toThrow('Invalid line format (missing colon)');
    });
  });

  describe('validateVideoBlock', () => {
    it('should accept valid Youtube config options', () => {
      const configStr = 'id: aBcDxYz12-3\ncontrols: 2\nfs: true\naspectRatio: "16:9"';
      expect(() => validateVideoBlock('youtube', configStr, 'test.md', 10)).not.toThrow();
    });

    it('should throw on YouTube config with invalid IDs', () => {
      const configStr = 'id: short'; // YouTube IDs must be exactly 11 characters
      expect(() => validateVideoBlock('youtube', configStr, 'test.md', 10)).toThrow('Invalid YouTube video ID');
    });

    it('should throw on YouTube config with unknown options', () => {
      const configStr = 'id: aBcDxYz12-3\ninvalidOption: true';
      expect(() => validateVideoBlock('youtube', configStr, 'test.md', 10)).toThrow('Unknown configuration option');
    });

    it('should accept valid Vimeo config options', () => {
      const configStr = 'id: 123456789/abc123ef\ncolor: "00adef"\nloop: false';
      expect(() => validateVideoBlock('vimeo', configStr, 'test.md', 10)).not.toThrow();
    });

    it('should throw on Vimeo config with invalid IDs', () => {
      const configStr = 'id: non_numeric_id';
      expect(() => validateVideoBlock('vimeo', configStr, 'test.md', 10)).toThrow('Invalid Vimeo video ID');
    });
  });

  describe('validateMarkdownVideoBlocks', () => {
    it('should capture video blocks of code and validate them successfully', () => {
      const markdown = `
# Title
Let's embed a video here:
\`\`\`youtube
id: aBcDxYz-4-9
autoplay: true
\`\`\`
Ending content.
      `;
      expect(() => validateMarkdownVideoBlocks('test-file.md', markdown)).not.toThrow();
    });

    it('should throw error inside markdown block if invalid configuration values are parsed', () => {
      const badMarkdown = `
# Title
\`\`\`youtube
id: short_id
\`\`\`
      `;
      expect(() => validateMarkdownVideoBlocks('test-file.md', badMarkdown)).toThrow('Invalid YouTube video ID "short_id"');
    });
  });
});

describe('Git History Fallback', () => {
  it('should return empty map and print warning when .git directory is absent', () => {
    const existsSpy = vi.spyOn(fs, 'existsSync').mockImplementation((p: any) => {
      if (String(p).includes('.git')) return false;
      return true;
    });
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

    try {
      const history = getGitHistoryOfContent();
      expect(history).toEqual({});
      expect(logSpy).toHaveBeenCalledWith(expect.stringContaining('No .git directory found'));
    } finally {
      existsSpy.mockRestore();
      logSpy.mockRestore();
    }
  });
});

describe('Asset Generation Pipeline', () => {
  let warnSpy: any;
  let logSpy: any;

  beforeEach(() => {
    warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    warnSpy.mockRestore();
    logSpy.mockRestore();
    vi.restoreAllMocks();
  });

  it('should print warnings when Markdown folders are missing', async () => {
    // Force existsSync to return false for content directories
    const existsSpy = vi.spyOn(fs, 'existsSync').mockImplementation((p: any) => {
      const pathStr = String(p);
      if (pathStr.includes('content/posts') || pathStr.includes('content/pages') || pathStr.includes('content/authors')) {
        return false;
      }
      return true;
    });

    // We can also spy on getFilesRecursive to avoid reading actual filesystem during this missing folders test
    const readdirSpy = vi.spyOn(fs, 'readdirSync').mockImplementation((p: any) => {
      return [] as any;
    });

    const writeSpy = vi.spyOn(fs, 'writeFileSync').mockImplementation(() => {});

    try {
      generateAssets();

      // Ensure warnSpy was triggered for missing directories
      expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('Posts directory does not exist'));
      expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('Pages directory does not exist'));
      expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('Authors directory does not exist'));
    } finally {
      existsSpy.mockRestore();
      readdirSpy.mockRestore();
      writeSpy.mockRestore();
    }
  });

  it('should warn when frontmatter title is missing, serialize complex schemas, and enforce scheduling rules', async () => {
    const mockedFiles: Record<string, string> = {
      // Post 1: Future published post (scheduling filter should discard this)
      'posts/future-post.md': `---
title: "Future Post Title"
category: "journal"
date: "2026-06-01"
tags: ["spatial", "model"]
publishDate: "2026-12-31T12:00:00Z"
---
Coming from the future.`,

      // Post 2: Active post with tags, date, and valid title
      'posts/valid-active-post.md': `---
title: "Active Post Title"
category: "journal"
date: "2026-05-15"
tags: ["finnish", "GIS"]
publishDate: "2026-05-15T00:00:00Z"
author: "Ilkka"
authorSlug: "ilkka-rinne"
---
This is a published active post context.`,

      // Post 3: Post lacking title (should raise warning)
      'posts/missing-title-post.md': `---
category: "journal"
date: "2026-05-16"
tags: ["untiled"]
---
A post without a title.`,

      // Page 1: Standard markdown page with tags
      'pages/info-page.md': `---
title: "Metadata Specifications"
tags: ["schema", "documentation"]
---
This is some documentation.`,

      // Page 2: Page lacking a title (should raise warning)
      'pages/empty-title-page.md': `---
tags: ["unnamed"]
---
Unnamed static page.`,

      // Author 1: Author profile
      'authors/ilkka-rinne.md': `---
name: "Ilkka Rinne"
title: "Founder & Architect"
company: "Spatineo"
skills: ["GIS", "Kotlin", "Playwright"]
---
Architect's bio.`,

      // Post 4: Sponsored active post
      'posts/sponsored-post.md': `---
title: "Sponsored Post Title"
category: "journal"
date: "2026-05-18"
tags: ["gis"]
publishDate: "2026-05-18T00:00:00Z"
promotional: true
partner: "Spatineo"
callToAction: "https://www.spatineo.com"
excerpt: "This is a great blog post about Kaavatietomalli."
---
This is a sponsored post.`,

      // Post 5: Post with promotional as a string (partner name fallback)
      'posts/promo-string-post.md': `---
title: "Promo String Post"
category: "journal"
date: "2026-05-19"
tags: ["gis"]
publishDate: "2026-05-19T00:00:00Z"
promotional: "Spatineo Oy"
excerpt: "Another sponsored post."
---
Promo string post.`,

      // Post 6: Post with promotional set to false
      'posts/promo-false-post.md': `---
title: "Promo False Post"
category: "journal"
date: "2026-05-20"
tags: ["gis"]
publishDate: "2026-05-20T00:00:00Z"
promotional: false
excerpt: "Not a promotional post."
---
Promo false post.`,

      // Page 3: Page with a partner
      'pages/partner-page.md': `---
title: "Partner Page Title"
partner: "Spatineo"
tags: ["partner-info"]
---
Partner description.`,
    };

    const existsSpy = vi.spyOn(fs, 'existsSync').mockImplementation((p: any) => {
      const pathStr = String(p).replace(/\\/g, '/');
      if (pathStr.includes('content/posts') || pathStr.includes('content/pages') || pathStr.includes('content/authors')) {
        return true;
      }
      if (pathStr.includes('content/images')) {
        return false; // prevent copying images
      }
      return true;
    });

    const readdirSpy = vi.spyOn(fs, 'readdirSync').mockImplementation((p: any) => {
      const pathStr = String(p).replace(/\\/g, '/');
      if (pathStr.endsWith('/posts')) {
        return ['future-post.md', 'valid-active-post.md', 'missing-title-post.md', 'sponsored-post.md', 'promo-string-post.md', 'promo-false-post.md'] as any;
      }
      if (pathStr.endsWith('/pages')) {
        return ['info-page.md', 'empty-title-page.md', 'partner-page.md'] as any;
      }
      if (pathStr.endsWith('/authors')) {
        return ['ilkka-rinne.md'] as any;
      }
      return [] as any;
    });

    const readSpy = vi.spyOn(fs, 'readFileSync').mockImplementation((p: any, options?: any) => {
      const pathStr = String(p).replace(/\\/g, '/');
      for (const [mockedPath, content] of Object.entries(mockedFiles)) {
        if (pathStr.endsWith(mockedPath)) {
          return content;
        }
      }
      return '';
    });

    const mockStats: Record<string, any> = {
      isDirectory: () => false,
    };
    const statSpy = vi.spyOn(fs, 'statSync').mockImplementation(() => mockStats as any);

    const writtenFiles: Record<string, string> = {};
    const writeSpy = vi.spyOn(fs, 'writeFileSync').mockImplementation((p: any, data: any) => {
      const pathStr = String(p).replace(/\\/g, '/');
      // Normalize to extract the final asset filename inside public dir
      const relativePart = pathStr.split('public/').pop();
      if (relativePart) {
        writtenFiles[relativePart] = typeof data === 'string' ? data : JSON.stringify(data);
      }
      return undefined;
    });

    const mkdirSpy = vi.spyOn(fs, 'mkdirSync').mockImplementation(() => undefined);

    const originalPrelaunch = CONFIG.prelaunch;
    try {
      CONFIG.prelaunch = false;
      await generateAssets();

      // Rule Validation Check 1: Empty Title Warnings
      expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('Post in "missing-title-post.md" has missing or empty "title"'));
      expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('Page in "empty-title-page.md" has missing or empty "title"'));

      // Check serialized outputs
      expect(writtenFiles['content/posts.json']).toBeDefined();
      expect(writtenFiles['content/pages.json']).toBeDefined();
      expect(writtenFiles['content/tags.json']).toBeDefined();

      const postsOutput = JSON.parse(writtenFiles['content/posts.json']);
      const pagesOutput = JSON.parse(writtenFiles['content/pages.json']);
      const tagsOutput = JSON.parse(writtenFiles['content/tags.json']);

      // Rule Validation Check 2: Complex Frontmatter Serialization
      const activePost = postsOutput.find((p: any) => p.slug === 'valid-active-post');
      expect(activePost).toBeDefined();
      expect(activePost.category).toBe('journal');
      expect(activePost.author).toBe('Ilkka');
      expect(activePost.tags).toContain('GIS');
      expect(activePost.tags).toContain('finnish');

      // Rule Check 3: Scheduling Rules (Discard Future-Dated Post "future-post")
      const futurePost = postsOutput.find((p: any) => p.slug === 'future-post');
      expect(futurePost).toBeUndefined(); // Should be completely excluded based on future publishDate

      // Rule Check 4: Tag Index generation correctly grouped active and untitled posts, but not future ones
      expect(tagsOutput['gis'].posts).toContain('valid-active-post');
      expect(tagsOutput['gis'].posts).not.toContain('future-post');
      expect(tagsOutput['schema'].pages).toContain('info-page');

      // Rule Check 5: XML Sitemap matches the active posts and pages
      expect(writtenFiles['sitemap-base.xml']).toBeDefined();
      expect(writtenFiles['sitemap-base.xml']).toContain('/blog/valid-active-post');
      expect(writtenFiles['sitemap-base.xml']).not.toContain('/blog/future-post');
      expect(writtenFiles['sitemap-base.xml']).toContain('/info-page');

      // Verify the main sitemap.xml is a sitemapindex linking to sitemap-base.xml
      expect(writtenFiles['sitemap.xml']).toBeDefined();
      expect(writtenFiles['sitemap.xml']).toContain('<sitemapindex');
      expect(writtenFiles['sitemap.xml']).toContain('sitemap-base.xml');

      // Rule Check 6: Promotional and Partner Post details correctly parsed
      const sponsoredPost = postsOutput.find((p: any) => p.slug === 'sponsored-post');
      expect(sponsoredPost).toBeDefined();
      expect(sponsoredPost.promotional).toBe(true);
      expect(sponsoredPost.partner).toBe('Spatineo');
      expect(sponsoredPost.callToAction).toBe('https://www.spatineo.com');

      const partnerPage = pagesOutput.find((p: any) => p.slug === 'partner-page');
      expect(partnerPage).toBeDefined();
      expect(partnerPage.partner).toBe('Spatineo');

      const promoStringPost = postsOutput.find((p: any) => p.slug === 'promo-string-post');
      expect(promoStringPost).toBeDefined();
      expect(promoStringPost.promotional).toBe(true);
      expect(promoStringPost.partner).toBe('Spatineo Oy');

      const promoFalsePost = postsOutput.find((p: any) => p.slug === 'promo-false-post');
      expect(promoFalsePost).toBeDefined();
      expect(promoFalsePost.promotional).toBe(false);
      expect(promoFalsePost.partner).toBeUndefined();

      // Rule Check 7: Promotional warnings included in llms outputs
      expect(writtenFiles['llms.txt']).toBeDefined();
      expect(writtenFiles['llms.txt']).toContain('[PROMOTIONAL / KAUPALLINEN YHTEISTYÖ: Spatineo]');
      expect(writtenFiles['llms-full.txt']).toBeDefined();
      expect(writtenFiles['llms-full.txt']).toContain('[PROMOTIONAL / KAUPALLINEN YHTEISTYÖ: Spatineo]');

      // Rule Check 8: Promotional info in RSS Feed XML
      expect(writtenFiles['feed.xml']).toBeDefined();
      expect(writtenFiles['feed.xml']).toContain('[Kaupallinen yhteistyö - Spatineo] Sponsored Post Title');
      expect(writtenFiles['feed.xml']).toContain('Tämä kirjoitus on osa kaupallista yhteistyötä Kaavatietomalli.fi-sivuston ja Spatineo:n välillä.');


    } finally {
      CONFIG.prelaunch = originalPrelaunch;
      existsSpy.mockRestore();
      readdirSpy.mockRestore();
      readSpy.mockRestore();
      statSpy.mockRestore();
      writeSpy.mockRestore();
      mkdirSpy.mockRestore();
    }
  });

  it('should deny search engine and AI crawler access in sitemap, robots, index.html, and llms files when prelaunch is active', async () => {
    // Setup file mocks similar to the main pipeline test
    const mockFilesMap: Record<string, string[]> = {
      'content/posts': ['valid-active-post.md'],
      'content/pages': ['info-page.md'],
      'content/authors': []
    };

    const existsSpy = vi.spyOn(fs, 'existsSync').mockImplementation((p: any) => {
      const pathStr = String(p).replace(/\\/g, '/');
      if (pathStr.includes('index.html')) return true;
      return true;
    });

    const readdirSpy = vi.spyOn(fs, 'readdirSync').mockImplementation((p: any) => {
      const pathStr = String(p).replace(/\\/g, '/');
      const foundKey = Object.keys(mockFilesMap).find(key => pathStr.includes(key));
      return (foundKey ? mockFilesMap[foundKey] : []) as any;
    });

    const mockContentMap: Record<string, string> = {
      'valid-active-post.md': '---\ntitle: "Valid Active Post"\nslug: "valid-active-post"\ndate: "2023-01-01"\ncategory: "journal"\nauthor: "Ilkka"\n---\nSome post content',
      'info-page.md': '---\ntitle: "Info Page"\nslug: "info-page"\ncategory: "pages"\n---\nSome page content',
      'index.html': '<!doctype html><html><head><meta name="robots" content="index, follow" /></head><body><div id="root"></div></body></html>'
    };

    const readSpy = vi.spyOn(fs, 'readFileSync').mockImplementation((p: any) => {
      const pathStr = String(p).replace(/\\/g, '/');
      const filename = pathStr.split('/').pop() || '';
      if (mockContentMap[filename]) {
        return mockContentMap[filename];
      }
      if (pathStr.includes('index.html')) {
        return mockContentMap['index.html'];
      }
      return '';
    });

    const mockStats: Record<string, any> = {
      isDirectory: () => false,
    };
    const statSpy = vi.spyOn(fs, 'statSync').mockImplementation(() => mockStats as any);

    const writtenFiles: Record<string, string> = {};
    const writeSpy = vi.spyOn(fs, 'writeFileSync').mockImplementation((p: any, data: any) => {
      const pathStr = String(p).replace(/\\/g, '/');
      if (pathStr.includes('index.html')) {
        writtenFiles['index.html'] = String(data);
        return undefined;
      }
      const relativePart = pathStr.split('public/').pop();
      if (relativePart) {
        writtenFiles[relativePart] = typeof data === 'string' ? data : JSON.stringify(data);
      }
      return undefined;
    });

    const mkdirSpy = vi.spyOn(fs, 'mkdirSync').mockImplementation(() => undefined);

    const originalPrelaunch = CONFIG.prelaunch;
    try {
      CONFIG.prelaunch = true;
      await generateAssets();

      // 1. Verify robots.txt denies everything
      expect(writtenFiles['robots.txt']).toBeDefined();
      expect(writtenFiles['robots.txt']).toBe('User-agent: *\nDisallow: /');

      // 2. Verify sitemap.xml is empty of urls and has deny comments
      expect(writtenFiles['sitemap.xml']).toBeDefined();
      expect(writtenFiles['sitemap.xml']).toContain('PRE-LAUNCH STATE: Search engines and AI crawlers are denied access');
      expect(writtenFiles['sitemap.xml']).not.toContain('/blog/valid-active-post');

      // 3. Verify index.html robots meta is updated to noindex, nofollow
      expect(writtenFiles['index.html']).toBeDefined();
      expect(writtenFiles['index.html']).toContain('<meta name="robots" content="noindex, nofollow" />');
      expect(writtenFiles['index.html']).not.toContain('<meta name="robots" content="index, follow" />');

      // 4. Verify llms.txt and llms-full.txt contain prelaunch warnings
      expect(writtenFiles['llms.txt']).toBeDefined();
      expect(writtenFiles['llms.txt']).toContain('This is a PRE-LAUNCH DRAFT version of the site content. Not for public indexing.');
      expect(writtenFiles['llms-full.txt']).toBeDefined();
      expect(writtenFiles['llms-full.txt']).toContain('This is a PRE-LAUNCH DRAFT version of the site content. Not for public indexing.');

      // 5. Verify feed.xml (RSS feed) is empty of items and has prelaunch comments
      expect(writtenFiles['feed.xml']).toBeDefined();
      expect(writtenFiles['feed.xml']).toContain('PRE-LAUNCH STATE: Search engines and AI crawlers are denied access');
      expect(writtenFiles['feed.xml']).not.toContain('<item>');

    } finally {
      CONFIG.prelaunch = originalPrelaunch;
      existsSpy.mockRestore();
      readdirSpy.mockRestore();
      readSpy.mockRestore();
      statSpy.mockRestore();
      writeSpy.mockRestore();
      mkdirSpy.mockRestore();
    }
  });

  it('should exclude any posts, pages, and authors marked with draft=true', async () => {
    const mockedFiles: Record<string, string> = {
      'posts/draft-post.md': `---
title: "Draft Post Title"
category: "journal"
date: "2026-05-15"
tags: ["gis"]
publishDate: "2026-05-15T00:00:00Z"
draft: true
author: "Ilkka"
---
This is a draft post.`,

      'posts/active-post.md': `---
title: "Active Post Title"
category: "journal"
date: "2026-05-15"
tags: ["gis"]
publishDate: "2026-05-15T00:00:00Z"
author: "Ilkka"
---
This is an active post.`,

      'pages/draft-page.md': `---
title: "Draft Page Title"
tags: ["docs"]
draft: true
---
This is a draft page.`,

      'pages/active-page.md': `---
title: "Active Page Title"
tags: ["docs"]
---
This is an active page.`,

      'authors/draft-author.md': `---
name: "Draft Author"
title: "Draft Specialist"
draft: true
---
Draft author bio.`,

      'authors/active-author.md': `---
name: "Active Author"
title: "Active Specialist"
---
Active author bio.`,
    };

    const existsSpy = vi.spyOn(fs, 'existsSync').mockImplementation((p: any) => {
      const pathStr = String(p).replace(/\\/g, '/');
      if (pathStr.includes('content/posts') || pathStr.includes('content/pages') || pathStr.includes('content/authors')) {
        return true;
      }
      if (pathStr.includes('content/images')) {
        return false;
      }
      return true;
    });

    const readdirSpy = vi.spyOn(fs, 'readdirSync').mockImplementation((p: any) => {
      const pathStr = String(p).replace(/\\/g, '/');
      if (pathStr.endsWith('/posts')) {
        return ['draft-post.md', 'active-post.md'] as any;
      }
      if (pathStr.endsWith('/pages')) {
        return ['draft-page.md', 'active-page.md'] as any;
      }
      if (pathStr.endsWith('/authors')) {
        return ['draft-author.md', 'active-author.md'] as any;
      }
      return [] as any;
    });

    const readSpy = vi.spyOn(fs, 'readFileSync').mockImplementation((p: any, options?: any) => {
      const pathStr = String(p).replace(/\\/g, '/');
      for (const [mockedPath, content] of Object.entries(mockedFiles)) {
        if (pathStr.endsWith(mockedPath)) {
          return content;
        }
      }
      return '';
    });

    const mockStats: Record<string, any> = {
      isDirectory: () => false,
    };
    const statSpy = vi.spyOn(fs, 'statSync').mockImplementation(() => mockStats as any);

    const writtenFiles: Record<string, string> = {};
    const writeSpy = vi.spyOn(fs, 'writeFileSync').mockImplementation((p: any, data: any) => {
      const pathStr = String(p).replace(/\\/g, '/');
      const relativePart = pathStr.split('public/').pop();
      if (relativePart) {
        writtenFiles[relativePart] = typeof data === 'string' ? data : JSON.stringify(data);
      }
      return undefined;
    });

    const mkdirSpy = vi.spyOn(fs, 'mkdirSync').mockImplementation(() => undefined);

    const originalPrelaunch = CONFIG.prelaunch;
    try {
      CONFIG.prelaunch = false;
      await generateAssets();

      expect(writtenFiles['content/posts.json']).toBeDefined();
      expect(writtenFiles['content/pages.json']).toBeDefined();

      const postsOutput = JSON.parse(writtenFiles['content/posts.json']);
      const pagesOutput = JSON.parse(writtenFiles['content/pages.json']);

      expect(postsOutput.find((p: any) => p.slug === 'active-post')).toBeDefined();
      expect(postsOutput.find((p: any) => p.slug === 'draft-post')).toBeUndefined();

      expect(pagesOutput.find((p: any) => p.slug === 'active-page')).toBeDefined();
      expect(pagesOutput.find((p: any) => p.slug === 'draft-page')).toBeUndefined();

      const tagsOutput = JSON.parse(writtenFiles['content/tags.json']);
      if (tagsOutput['gis']) {
        expect(tagsOutput['gis'].posts).toContain('active-post');
        expect(tagsOutput['gis'].posts).not.toContain('draft-post');
      }
      if (tagsOutput['docs']) {
        expect(tagsOutput['docs'].pages).toContain('active-page');
        expect(tagsOutput['docs'].pages).not.toContain('draft-page');
      }

      expect(writtenFiles['sitemap-base.xml']).toContain('/blog/active-post');
      expect(writtenFiles['sitemap-base.xml']).not.toContain('/blog/draft-post');
      expect(writtenFiles['sitemap-base.xml']).toContain('/active-page');
      expect(writtenFiles['sitemap-base.xml']).not.toContain('/draft-page');

      expect(writtenFiles['sitemap.xml']).toContain('<sitemapindex');
      expect(writtenFiles['sitemap.xml']).toContain('sitemap-base.xml');

    } finally {
      CONFIG.prelaunch = originalPrelaunch;
      existsSpy.mockRestore();
      readdirSpy.mockRestore();
      readSpy.mockRestore();
      statSpy.mockRestore();
      writeSpy.mockRestore();
      mkdirSpy.mockRestore();
    }
  });
});

describe('Modular Sub-pipelines', () => {
  describe('loadAndParsePosts', () => {
    it('should correctly load and parse active posts, discarding future and draft ones', () => {
      const mockFiles: Record<string, string> = {
        'posts/p1.md': '---\ntitle: "P1"\ndate: "2026-05-01"\npublishDate: "2026-05-01T00:00:00Z"\n---\nPost 1 content',
        'posts/p2.md': '---\ntitle: "P2"\ndate: "2026-05-02"\ndraft: true\n---\nDraft post',
        'posts/p3.md': '---\ntitle: "P3"\ndate: "2026-05-03"\npublishDate: "2026-12-31T00:00:00Z"\n---\nFuture post',
      };

      const existsSpy = vi.spyOn(fs, 'existsSync').mockReturnValue(true);
      const readdirSpy = vi.spyOn(fs, 'readdirSync').mockReturnValue(['p1.md', 'p2.md', 'p3.md'] as any);
      const readSpy = vi.spyOn(fs, 'readFileSync').mockImplementation((p: any) => {
        const filename = String(p).split('/').pop() || '';
        return mockFiles[`posts/${filename}`] || '';
      });
      const statSpy = vi.spyOn(fs, 'statSync').mockReturnValue({
        isDirectory: () => false,
      } as any);

      try {
        const now = new Date('2026-06-01T00:00:00Z');
        const posts = loadAndParsePosts('posts', now);
        
        expect(posts).toHaveLength(1);
        expect(posts[0].title).toBe('P1');
        expect(posts[0].slug).toBe('p1');
      } finally {
        existsSpy.mockRestore();
        readdirSpy.mockRestore();
        readSpy.mockRestore();
        statSpy.mockRestore();
      }
    });

    it('should correctly parse pinned metadata field', () => {
      const mockFiles: Record<string, string> = {
        'posts/pinned.md': '---\ntitle: "Pinned Post"\ndate: "2026-05-01"\npinned: true\n---\nContent',
        'posts/unpinned.md': '---\ntitle: "Unpinned Post"\ndate: "2026-05-02"\n---\nContent',
      };

      const existsSpy = vi.spyOn(fs, 'existsSync').mockReturnValue(true);
      const readdirSpy = vi.spyOn(fs, 'readdirSync').mockReturnValue(['pinned.md', 'unpinned.md'] as any);
      const readSpy = vi.spyOn(fs, 'readFileSync').mockImplementation((p: any) => {
        const filename = String(p).split('/').pop() || '';
        return mockFiles[`posts/${filename}`] || '';
      });
      const statSpy = vi.spyOn(fs, 'statSync').mockReturnValue({
        isDirectory: () => false,
      } as any);

      try {
        const posts = loadAndParsePosts('posts', new Date('2026-06-01T00:00:00Z'));
        const pinnedPost = posts.find(p => p.slug === 'pinned');
        const unpinnedPost = posts.find(p => p.slug === 'unpinned');

        expect(pinnedPost?.pinned).toBe(true);
        expect(unpinnedPost?.pinned).toBe(false);
      } finally {
        existsSpy.mockRestore();
        readdirSpy.mockRestore();
        readSpy.mockRestore();
        statSpy.mockRestore();
      }
    });
  });

  describe('loadAndParsePages', () => {
    it('should correctly load active pages and filter draft ones', () => {
      const mockFiles: Record<string, string> = {
        'pages/g1.md': '---\ntitle: "G1"\n---\nPage 1 content',
        'pages/g2.md': '---\ntitle: "G2"\ndraft: true\n---\nDraft page',
      };

      const existsSpy = vi.spyOn(fs, 'existsSync').mockReturnValue(true);
      const readdirSpy = vi.spyOn(fs, 'readdirSync').mockReturnValue(['g1.md', 'g2.md'] as any);
      const readSpy = vi.spyOn(fs, 'readFileSync').mockImplementation((p: any) => {
        const filename = String(p).split('/').pop() || '';
        return mockFiles[`pages/${filename}`] || '';
      });
      const statSpy = vi.spyOn(fs, 'statSync').mockReturnValue({
        isDirectory: () => false,
      } as any);

      try {
        const pages = loadAndParsePages('pages');
        expect(pages).toHaveLength(1);
        expect(pages[0].title).toBe('G1');
        expect(pages[0].comments).toBe(false);
      } finally {
        existsSpy.mockRestore();
        readdirSpy.mockRestore();
        readSpy.mockRestore();
        statSpy.mockRestore();
      }
    });

    it('should parse comments: true frontmatter flag as boolean true', () => {
      const mockFiles: Record<string, string> = {
        'pages/feedback.md': '---\ntitle: "Feedback"\ncomments: true\n---\nLeave your comments below.',
      };

      const existsSpy = vi.spyOn(fs, 'existsSync').mockReturnValue(true);
      const readdirSpy = vi.spyOn(fs, 'readdirSync').mockReturnValue(['feedback.md'] as any);
      const readSpy = vi.spyOn(fs, 'readFileSync').mockImplementation((p: any) => {
        const filename = String(p).split('/').pop() || '';
        return mockFiles[`pages/${filename}`] || '';
      });
      const statSpy = vi.spyOn(fs, 'statSync').mockReturnValue({
        isDirectory: () => false,
      } as any);

      try {
        const pages = loadAndParsePages('pages');
        expect(pages).toHaveLength(1);
        expect(pages[0].title).toBe('Feedback');
        expect(pages[0].comments).toBe(true);
      } finally {
        existsSpy.mockRestore();
        readdirSpy.mockRestore();
        readSpy.mockRestore();
        statSpy.mockRestore();
      }
    });
  });

  describe('loadAndParseAuthors', () => {
    it('should correctly parse authors and exclude drafts', () => {
      const mockFiles: Record<string, string> = {
        'authors/a1.md': '---\nname: "A1"\n---\nAuthor 1',
        'authors/a2.md': '---\nname: "A2"\ndraft: true\n---\nDraft Author',
      };

      const existsSpy = vi.spyOn(fs, 'existsSync').mockReturnValue(true);
      const readdirSpy = vi.spyOn(fs, 'readdirSync').mockReturnValue(['a1.md', 'a2.md'] as any);
      const readSpy = vi.spyOn(fs, 'readFileSync').mockImplementation((p: any) => {
        const filename = String(p).split('/').pop() || '';
        return mockFiles[`authors/${filename}`] || '';
      });
      const statSpy = vi.spyOn(fs, 'statSync').mockReturnValue({
        isDirectory: () => false,
      } as any);

      try {
        const authors = loadAndParseAuthors('authors');
        expect(authors).toHaveLength(1);
        expect(authors[0].name).toBe('A1');
      } finally {
        existsSpy.mockRestore();
        readdirSpy.mockRestore();
        readSpy.mockRestore();
        statSpy.mockRestore();
      }
    });
  });

  describe('generateTagIndex', () => {
    it('should build grouped and normalized tag indices correctly', () => {
      const mockPosts: any[] = [
        { slug: 'p1', tags: ['Spatial', 'GIS'] },
        { slug: 'p2', tags: ['gis', 'Finnish'] }
      ];
      const mockPages: any[] = [
        { slug: 'g1', tags: ['Spatial', 'Docs'] }
      ];

      const tags = generateTagIndex(mockPosts, mockPages);
      expect(tags['spatial'].posts).toContain('p1');
      expect(tags['spatial'].pages).toContain('g1');
      expect(tags['gis'].posts).toContain('p1');
      expect(tags['gis'].posts).toContain('p2');
      expect(tags['finnish'].posts).toContain('p2');
      expect(tags['docs'].pages).toContain('g1');
    });

    it('should order pinned posts before non-pinned posts in the tag index', () => {
      const mockPosts: any[] = [
        { title: 'Newer Unpinned', slug: 'newer-unpinned', date: '2026-05-10', tags: ['ryhti'], pinned: false },
        { title: 'Older Pinned', slug: 'older-pinned', date: '2026-01-01', tags: ['ryhti'], pinned: true },
      ];
      const mockPages: any[] = [];

      const tags = generateTagIndex(mockPosts, mockPages, new Date('2026-06-01T00:00:00Z'));
      expect(tags['ryhti'].posts).toEqual(['older-pinned', 'newer-unpinned']);
    });
  });

  describe('generateRobotsTxt', () => {
    it('should generate prelaunch-restricted robots.txt when prelaunch is true', () => {
      const writeSpy = vi.spyOn(fs, 'writeFileSync').mockImplementation(() => {});
      const originalPrelaunch = CONFIG.prelaunch;
      try {
        CONFIG.prelaunch = true;
        generateRobotsTxt('/public', 'https://example.com');
        expect(writeSpy).toHaveBeenCalledWith(
          expect.stringContaining('robots.txt'),
          'User-agent: *\nDisallow: /',
          'utf-8'
        );
      } finally {
        CONFIG.prelaunch = originalPrelaunch;
        writeSpy.mockRestore();
      }
    });

    it('should generate standard public robots.txt when prelaunch is false', () => {
      const writeSpy = vi.spyOn(fs, 'writeFileSync').mockImplementation(() => {});
      const originalPrelaunch = CONFIG.prelaunch;
      try {
        CONFIG.prelaunch = false;
        generateRobotsTxt('/public', 'https://example.com');
        expect(writeSpy).toHaveBeenCalledWith(
          expect.stringContaining('robots.txt'),
          'User-agent: *\nAllow: /\nSitemap: https://example.com/sitemap.xml',
          'utf-8'
        );
      } finally {
        CONFIG.prelaunch = originalPrelaunch;
        writeSpy.mockRestore();
      }
    });
  });

  describe('loadAllContent', () => {
    it('should load posts, pages, and authors', () => {
      const existsSpy = vi.spyOn(fs, 'existsSync').mockReturnValue(true);
      const readdirSpy = vi.spyOn(fs, 'readdirSync').mockReturnValue([]);
      const statSpy = vi.spyOn(fs, 'statSync').mockReturnValue({ isDirectory: () => false } as any);

      try {
        const content = loadAllContent('posts', 'pages', 'authors');
        expect(content).toBeDefined();
        expect(content.posts).toEqual([]);
        expect(content.pages).toEqual([]);
        expect(content.authors).toEqual([]);
      } finally {
        existsSpy.mockRestore();
        readdirSpy.mockRestore();
        statSpy.mockRestore();
      }
    });
  });

  describe('ensureOutputDirectories', () => {
    it('should create directories if they do not exist', () => {
      const existsSpy = vi.spyOn(fs, 'existsSync').mockReturnValue(false);
      const mkdirSpy = vi.spyOn(fs, 'mkdirSync').mockImplementation(() => undefined);

      try {
        ensureOutputDirectories('out1', 'out2');
        expect(mkdirSpy).toHaveBeenCalledWith('out1', { recursive: true });
        expect(mkdirSpy).toHaveBeenCalledWith('out2', { recursive: true });
      } finally {
        existsSpy.mockRestore();
        mkdirSpy.mockRestore();
      }
    });
  });

  describe('writeMetadataIndexes', () => {
    it('should write json metadata indexes correctly', () => {
      const writeSpy = vi.spyOn(fs, 'writeFileSync').mockImplementation(() => {});

      try {
        const mockPosts = [{ slug: 'p1', content: 'c1' }] as any;
        const mockPages = [{ slug: 'g1', content: 'cg1' }] as any;
        const mockTagIndex = { tag1: { posts: ['p1'], pages: ['g1'] } };

        writeMetadataIndexes(mockPosts, mockPages, 'out', mockTagIndex);

        expect(writeSpy).toHaveBeenCalledWith(
          expect.stringContaining('tags.json'),
          expect.stringContaining('tag1'),
          'utf-8'
        );
        expect(writeSpy).toHaveBeenCalledWith(
          expect.stringContaining('posts.json'),
          expect.stringContaining('p1'),
          'utf-8'
        );
        expect(writeSpy).toHaveBeenCalledWith(
          expect.stringContaining('pages.json'),
          expect.stringContaining('g1'),
          'utf-8'
        );
      } finally {
        writeSpy.mockRestore();
      }
    });
  });

  describe('downloadAndEmbedInteractiveImages', () => {
    it('should fetch remote SVG and embed it as svgContent inside JSON format', async () => {
      const mockSvg = '<svg><rect width="100" height="100" /></svg>';
      const fetchSpy = vi.spyOn(global, 'fetch').mockImplementation(() => {
        return Promise.resolve({
          ok: true,
          text: () => Promise.resolve(mockSvg),
        } as any);
      });

      const input = '```interactive-image\nhref: "https://example.com/test.svg"\ntitle: "Test"\n```';
      const output = await downloadAndEmbedInteractiveImages(input);

      expect(fetchSpy).toHaveBeenCalledWith('https://example.com/test.svg');
      expect(output).toContain('svgContent');
      expect(output).toContain('<svg><rect width=\\"100\\" height=\\"100\\" /></svg>');

      fetchSpy.mockRestore();
    });

    it('should ignore non-remote SVG hrefs', async () => {
      const fetchSpy = vi.spyOn(global, 'fetch');

      const input = '```interactive-image\nhref: "/content/images/local.svg"\ntitle: "Local"\n```';
      const output = await downloadAndEmbedInteractiveImages(input);

      expect(fetchSpy).not.toHaveBeenCalled();
      expect(output).toBe(input);

      fetchSpy.mockRestore();
    });
  });

  describe('copyImages', () => {
    it('scales cover images to standard widths and copies non-cover images as-is', async () => {
      const tempDir = path.join(process.cwd(), 'test-temp-copy-images');
      const resDir = path.join(tempDir, 'resources');
      const contentDir = path.join(tempDir, 'content');
      const outDir = path.join(tempDir, 'out');

      fs.mkdirSync(path.join(resDir, 'images'), { recursive: true });
      fs.mkdirSync(path.join(contentDir, 'images'), { recursive: true });

      // Create a 1x1 test PNG in content/images
      // Minimal valid 1x1 PNG base64
      const pngBuffer = Buffer.from(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
        'base64'
      );
      fs.writeFileSync(path.join(contentDir, 'images', 'test-cover.png'), pngBuffer);
      fs.writeFileSync(path.join(contentDir, 'images', 'regular-diagram.png'), pngBuffer);
      fs.writeFileSync(path.join(resDir, 'images', 'logo.svg'), '<svg></svg>');

      const mockPosts: any[] = [
        {
          slug: 'post-1',
          coverImage: '/images/test-cover.png',
        },
      ];

      try {
        await copyImages(resDir, contentDir, outDir, mockPosts);

        // Verify non-cover images were copied as-is
        expect(fs.existsSync(path.join(outDir, 'logo.svg'))).toBe(true);
        expect(fs.existsSync(path.join(outDir, 'regular-diagram.png'))).toBe(true);

        // Verify original unscaled cover image was NOT copied
        expect(fs.existsSync(path.join(outDir, 'test-cover.png'))).toBe(false);

        // Verify scaled variations exist with standard naming pattern
        expect(fs.existsSync(path.join(outDir, 'test-cover-320px.png'))).toBe(true);
        expect(fs.existsSync(path.join(outDir, 'test-cover-640px.png'))).toBe(true);
        expect(fs.existsSync(path.join(outDir, 'test-cover-960px.png'))).toBe(true);
        expect(fs.existsSync(path.join(outDir, 'test-cover-1200px.png'))).toBe(true);
        expect(fs.existsSync(path.join(outDir, 'test-cover-1600px.png'))).toBe(true);
        expect(fs.existsSync(path.join(outDir, 'test-cover-2048px.png'))).toBe(true);
      } finally {
        fs.rmSync(tempDir, { recursive: true, force: true });
      }
    });
  });
});
