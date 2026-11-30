import { apiUpload } from "@/lib/api/client";
import type { ImageView } from "@/lib/api/types";

export const ACCEPTED_IMAGE_TYPES = "image/jpeg,image/png,image/webp";
/** Mirrors the API's upload limit. */
export const MAX_IMAGE_BYTES = 15 * 1024 * 1024;

export interface UploadedImage {
  key: string;
  url: string;
  width: number;
  height: number;
}

/** An image in a form: uploaded, with the alt text being written for it. */
export interface ImageDraft extends UploadedImage {
  altText: string;
}

export const mediaApi = {
  /** `name` becomes the public file name, so it should describe the picture. */
  upload(token: string, file: File, name?: string) {
    const formData = new FormData();
    if (name) formData.append("name", name);
    formData.append("file", file);
    return apiUpload<UploadedImage>("/admin/media", token, formData);
  },
};

export function toImageDraft(image: ImageView): ImageDraft {
  return {
    key: image.url.replace(/^\/media\//, ""),
    url: image.url,
    width: image.width,
    height: image.height,
    altText: image.alt,
  };
}

/** What the API takes for an image on a record. */
export function toImageInput(draft: ImageDraft) {
  return {
    key: draft.key,
    altText: draft.altText.trim(),
    width: draft.width,
    height: draft.height,
  };
}

export function altTextProblem(draft: ImageDraft) {
  const length = draft.altText.trim().length;
  if (length < 3) return "Describe what this image shows.";
  if (length > 160) return "Keep alt text under 160 characters.";
  return undefined;
}
