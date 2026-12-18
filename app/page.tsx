import GameShell from "@/components/GameShell";
import ThemeToggle from "@/components/ThemeToggle";
import type { RankingRow } from "@/components/Ranking";
import { supabaseServer } from "@/lib/supabase";

export const dynamic = "force-dynamic";

async function getRanking(): Promise<{ ranking: RankingRow[]; error: string | null }> {
  try {
    const { data, error } = await supabaseServer().rpc("get_ranking");
    if (error) return { ranking: [], error: error.message };
    return { ranking: (data ?? []) as RankingRow[], error: null };
  } catch (e) {
    return { ranking: [], error: e instanceof Error ? e.message : "Nieznany błąd" };
  }
}

export default async function Home() {
  const { ranking, error } = await getRanking();

  return (
    <main>
      <header className="hero">
        <ThemeToggle />
        <h1>Zgadnij, gdzie jest miasto</h1>
        <p>Jak dobrze znasz mapę Polski?</p>
      </header>
      <GameShell initial={ranking} initialError={error} />
    </main>
  );
}
