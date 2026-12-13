import { ImageResponse } from "next/og";

export const alt = "Acme: moda para o dia a dia, escolhida com calma.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * Share image for every page without a photo of its own (the PDP uses the
 * product photo): the inverted brand surface of the footer, with the
 * wordmark and the tagline. Generated once at build time.
 */
export default function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 72,
        background: "#171717",
        color: "#fafafa",
      }}
    >
      <div style={{ fontSize: 40, letterSpacing: "0.3em" }}>ACME</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <div style={{ fontSize: 76, lineHeight: 1.05 }}>
          Moda para o dia a dia, escolhida com calma.
        </div>
        <div style={{ fontSize: 32, color: "#a3a3a3" }}>
          Roupas, calçados e acessórios
        </div>
      </div>
    </div>,
    size,
  );
}
