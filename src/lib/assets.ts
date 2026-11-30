const base = (import.meta.env.VITE_ASSET_BASE_URL ?? "").replace(/\/$/, "");

/** Resolve a bundled asset path (remote URLs pass through unchanged). */
export function assetUrl(path: string | null | undefined) {
  if (!path) return "";
  if (/^(https?:|blob:|data:|media:)/.test(path)) return path;
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}
