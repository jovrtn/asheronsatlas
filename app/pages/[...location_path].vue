<template>
  <div class="h-screen relative flex items-stretch justify-stretch">
    <div class="bg-red-500 w-96" v-if="appState.isSidebarOpen">Sidebar</div>
    <div id="map" class="relative flex-1">
      <ClientOnly>
        <MapsDereth
          v-show="visibleMap === 'DERETH'"
          keep-alive
          :key="'DERETH'"
        />
        <MapsAuberean
          v-show="visibleMap === 'AUBEREAN'"
          keep-alive
          :key="'AUBEREAN'"
        />
        <MapsDungeon
          v-show="visibleMap === 'DUNGEON'"
          keep-alive
          :key="'DUNGEON'"
        />
      </ClientOnly>
    </div>

    <div id="overlay" class="absolute inset-0 z-50 pointer-events-none">
      <!-- <Sidebar class="pointer-events-auto z-40" /> -->

      <div class="h-full flex flex-row relative">
        <div class="w-80 relative">
          <AppSidebar />

          <!-- <Search class="pointer-events-auto z-50" /> -->
        </div>
        <div
          class="flex-1 text-white p-3 flex items-start justify-end"
          id="controls"
        >
          <!-- <UButton
            size="xl"
            @click="appState.isSidebarOpen = !appState.isSidebarOpen"
            class="pointer-events-auto"
            >Toggle Sidebar</UButton
          > -->
          <!-- <ControlBar class="pointer-events-auto" /> -->
        </div>
      </div>

      <!-- <Transition name="fast-fade"
        ><DetailCard class="pointer-events-auto z-50" v-if="targetedPosition"
      /></Transition>-->
      <Transition name="fast-fade">
        <LootTiersKey
          class="pointer-events-auto z-50"
          v-if="derethMapState.options.dereth.layers.lootTiers"
      /></Transition>
    </div>
  </div>
</template>

<script setup lang="ts">
const visibleMap = ref("DERETH");
const { derethMapState } = useDerethMapState();
const { appState } = useAppState();
// import { useStore } from "@/store";
// import { storeToRefs } from "pinia";

// import Sidebar from "@/components/Sidebar";
// import Search from "@/components/Search";
// import DetailCard from "@/components/DetailCard";
// import ControlBar from "@/components/ControlBar";
// import LootTiersKey from "@/components/LootTiersKey";

const route = useRoute();
// const store = useStore();
// const { options, targetedPosition } = storeToRefs(store);

watch(route, (newVal) => {
  console.log("index route watcher");
  console.log(newVal);
});

definePageMeta({
  // middleware: ["location-path"],
  name: "home",
  layout: "fill",
  key: "homepage",
  keepalive: true,
});
</script>

<style scoped></style>
