export const DEFAULT_EVENT_IMAGE = "/event_image.svg";

export function resolveEventImageUrl(imageLink) {
  if (!imageLink || !imageLink.trim()) {
    return DEFAULT_EVENT_IMAGE;
  }

  const trimmedLink = imageLink.trim();

  try {
    const parsedUrl = new URL(trimmedLink);
    const nestedImageUrl = parsedUrl.searchParams.get("imgurl");

    if (nestedImageUrl && /^https?:\/\//i.test(nestedImageUrl)) {
      return nestedImageUrl;
    }

    return parsedUrl.toString();
  } catch {
    return trimmedLink;
  }
}
