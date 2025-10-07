<template>
  <div>
    <UApp>
      <NuxtLayout>
        <NuxtPage />
      </NuxtLayout>
    </UApp>
  </div>
</template>

<script setup>
useHead({
  title: "Asheron's Atlas",
  // bodyAttrs: {
  //   class: 'light'
  // },
});
</script>

<style>
@import url("leaflet/dist/leaflet.css");
</style>
