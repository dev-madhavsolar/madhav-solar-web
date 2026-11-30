"use client";

import * as React from "react";
import { FormField } from "@/components/common/form-field";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { ImagesField } from "@/features/media/image-field";
import { altTextProblem, toImageDraft, toImageInput, type ImageDraft } from "@/features/media/mediaApi";
import { SeoFields } from "@/features/seo/seo-fields";
import { SlugField } from "@/features/seo/slug-field";
import type { Product } from "@/lib/api/types";
import { slugify } from "@/lib/format";
import { useMutation } from "@/lib/hooks/use-mutation";
import { productsApi } from "./catalogApi";

type Errors = {
  name?: string;
  slug?: string;
  price?: string;
  categoryId?: string;
  images?: (string | undefined)[];
};

export function ProductFormModal({
  open,
  product,
  categories,
  onClose,
  onSaved,
}: {
  open: boolean;
  product: Product | null;
  categories: { id: string; name: string }[];
  onClose: () => void;
  onSaved: (saved: Product) => void;
}) {
  if (!open) return null;
  // Keyed, so opening it always starts from the record's saved values.
  return (
    <ProductForm key={product?.id ?? "new"} product={product} categories={categories} onClose={onClose} onSaved={onSaved} />
  );
}

function ProductForm({
  product,
  categories,
  onClose,
  onSaved,
}: {
  product: Product | null;
  categories: { id: string; name: string }[];
  onClose: () => void;
  onSaved: (saved: Product) => void;
}) {
  const [name, setName] = React.useState(product?.name ?? "");
  const [slug, setSlug] = React.useState(product?.slug ?? "");
  const [slugEdited, setSlugEdited] = React.useState(Boolean(product));
  const [price, setPrice] = React.useState(product ? String(product.price) : "");
  const [categoryId, setCategoryId] = React.useState(product?.category.id ?? "");
  const [shortDescription, setShortDescription] = React.useState(product?.shortDescription ?? "");
  const [description, setDescription] = React.useState(product?.description ?? "");
  const [isFeatured, setIsFeatured] = React.useState(product?.isFeatured ?? false);
  const [images, setImages] = React.useState<ImageDraft[]>(product?.images.map(toImageDraft) ?? []);
  const [metaTitle, setMetaTitle] = React.useState(product?.metaTitle ?? "");
  const [metaDescription, setMetaDescription] = React.useState(product?.metaDescription ?? "");
  const [errors, setErrors] = React.useState<Errors>({});
  const { run, pending } = useMutation();

  // A product in an archived category keeps showing it here until someone moves it.
  const categoryOptions =
    product && !categories.some((category) => category.id === product.category.id)
      ? [...categories, { id: product.category.id, name: `${product.category.name} (archived)` }]
      : categories;

  async function save(event: React.FormEvent) {
    event.preventDefault();

    const imageProblems = images.map(altTextProblem);
    const next: Errors = {};
    if (name.trim().length < 2) next.name = "Enter a product name.";
    if (!slug) next.slug = "Enter a URL.";
    if (price === "" || Number.isNaN(Number(price)) || Number(price) < 0) next.price = "Enter the price in rupees.";
    if (!categoryId) next.categoryId = "Choose a category.";
    if (imageProblems.some(Boolean)) next.images = imageProblems;
    setErrors(next);
    if (Object.values(next).some(Boolean)) return;

    const body = {
      name: name.trim(),
      slug,
      price: Number(price),
      categoryId,
      shortDescription: shortDescription.trim(),
      description: description.trim(),
      isFeatured,
      images: images.map(toImageInput),
      metaTitle: metaTitle.trim(),
      metaDescription: metaDescription.trim(),
    };

    const saved = await run(
      (token) => (product ? productsApi.update(token, product.id, body) : productsApi.create(token, body)),
      { successMessage: product ? "Product saved." : "Product created." },
    );
    if (saved) onSaved(saved);
  }

  return (
    <Modal
      open
      title={product ? "Edit product" : "New product"}
      onClose={onClose}
      className="max-w-3xl"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="product-form" disabled={pending}>
            {pending ? "Saving…" : "Save product"}
          </Button>
        </>
      }
    >
      <form id="product-form" onSubmit={save} className="flex flex-col gap-3">
        <FormField label="Name" htmlFor="name" error={errors.name} required>
          <Input
            value={name}
            maxLength={200}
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
          prefix="/products"
          isExisting={Boolean(product)}
          error={errors.slug}
        />

        <div className="grid gap-3 sm:grid-cols-2">
          <FormField label="Price (₹)" htmlFor="price" error={errors.price} required>
            <Input allow="decimal" decimals={2} value={price} onChange={(event) => setPrice(event.target.value)} />
          </FormField>
          <FormField label="Category" htmlFor="category" error={errors.categoryId} required>
            <Select value={categoryId} onChange={(event) => setCategoryId(event.target.value)}>
              <option value="">Choose a category</option>
              {categoryOptions.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </Select>
          </FormField>
        </div>

        <div className="flex flex-col gap-1.5">
          <p className="text-xs font-medium text-muted-foreground">Images</p>
          <ImagesField value={images} onChange={setImages} baseName={name} errors={errors.images} />
        </div>

        <FormField label="Short description" htmlFor="short-description" hint="One or two lines, shown on product cards.">
          <Textarea
            rows={2}
            value={shortDescription}
            maxLength={300}
            onChange={(event) => setShortDescription(event.target.value)}
            className="min-h-14"
          />
        </FormField>

        <FormField
          label="Description"
          htmlFor="description"
          hint="Markdown: **bold**, and start a line with - for a list. Put sizes and their prices here."
        >
          <Textarea rows={8} value={description} maxLength={20000} onChange={(event) => setDescription(event.target.value)} />
        </FormField>

        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={isFeatured}
            onChange={(event) => setIsFeatured(event.target.checked)}
            className="size-4 accent-primary"
          />
          Feature this product on the home page
        </label>

        <SeoFields
          metaTitle={metaTitle}
          metaDescription={metaDescription}
          onTitleChange={setMetaTitle}
          onDescriptionChange={setMetaDescription}
          path={`/products/${slug}`}
          fallbackTitle={`${name} | Madhav Solar`}
          fallbackDescription={`${name}. ${shortDescription}`}
        />
      </form>
    </Modal>
  );
}
