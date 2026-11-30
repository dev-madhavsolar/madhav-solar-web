"use client";

import * as React from "react";
import { ImagesIcon, PlusIcon } from "lucide-react";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { EmptyState } from "@/components/common/empty-state";
import { FormField } from "@/components/common/form-field";
import { PageHeader } from "@/components/common/page-header";
import { RecordActions } from "@/components/common/record-actions";
import { StatusPill } from "@/components/common/status-pill";
import { TablePagination } from "@/components/common/table-pagination";
import { TableToolbar } from "@/components/common/table-toolbar";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Skeleton } from "@/components/ui/skeleton";
import { galleryApi } from "@/features/gallery/galleryApi";
import { ImageField } from "@/features/media/image-field";
import { altTextProblem, toImageDraft, toImageInput, type ImageDraft } from "@/features/media/mediaApi";
import { ShareModal } from "@/features/social/share-modal";
import { useSocialShare } from "@/features/social/use-social-share";
import { toIsActiveParam, type ActiveFilter, type GalleryItem } from "@/lib/api/types";
import { useApi } from "@/lib/hooks/use-api";
import { useDebounced } from "@/lib/hooks/use-debounced";
import { useMutation } from "@/lib/hooks/use-mutation";

/** A grid, not a table: a row of photos shows more at a time than a row of text. */
const GRID_PAGE_SIZE = 20;

export default function GalleryAdminPage() {
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(GRID_PAGE_SIZE);
  const [search, setSearch] = React.useState("");
  const [filter, setFilter] = React.useState<ActiveFilter>("active");
  const debounced = useDebounced(search);

  const fetcher = React.useCallback(
    (token: string) => galleryApi.list(token, { page, pageSize, search: debounced, isActive: toIsActiveParam(filter) }),
    [page, pageSize, debounced, filter],
  );
  const { data, loading, reload } = useApi(fetcher);

  const albumsFetcher = React.useCallback((token: string) => galleryApi.albums(token), []);
  const { data: albums, reload: reloadAlbums } = useApi(albumsFetcher);

  const [editing, setEditing] = React.useState<GalleryItem | null>(null);
  const [formOpen, setFormOpen] = React.useState(false);
  const [confirming, setConfirming] = React.useState<{ item: GalleryItem; action: "archive" | "restore" } | null>(null);
  const { run, pending } = useMutation();
  const social = useSocialShare();

  async function confirmAction() {
    if (!confirming) return;
    const { item, action } = confirming;
    const done = await run(
      (token) => (action === "archive" ? galleryApi.archive(token, item.id) : galleryApi.restore(token, item.id)),
      { successMessage: action === "archive" ? "Photo archived." : "Photo restored." },
    );
    setConfirming(null);
    if (done) reload();
  }

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="Gallery"
        actions={
          <Button
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            <PlusIcon />
            Add photo
          </Button>
        }
      />

      <div className="rounded-lg border border-border bg-card">
        <TableToolbar
          search={search}
          onSearchChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          filter={filter}
          onFilterChange={(value) => {
            setFilter(value);
            setPage(1);
          }}
          placeholder="Search by title or album…"
        />

        {loading && !data ? (
          <div className="grid gap-3 p-3 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 8 }, (_, index) => (
              <Skeleton key={index} className="aspect-4/3 w-full" />
            ))}
          </div>
        ) : data?.data.length ? (
          <ul className="grid gap-3 p-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {data.data.map((item) => (
              <li key={item.id} className="flex flex-col overflow-hidden rounded-md border border-border">
                {/* eslint-disable-next-line @next/next/no-img-element -- an admin thumbnail */}
                <img src={item.image.url} alt="" className="aspect-4/3 w-full bg-muted object-cover" />
                <div className="flex flex-1 flex-col gap-1 p-2.5">
                  <p className="line-clamp-1 text-sm font-medium">{item.title}</p>
                  <p className="line-clamp-1 text-xs text-muted-foreground">{item.album ?? "No album"}</p>
                  <div className="mt-1 flex items-center justify-between gap-2">
                    <StatusPill isActive={item.isActive} />
                    <RecordActions
                      isActive={item.isActive}
                      onShare={() => social.share({ contentType: "GALLERY_ITEM", contentId: item.id })}
                      onEdit={() => {
                        setEditing(item);
                        setFormOpen(true);
                      }}
                      onArchive={() => setConfirming({ item, action: "archive" })}
                      onRestore={() => setConfirming({ item, action: "restore" })}
                    />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState icon={ImagesIcon} title="No photos found" />
        )}

        {data ? (
          <TablePagination
            page={page}
            pageSize={pageSize}
            total={data.total}
            onPageChange={setPage}
            onPageSizeChange={(size) => {
              setPageSize(size);
              setPage(1);
            }}
          />
        ) : null}
      </div>

      {formOpen ? (
        <GalleryForm
          key={editing?.id ?? "new"}
          item={editing}
          albums={albums ?? []}
          onClose={() => setFormOpen(false)}
          onSaved={(saved) => {
            setFormOpen(false);
            reload();
            reloadAlbums();
            if (!editing) social.offer({ contentType: "GALLERY_ITEM", contentId: saved.id });
          }}
        />
      ) : null}

      <ShareModal target={social.target} onClose={social.close} />

      <ConfirmDialog
        open={Boolean(confirming)}
        tone={confirming?.action === "archive" ? "danger" : "primary"}
        title={confirming?.action === "archive" ? "Archive this photo?" : "Restore this photo?"}
        description={
          confirming?.action === "archive"
            ? `"${confirming.item.title}" leaves the website. You can restore it later.`
            : `"${confirming?.item.title}" returns to the website.`
        }
        confirmLabel={confirming?.action === "archive" ? "Archive photo" : "Restore photo"}
        busy={pending}
        onConfirm={() => void confirmAction()}
        onCancel={() => setConfirming(null)}
      />
    </div>
  );
}

