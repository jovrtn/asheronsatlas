<template>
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
</template>

<script setup lang="ts">
const { appState } = useAppState();

const route = useRoute();

const results = ref(["dfd"]);

const onSearchClear = async () => {
  console.log("on search clear");
  appState.value.searchTerm = "";
  await navigateTo({
    path: "/",
    query: route.query,
  });
};
</script>
