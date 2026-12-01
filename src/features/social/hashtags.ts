/** Instagram refuses a post with more, so the API refuses more for every network. */
export const MAX_HASHTAGS = 30;
export const MAX_HASHTAG_LENGTH = 60;

/** Suggested until the history has hashtags of its own to suggest. */
export const STARTER_HASHTAGS = [
  "MadhavSolar",
  "SolarPanelCleaning",
  "SolarCleaning",
  "SolarEnergy",
  "Rajkot",
  "Gujarat",
];

/**
 * Words typed or pasted into the hashtag box, as tags without the #. Spaces and commas
 * separate tags, and anything a network wouldn't link (a hyphen, a full stop) is dropped,
 * matching the API's rule: letters of any script, digits and underscores, with a letter.
 */
export function parseHashtags(input: string): string[] {
  return input
    .split(/[\s,]+/)
    .map((word) => word.replace(/[^\p{L}\p{M}\p{N}_]/gu, "").slice(0, MAX_HASHTAG_LENGTH))
    .filter((tag) => /\p{L}/u.test(tag));
}

/** Adds tags not already there, ignoring case, up to the limit. */
export function addHashtags(current: string[], added: string[]): string[] {
  const seen = new Set(current.map((tag) => tag.toLowerCase()));
  const next = [...current];
  for (const tag of added) {
    if (next.length >= MAX_HASHTAGS) break;
    if (seen.has(tag.toLowerCase())) continue;
    seen.add(tag.toLowerCase());
    next.push(tag);
  }
  return next;
}
