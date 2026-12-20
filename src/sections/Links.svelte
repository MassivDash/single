<script lang="ts">
import type { DocLink } from '../data/links.ts';
import { card } from './ui.ts';

let { links }: { links: readonly DocLink[] } = $props();
</script>

<nav class="grid gap-4 sm:grid-cols-3" aria-label="Documentation">
  {#each links as { title, description, href } (href)}
    <a
      {href}
      target="_blank"
      rel="noopener noreferrer"
      class={`${card} group block transition hover:-translate-y-0.5 hover:border-indigo-400 hover:shadow-md dark:hover:border-indigo-500`}
    >
      <span class="flex items-center justify-between font-semibold">
        <span>{title}</span>
        <span class="text-indigo-500 transition group-hover:translate-x-1" aria-hidden="true">→</span>
      </span>
      <span class="mt-2 block text-sm text-slate-600 dark:text-slate-400">{description}</span>
    </a>
  {/each}
</nav>
