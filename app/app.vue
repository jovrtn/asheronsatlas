<template>
  <div id="app">
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </div>
</template>

<script setup lang="ts">
const { getLocations } = useDerethMapState();

await getLocations();

onMounted(() => {
  setInterval(async () => {
    await getLocations();
  }, 30000);
});
useHead({
  title: "Asheron's Atlas",
});
</script>

<style>
@import url("leaflet/dist/leaflet.css");
</style>
