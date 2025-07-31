<template>
  <div
    class="bg-white min-h-30 absolute bottom-5 rounded w-96 overflow-hidden left-1/2 -translate-x-1/2 shadow pointer-events-auto flex flex-col"
  >
    <div class="flex flex-1">
      <div class="flex-1 flex gap-2 p-3 pl-4 pr-0">
        <div class="space-y-0.5 flex-1">
          <p class="font-semibold text-sm">
            {{ derethMapState.clickedPosition.coordinates.radar.formatted }}
          </p>
          <p class="font-semibold text-xs font-mono text-muted">
            {{ derethMapState.clickedPosition.objCellIdHex }}
          </p>
        </div>
        <div class="flex-initial flex flex-col justify-center gap-1">
          <UButton
            block
            @click="isShareModalOpen = true"
            class="cursor-pointer font-semibold"
            >Share</UButton
          >
          <UButton
            block
            @click="isLocModalOpen = true"
            class="cursor-pointer font-semibold"
            >Loc String</UButton
          >
        </div>
      </div>

      <div class="pt-1 pr-1 pl-1">
        <UButton
          icon="i-heroicons-x-mark"
          square
          variant="ghost"
          color="neutral"
          size="xs"
          class="cursor-pointer"
          @click="onClose"
        />
      </div>
    </div>

    <UModal v-model:open="isShareModalOpen" title="Share">
      <template #body>
        <UInput
          v-model="clickedUrl"
          icon="i-heroicons-clipboard-document"
          size="xl"
          autofocus
          readonly
          @focus="onInputFocus"
          class="w-full"
        />
      </template>
    </UModal>

    <UModal v-model:open="isLocModalOpen" title="Location String">
      <template #body>
        <UInput
          v-model="derethMapState.clickedPosition.loc"
          icon="i-heroicons-clipboard-document"
          size="xl"
          autofocus
          readonly
          @focus="onInputFocus"
          class="w-full"
        />
      </template>
    </UModal>
  </div>
</template>

<script setup lang="ts">
const { derethMapState } = useDerethMapState();
const config = useRuntimeConfig();

const isShareModalOpen = ref(false);
const isLocModalOpen = ref(false);

const clickedUrl = computed(() => {
  if (window && derethMapState.value.clickedPosition) {
    const coords =
      derethMapState.value.clickedPosition.coordinates.radar.decimal;

    return `${window.location.origin}${
      config.app.baseURL
    }?x=${coords[1].toFixed(2)}&y=${coords[0].toFixed(2)}&z=${
      derethMapState.value.clickedZoom
    }`;
  } else {
    return "";
  }
});

const onInputFocus = (event) => {
  event.target.select();
  event.target.scrollLeft = 0;
};

const onClose = () => {
  derethMapState.value.clickedPosition = null;
  derethMapState.value.clickedZoom = null;
};
</script>
