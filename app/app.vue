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
const {
  derethMapState,
  getActiveLandblocks,
  getPlayerLocations,
  getHousingLocations,
} = useDerethMapState();
const { appState } = useAppState();

// await getLocations();
const route = useRoute();

let activeLandblockInterval;
let playerLocationsInterval;
let housingLocationsInterval;

if (derethMapState.value.options.dereth.layers.players) {
  await getPlayerLocations();
}

watch(
  () => derethMapState.value.options.dereth.activeLandblocks,
  (newVal) => {
    if (newVal) {
      activeLandblockInterval = setInterval(async () => {
        await getActiveLandblocks();
      }, 30000);
    } else {
      if (activeLandblockInterval) clearInterval(activeLandblockInterval);
    }
  }
);

watch(
  () => derethMapState.value.options.dereth.layers.players,
  (newVal) => {
    if (newVal) {
      playerLocationsInterval = setInterval(async () => {
        await getPlayerLocations();
      }, 15000);
    } else {
      if (playerLocationsInterval) clearInterval(playerLocationsInterval);
    }
  }
);

watch(
  () => derethMapState.value.options.dereth.layers.housing,
  (newVal) => {
    if (newVal) {
      housingLocationsInterval = setInterval(async () => {
        await getHousingLocations();
      }, 300000);
    } else {
      if (housingLocationsInterval) clearInterval(housingLocationsInterval);
    }
  }
);

watch(
  () => route.params.location_path,
  (newVal) => {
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
    console.log("app.vue fetch interval");

    if (derethMapState.value.options.dereth.layers.players) {
      await getPlayerLocations();
    }

    if (derethMapState.value.options.dereth.activeLandblocks) {
      await getActiveLandblocks();
    }
  }, 5000);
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
