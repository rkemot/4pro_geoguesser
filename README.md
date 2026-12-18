# Zgadnij, gdzie jest miasto

Gra webowa: gra losuje polskie miasto (min. 40 000 mieszkańców), a gracz klika na mapie Polski, gdzie według niego leży. Po zatwierdzeniu widać prawdziwe położenie, odległość (haversine) i punkty (`5000 * exp(-km/150)`). Gra ma 5 rund, a wyniki trafiają do rankingu top 20.

**Technologie:** Next.js (App Router, TypeScript), Supabase (PostgreSQL), Leaflet + react-leaflet, kafelki CARTO `light_nolabels`.

## Uruchomienie

1. `npm install`
2. Utwórz projekt w Supabase i w SQL Editorze uruchom `supabase/schema.sql`.
3. Skopiuj `.env.example` do `.env.local` i wpisz `SUPABASE_URL` oraz `SUPABASE_PUBLISHABLE_KEY` (Project Settings → API Keys). Aplikacja używa tylko klucza publishable; klucz service_role nie trafia do przeglądarki ani do repozytorium.
4. (Zalecane) Zdobądź darmowy klucz do kafelków CARTO na https://carto.com/basemaps/apikey i wpisz go jako `NEXT_PUBLIC_CARTO_KEY` w `.env.local`. CARTO wymaga teraz klucza, inaczej na mapie jest znak wodny „API KEY REQUIRED”. Bez klucza mapa użyje zapasowych kafelków Esri (też bez nazw miast).
5. Import miast:
   - pobierz i rozpakuj `cities15000.zip` oraz `admin1CodesASCII.txt` z https://download.geonames.org/export/dump/ do katalogu projektu,
   - `SUPABASE_SERVICE_ROLE_KEY=... npm run import-cities -- ./cities15000.txt ./admin1CodesASCII.txt` (jednorazowo, klucz podajesz tylko w terminalu; skrypt filtruje: `country_code = 'PL'`, `population >= 40000`, `feature_code <> 'PPLX'`),
   - przejrzyj tabelę `cities` w Supabase i popraw błędy.
6. `npm run dev` i otwórz http://localhost:3000

## Tabele

- **cities** – `id` (geonameid), `name`, `voivodeship`, `population`, `lat`, `lng`.
- **games** – `id` (uuid), `nick` (2–20 znaków), `total_score`, `finished`, `created_at`, `finished_at`.
- **rounds** – `game_id`, `round_no` (1–5), `city_id`, `guess_lat`, `guess_lng`, `distance_km`, `score`, `answered_at`. Unikalne: `(game_id, round_no)` i `(game_id, city_id)`.

Na tabelach włączone jest RLS, a rola `anon` (klucz publishable) nie ma do nich żadnych uprawnień. Dostęp jest tylko przez funkcje SQL `SECURITY DEFINER`: `start_game`, `submit_guess`, `get_ranking`.

## Jak działa serwer

- `POST /api/games` → `start_game`: waliduje nick, losuje 5 różnych miast i zapisuje 5 rund. Przeglądarka dostaje tylko `id` i nazwę miasta.
- `POST /api/games/[id]/guess` → `submit_guess`: sprawdza współrzędne (granice Polski), aktualną rundę (pierwsza bez strzału, więc nie da się jej pominąć), liczy haversine i punkty oraz zapisuje wynik. Blokada wiersza gry (`FOR UPDATE`) uniemożliwia drugi strzał w tę samą rundę. Po 5. rundzie gra jest oznaczana jako zakończona.
- Strona główna pobiera ranking przez `get_ranking`.
