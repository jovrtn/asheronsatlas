<template>
  <div
    class="bg-white rounded-md border border-default shadow-lg p-3 pointer-events-auto overflow-y-scroll z-50"
  >
    <template v-if="results.length"></template>
    <template v-else
      ><p class="text-muted text-sm">No results found.</p></template
    >
  </div>
</template>

<script setup lang="ts">
const { appState } = useAppState();

const results = ref([]);
</script>
