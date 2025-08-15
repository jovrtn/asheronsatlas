import { locToPos } from "@asherondb/ac-position";

export default defineEventHandler(async (event) => {
  const $apiFetch = event.context.$apiFetch;

  try {
    const response = await $apiFetch(`/derethpulse/players`);

    const playerData = response.map((player) => {
      const pos = locToPos(player.loc);

      return {
        properties: {
          id: player.LocationName,
          slug: player.LocationName,
          name: player.LocationName,
          level: player.Level,
          race: player.Race,
          category: "vendor",
        },
        geometry: {
          type: "Point",
          coordinates: [pos.coordinates.global.y, pos.coordinates.global.x],
        },
      };
    });
    return playerData;
  } catch (error) {
    return [];
  }
});