function GalleryForm({
  item,
  albums,
  onClose,
  onSaved,
}: {
  item: GalleryItem | null;
  albums: string[];
  onClose: () => void;
  onSaved: (saved: GalleryItem) => void;
}) {
  const [title, setTitle] = React.useState(item?.title ?? "");
  const [caption, setCaption] = React.useState(item?.caption ?? "");
  const [album, setAlbum] = React.useState(item?.album ?? "");
  const [position, setPosition] = React.useState(String(item?.position ?? 0));
  const [image, setImage] = React.useState<ImageDraft | null>(item ? toImageDraft(item.image) : null);
  const [errors, setErrors] = React.useState<{ title?: string; image?: string }>({});
  const { run, pending } = useMutation();

  async function save(event: React.FormEvent) {
    event.preventDefault();

    const next: typeof errors = {};
    if (title.trim().length < 2) next.title = "Enter a title.";
    next.image = image ? altTextProblem(image) : "Upload a photo.";
    setErrors(next);
    if (Object.values(next).some(Boolean) || !image) return;

    const body = {
      title: title.trim(),
      caption: caption.trim(),
      album: album.trim(),
      image: toImageInput(image),
      position: Number(position) || 0,
    };

    const saved = await run(
      (token) => (item ? galleryApi.update(token, item.id, body) : galleryApi.create(token, body)),
      { successMessage: item ? "Photo saved." : "Photo added." },
    );
    if (saved) onSaved(saved);
  }

  return (
    <Modal
      open
      title={item ? "Edit photo" : "Add photo"}
      onClose={onClose}
      className="max-w-xl"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="gallery-form" disabled={pending}>
            {pending ? "Saving…" : "Save photo"}
          </Button>
        </>
      }
    >
      <form id="gallery-form" onSubmit={save} className="flex flex-col gap-3">
        <div className="flex flex-col gap-1.5">
          <p className="text-xs font-medium text-muted-foreground">
            Photo <span className="text-destructive">*</span>
          </p>
          <ImageField value={image} onChange={setImage} baseName={title} idPrefix="gallery" label="Upload photo" />
          {errors.image ? <p className="text-xs text-destructive">{errors.image}</p> : null}
        </div>

        <FormField label="Title" htmlFor="title" error={errors.title} required>
          <Input value={title} maxLength={150} onChange={(event) => setTitle(event.target.value)} />
        </FormField>

        <FormField label="Caption" htmlFor="caption">
          <Textarea rows={2} value={caption} maxLength={500} onChange={(event) => setCaption(event.target.value)} className="min-h-14" />
        </FormField>

        <div className="grid gap-3 sm:grid-cols-[1fr_8rem]">
          <FormField label="Album" htmlFor="album" hint="Groups photos under a tab on the gallery page.">
            <Input list="gallery-albums" value={album} maxLength={60} onChange={(event) => setAlbum(event.target.value)} />
          </FormField>
          <FormField label="Display order" htmlFor="position" hint="Lower shows first.">
            <Input allow="digits" value={position} maxLength={4} onChange={(event) => setPosition(event.target.value)} />
          </FormField>
        </div>
        <datalist id="gallery-albums">
          {albums.map((name) => (
            <option key={name} value={name} />
          ))}
        </datalist>
      </form>
    </Modal>
  );
}
