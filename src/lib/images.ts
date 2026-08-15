/**
 * Image optimization helper function for high quality image rendering.
 * Automatically injects high resolution & auto format parameters for Cloudinary & Unsplash images.
 */
export function getOptimizedImageUrl(url?: string | null): string {
  if (!url) return "/placeholder-poster.png";

  // Cloudinary image URL optimization (inject high quality + optimal width + auto format)
  if (url.includes("res.cloudinary.com") && url.includes("/upload/")) {
    if (!url.includes("/upload/f_auto") && !url.includes("/upload/q_")) {
      return url.replace("/upload/", "/upload/f_auto,q_auto:best,w_800,c_limit/");
    }
  }

  // Unsplash image optimization (upscale width to 1000px & quality to 90%)
  if (url.includes("images.unsplash.com")) {
    let optUrl = url;
    if (optUrl.includes("w=")) {
      optUrl = optUrl.replace(/w=\d+/, "w=1000");
    } else {
      optUrl += "&w=1000";
    }
    if (optUrl.includes("q=")) {
      optUrl = optUrl.replace(/q=\d+/, "q=90");
    } else {
      optUrl += "&q=90";
    }
    return optUrl;
  }

  return url;
}
