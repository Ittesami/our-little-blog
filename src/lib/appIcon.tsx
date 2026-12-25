import { ImageResponse } from "next/og";

/** Square home-screen icon: a heart on the blog's pale pink, with room for Android's circular mask. */
export function appIcon(size: number) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#fff0f6",
          fontSize: size * 0.55,
        }}
      >
        💗
      </div>
    ),
    { width: size, height: size }
  );
}