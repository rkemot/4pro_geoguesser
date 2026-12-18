import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase";
import { isInPoland } from "@/lib/geo";
import { UUID_RE } from "@/lib/validate";
import { rpcError } from "@/lib/rpc";

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id: gameId } = await ctx.params;
  if (!UUID_RE.test(gameId)) return NextResponse.json({ error: "Niepoprawne id gry." }, { status: 400 });

  const body = await req.json().catch(() => null);
  const { lat, lng, roundNo } = body ?? {};
  if (typeof lat !== "number" || typeof lng !== "number" || !isInPoland(lat, lng)) {
    return NextResponse.json({ error: "Współrzędne muszą leżeć w Polsce." }, { status: 400 });
  }
  if (!Number.isInteger(roundNo)) {
    return NextResponse.json({ error: "Niepoprawny numer rundy." }, { status: 400 });
  }

  // Odległość, punkty i zapis liczy funkcja SQL submit_guess (w jednej transakcji).
  const { data, error } = await supabaseServer().rpc("submit_guess", {
    p_game: gameId,
    p_round: roundNo,
    p_lat: lat,
    p_lng: lng,
  });
  if (error) return rpcError(error.message);
  return NextResponse.json(data);
}
