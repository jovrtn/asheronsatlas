export default defineEventHandler(async (event) => {
  const $apiFetch = event.context.$apiFetch;

  try {
    const response = await $apiFetch(`/derethpulse/landblocks`);
    return response;
  } catch {
    return [];
  }
});
