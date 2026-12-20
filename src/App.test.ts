import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import App from './App.svelte';

const values = (container: HTMLElement) =>
  [...container.querySelectorAll('dd')].map((d) => d.textContent);

describe('App', () => {
  it('composes the counter, stats and links sections', () => {
    const { container } = render(App, { props: { countRequests: () => 0 } });
    expect(screen.getByLabelText('count').textContent).toBe('0');
    expect(values(container)).toEqual(['1', '0']);
    expect(screen.getAllByRole('link').length).toBeGreaterThan(0);
  });

  it('measures requests with the browser Performance API by default', () => {
    const { container } = render(App);
    expect(values(container)[1]).toMatch(/^\d+$/);
  });
});
