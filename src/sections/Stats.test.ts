import { screen } from '@testing-library/dom';
import { describe, expect, it } from 'vitest';
import { render } from '../testing/render.ts';
import Stats from './Stats.vue';

const values = (container: HTMLElement) =>
  [...container.querySelectorAll('dd')].map((d) => d.textContent);

describe('Stats', () => {
  it('shows one file and zero requests for the built page', () => {
    const { container } = render(Stats, { requests: 0 });
    expect(values(container)).toEqual(['1', '0']);
    expect(screen.getByText('Everything is inside this one file.')).toBeTruthy();
  });

  it('explains a non-zero count (the dev server loads modules separately)', () => {
    const { container } = render(Stats, { requests: 3 });
    expect(values(container)).toEqual(['1', '3']);
    expect(screen.getByText('npm run build')).toBeTruthy();
  });
});
