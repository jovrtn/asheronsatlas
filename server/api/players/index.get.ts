import { join } from "path";
import { readFileSync } from "fs";
import { globalToPos, radarToPos, locToPos } from "@asherondb/ac-position";

let fileIndex = 0;

export default defineEventHandler(async (event) => {
  const filePath1 = join(
    process.cwd(),
    "public",
    "data",
    "players",
    "dynamicPlayers.json"
  );

  // const filePath2 = join(
  //   process.cwd(),
  //   "public",
  //   "data",
  //   "players",
  //   "dynamicPlayers_2.json"
  // );

  // const playerFiles = [filePath1, filePath2];

  try {
    // const nextIndex = fileIndex === 0 ? 1 : 0;
    // const data = readFileSync(playerFiles[nextIndex], "utf-8");
    // fileIndex = nextIndex;

    const data = readFileSync(filePath1, "utf-8");

    // "Type": "Player",
    // "LocationName": "Dominator",
    // "Race": "Sho",
    // "Level": "275",
    // "x": "49.9W",
    // "y": "95.1N"

    const jsonData = JSON.parse(data);

    const playerData = jsonData.map((player) => {
      console;
      const pos = locToPos(player.loc);
      // const pos = radarToPos(`${player.y}, ${player.x}`);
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
