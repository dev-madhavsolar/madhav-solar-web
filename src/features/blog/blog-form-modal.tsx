"use client";

import * as React from "react";
import { FormField } from "@/components/common/form-field";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { ImageField } from "@/features/media/image-field";
import { altTextProblem, toImageDraft, toImageInput, type ImageDraft } from "@/features/media/mediaApi";
import { SeoFields } from "@/features/seo/seo-fields";
import { SlugField } from "@/features/seo/slug-field";
import type { BlogPost, BlogPostStatus } from "@/lib/api/types";
import { slugify } from "@/lib/format";
import { useMutation } from "@/lib/hooks/use-mutation";
import { BlogContentEditor } from "./blog-content-editor";
import { blogApi } from "./blogApi";

type Errors = { title?: string; slug?: string; excerpt?: string; content?: string; cover?: string };

export function BlogFormModal({
  open,
  post,
  onClose,
  onSaved,
}: {
  open: boolean;
  post: BlogPost | null;
  onClose: () => void;
  onSaved: (saved: BlogPost) => void;
}) {
  if (!open) return null;
  // Keyed, so opening it always starts from the record's saved values.
  return <BlogForm key={post?.id ?? "new"} post={post} onClose={onClose} onSaved={onSaved} />;
}

function BlogForm({
  post,
  onClose,
  onSaved,
}: {
  post: BlogPost | null;
  onClose: () => void;
  onSaved: (saved: BlogPost) => void;
}) {
  const [title, setTitle] = React.useState(post?.title ?? "");
  const [slug, setSlug] = React.useState(post?.slug ?? "");
  const [slugEdited, setSlugEdited] = React.useState(Boolean(post));
  const [excerpt, setExcerpt] = React.useState(post?.excerpt ?? "");
  const [content, setContent] = React.useState(post?.content ?? "");
  const [author, setAuthor] = React.useState(post?.author ?? "Madhav Solar & Irrigation");
  const [tags, setTags] = React.useState(post?.tags.join(", ") ?? "");
  const [status, setStatus] = React.useState<BlogPostStatus>(post?.status ?? "DRAFT");
  const [cover, setCover] = React.useState<ImageDraft | null>(post?.cover ? toImageDraft(post.cover) : null);
  const [metaTitle, setMetaTitle] = React.useState(post?.metaTitle ?? "");
  const [metaDescription, setMetaDescription] = React.useState(post?.metaDescription ?? "");
  const [errors, setErrors] = React.useState<Errors>({});
  const [uploading, setUploading] = React.useState(false);
  const { run, pending } = useMutation();

  async function save(event: React.FormEvent) {
    event.preventDefault();

    const next: Errors = {};
    if (title.trim().length < 3) next.title = "Enter a title.";
    if (!slug) next.slug = "Enter a URL.";
    if (!excerpt.trim()) next.excerpt = "Add a short summary of the post.";
    if (!content.trim()) next.content = "Write the post before saving it.";
    if (cover) next.cover = altTextProblem(cover);
    setErrors(next);
    if (Object.values(next).some(Boolean)) return;

    const body = {
      title: title.trim(),
      slug,
      excerpt: excerpt.trim(),
      content,
      author: author.trim(),
      tags: tags.split(",").map((tag) => tag.trim()).filter(Boolean),
      status,
      cover: cover ? toImageInput(cover) : null,
      metaTitle: metaTitle.trim(),
      metaDescription: metaDescription.trim(),
    };

    const saved = await run(
      (token) => (post ? blogApi.update(token, post.id, body) : blogApi.create(token, body)),
      { successMessage: post ? "Post saved." : "Post created." },
    );
    if (saved) onSaved(saved);
  }

  return (
    <Modal
      open
      title={post ? "Edit post" : "New post"}
      onClose={onClose}
      className="max-w-4xl"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="blog-form" disabled={pending || uploading}>
            {pending ? "Saving…" : uploading ? "Uploading…" : "Save post"}
          </Button>
        </>
      }
    >
      <form id="blog-form" onSubmit={save} className="flex flex-col gap-3">
        <FormField label="Title" htmlFor="title" error={errors.title} required>
          <Input
            value={title}
            maxLength={200}
            onChange={(event) => {
              setTitle(event.target.value);
              if (!slugEdited) setSlug(slugify(event.target.value));
            }}
          />
        </FormField>

        <SlugField
          value={slug}
          onChange={(value) => {
            setSlug(value);
            setSlugEdited(true);
          }}
          prefix="/blog"
          isExisting={Boolean(post)}
          error={errors.slug}
        />

        <FormField label="Summary" htmlFor="excerpt" error={errors.excerpt} hint="Shown on the blog listing and under the title." required>
          <Textarea rows={2} value={excerpt} maxLength={500} onChange={(event) => setExcerpt(event.target.value)} className="min-h-14" />
        </FormField>

        <div className="flex flex-col gap-1.5">
          <p className="text-xs font-medium text-muted-foreground">Cover image</p>
          <ImageField value={cover} onChange={setCover} baseName={title} error={errors.cover} idPrefix="cover" label="Upload cover image" />
        </div>

        <div className="flex flex-col gap-1.5">
          <p className="text-xs font-medium text-muted-foreground">
            Content <span className="text-destructive">*</span>
          </p>
          <BlogContentEditor value={content} onChange={setContent} onUploadingChange={setUploading} invalid={Boolean(errors.content)} />
          {errors.content ? <p className="text-xs text-destructive">{errors.content}</p> : null}
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <FormField label="Author" htmlFor="author">
            <Input value={author} maxLength={120} onChange={(event) => setAuthor(event.target.value)} />
          </FormField>
          <FormField label="Tags" htmlFor="tags" hint="Separate with commas.">
            <Input value={tags} onChange={(event) => setTags(event.target.value)} />
          </FormField>
          <FormField label="Status" htmlFor="status">
            <Select value={status} onChange={(event) => setStatus(event.target.value as BlogPostStatus)}>
              <option value="DRAFT">Draft</option>
              <option value="PUBLISHED">Published</option>
            </Select>
          </FormField>
        </div>

        <SeoFields
          metaTitle={metaTitle}
          metaDescription={metaDescription}
          onTitleChange={setMetaTitle}
          onDescriptionChange={setMetaDescription}
          path={`/blog/${slug}`}
          fallbackTitle={`${title} | Madhav Solar`}
          fallbackDescription={excerpt}
        />
      </form>
    </Modal>
  );
}
