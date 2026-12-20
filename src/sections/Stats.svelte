<script lang="ts">
// What this page cost to load: one file, and how many network requests after it.
import { card, cardTitle, code } from './ui.ts';

let { requests }: { requests: number } = $props();
const ok = $derived(requests === 0);
</script>

{#snippet stat(label: string, value: string, tone: string)}
  <div>
    <dt class="text-sm text-slate-500 dark:text-slate-400">{label}</dt>
    <dd class={`text-4xl font-bold tabular-nums ${tone}`}>{value}</dd>
  </div>
{/snippet}

<section class={card} aria-labelledby="stats-title">
  <h2 id="stats-title" class={cardTitle}>This page</h2>
  <dl class="mt-4 grid grid-cols-2 gap-4">
    {@render stat('Files', '1', 'text-slate-900 dark:text-white')}
    {@render stat(
      'Network requests',
      String(requests),
      ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400',
    )}
  </dl>
  <p class="mt-4 text-sm text-slate-600 dark:text-slate-400">
    {#if ok}
      Everything is inside this one file.
    {:else}
      The dev server loads modules separately. Run <code class={code}>npm run build</code> and open dist/index.html to see 0.
    {/if}
  </p>
</section>
