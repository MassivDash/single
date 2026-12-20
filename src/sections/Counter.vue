<script setup lang="ts">
// Live demo of state flowing through a pure reducer (src/lib/counter.ts) into the UI.
import { ref } from 'vue';
import { type CounterAction, counterReducer, initialCounter } from '../lib/counter.ts';
import { card, cardTitle, code } from './ui.ts';

const btn =
  'grid size-11 place-items-center rounded-xl bg-indigo-600 text-xl font-semibold text-white ' +
  'transition hover:bg-indigo-500 active:scale-95 focus-visible:outline-2 ' +
  'focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ' +
  'disabled:cursor-not-allowed disabled:opacity-30 disabled:active:scale-100';

const state = ref(initialCounter);
const dispatch = (type: CounterAction['type']) => {
  state.value = counterReducer(state.value, { type });
};
</script>

<template>
  <section :class="card" aria-labelledby="counter-title">
    <h2 id="counter-title" :class="cardTitle">Try it</h2>
    <div class="mt-4 flex items-center gap-4">
      <button type="button" :class="btn" aria-label="Decrease" :disabled="state.count <= state.min" @click="dispatch('decrement')">−</button>
      <output class="w-16 text-center text-5xl font-bold tabular-nums" aria-label="count">{{ state.count }}</output>
      <button type="button" :class="btn" aria-label="Increase" :disabled="state.count >= state.max" @click="dispatch('increment')">+</button>
      <button type="button" class="text-sm text-slate-500 underline-offset-4 hover:underline" @click="dispatch('reset')">Reset</button>
    </div>
    <p class="mt-4 text-sm text-slate-600 dark:text-slate-400">
      Edit <code :class="code">src/sections/Counter.vue</code> and save: the dev server updates instantly.
    </p>
  </section>
</template>
