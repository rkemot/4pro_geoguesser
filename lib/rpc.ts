import { NextResponse } from "next/server";

// Zamienia błędy rzucane przez funkcje SQL na odpowiedzi HTTP.
const MAP: Record<string, [number, string]> = {
  invalid_nick: [400, "Nick musi mieć od 2 do 20 znaków."],
  invalid_coords: [400, "Współrzędne muszą leżeć w Polsce."],
  not_found: [404, "Nie ma takiej gry."],
  finished: [409, "Gra jest już zakończona."],
  wrong_round: [409, "To nie jest aktualna runda albo została już rozegrana."],
  not_enough_cities: [500, "Brak wystarczającej liczby miast w bazie."],
};

export function rpcError(message: string) {
  const [status, text] = MAP[message] ?? [500, `Błąd bazy: ${message}`];
  return NextResponse.json({ error: text }, { status });
}
