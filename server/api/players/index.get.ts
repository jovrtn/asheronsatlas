import { join } from "path";
import { readFileSync } from "fs";
import { globalToPos, radarToPos } from "@asherondb/ac-position";

const PLAYER_JSON_FILENAME = "dynamicPlayers.json";

export default defineEventHandler(async (event) => {
  const filePath = join(
    process.cwd(),
    "public",
    "data",
    "players",
    PLAYER_JSON_FILENAME
  );

  try {
    const data = readFileSync(filePath, "utf-8");

    // "Type": "Player",
    // "LocationName": "Dominator",
    // "Race": "Sho",
    // "Level": "275",
    // "x": "49.9W",
    // "y": "95.1N"

    const jsonData = JSON.parse(data);

    const playerData = jsonData.map((player) => {
      const pos = radarToPos(`${player.y}, ${player.x}`);
      console.log(pos);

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
  } catch {
    return [];
  }
});
