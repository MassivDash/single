import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Counter } from './Counter.tsx';

const setup = () => {
  render(<Counter />);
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

  it('updates on click and resets', () => {
    const { count, dec, inc, reset } = setup();
    fireEvent.click(inc);
    fireEvent.click(inc);
    fireEvent.click(dec);
    expect(count()).toBe('1');
    fireEvent.click(reset);
    expect(count()).toBe('0');
  });

  it('disables increment at the maximum', () => {
    const { inc } = setup();
    for (let i = 0; i < 10; i++) fireEvent.click(inc);
    expect(inc).toHaveProperty('disabled', true);
  });

  it('tells the developer which file to edit', () => {
    setup();
    expect(screen.getByText('src/sections/Counter.tsx')).toBeTruthy();
  });
});
