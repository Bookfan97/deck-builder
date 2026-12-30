import { ImageResponse } from "next/og";

export const alt = "Decklint — build and check trading card decks";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Named colors: CSS theme variables do not exist inside ImageResponse.
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "black",
          color: "white",
        }}
      >
        <div style={{ fontSize: 128, fontWeight: 700 }}>Decklint</div>
        <div style={{ fontSize: 40, marginTop: 24 }}>
          Build and check Magic and Pokémon decks
        </div>
      </div>
    ),
    size,
  );
}
