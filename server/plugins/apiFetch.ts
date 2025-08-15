export default defineNitroPlugin((nitroApp) => {
  const { apiBaseUrl, apiKey } = useRuntimeConfig();

  const apiFetch = $fetch.create({
    baseURL: apiBaseUrl,
    onRequest({ request, options, error }) {
      options.headers = new Headers(options.headers);
      options.headers.set("X-API-Key", apiKey);
    },
  });

  nitroApp.hooks.hook("request", (event) => {
    event.context.$apiFetch = apiFetch;
  });
});
