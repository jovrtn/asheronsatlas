<template>
  <div class="flex-1 flex flex-col">
    <div class="flex-1 px-4 pt-2">
      <p class="text-muted text-xs font-semibold">Player</p>
      <h1 class="font-semibold text-lg border-b border-muted mb-2 pb-1">
        {{ location.properties.name }}
      </h1>

      <p>
        <span class="font-semibold">Level:</span>
        {{ location.properties.level }}
      </p>
      <p>
        <span class="font-semibold">Race:</span> {{ location.properties.race }}
      </p>
    </div>

    <footer class="flex-0 p-4 border-t border-default">
      <UButton
        :to="`https://treestats.net/Coldeve/${location.properties.name}`"
        target="_blank"
        external
        size="lg"
        trailing-icon="i-lucide-external-link"
        >TreeStats</UButton
      >
    </footer>
  </div>
</template>

<script setup lang="ts">
const { appState } = useAppState();

const location = computed(() => appState.value.selectedLocation);
</script>
