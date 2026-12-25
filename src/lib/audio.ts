export interface AssetInput {
  url: string;
  publicId: string;
}

/** A Cloudinary file (voice clip or photo). Returns it, `null` for "none", or `undefined` if the input is malformed. */
export function parseAssetInput(value: unknown): AssetInput | null | undefined {
  if (value === null || value === undefined) return null;
  if (typeof value !== "object") return undefined;
  const { url, publicId } = value as Record<string, unknown>;
  if (typeof url !== "string" || typeof publicId !== "string") return undefined;
  if (!url.startsWith("https://res.cloudinary.com/")) return undefined;
  return { url, publicId };
}

/** Cloudinary converts on the fly when the extension changes, so every phone can play the clip. */
export function asMp3(url: string): string {
  return url.replace(/\.[a-zA-Z0-9]+$/, ".mp3");
}