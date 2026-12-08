/**
 * @license
 * SPDX-License-Identifier: MIT
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  getContentConfig,
  isPostPublished,
  isPostPinned,
  sortPostsWithPinned,
  getPostsByTag,
  PostMetadata
} from './blog';

describe('getContentConfig', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('should fetch and return navigation and themes configuration', async () => {
    const mockConfig = {
      nav: [{ label: 'Blogi', type: 'blog' }],
      themes: [{ id: 'tietomallit', label: 'Tietomallit', tag: 'tietomallit' }]
    };

    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => mockConfig
    } as any);

    const config = await getContentConfig();
    expect(config.nav).toEqual(mockConfig.nav);
    expect(config.themes).toEqual(mockConfig.themes);
  });
});

describe('Pinned post domain utilities', () => {
  const referenceDate = new Date('2026-06-01T12:00:00Z');

  const basePost: PostMetadata = {
    slug: 'post-1',
    title: 'Post One',
    date: '2026-05-01',
    author: 'Author',
    excerpt: 'Excerpt',
    tags: ['kaava'],
  };

  describe('isPostPublished', () => {
    it('returns true for a standard post with date and title', () => {
      expect(isPostPublished(basePost, referenceDate)).toBe(true);
    });

    it('returns false for draft posts', () => {
      expect(isPostPublished({ ...basePost, draft: true }, referenceDate)).toBe(false);
    });

    it('returns false if title is missing', () => {
      expect(isPostPublished({ ...basePost, title: '' }, referenceDate)).toBe(false);
    });

    it('returns false if both date and dateLabel are missing', () => {
      expect(isPostPublished({ ...basePost, date: '', dateLabel: undefined }, referenceDate)).toBe(false);
    });

    it('returns true if dateLabel is present even if date is empty', () => {
      expect(isPostPublished({ ...basePost, date: '', dateLabel: 'Kevät 2026' }, referenceDate)).toBe(true);
    });

    it('returns true when publishDate is in the past', () => {
      expect(isPostPublished({ ...basePost, publishDate: '2026-05-15T00:00:00Z' }, referenceDate)).toBe(true);
    });

    it('returns false when publishDate is in the future', () => {
      expect(isPostPublished({ ...basePost, publishDate: '2026-07-01T00:00:00Z' }, referenceDate)).toBe(false);
    });
  });

  describe('isPostPinned', () => {
    it('returns true when pinned is true and post is published', () => {
      expect(isPostPinned({ ...basePost, pinned: true }, referenceDate)).toBe(true);
    });

    it('returns false when pinned is false or undefined', () => {
      expect(isPostPinned(basePost, referenceDate)).toBe(false);
      expect(isPostPinned({ ...basePost, pinned: false }, referenceDate)).toBe(false);
    });

    it('returns false when pinned is true but post is a draft', () => {
      expect(isPostPinned({ ...basePost, pinned: true, draft: true }, referenceDate)).toBe(false);
    });

    it('returns false when pinned is true but publishDate is in the future', () => {
      expect(isPostPinned({ ...basePost, pinned: true, publishDate: '2026-07-01T00:00:00Z' }, referenceDate)).toBe(false);
    });
  });

  describe('sortPostsWithPinned', () => {
    it('places pinned posts before newer unpinned posts', () => {
      const posts: PostMetadata[] = [
        { ...basePost, slug: 'older-pinned', date: '2026-01-01', pinned: true },
        { ...basePost, slug: 'newer-unpinned', date: '2026-05-01' },
      ];

      const sorted = sortPostsWithPinned(posts, referenceDate);
      expect(sorted.map(p => p.slug)).toEqual(['older-pinned', 'newer-unpinned']);
    });

    it('sorts multiple pinned posts chronologically descending among themselves', () => {
      const posts: PostMetadata[] = [
        { ...basePost, slug: 'pinned-1', date: '2026-02-01', pinned: true },
        { ...basePost, slug: 'pinned-2', date: '2026-04-01', pinned: true },
        { ...basePost, slug: 'unpinned-1', date: '2026-05-01' },
        { ...basePost, slug: 'unpinned-2', date: '2026-03-01' },
      ];

      const sorted = sortPostsWithPinned(posts, referenceDate);
      expect(sorted.map(p => p.slug)).toEqual(['pinned-2', 'pinned-1', 'unpinned-1', 'unpinned-2']);
    });

    it('does not pin draft or future-scheduled posts ahead of published posts', () => {
      const posts: PostMetadata[] = [
        { ...basePost, slug: 'future-pinned', date: '2026-03-01', pinned: true, publishDate: '2026-07-01T00:00:00Z' },
        { ...basePost, slug: 'draft-pinned', date: '2026-04-01', pinned: true, draft: true },
        { ...basePost, slug: 'published-normal', date: '2026-05-01' },
      ];

      const sorted = sortPostsWithPinned(posts, referenceDate);
      expect(sorted[0].slug).toBe('published-normal');
    });
  });

  describe('getPostsByTag', () => {
    it('returns tagged posts with pinned posts first', async () => {
      const mockPosts: PostMetadata[] = [
        { ...basePost, slug: 'tag-post-newer', date: '2026-05-01', tags: ['tietomalli'] },
        { ...basePost, slug: 'tag-post-older-pinned', date: '2026-01-01', tags: ['tietomalli'], pinned: true },
        { ...basePost, slug: 'other-post', date: '2026-05-10', tags: ['other'] },
      ];

      const mockTagIndex = {
        tietomalli: {
          posts: ['tag-post-newer', 'tag-post-older-pinned'],
          pages: [],
        },
      };

      globalThis.fetch = vi.fn().mockImplementation((url: string) => {
        if (url.includes('tags.json')) {
          return Promise.resolve({ ok: true, json: async () => mockTagIndex });
        }
        if (url.includes('posts.json')) {
          return Promise.resolve({ ok: true, json: async () => mockPosts });
        }
        return Promise.reject(new Error(`Unhandled URL: ${url}`));
      });

      const result = await getPostsByTag('tietomalli');
      expect(result.map(p => p.slug)).toEqual(['tag-post-older-pinned', 'tag-post-newer']);
    });
  });
});
