<template>
  <div
    class="p-3 absolute top-0 left-0 right-0 bottom-0 flex flex-col gap-2 overflow-hidden pointer-events-none"
  >
    <div class="flex-0">
      <UInput
        placeholder="Search"
        leading-icon="i-heroicons-magnifying-glass"
        size="xl"
        class="w-full pointer-events-auto shadow-lg rounded-md"
        v-model="appState.searchTerm"
      >
        <template v-if="appState.searchTerm?.length" #trailing>
          <UButton
            color="neutral"
            variant="link"
            size="sm"
            square
            icon="i-heroicons-x-mark"
            class="pointer-events-auto cursor-pointer"
            aria-label="Clear input"
            @click="onSearchClear"
          /> </template
      ></UInput>
    </div>
    <Transition name="fade">
      <AppSidebarSearchResults v-if="results"
    /></Transition>
  </div>
</template>

<script setup lang="ts">
const { appState } = useAppState();

const route = useRoute();

const onSearchClear = async () => {
  console.log("on search clear");

  await navigateTo({
    path: "/",
    query: route.query,
  });
};
</script>
