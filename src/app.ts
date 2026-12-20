import { type CounterState, counterReducer, initialCounter } from './lib/counter.ts';
import { h } from './lib/dom.ts';

const btn =
  'rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-500 ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ' +
  'disabled:cursor-not-allowed disabled:opacity-40';

export function mountApp(root: HTMLElement, initial: CounterState = initialCounter): () => void {
  let state = initial;
  const value = h('output', { class: 'text-5xl font-bold tabular-nums', 'aria-label': 'count' });
  const dec = h(
    'button',
    { type: 'button', class: btn, onclick: () => dispatch('decrement') },
    '−',
  );
  const inc = h(
    'button',
    { type: 'button', class: btn, onclick: () => dispatch('increment') },
    '+',
  );
  const reset = h(
    'button',
    { type: 'button', class: 'text-sm underline', onclick: () => dispatch('reset') },
    'Reset',
  );

  function render(): void {
    value.textContent = String(state.count);
    dec.disabled = state.count <= state.min;
    inc.disabled = state.count >= state.max;
  }

  function dispatch(type: 'increment' | 'decrement' | 'reset'): void {
    state = counterReducer(state, { type });
    render();
  }

  const card = h(
    'div',
    { class: 'flex items-center gap-4 rounded-2xl bg-white p-6 shadow-sm dark:bg-slate-900' },
    dec,
    value,
    inc,
    reset,
  );
  root.replaceChildren(card);
  render();

  return () => root.replaceChildren();
}
