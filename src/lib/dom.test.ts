import { beforeEach, describe, expect, it } from 'vitest';
import { $ } from './dom.ts';

describe('$', () => {
  beforeEach(() => {
    document.body.innerHTML = '<p id="x">hi</p>';
  });

  it('returns the matching element', () => {
    expect($('#x').textContent).toBe('hi');
  });

  it('throws when nothing matches', () => {
    expect(() => $('#missing')).toThrow('Element not found: #missing');
  });
});
