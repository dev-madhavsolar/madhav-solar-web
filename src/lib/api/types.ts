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
export type SocialPostStatus = "SENDING" | "SCHEDULED" | "PUBLISHING" | "SENT" | "FAILED" | "CANCELLED";
export type SocialNetwork = "facebook" | "instagram" | "googlebusiness" | "twitter";
/** What the history can be narrowed to. Posting covers both stages of sending. */
export type SocialListFilter = "SCHEDULED" | "POSTING" | "SENT" | "FAILED" | "CANCELLED";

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

/** One post on one account. */
export interface SocialPost {
  id: string;
  batchId: string;
  /** Null for a post written on the Social media page rather than shared from an item. */
  contentType: SocialContentType | null;
  contentId: string | null;
  contentTitle: string | null;
  channelName: string;
  service: SocialNetwork;
  caption: string;
  hashtags: string[];
  status: SocialPostStatus;
  error: string | null;
  externalUrl: string | null;
  scheduledFor: string | null;
  sentAt: string | null;
  createdAt: string;
}

/** One press of the Post button, with each account's post inside. */
export interface SocialBatch {
  id: string;
  contentType: SocialContentType | null;
  contentId: string | null;
  /** The item's name, or the caption's first line. */
  title: string;
  caption: string;
  hashtags: string[];
  linkUrl: string | null;
  imageUrl: string | null;
  imageAlt: string | null;
  scheduledFor: string | null;
  createdAt: string;
  posts: SocialPost[];
}

/** A scheduled post after a change. A failure on one account doesn't stop the others. */
export interface SocialBatchResult {
  batch: SocialBatch;
  /** One line per account that failed, naming its network. */
  problems: string[];
}

export interface SocialDraftChannel extends SocialChannel {
  /** Instagram only takes a post with a picture. */
  needsImage: boolean;
  /** Why this account can't be posted to at all, such as needing reconnecting. */
  blockedReason: string | null;
  /** This item's earlier post on this account. */
  previous: {
    status: SocialPostStatus;
    error: string | null;
    externalUrl: string | null;
    scheduledFor: string | null;
    sentAt: string | null;
  } | null;
}

export interface SocialDraft {
  ready: boolean;
  problem: string | null;
  /** The item's name, or null for a post written from scratch. */
  title: string | null;
  caption: string;
  /** The item's page, or null for a post written from scratch. */
  link: string | null;
  /** The site's public address, as an example link. */
  siteUrl: string | null;
  imageUrl: string | null;
  recentHashtags: string[];
  channels: SocialDraftChannel[];
}

/** One network's text, exactly as it will be sent. */
export interface SocialNetworkText {
  service: SocialNetwork;
  text: string;
  /** As the network counts it: a link on X is always 23. */
  length: number;
  limit: number;
  shortened: boolean;
  hashtagsLeftOut: number;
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
