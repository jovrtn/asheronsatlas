<template>
  <div class="h-full">
    <MapsDerethMap />

    <Teleport to="#controls">
      <UPopover
        :items
        class="pointer-events-auto"
        :content="{ side: 'bottom', align: 'end' }"
      >
        <UButton
          size="xl"
          color="neutral"
          variant="outline"
          trailing-icon="i-heroicons-chevron-down-20-solid"
        >
          Layers</UButton
        >
        <template #content>
          <div class="p-3 space-y-3.5 hover:bg-muted transition-colors">
            <div class="pointer-events-auto" v-for="item in items">
              <USwitch
                :label="item.label"
                v-model="item.value"
                @update:modelValue="item.onUpdate"
                :ui="{
                  wrapper: 'flex-1',
                }"
              ></USwitch>
            </div>
          </div>
        </template>
      </UPopover>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
const { derethMapState } = useDerethMapState();

const items = ref([
  {
    label: "Player Locations",
    value: true,
    onUpdate(value) {
      derethMapState.value.options.dereth.layers.players = value;
    },
  },
  {
    label: "Landblock Grid",
    value: false,
    onUpdate(value) {
      derethMapState.value.options.dereth.landblockGrid = value;
    },
    // onChange(value) {
    //   console.log("event");
    //   console.log(value);
    //   derethMapState.value.options.dereth.landblockGrid = value;
    // },
  },
  {
    label: "Active Landblocks",
    value: false,
    onUpdate(value) {
      derethMapState.value.options.dereth.activeLandblocks = value;
    },
  },
  {
    label: "Impassable Terrain",
    value: false,
    onUpdate(value) {
      derethMapState.value.options.dereth.layers.impassableTerrain = value;
    },
  },
  {
    label: "Dev Regions",
    value: false,
    onUpdate(value) {
      derethMapState.value.options.dereth.layers.developmentRegions = value;
    },
  },

  {
    label: "Loot Tiers",
    value: false,
    onUpdate(value) {
      derethMapState.value.options.dereth.layers.lootTiers = value;
    },
  },

  //  lootTiers: false,
  //       impassableTerrain: false,
  //       landscapeObjects: true,
  //       developmentRegions: false,
]);
</script>
