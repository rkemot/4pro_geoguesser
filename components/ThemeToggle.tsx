"use client";
import { useEffect, useState } from "react";

type Theme = "light" | "dark";

export default function ThemeToggle() {
  const [theme, setTheme] = useState<Theme | null>(null);

  // Motyw ustawia skrypt w layout.tsx (zapisany wybór albo ustawienie systemu); tu tylko go odczytujemy.
  useEffect(() => {
    setTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
  }, []);

  function toggle() {
    const next: Theme = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {}
    setTheme(next);
  }

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={toggle}
      aria-label="Przełącz motyw jasny/ciemny"
      title={theme === "dark" ? "Przełącz na jasny motyw" : "Przełącz na ciemny motyw"}
    >
      {theme === "dark" ? "☀️ Jasny" : "🌙 Ciemny"}
    </button>
  );
}
