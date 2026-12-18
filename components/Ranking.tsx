"use client";
import { useEffect, useState } from "react";

export type RankingRow = { id: string; nick: string; total_score: number };

// Pokazuje ranking z serwera, a po każdej zakończonej grze (zmiana refreshKey) pobiera go na nowo.
export default function Ranking({
  initial,
  initialError,
  refreshKey,
}: {
  initial: RankingRow[];
  initialError: string | null;
  refreshKey: number;
}) {
  const [rows, setRows] = useState(initial);
  const [error, setError] = useState(initialError);

  useEffect(() => {
    if (refreshKey === 0) return; // pierwsze dane przyszły już z serwera
    let cancelled = false;
    fetch("/api/ranking", { cache: "no-store" })
      .then(async (res) => {
        const data = await res.json();
        if (cancelled) return;
        if (!res.ok) return setError(data.error ?? "Błąd serwera.");
        setRows(data);
        setError(null);
      })
      .catch(() => !cancelled && setError("Nie udało się odświeżyć rankingu."));
    return () => {
      cancelled = true;
    };
  }, [refreshKey]);

  return (
    <div className="card">
      <h2>🏆 Ranking – top 20</h2>
      {error && <p className="error">Nie można pobrać rankingu: {error}</p>}
      {rows.length > 0 ? (
        <ol className="rank">
          {rows.map((g) => (
            <li key={g.id}>
              <span className="nick">{g.nick}</span>
              <span className="pts">{g.total_score} pkt</span>
            </li>
          ))}
        </ol>
      ) : (
        !error && <p>Brak zakończonych gier.</p>
      )}
    </div>
  );
}
