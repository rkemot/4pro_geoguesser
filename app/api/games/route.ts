import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase";
import { validateNick } from "@/lib/validate";
import { rpcError } from "@/lib/rpc";

// Start gry. Do przeglądarki idzie tylko id gry oraz id i nazwa miasta (bez współrzędnych).
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const nick = validateNick(body?.nick);
  if (!nick) return NextResponse.json({ error: "Nick musi mieć od 2 do 20 znaków." }, { status: 400 });

  const { data, error } = await supabaseServer().rpc("start_game", { p_nick: nick });
  if (error) return rpcError(error.message);
  return NextResponse.json(data);
}
