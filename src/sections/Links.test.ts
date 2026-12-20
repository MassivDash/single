import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import Links from './Links.svelte';

describe('Links', () => {
  it('renders one card per link, opening safely in a new tab', () => {
    render(Links, {
      props: {
        links: [
          { title: 'Rules', description: 'How agents work', href: 'https://example.com/rules' },
          { title: 'Build', description: 'How it builds', href: 'https://example.com/build' },
        ],
      },
    });
    const anchors = screen.getAllByRole('link');
    expect(anchors.map((a) => a.getAttribute('href'))).toEqual([
      'https://example.com/rules',
      'https://example.com/build',
    ]);
    expect(anchors[0]?.textContent).toContain('Rules');
    expect(anchors[0]?.textContent).toContain('How agents work');
    expect(anchors[0]?.getAttribute('rel')).toBe('noopener noreferrer');
    expect(anchors[0]?.getAttribute('target')).toBe('_blank');
  });

  it('updates the cards when the links change', async () => {
    const one = [
      { title: 'Rules', description: 'How agents work', href: 'https://example.com/rules' },
    ];
    const { rerender } = render(Links, { props: { links: one } });
    await rerender({ links: [{ ...one[0], title: 'Agent rules' } as (typeof one)[0]] });
    expect(screen.getByRole('link').textContent).toContain('Agent rules');
    await rerender({ links: [] });
    expect(screen.queryAllByRole('link')).toEqual([]);
  });
});
