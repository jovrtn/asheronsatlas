<template>
  <div
    class="p-3 flex-1 relative flex flex-col gap-2 overflow-hidden pointer-events-none"
  >
    <div class="flex-0">
      <AppSearchInput />
    </div>

    <Transition name="fast-fade">
      <AppSearchResults v-if="results.length"
    /></Transition>
  </div>
</template>

<script setup lang="ts">
const { appState } = useAppState();

const route = useRoute();

const results = ref([]);
</script>
