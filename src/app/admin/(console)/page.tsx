"use client";

import * as React from "react";
import Link from "next/link";
import {
  FileEditIcon,
  FolderTreeIcon,
  ImageOffIcon,
  ImagesIcon,
  NewspaperIcon,
  PackageIcon,
  type LucideIcon,
} from "lucide-react";
import { PageHeader } from "@/components/common/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api/client";
import { useApi } from "@/lib/hooks/use-api";

interface Overview {
  products: number;
  categories: number;
  posts: number;
  drafts: number;
  gallery: number;
  productsWithoutImage: number;
}

function Tile({ label, value, icon: Icon, href }: { label: string; value?: number; icon: LucideIcon; href: string }) {
  return (
    <Link
      href={href}
      className="flex items-center justify-between gap-3 rounded-lg border border-border bg-card p-4 transition-colors duration-(--duration-fast) hover:border-primary"
    >
      <div>
        <p className="text-sm text-muted-foreground">{label}</p>
        {value === undefined ? (
          <Skeleton className="mt-1 h-7 w-12" />
        ) : (
          <p className="tabular mt-0.5 text-2xl font-semibold">{value}</p>
        )}
      </div>
      <Icon className="size-5 text-muted-foreground" aria-hidden />
    </Link>
  );
}

export default function OverviewPage() {
  const fetcher = React.useCallback(
    (token: string) => apiFetch<Overview>("/admin/overview", { token }),
    [],
  );
  const { data } = useApi(fetcher);

  return (
    <div className="flex flex-col gap-5">
      <PageHeader title="Overview" />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <Tile label="Active products" value={data?.products} icon={PackageIcon} href="/admin/products" />
        <Tile label="Categories" value={data?.categories} icon={FolderTreeIcon} href="/admin/categories" />
        <Tile label="Published posts" value={data?.posts} icon={NewspaperIcon} href="/admin/blog" />
        <Tile label="Draft posts" value={data?.drafts} icon={FileEditIcon} href="/admin/blog" />
        <Tile label="Gallery photos" value={data?.gallery} icon={ImagesIcon} href="/admin/gallery" />
      </div>

      {data && data.productsWithoutImage > 0 ? (
        <div className="flex items-center gap-2.5 rounded-lg border border-warning/40 bg-sun-soft p-3 text-sm">
          <ImageOffIcon className="size-4 shrink-0 text-warning" aria-hidden />
          <span>
            {data.productsWithoutImage} {data.productsWithoutImage === 1 ? "product has" : "products have"} no image.
            Images with alt text help both sales and search rankings.
          </span>
        </div>
      ) : null}
    </div>
  );
}
