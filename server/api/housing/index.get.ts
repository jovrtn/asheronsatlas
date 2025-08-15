import { locToPos } from "@asherondb/ac-position";

export default defineEventHandler(async (event) => {
  const $apiFetch = event.context.$apiFetch;

  try {
    const response = await $apiFetch(`/housing?includeApartments=false`);

    const data = response.map((house) => {
      const pos = locToPos(house.loc);

      return {
        properties: {
          id: house.id,
          slug: "House",
          name: "House",
          type: house.type,
          category: "house",
        },
        geometry: {
          type: "Point",
          coordinates: [pos.coordinates.global.y, pos.coordinates.global.x],
        },
      };
    });
    return data;
  } catch (error) {
    return [];
  }
});
