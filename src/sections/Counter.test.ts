import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import Counter from './Counter.svelte';

const setup = () => {
  render(Counter);
  return {
    dec: screen.getByRole('button', { name: 'Decrease' }),
    inc: screen.getByRole('button', { name: 'Increase' }),
    reset: screen.getByRole('button', { name: 'Reset' }),
    count: () => screen.getByLabelText('count').textContent,
  };
};

describe('Counter', () => {
  it('starts at 0 with decrement disabled', () => {
    const { count, dec } = setup();
    expect(count()).toBe('0');
    expect(dec).toHaveProperty('disabled', true);
  });

  it('updates on click and resets', async () => {
    const { count, dec, inc, reset } = setup();
    await fireEvent.click(inc);
    await fireEvent.click(inc);
    await fireEvent.click(dec);
    expect(count()).toBe('1');
    await fireEvent.click(reset);
    expect(count()).toBe('0');
  });

  it('disables increment at the maximum', async () => {
    const { inc } = setup();
    for (let i = 0; i < 10; i++) await fireEvent.click(inc);
    expect(inc).toHaveProperty('disabled', true);
  });

  it('tells the developer which file to edit', () => {
    setup();
    expect(screen.getByText('src/sections/Counter.svelte')).toBeTruthy();
  });
});
