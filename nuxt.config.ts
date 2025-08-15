// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: "2025-07-27",
  app: {
    head: {
      charset: "utf-8",
      viewport: "width=device-width, initial-scale=1",
    },
  },
  devtools: { enabled: false },
  runtimeConfig: {
    apiBaseUrl: "http://localhost:3000/api",
    apiKey: "",
  },
  colorMode: {
    preference: "light",
    fallback: "light",
  },
  css: ["~/assets/css/main.css"],
  modules: ["@nuxt/ui"],
  nitro: {
    // storage: {
    //   db: {
    //     driver: "fs",
    //     base: "./assets/data/db",
    //   },
    // },
  },
});
