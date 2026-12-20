import { beforeEach, describe, expect, it } from 'vitest';
import { mountApp } from './app.ts';

describe('mountApp', () => {
  let root: HTMLElement;

  beforeEach(() => {
    document.body.innerHTML = '<div id="app"></div>';
    root = document.querySelector<HTMLElement>('#app') ?? document.body;
  });

  const buttons = () => [...root.querySelectorAll('button')];
  const count = () => root.querySelector('output')?.textContent;

  it('renders the initial count with decrement disabled', () => {
    mountApp(root);
    expect(count()).toBe('0');
    expect(buttons()[0]?.disabled).toBe(true);
  });

  it('updates the DOM on click', () => {
    mountApp(root);
    buttons()[1]?.click();
    buttons()[1]?.click();
    expect(count()).toBe('2');
    buttons()[0]?.click();
    expect(count()).toBe('1');
    buttons()[2]?.click();
    expect(count()).toBe('0');
  });

  it('unmounts cleanly', () => {
    const unmount = mountApp(root);
    unmount();
    expect(root.childElementCount).toBe(0);
  });
});
