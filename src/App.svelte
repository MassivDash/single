<script lang="ts">
// Composes the sections; holds no logic of its own. The browser dependency is injectable for tests.
import { docLinks } from './data/links.ts';
import { countNetworkRequests } from './lib/page-stats.ts';
import Counter from './sections/Counter.svelte';
import Links from './sections/Links.svelte';
import Stats from './sections/Stats.svelte';

const browserCountRequests = (): number =>
  countNetworkRequests(performance.getEntriesByType('resource'));

let { countRequests = browserCountRequests }: { countRequests?: () => number } = $props();
</script>

<div class="grid gap-6">
  <div class="grid gap-6 sm:grid-cols-2">
    <Counter />
    <Stats requests={countRequests()} />
  </div>
  <Links links={docLinks} />
</div>
