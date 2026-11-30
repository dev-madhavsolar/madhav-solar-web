/** The one shape every image takes on the wire. `url` is a path on this site. */
export interface ImageView {
  url: string;
  alt: string;
  width: number;
  height: number;
}

/** The envelope every list endpoint returns. */
export interface Paginated<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: ImageView | null;
  metaTitle: string | null;
  metaDescription: string | null;
  position: number;
  isActive: boolean;
  productCount: number;
  updatedAt: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  price: number;
  isFeatured: boolean;
  position: number;
  metaTitle: string | null;
  metaDescription: string | null;
  isActive: boolean;
  category: { id: string; name: string; slug: string };
  images: ImageView[];
  createdAt: string;
  updatedAt: string;
}

export interface ProductDetail extends Product {
  related: Product[];
}

export interface ProductList extends Paginated<Product> {
  priceBounds: { min: number; max: number };
}

export type BlogPostStatus = "DRAFT" | "PUBLISHED";

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  cover: ImageView | null;
  author: string;
  tags: string[];
  status: BlogPostStatus;
  publishedAt: string | null;
  metaTitle: string | null;
  metaDescription: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface BlogPostDetail extends BlogPost {
  related: BlogPost[];
}

export interface GalleryItem {
  id: string;
  title: string;
  caption: string | null;
  album: string | null;
  image: ImageView;
  position: number;
  isActive: boolean;
  updatedAt: string;
}

export type SocialContentType = "BLOG_POST" | "PRODUCT" | "GALLERY_ITEM";
export type SocialPostStatus = "SENDING" | "PUBLISHING" | "SENT" | "FAILED";
export type SocialNetwork = "facebook" | "instagram" | "googlebusiness" | "twitter";

/** The item a post is about. */
export interface SocialTarget {
  contentType: SocialContentType;
  contentId: string;
}

export interface SocialChannel {
  id: string;
  name: string;
  service: SocialNetwork;
  avatar: string;
  isAvailable: boolean;
}

export interface SocialStatus {
  ready: boolean;
  /** Why posting can't happen yet, in words to show the admin. */
  problem: string | null;
  channels: SocialChannel[];
}

export interface SocialPost {
  id: string;
  contentType: SocialContentType;
  contentId: string;
  contentTitle: string;
  channelName: string;
  service: SocialNetwork;
  caption: string;
  status: SocialPostStatus;
  error: string | null;
  externalUrl: string | null;
  sentAt: string | null;
  createdAt: string;
}

export interface SocialDraftChannel extends SocialChannel {
  /** How much of the caption fits on this network before it gets shortened. */
  captionRoom: number;
  blockedReason: string | null;
  previous: {
    status: SocialPostStatus;
    error: string | null;
    externalUrl: string | null;
    sentAt: string | null;
  } | null;
}

export interface SocialDraft {
  ready: boolean;
  problem: string | null;
  title: string;
  caption: string;
  link: string;
  imageUrl: string | null;
  channels: SocialDraftChannel[];
}

export interface SitemapEntries {
  categories: { slug: string; updatedAt: string; images: string[] }[];
  products: { slug: string; updatedAt: string; images: string[] }[];
  posts: { slug: string; updatedAt: string; images: string[] }[];
  gallery: { url: string; updatedAt: string }[];
}

/** Tri-state on the wire: omitted means "both", matching the API's DTO. */
export type ActiveFilter = "all" | "active" | "archived";

export function toIsActiveParam(filter: ActiveFilter): boolean | undefined {
  if (filter === "active") return true;
  if (filter === "archived") return false;
  return undefined;
}
