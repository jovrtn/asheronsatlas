<template>
  <div class="flex flex-row justify-end">
    <!-- <Transition name="fast-fade"
      ><div v-if="hoveredPosition" class="mr-2">
        <UButton
          color="neutral"
          variant="ghost"
          size="lg"
          class="text-white text-sm font-bold"
        >
          <span class="drop-shadow">
            {{ hoveredPosition.coordinates.radar.formatted }}</span
          ></UButton
        >
      </div></Transition
    > -->

    <div class="mr-2">
      <!-- <UButton color="neutral">
        <USwitch label="Landblock Grid" />
      </UButton> -->

      <!-- <UButton
        size="lg"
        color="neutral"
        variant="outline"
        @click.self="
          derethMapState.options.dereth.landblockGrid =
            !derethMapState.options.dereth.landblockGrid
        "
      >
      </UButton> -->
    </div>
    <!-- <div class="mr-1">
      <UDropdown :items="layerItems" :popper="{ placement: 'bottom-end' }">
        <UButton
          icon="i-heroicons-map"
          color="white"
          class="shadow border-0"
          size="lg"
          label="Layers"
          trailing-icon="i-heroicons-chevron-down-20-solid"
        />

        <template #item="{ item }">
          <UToggle v-model="derethMapState.options.dereth.layers[item.label]" />
          <span class="truncate">{{ item.label }}</span>
        </template>
      </UDropdown>
    </div> -->
    <div>
      <UButton
        size="lg"
        color="neutral"
        variant="link"
        to="https://github.com/AsheronDB/asheronsatlas"
        target="_blank"
        icon="i-fa6-brands-github"
      ></UButton>
    </div>
  </div>
</template>

<script setup>
const { derethMapState } = useDerethMapState();

const layerItems = computed(() =>
  Object.entries(derethMapState.value.options.dereth.layers).map((layer) => {
    console.log(layer);
    return [
      {
        label: layer[0],
        click: (event) => {
          event.preventDefault();
          derethMapState.value.options.dereth.layers[layer[0]] =
            !derethMapState.value.options.dereth.layers[layer[0]];
        },
      },
    ];
  })
);

// const items = [
//   [{
//     label: 'Profile',
//     avatar: {
//       src: 'https://avatars.githubusercontent.com/u/739984?v=4'
//     }
//   }], [{
//     label: 'Edit',
//     icon: 'i-heroicons-pencil-square-20-solid',
//     shortcuts: ['E'],
//     click: () => {
//       console.log('Edit')
//     }
//   }, {
//     label: 'Duplicate',
//     icon: 'i-heroicons-document-duplicate-20-solid',
//     shortcuts: ['D'],
//     disabled: true
//   }], [{
//     label: 'Archive',
//     icon: 'i-heroicons-archive-box-20-solid'
//   }, {
//     label: 'Move',
//     icon: 'i-heroicons-arrow-right-circle-20-solid'
//   }], [{
//     label: 'Delete',
//     icon: 'i-heroicons-trash-20-solid',
//     shortcuts: ['⌘', 'D']
//   }]
// ]
</script>
