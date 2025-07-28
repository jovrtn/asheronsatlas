<template>
  <div>
    <UApp>
      <NuxtLayout>
        <NuxtPage />
      </NuxtLayout>
    </UApp>
  </div>
</template>

<script setup lang="ts">
const { getLocations, derethMapState } = useDerethMapState();
const { appState } = useAppState();

await getLocations();
const route = useRoute();

watch(
  () => route.params.location_path,
  (newVal) => {
    console.log("watcher");

    console.log(route.params);

    if (route.params.location_path === "") {
      appState.value.selectedLocation = null;
      appState.value.searchTerm = "";
    } else if (
      route.params.location_path &&
      route.params.location_path[0] === "players"
    ) {
      const playerNameParam = route.params.location_path[1];

      console.log(playerNameParam);

      const player = derethMapState.value.locations.find(
        (player) => slugifyPlayerName(player.properties.id) === playerNameParam
      );

      console.log(derethMapState.value.locations);

      console.log("player");
      console.log(player);

      if (player) {
        appState.value.selectedLocation = player;
        appState.value.searchTerm = player.properties.name;
      }
    }
  },
  { immediate: true }
);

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
@import url("leaflet.markercluster/dist/MarkerCluster.css");
@import url("leaflet.markercluster/dist/MarkerCluster.Default.css");
</style>
