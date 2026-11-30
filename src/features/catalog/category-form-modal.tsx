"use client";

import * as React from "react";
import { FormField } from "@/components/common/form-field";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { ImageField } from "@/features/media/image-field";
import { altTextProblem, toImageDraft, toImageInput, type ImageDraft } from "@/features/media/mediaApi";
import { SeoFields } from "@/features/seo/seo-fields";
import { SlugField } from "@/features/seo/slug-field";
import type { Category } from "@/lib/api/types";
import { slugify } from "@/lib/format";
import { useMutation } from "@/lib/hooks/use-mutation";
import { categoriesApi } from "./catalogApi";

export function CategoryFormModal({
  open,
  category,
  onClose,
  onSaved,
}: {
  open: boolean;
  category: Category | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  if (!open) return null;
  // Keyed, so opening it always starts from the record's saved values.
  return <CategoryForm key={category?.id ?? "new"} category={category} onClose={onClose} onSaved={onSaved} />;
}

function CategoryForm({
  category,
  onClose,
  onSaved,
}: {
  category: Category | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [name, setName] = React.useState(category?.name ?? "");
  const [slug, setSlug] = React.useState(category?.slug ?? "");
  const [slugEdited, setSlugEdited] = React.useState(Boolean(category));
  const [description, setDescription] = React.useState(category?.description ?? "");
  const [position, setPosition] = React.useState(String(category?.position ?? 0));
  const [image, setImage] = React.useState<ImageDraft | null>(category?.image ? toImageDraft(category.image) : null);
  const [metaTitle, setMetaTitle] = React.useState(category?.metaTitle ?? "");
  const [metaDescription, setMetaDescription] = React.useState(category?.metaDescription ?? "");
  const [errors, setErrors] = React.useState<{ name?: string; slug?: string; image?: string }>({});
  const { run, pending } = useMutation();

  async function save(event: React.FormEvent) {
    event.preventDefault();

    const next: typeof errors = {};
    if (name.trim().length < 2) next.name = "Enter a name.";
    if (!slug) next.slug = "Enter a URL.";
    if (image) next.image = altTextProblem(image);
    setErrors(next);
    if (Object.values(next).some(Boolean)) return;

    const body = {
      name: name.trim(),
      slug,
      description: description.trim(),
      image: image ? toImageInput(image) : null,
      position: Number(position) || 0,
      metaTitle: metaTitle.trim(),
      metaDescription: metaDescription.trim(),
    };

    const saved = await run(
      (token) => (category ? categoriesApi.update(token, category.id, body) : categoriesApi.create(token, body)),
      { successMessage: category ? "Category saved." : "Category created." },
    );
    if (saved) onSaved();
  }

  return (
    <Modal
      open
      title={category ? "Edit category" : "New category"}
      onClose={onClose}
      className="max-w-2xl"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="category-form" disabled={pending}>
            {pending ? "Saving…" : "Save category"}
          </Button>
        </>
      }
    >
      <form id="category-form" onSubmit={save} className="flex flex-col gap-3">
        <FormField label="Name" htmlFor="name" error={errors.name} required>
          <Input
            value={name}
            maxLength={120}
            onChange={(event) => {
              setName(event.target.value);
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
          prefix="/products/category"
          isExisting={Boolean(category)}
          error={errors.slug}
        />

        <FormField label="Description" htmlFor="description" hint="Shown at the top of the category page, and read by search engines.">
          <Textarea rows={3} value={description} maxLength={2000} onChange={(event) => setDescription(event.target.value)} />
        </FormField>

        <div className="flex flex-col gap-1.5">
          <p className="text-xs font-medium text-muted-foreground">Image</p>
          <ImageField value={image} onChange={setImage} baseName={name} error={errors.image} idPrefix="category" />
        </div>

        <FormField label="Display order" htmlFor="position" hint="Lower numbers show first.">
          <Input allow="digits" value={position} maxLength={4} onChange={(event) => setPosition(event.target.value)} className="w-24" />
        </FormField>

        <SeoFields
          metaTitle={metaTitle}
          metaDescription={metaDescription}
          onTitleChange={setMetaTitle}
          onDescriptionChange={setMetaDescription}
          path={`/products/category/${slug}`}
          fallbackTitle={`${name} – Price & Range | Madhav Solar`}
          fallbackDescription={description}
        />
      </form>
    </Modal>
  );
}
