<template>
  <div
    class="h-full relative flex flex-col overflow-hidden transition-colors"
    :class="{
      'bg-white': isSidebarOpen,
      'shadow-xl border-r border-default': isSidebarOpen,
      'pointer-events-auto': isSidebarOpen,
    }"
  >
    <Transition name="fade">
      <AppSidebarDetails v-if="isSidebarOpen" />
    </Transition>

    <AppSidebarSearch />
  </div>
</template>

<script setup lang="ts">
const { appState } = useAppState();

const isSidebarOpen = computed(() => appState.value.selectedLocation);
</script>
