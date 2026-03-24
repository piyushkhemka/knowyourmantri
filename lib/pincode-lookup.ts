/**
 * Server-side pincode → constituency lookup.
 * Reads the real CSV from Political-Map (19,312 pincodes, 540 Lok Sabha constituencies).
 * This module is server-only (reads from the filesystem).
 */
import fs from "fs";
import path from "path";
import type { PincodeLookup } from "./types";

let cache: Map<string, PincodeLookup> | null = null;

function loadCSV(): Map<string, PincodeLookup> {
  if (cache) return cache;

  const csvPath = path.join(process.cwd(), "data", "pincode_constituency.csv");

  if (!fs.existsSync(csvPath)) {
    console.warn("[pincode-lookup] CSV not found at", csvPath, "— using empty map");
    cache = new Map();
    return cache;
  }

  const raw = fs.readFileSync(csvPath, "utf-8");
  const lines = raw.trim().split("\n");
  const header = lines[0].split(",");

  const idx = {
    pincode: header.indexOf("pincode"),
    district: header.indexOf("district"),
    state: header.indexOf("state"),
    lok_sabha: header.indexOf("lok_sabha_constituency"),
    vidhan_sabha: header.indexOf("vidhan_sabha_constituency"),
  };

  const map = new Map<string, PincodeLookup>();

  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(",");
    const pincode = cols[idx.pincode]?.trim();
    if (!pincode || pincode.length !== 6) continue;

    map.set(pincode, {
      pincode,
      district: cols[idx.district]?.trim() ?? "",
      state: cols[idx.state]?.trim() ?? "",
      lok_sabha_constituency: cols[idx.lok_sabha]?.trim() ?? "",
      vidhan_sabha_constituency: cols[idx.vidhan_sabha]?.trim() ?? "",
    });
  }

  console.log(`[pincode-lookup] Loaded ${map.size} pincodes from CSV`);
  cache = map;
  return cache;
}

export function getPincodeLookup(pincode: string): PincodeLookup | null {
  const map = loadCSV();
  return map.get(pincode) ?? null;
}

export function getPincodeCount(): number {
  return loadCSV().size;
}
