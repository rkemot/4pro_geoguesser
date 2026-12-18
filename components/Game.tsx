"use client";
import { useState } from "react";
import MapView from "./MapView";
import type { LatLng } from "./LeafletMap";
import { pointInPoland } from "@/lib/poland";
import { TOTAL_ROUNDS, type CityPublic } from "@/lib/types";

type Truth = LatLng & { name: string };
type Phase = "start" | "guessing" | "result" | "summary";

export default function Game({ onFinished }: { onFinished?: () => void }) {
  const [phase, setPhase] = useState<Phase>("start");
  const [nick, setNick] = useState("");
  const [gameId, setGameId] = useState("");
  const [roundNo, setRoundNo] = useState(1);
  const [city, setCity] = useState<CityPublic | null>(null);
  const [guess, setGuess] = useState<LatLng | null>(null);
  const [truth, setTruth] = useState<Truth | null>(null);
  const [distance, setDistance] = useState(0);
  const [score, setScore] = useState(0);
  const [total, setTotal] = useState(0);
  const [next, setNext] = useState<{ roundNo: number; city: CityPublic } | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function pick(p: LatLng) {
    if (!pointInPoland(p.lat, p.lng)) {
      setError("Kliknij w granicach Polski.");
      return;
    }
    setError("");
    setGuess(p);
  }

  async function start() {
    setError("");
    if (nick.trim().length < 2 || nick.trim().length > 20) {
      setError("Nick musi mieć od 2 do 20 znaków.");
      return;
    }
    setBusy(true);
    const res = await fetch("/api/games", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ nick }) });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) return setError(data.error ?? "Błąd serwera.");
    setGameId(data.gameId);
    setRoundNo(data.roundNo);
    setCity(data.city);
    setTotal(0);
    setGuess(null);
    setTruth(null);
    setPhase("guessing");
  }

  async function submit() {
    if (!guess) return;
    setError("");
    setBusy(true);
    const res = await fetch(`/api/games/${gameId}/guess`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ roundNo, lat: guess.lat, lng: guess.lng }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) return setError(data.error ?? "Błąd serwera.");
    setDistance(data.distanceKm);
    setScore(data.score);
    setTotal(data.totalScore);
    setTruth(data.truth);
    setNext(data.next);
    setPhase("result");
    if (data.finished) onFinished?.(); // ranking odświeża się od razu, bez przeładowania strony
  }

  function nextRound() {
    if (!next) {
      setPhase("summary");
      return;
    }
    setRoundNo(next.roundNo);
    setCity(next.city);
    setGuess(null);
    setTruth(null);
    setPhase("guessing");
  }

  if (phase === "start") {
    return (
      <div className="card start">
        <h2>Nowa gra</h2>
        <p>Pięć miast, pięć kliknięć na mapie. Im bliżej trafisz, tym więcej punktów.</p>
        <div className="start-row">
          <input value={nick} onChange={(e) => setNick(e.target.value)} placeholder="Twój nick (2–20 znaków)" maxLength={20} />
          <button onClick={start} disabled={busy}>{busy ? "Start…" : "Start"}</button>
        </div>
        {error && <p className="error">{error}</p>}
      </div>
    );
  }

  if (phase === "summary") {
    return (
      <div className="card summary">
        <h2>Koniec gry, {nick}!</h2>
        <div className="big">{total}</div>
        <p>na {TOTAL_ROUNDS * 5000} możliwych punktów</p>
        <button onClick={() => setPhase("start")}>Zagraj jeszcze raz</button>
      </div>
    );
  }

  return (
    <div>
      <div className="hud">
        <div className="pill"><small>Runda</small>{roundNo}/{TOTAL_ROUNDS}</div>
        <div className="question">Gdzie leży miasto<strong>{city?.name}</strong></div>
        <div className="pill"><small>Punkty</small>{total}</div>
      </div>
      <div className="map">
        <MapView guess={guess} truth={truth} onPick={pick} locked={phase === "result"} />
      </div>
      <div className="card actions">
        {phase === "guessing" ? (
          <>
            <p className="hint">{guess ? "Możesz przesunąć znacznik kolejnym kliknięciem." : "Kliknij na mapie, gdzie Twoim zdaniem leży miasto."}</p>
            <button onClick={submit} disabled={!guess || busy}>{busy ? "Sprawdzam…" : "Zatwierdź"}</button>
          </>
        ) : (
          <>
            <div className="stats">
              <div className="stat"><span>Odległość</span><strong>{distance.toFixed(1)} km</strong></div>
              <div className="stat score"><span>Punkty za rundę</span><strong>+{score}</strong></div>
            </div>
            <button onClick={nextRound}>{next ? "Następne miasto" : "Zobacz podsumowanie"}</button>
          </>
        )}
        {error && <p className="error" style={{ flexBasis: "100%" }}>{error}</p>}
      </div>
    </div>
  );
}
