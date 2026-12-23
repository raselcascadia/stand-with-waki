import { ImageResponse } from "next/og";
export const alt = "Stand with Waki — support a mother’s treatment";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          padding: "64px 80px",
          background: "#f8f7f0",
          color: "#263e39",
          flexDirection: "column",
          justifyContent: "space-between",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            color: "#176356",
            fontSize: 25,
            letterSpacing: 3,
          }}
        >
          STAND WITH WAKI
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 85,
            lineHeight: 1.05,
            fontWeight: 700,
            maxWidth: 900,
          }}
        >
          A little support. A lot of hope.
        </div>
        <div style={{ display: "flex", fontSize: 28, color: "#607468" }}>
          A personal fundraiser for a mother’s treatment.
        </div>
        <div style={{ display: "flex", fontSize: 25, color: "#176356" }}>
          First milestone: BDT 1,200,000 by Jan 15 · ৳5.50L collected
        </div>
      </div>
    ),
    size
  );
}
