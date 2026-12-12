import remoteImageMap from "../assets/remoteImageMap.json";

const PLACEHOLDER_SRC = "/images/placeholder.svg";

export function resolveImageSrc(src) {
  if (!src) return src;
  return remoteImageMap[src] || src;
}

export function handleImgError(event) {
  const img = event?.currentTarget;
  if (!img) return;

  if (img.dataset.fallbackApplied === "true") return;

  img.dataset.fallbackApplied = "true";
  img.src = PLACEHOLDER_SRC;
}

