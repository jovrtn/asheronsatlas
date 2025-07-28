<template>
  <div class="overflow-y-scroll pointer-events-auto pt-16 flex flex-col flex-1">
    <AppSidebarDetailsPlayer v-if="category === 'vendor'" />
  </div>
</template>
<script setup lang="ts">
const { appState } = useAppState();

const category = computed(
  () => appState.value.selectedLocation.properties.category
);

const isSidebarOpen = computed(() => appState.value.selectedLocation);
</script>
