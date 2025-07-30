import { join } from "path";
import { readFileSync } from "fs";
import { globalToPos, radarToPos, locToPos } from "@asherondb/ac-position";

let fileIndex = 0;

export default defineEventHandler(async (event) => {
  const filePath1 = join(
    process.cwd(),
    "public",
    "data",
    "landblocks",
    "dynamicLandblocks.json"
  );

  try {
    const data = readFileSync(filePath1, "utf-8");

    // const data = readFileSync(filePath1, "utf-8");

    // "Type": "Player",
    // "LocationName": "Dominator",
    // "Race": "Sho",
    // "Level": "275",
    // "x": "49.9W",
    // "y": "95.1N"

    return JSON.parse(data);
  } catch {
    return [];
  }
});
