"use client";
import { useState } from "react";
import Game from "./Game";
import Ranking, { type RankingRow } from "./Ranking";

export default function GameShell({ initial, initialError }: { initial: RankingRow[]; initialError: string | null }) {
  const [refreshKey, setRefreshKey] = useState(0);
  return (
    <>
      <Game onFinished={() => setRefreshKey((k) => k + 1)} />
      <Ranking initial={initial} initialError={initialError} refreshKey={refreshKey} />
    </>
  );
}
