/**
 * @license
 * SPDX-License-Identifier: MIT
 */
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { HomeView } from './HomeView';
import { PostMetadata, AuthorData } from '../lib/blog';

// Mock motion/react to prevent animation loop issues in HappyDOM
vi.mock('motion/react', () => ({
  motion: new Proxy(
    {},
    {
      get: (_target, prop: string) => {
        return ({ children, ...props }: any) => {
          const { transition, animate, initial, exit, whileInView, viewport, ...rest } = props;
          const Tag = prop as any;
          return <Tag {...rest}>{children}</Tag>;
        };
      },
    }
  ),
  AnimatePresence: ({ children }: any) => <>{children}</>,
}));

vi.mock('../lib/blog', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../lib/blog')>();
  return {
    ...actual,
    getContentConfig: vi.fn().mockResolvedValue({
      nav: [],
      themes: [
        { id: 'tietomallit', label: 'Tietomallit', tag: 'tietomallit' },
        { id: 'tekoaly', label: 'Tekoäly', tag: 'tekoaly' },
      ],
    }),
  };
});

describe('HomeView Component', () => {
  const mockEditor: AuthorData = {
    slug: 'ilkka-rinne',
    name: 'Ilkka Rinne',
    title: 'Päätoimittaja',
    company: 'Spatineo',
    image: 'ilkka.jpg',
    content: 'Bio',
  };

  const baseJournalPost: PostMetadata = {
    slug: 'post-base',
    title: 'Pohja-artikkeli',
    date: '2026-05-01',
    author: 'Kirjoittaja',
    excerpt: 'Tiivistelmä',
    tags: ['tietomallit'],
    category: 'journal',
  };

  it('renders pinned posts before newer unpinned journal posts', () => {
    const posts: PostMetadata[] = [
      {
        ...baseJournalPost,
        slug: 'newer-unpinned',
        title: 'Uudempi normaali artikkeli',
        date: '2026-05-15',
      },
      {
        ...baseJournalPost,
        slug: 'older-pinned',
        title: 'Vanhempi kiinnitetty artikkeli',
        date: '2026-01-01',
        pinned: true,
      },
    ];

    render(
      <HomeView
        posts={posts}
        editor={mockEditor}
        selectedThemeTag={null}
        setSelectedThemeTag={vi.fn()}
        visibleJournalCount={10}
        onLoadMore={vi.fn()}
        navigate={vi.fn()}
        onBlog={vi.fn()}
      />
    );

    const pinnedHeading = screen.getByRole('heading', { name: 'Vanhempi kiinnitetty artikkeli' });
    const normalHeading = screen.getByRole('heading', { name: 'Uudempi normaali artikkeli' });
    expect(pinnedHeading.compareDocumentPosition(normalHeading) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('does not place pinned draft or future-scheduled posts ahead of published posts', () => {
    const posts: PostMetadata[] = [
      {
        ...baseJournalPost,
        slug: 'future-pinned',
        title: 'Tuleva kiinnitetty luonnos',
        date: '2026-03-01',
        pinned: true,
        publishDate: '2099-01-01T00:00:00Z',
      },
      {
        ...baseJournalPost,
        slug: 'published-normal',
        title: 'Julkaistu normaali artikkeli',
        date: '2026-05-01',
      },
    ];

    render(
      <HomeView
        posts={posts}
        editor={mockEditor}
        selectedThemeTag={null}
        setSelectedThemeTag={vi.fn()}
        visibleJournalCount={10}
        onLoadMore={vi.fn()}
        navigate={vi.fn()}
        onBlog={vi.fn()}
      />
    );

    const publishedHeading = screen.getByRole('heading', { name: 'Julkaistu normaali artikkeli' });
    const futureHeading = screen.getByRole('heading', { name: 'Tuleva kiinnitetty luonnos' });
    // Published post should appear first since future-pinned is not published
    expect(publishedHeading.compareDocumentPosition(futureHeading) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('respects selected theme filtering', () => {
    const setSelectedThemeTag = vi.fn();
    const posts: PostMetadata[] = [
      {
        ...baseJournalPost,
        slug: 'post-tietomallit',
        title: 'Tietomalli-artikkeli',
        tags: ['tietomallit'],
      },
      {
        ...baseJournalPost,
        slug: 'post-tekoaly',
        title: 'Tekoäly-artikkeli',
        tags: ['tekoaly'],
        pinned: true,
      },
    ];

    const { rerender } = render(
      <HomeView
        posts={posts}
        editor={mockEditor}
        selectedThemeTag="tekoaly"
        setSelectedThemeTag={setSelectedThemeTag}
        visibleJournalCount={10}
        onLoadMore={vi.fn()}
        navigate={vi.fn()}
        onBlog={vi.fn()}
      />
    );

    expect(screen.getByText('Tekoäly-artikkeli')).toBeDefined();
    expect(screen.queryByText('Tietomalli-artikkeli')).toBeNull();
  });
});
