/**
 * @license
 * SPDX-License-Identifier: MIT
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'fs';
import path from 'path';
import { injectMetadata, collectRoutes, prerenderMetadata, RouteMetadata } from './prerender-metadata';

describe('prerender-metadata', () => {
  const sampleTemplateHtml = `<!doctype html>
<html lang="fi">
<head>
  <meta charset="UTF-8" />
  <title>Kaavatietomalli.fi</title>
  <meta name="description" content="Kaavatietomalli.fi website" />
  <meta property="og:title" content="Kaavatietomalli.fi" />
  <meta property="og:description" content="Kaavatietomalli.fi website" />
  <meta property="og:url" content="https://kaavatietomalli.fi/" />
  <meta property="og:image" content="https://kaavatietomalli.fi/images/og-image.png" />
  <meta property="twitter:title" content="Kaavatietomalli.fi" />
  <meta property="twitter:description" content="Kaavatietomalli.fi website" />
  <meta property="twitter:url" content="https://kaavatietomalli.fi/" />
  <meta property="twitter:image" content="https://kaavatietomalli.fi/images/og-image.png" />
</head>
<body>
  <div id="root"></div>
</body>
</html>`;

  it('injectMetadata accurately updates title, description, OG, Twitter and canonical tags', () => {
    const meta: RouteMetadata = {
      path: 'blog/test-article',
      title: 'Uusi Kaavamalli Testi | Kaavatietomalli.fi',
      description: 'Tämä on testikatsaus uuteen kaavatietomalliin.',
      imageUrl: 'https://kaavatietomalli.fi/images/test-cover-1200px.png',
      canonicalUrl: 'https://kaavatietomalli.fi/blog/test-article',
    };

    const result = injectMetadata(sampleTemplateHtml, meta);

    expect(result).toContain('<title>Uusi Kaavamalli Testi | Kaavatietomalli.fi</title>');
    expect(result).toContain('<meta name="description" content="Tämä on testikatsaus uuteen kaavatietomalliin." />');
    expect(result).toContain('<meta property="og:title" content="Uusi Kaavamalli Testi | Kaavatietomalli.fi" />');
    expect(result).toContain('<meta property="og:description" content="Tämä on testikatsaus uuteen kaavatietomalliin." />');
    expect(result).toContain('<meta property="og:url" content="https://kaavatietomalli.fi/blog/test-article" />');
    expect(result).toContain('<meta property="og:image" content="https://kaavatietomalli.fi/images/test-cover-1200px.png" />');
    expect(result).toContain('<meta property="twitter:title" content="Uusi Kaavamalli Testi | Kaavatietomalli.fi" />');
    expect(result).toContain('<meta property="twitter:description" content="Tämä on testikatsaus uuteen kaavatietomalliin." />');
    expect(result).toContain('<meta property="twitter:url" content="https://kaavatietomalli.fi/blog/test-article" />');
    expect(result).toContain('<meta property="twitter:image" content="https://kaavatietomalli.fi/images/test-cover-1200px.png" />');
    expect(result).toContain('<link rel="canonical" href="https://kaavatietomalli.fi/blog/test-article" />');
  });

  it('escapes special characters in titles and descriptions', () => {
    const meta: RouteMetadata = {
      path: 'blog/special-chars',
      title: 'Kaava & "Suunnittelu" <Testi> | Kaavatietomalli.fi',
      description: 'Kuvaus sisältää & ja "lainausmerkit" sekä <kulmasulkeet>.',
      imageUrl: 'https://kaavatietomalli.fi/images/og-image.png',
      canonicalUrl: 'https://kaavatietomalli.fi/blog/special-chars',
    };

    const result = injectMetadata(sampleTemplateHtml, meta);

    expect(result).toContain('<title>Kaava &amp; &quot;Suunnittelu&quot; &lt;Testi&gt; | Kaavatietomalli.fi</title>');
    expect(result).toContain('content="Kuvaus sisältää &amp; ja &quot;lainausmerkit&quot; sekä &lt;kulmasulkeet&gt;."');
  });

  describe('file generation in sandbox', () => {
    const testDistDir = path.join(process.cwd(), 'test-dist-prerender');
    const testPublicDir = path.join(process.cwd(), 'test-public-prerender');

    beforeEach(() => {
      fs.mkdirSync(testDistDir, { recursive: true });
      fs.mkdirSync(path.join(testPublicDir, 'content'), { recursive: true });

      // Create index.html template in test dist
      fs.writeFileSync(path.join(testDistDir, 'index.html'), sampleTemplateHtml, 'utf-8');

      // Create mock public content
      const mockPosts = [
        {
          slug: 'esimerkki-postaus',
          title: 'Esimerkkipostaus',
          excerpt: 'Esimerkkiartikkelin tiivistelmä.',
          coverImage: '/images/esimerkki.png',
        },
      ];
      fs.writeFileSync(
        path.join(testPublicDir, 'content', 'posts.json'),
        JSON.stringify(mockPosts),
        'utf-8'
      );

      const mockPages = [
        {
          slug: 'tietoa',
          title: 'Tietoa palvelusta',
          excerpt: 'Tietoa sivun kuvaus.',
        },
      ];
      fs.writeFileSync(
        path.join(testPublicDir, 'content', 'pages.json'),
        JSON.stringify(mockPages),
        'utf-8'
      );
    });

    afterEach(() => {
      fs.rmSync(testDistDir, { recursive: true, force: true });
      fs.rmSync(testPublicDir, { recursive: true, force: true });
    });

    it('collectRoutes correctly finds mock posts, pages and static routes', () => {
      const routes = collectRoutes(testPublicDir);
      const paths = routes.map(r => r.path);

      expect(paths).toContain('');
      expect(paths).toContain('validate');
      expect(paths).toContain('planExplorer');
      expect(paths).toContain('planExplorer/index');
      expect(paths).toContain('blog/esimerkki-postaus');
      expect(paths).toContain('tietoa');
    });

    it('prerenderMetadata creates index.html in corresponding route directories', async () => {
      await prerenderMetadata(testDistDir, testPublicDir);

      const postHtmlPath = path.join(testDistDir, 'blog', 'esimerkki-postaus', 'index.html');
      expect(fs.existsSync(postHtmlPath)).toBe(true);

      const postContent = fs.readFileSync(postHtmlPath, 'utf-8');
      expect(postContent).toContain('<title>Esimerkkipostaus | Kaavatietomalli.fi</title>');
      expect(postContent).toContain('content="Esimerkkiartikkelin tiivistelmä."');
      expect(postContent).toContain('content="https://kaavatietomalli.fi/blog/esimerkki-postaus"');

      const pageHtmlPath = path.join(testDistDir, 'tietoa', 'index.html');
      expect(fs.existsSync(pageHtmlPath)).toBe(true);
      const pageContent = fs.readFileSync(pageHtmlPath, 'utf-8');
      expect(pageContent).toContain('<title>Tietoa palvelusta | Kaavatietomalli.fi</title>');
    });
  });
});
