<template>
  <div
    class="h-full relative flex flex-col overflow-hidden"
    :class="{
      'bg-white': isSidebarOpen,
      'shadow-xl border-r border-default': isSidebarOpen,
      'pointer-events-auto': isSidebarOpen,
    }"
  >
    <AppSidebarDetails v-if="isSidebarOpen" />

    <AppSidebarSearch />
  </div>
</template>

<script setup lang="ts">
const { appState } = useAppState();

const isSidebarOpen = computed(() => appState.value.selectedLocation);
</script>
