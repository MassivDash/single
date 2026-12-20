<script setup lang="ts">
// What this page cost to load: one file, and how many network requests after it.
import { computed } from 'vue';
import { card, cardTitle, code } from './ui.ts';

const props = defineProps<{ requests: number }>();
const ok = computed(() => props.requests === 0);
const stats = computed(() => [
  { label: 'Files', value: '1', tone: 'text-slate-900 dark:text-white' },
  {
    label: 'Network requests',
    value: String(props.requests),
    tone: ok.value
      ? 'text-emerald-600 dark:text-emerald-400'
      : 'text-amber-600 dark:text-amber-400',
  },
]);
</script>

<template>
  <section :class="card" aria-labelledby="stats-title">
    <h2 id="stats-title" :class="cardTitle">This page</h2>
    <dl class="mt-4 grid grid-cols-2 gap-4">
      <div v-for="stat in stats" :key="stat.label">
        <dt class="text-sm text-slate-500 dark:text-slate-400">{{ stat.label }}</dt>
        <dd :class="['text-4xl font-bold tabular-nums', stat.tone]">{{ stat.value }}</dd>
      </div>
    </dl>
    <p class="mt-4 text-sm text-slate-600 dark:text-slate-400">
      <template v-if="ok">Everything is inside this one file.</template>
      <template v-else>
        The dev server loads modules separately. Run <code :class="code">npm run build</code> and open dist/index.html to see 0.
      </template>
    </p>
  </section>
</template>
