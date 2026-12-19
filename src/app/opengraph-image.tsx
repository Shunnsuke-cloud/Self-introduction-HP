import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "占部 駿祐のポートレートと URABE TOWN";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const photo = await readFile(join(process.cwd(), "public", "images", "profile.jpg"));
  return new ImageResponse(
    <div style={{ display: "flex", width: "100%", height: "100%", padding: 52, gap: 40, background: "#f3efe6", color: "#203b2e", fontFamily: "sans-serif" }}>
      <div style={{ width: 576, display: "flex", flexDirection: "column", justifyContent: "center", borderTop: "3px solid #203b2e", borderBottom: "3px solid #203b2e" }}>
        <div style={{ color: "#9f3e30", fontSize: 21, letterSpacing: 5 }}>PORTFOLIO / FUKUOKA</div>
        <div style={{ fontSize: 59, marginTop: 18, fontWeight: 700 }}>Shunsuke Urabe</div>
        <div style={{ fontSize: 46, marginTop: 24 }}>URABE TOWN</div>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element -- The Open Graph renderer uses embedded bytes. */}
      <img src={`data:image/jpeg;base64,${photo.toString("base64")}`} width={480} height={526} alt="" style={{ objectFit: "contain" }} />
    </div>, size,
  );
}
