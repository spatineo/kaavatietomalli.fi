/**
 * @license
 * SPDX-License-Identifier: MIT
 */
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Timeline } from './Timeline';
import { fi } from '../i18n/fi';
import { PostMetadata } from '../lib/blog';

// Mock motion/react to avoid animation issues in HappyDOM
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

describe('Timeline Component', () => {
  const basePost: PostMetadata = {
    slug: 'post-1',
    title: 'Ensimmäinen artikkeli',
    date: '2026-05-01',
    author: 'Testikirjoittaja',
    excerpt: 'Artikkelin kuvaus.',
    tags: ['kaavoitus', 'ryhti'],
  };

  it('renders pinned badge when post is pinned and published', () => {
    const posts: PostMetadata[] = [
      {
        ...basePost,
        slug: 'pinned-post',
        title: 'Tärkeä tiedote',
        pinned: true,
      },
      {
        ...basePost,
        slug: 'normal-post',
        title: 'Normaali artikkeli',
      },
    ];

    render(
      <Timeline
        posts={posts}
        onSelectPost={vi.fn()}
        onSelectTag={vi.fn()}
      />
    );

    const badges = screen.getAllByTestId('pinned-badge');
    expect(badges).toHaveLength(1);
    expect(badges[0].textContent).toContain(fi.post.pinned);
  });

  it('does not render pinned badge when pinned is false or undefined', () => {
    const posts: PostMetadata[] = [
      {
        ...basePost,
        slug: 'normal-post-1',
        pinned: false,
      },
      {
        ...basePost,
        slug: 'normal-post-2',
      },
    ];

    render(
      <Timeline
        posts={posts}
        onSelectPost={vi.fn()}
        onSelectTag={vi.fn()}
      />
    );

    expect(screen.queryByTestId('pinned-badge')).toBeNull();
  });

  it('does not render pinned badge for draft posts even if pinned: true', () => {
    const posts: PostMetadata[] = [
      {
        ...basePost,
        slug: 'draft-pinned',
        pinned: true,
        draft: true,
      },
    ];

    render(
      <Timeline
        posts={posts}
        onSelectPost={vi.fn()}
        onSelectTag={vi.fn()}
      />
    );

    expect(screen.queryByTestId('pinned-badge')).toBeNull();
  });

  it('does not render pinned badge for future-scheduled posts even if pinned: true', () => {
    const posts: PostMetadata[] = [
      {
        ...basePost,
        slug: 'future-pinned',
        pinned: true,
        publishDate: '2099-01-01T00:00:00Z',
      },
    ];

    render(
      <Timeline
        posts={posts}
        onSelectPost={vi.fn()}
        onSelectTag={vi.fn()}
      />
    );

    expect(screen.queryByTestId('pinned-badge')).toBeNull();
  });

  it('renders pinned badge on sponsored posts when pinned: true', () => {
    const posts: PostMetadata[] = [
      {
        ...basePost,
        slug: 'sponsored-pinned',
        pinned: true,
        promotional: true,
        partner: 'spatineo',
      },
    ];

    render(
      <Timeline
        posts={posts}
        onSelectPost={vi.fn()}
        onSelectTag={vi.fn()}
      />
    );

    const badge = screen.getByTestId('pinned-badge');
    expect(badge).toBeDefined();
    expect(badge.textContent).toContain(fi.post.pinned);
  });

  it('fires callbacks on select post and tag', () => {
    const onSelectPost = vi.fn();
    const onSelectTag = vi.fn();

    const posts: PostMetadata[] = [
      {
        ...basePost,
        slug: 'test-slug',
        title: 'Klikattava artikkeli',
      },
    ];

    render(
      <Timeline
        posts={posts}
        onSelectPost={onSelectPost}
        onSelectTag={onSelectTag}
      />
    );

    fireEvent.click(screen.getByText('Klikattava artikkeli'));
    expect(onSelectPost).toHaveBeenCalledWith('test-slug');

    fireEvent.click(screen.getByText('#kaavoitus'));
    expect(onSelectTag).toHaveBeenCalledWith('kaavoitus');
  });
});
