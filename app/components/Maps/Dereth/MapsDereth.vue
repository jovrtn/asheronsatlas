<template>
  <div class="h-full">
    <MapsDerethMap />

    <Teleport to="#controls">
      <div class="flex items-center gap-4">
        <Transition name="fast-fade">
          <div class="" v-if="derethMapState.hoveredPosition">
            <p
              class="font-semibold font-mono text-[0.8rem] drop-shadow text-white text-right leading-snug flex gap-1 items-center"
            >
              <span
                >{{
                  radarCoords(
                    derethMapState.hoveredPosition.coordinates.radar.formatted
                  )[0]
                }},</span
              ><span>{{
                radarCoords(
                  derethMapState.hoveredPosition.coordinates.radar.formatted
                )[1]
              }}</span>
            </p>
            <p
              class="text-xs font-mono font-semibold drop-shadow text-neutral-50/80 text-right leading-tight"
            >
              {{ derethMapState.hoveredPosition.objCellIdHex }}
            </p>
          </div>
        </Transition>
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
      </div>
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
    label: "Housing",
    value: false,
    onUpdate(value) {
      derethMapState.value.options.dereth.layers.housing = value;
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

const radarCoords = (coordsString: string) => coordsString.split(", ");
</script>
