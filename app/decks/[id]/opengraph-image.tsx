import { ImageResponse } from "next/og";
import { getDeck } from "@/lib/decks";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Deck list";

const GAME_LABEL: Record<string, string> = { mtg: "Magic", pokemon: "Pokémon" };

export default async function OpengraphImage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const deck = await getDeck(id).catch(() => null);

  if (!deck) {
    return new ImageResponse(
      (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "#0a0a0a",
            color: "#fafafa",
            fontSize: 48,
            fontFamily: "sans-serif",
          }}
        >
          Deck not found
        </div>
      ),
      size,
    );
  }

  const formatLabel = deck.format.charAt(0).toUpperCase() + deck.format.slice(1);
  const rows = deck.cards.slice(0, 14);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          padding: 56,
          background: "#0a0a0a",
          color: "#fafafa",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
          <div style={{ fontSize: 64, fontWeight: 700 }}>{deck.name}</div>
          <div style={{ fontSize: 32, color: "#a1a1aa", display: "flex" }}>
            {deck.cardCount} cards · {GAME_LABEL[deck.game] ?? deck.game} · {formatLabel}
          </div>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", marginTop: 32, gap: "8px 32px" }}>
          {rows.map((c) => (
            <div key={c.id} style={{ display: "flex", fontSize: 28, color: "#e4e4e7" }}>
              <span style={{ color: "#a1a1aa", marginRight: 12 }}>{c.count}×</span>
              <span>{c.name}</span>
            </div>
          ))}
        </div>
        <div style={{ marginTop: "auto", fontSize: 26, color: "#71717a", display: "flex" }}>
          deck-builder · build, validate, and share decks
        </div>
      </div>
    ),
    size,
  );
}
