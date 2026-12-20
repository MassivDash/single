import { useReducer } from 'react';
import { counterReducer, initialCounter } from '../lib/counter.ts';
import { card, cardTitle, code } from './ui.ts';

const btn =
  'grid size-11 place-items-center rounded-xl bg-indigo-600 text-xl font-semibold text-white ' +
  'transition hover:bg-indigo-500 active:scale-95 focus-visible:outline-2 ' +
  'focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ' +
  'disabled:cursor-not-allowed disabled:opacity-30 disabled:active:scale-100';

/** Live demo of state flowing through a pure reducer (src/lib/counter.ts) into the UI. */
export function Counter() {
  const [state, dispatch] = useReducer(counterReducer, initialCounter);
  return (
    <section className={card} aria-labelledby="counter-title">
      <h2 id="counter-title" className={cardTitle}>
        Try it
      </h2>
      <div className="mt-4 flex items-center gap-4">
        <button
          type="button"
          className={btn}
          aria-label="Decrease"
          disabled={state.count <= state.min}
          onClick={() => dispatch({ type: 'decrement' })}
        >
          −
        </button>
        <output className="w-16 text-center text-5xl font-bold tabular-nums" aria-label="count">
          {state.count}
        </output>
        <button
          type="button"
          className={btn}
          aria-label="Increase"
          disabled={state.count >= state.max}
          onClick={() => dispatch({ type: 'increment' })}
        >
          +
        </button>
        <button
          type="button"
          className="text-sm text-slate-500 underline-offset-4 hover:underline"
          onClick={() => dispatch({ type: 'reset' })}
        >
          Reset
        </button>
      </div>
      <p className="mt-4 text-sm text-slate-600 dark:text-slate-400">
        Edit <code className={code}>src/sections/Counter.tsx</code> and save: the dev server updates
        instantly.
      </p>
    </section>
  );
}
