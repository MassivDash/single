<script setup lang="ts">
// Composes the sections; holds no logic of its own. The browser dependency is injectable for tests.
import { docLinks } from './data/links.ts';
import { countNetworkRequests } from './lib/page-stats.ts';
import Counter from './sections/Counter.vue';
import Links from './sections/Links.vue';
import Stats from './sections/Stats.vue';

const { countRequests = () => countNetworkRequests(performance.getEntriesByType('resource')) } =
  defineProps<{
    countRequests?: () => number;
  }>();
</script>

<template>
  <div class="grid gap-6">
    <div class="grid gap-6 sm:grid-cols-2">
      <Counter />
      <Stats :requests="countRequests()" />
    </div>
    <Links :links="docLinks" />
  </div>
</template>
