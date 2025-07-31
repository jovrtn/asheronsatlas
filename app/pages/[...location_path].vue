<template>
  <div class="h-screen relative flex items-stretch justify-stretch">
    <div class="flex-initial w-80" v-if="appState.isDummySidebarOpen"></div>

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

    <div
      class="absolute inset-0 pointer-events-none flex flex-col"
      style="z-index: 450"
    >
      <Transition
        name="slide-left"
        @after-enter="onAfterEnter"
        @after-leave="onAfterLeave"
      >
        <div v-if="isSidebarOpen" class="bg-white w-80 flex-1">
          <AppSidebar />
        </div>
      </Transition>
    </div>

    <div
      id="overlay"
      class="absolute inset-0 pointer-events-none"
      style="z-index: 500"
    >
      <!-- <Search class="pointer-events-auto z-50" /> -->

      <Transition name="fast-fade">
        <AppDetailCard v-if="derethMapState.clickedPosition"
      /></Transition>

      <div class="absolute inset-0 flex items-stretch gap-4">
        <div class="flex-initial w-80 relative flex flex-col">
          <AppSearch />
        </div>

        <div
          id="controls"
          class="flex-1 p-3 flex items-start justify-end"
        ></div>
      </div>

      <!-- <Sidebar class="pointer-events-auto z-40" /> -->

      <div class="flex flex-row absolute inset-00">
        <div class="w- relative">
          <!-- <AppSidebar /> -->
        </div>
        <div class="flex-1">
          <!-- <UButton
            size="xl"
            @click="appState.isSidebarOpen = !appState.isSidebarOpen"
            class="pointer-events-auto"
            >Toggle Sidebar</UButton
          > -->
          <!-- <ControlBar class="pointer-events-auto" /> -->
        </div>
      </div>

      <!-- <div class="flex flex-row relative p-3">
        <div class="w-80 bg-red-500 flex-initial">Search here</div>
        <div id="controls" class="flex-1 flex justify-end items-center"></div>
      </div> -->

      <!-- <AppDetailCard
        class="pointer-events-auto relative"
        style="z-index: 500"
      />

      <Transition name="fast-fade"></Transition>-->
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

const route = useRoute();
// const store = useStore();
// const { options, targetedPosition } = storeToRefs(store);

const isSidebarOpen = computed(() => appState.value.selectedLocation);

if (appState.value.selectedLocation) {
  appState.value.isDummySidebarOpen = true;
}
watch(route, (newVal) => {
  console.log("index route watcher");
  console.log(newVal);
});

function onAfterLeave(el) {
  appState.value.isDummySidebarOpen = false;
}
const onAfterEnter = () => {
  appState.value.isDummySidebarOpen = true;
};

definePageMeta({
  // middleware: ["location-path"],
  name: "home",
  layout: "fill",
  key: "homepage",
  keepalive: true,
});
</script>

<style scoped></style>
