// Użycie:
//   1. Pobierz i rozpakuj https://download.geonames.org/export/dump/cities15000.zip
//   2. Skrypt jednorazowy, wymaga klucza service_role (tylko lokalnie, NIE zapisuj go w plikach):
//      SUPABASE_SERVICE_ROLE_KEY=... node --env-file=.env.local scripts/import-cities.mjs ./cities15000.txt
//
// Kolumny GeoNames (tab): 0 geonameid, 1 name, 2 asciiname, 3 alternatenames, 4 lat, 5 lng,
// 6 feature class, 7 feature code, 8 country code, 9 cc2, 10 admin1 code, ..., 14 population
import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

const file = process.argv[2] ?? "./cities15000.txt";
const admin1File = process.argv[3] ?? "./admin1CodesASCII.txt"; // opcjonalnie: nazwy województw

const voivodeships = new Map();
try {
  for (const line of readFileSync(admin1File, "utf8").split("\n")) {
    const [code, name] = line.split("\t");
    if (code?.startsWith("PL.")) voivodeships.set(code.slice(3), name);
  }
} catch {
  console.warn("Brak admin1CodesASCII.txt - województwa zostaną puste.");
}

const rows = readFileSync(file, "utf8")
  .split("\n")
  .filter(Boolean)
  .map((l) => l.split("\t"))
  .filter((c) => c[8] === "PL" && Number(c[14]) >= 40000 && c[7] !== "PPLX")
  .map((c) => ({
    id: Number(c[0]),
    name: c[1],
    voivodeship: voivodeships.get(c[10]) ?? null,
    population: Number(c[14]),
    lat: Number(c[4]),
    lng: Number(c[5]),
  }));

console.log(`Do importu: ${rows.length} miast`);
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
const { error } = await supabase.from("cities").upsert(rows);
if (error) {
  console.error(error);
  process.exit(1);
}
console.log("Gotowe. Przejrzyj listę w Supabase (Table Editor) i popraw błędy.");
