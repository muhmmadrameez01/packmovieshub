/**
 * Image optimization helper function for high performance & visual quality.
 * Automatically injects optimal width, modern formats (AVIF/WebP), and intelligent compression.
 */
export function getOptimizedImageUrl(url?: string | null, width: number = 400): string {
  if (!url) return "/placeholder-poster.png";

  // Cloudinary image URL optimization (f_auto, q_auto, responsive max width)
  if (url.includes("res.cloudinary.com") && url.includes("/upload/")) {
    if (!url.includes("/upload/f_auto") && !url.includes("/upload/q_")) {
      return url.replace("/upload/", `/upload/f_auto,q_auto,w_${width},c_limit/`);
    }
  }

  // Unsplash image optimization
  if (url.includes("images.unsplash.com")) {
    let optUrl = url;
    if (optUrl.includes("w=")) {
      optUrl = optUrl.replace(/w=\d+/, `w=${width}`);
    } else {
      optUrl += `&w=${width}`;
    }
    if (optUrl.includes("q=")) {
      optUrl = optUrl.replace(/q=\d+/, "q=80");
    } else {
      optUrl += "&q=80";
    }
    return optUrl;
  }

  return url;
}
