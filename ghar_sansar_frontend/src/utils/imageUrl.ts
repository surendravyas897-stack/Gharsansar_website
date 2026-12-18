/**
 * Normalizes product/service image URLs and remaps legacy Harshdeep folder paths
 * (`/products/Harshadeep pots/...` -> `/products/harshdeep products/...`).
 */
export const fixImageUrl = (url?: string): string => {
  if (!url) return "";

  let fixed = url
    .replace(/^https?:\/\/https?:\/\//, "https://")
    .replace(/^https(?!:\/\/)/, "https://")
    .replace(/\/products\/harshadeep(?:%20|\s)+pots\//i, "/products/harshdeep products/")
    .replace(/\/products\/harshdeep(?:%20|\s)+pots\//i, "/products/harshdeep products/")
    .replace(
      /\/products\/cello_prod\/(cello(?:%20|\s)+dazzle[^?#]*)/i,
      (_match, filePart: string) => {
        const sanitized = decodeURIComponent(filePart)
          .toLowerCase()
          .replace(/[^a-z0-9.]/g, "_")
          .replace(/_+/g, "_")
          .replace(/\.(png|jpe?g|avif)$/i, ".webp");
        return `/products/cello_prod/${sanitized}`;
      }
    )
    .replace(/\s/g, "%20")
    .replace(/([^:]\/)\/+/g, "$1");

  // Strip localhost / 127.0.0.1 / private IPs so paths resolve cleanly via Vite proxy / current host
  fixed = fixed.replace(
    /^https?:\/\/(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+)(:\d+)?/,
    ""
  );

  // Enforce HTTPS for known live backend domains to prevent Mixed Content errors
  if (
    fixed.startsWith("http://backend.gharsansar.website") ||
    fixed.startsWith("http://lx70r6zsef")
  ) {
    fixed = fixed.replace(/^http:/, "https:");
  }

  if (fixed.includes("cloudfront.net") && !fixed.startsWith("http")) {
    fixed = "https:" + fixed;
  }

  return fixed;
};
