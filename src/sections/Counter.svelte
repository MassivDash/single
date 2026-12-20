<script lang="ts">
// Live demo of state flowing through a pure reducer (src/lib/counter.ts) into the UI.
import { type CounterAction, counterReducer, initialCounter } from '../lib/counter.ts';
import { card, cardTitle, code } from './ui.ts';

const btn =
  'grid size-11 place-items-center rounded-xl bg-indigo-600 text-xl font-semibold text-white ' +
  'transition hover:bg-indigo-500 active:scale-95 focus-visible:outline-2 ' +
  'focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ' +
  'disabled:cursor-not-allowed disabled:opacity-30 disabled:active:scale-100';

let state = $state(initialCounter);
const dispatch = (type: CounterAction['type']) => () => {
  state = counterReducer(state, { type });
};
</script>

<section class={card} aria-labelledby="counter-title">
  <h2 id="counter-title" class={cardTitle}>Try it</h2>
  <div class="mt-4 flex items-center gap-4">
    <button type="button" class={btn} aria-label="Decrease" disabled={state.count <= state.min} onclick={dispatch('decrement')}>−</button>
    <output class="w-16 text-center text-5xl font-bold tabular-nums" aria-label="count">{state.count}</output>
    <button type="button" class={btn} aria-label="Increase" disabled={state.count >= state.max} onclick={dispatch('increment')}>+</button>
    <button type="button" class="text-sm text-slate-500 underline-offset-4 hover:underline" onclick={dispatch('reset')}>Reset</button>
  </div>
  <p class="mt-4 text-sm text-slate-600 dark:text-slate-400">
    Edit <code class={code}>src/sections/Counter.svelte</code> and save: the dev server updates instantly.
  </p>
</section>
