import Link from "next/link";
import { ChevronRightIcon } from "lucide-react";

import { JsonLd } from "@/components/common/json-ld";
import { breadcrumbSchema } from "@/lib/seo";
import { cn } from "@/lib/utils";

export interface Crumb {
  name: string;
  path: string;
}

/** The trail visitors see and the structured data search results show are one list. */
export function Breadcrumbs({
  crumbs,
  tone = "light",
  className,
}: {
  crumbs: Crumb[];
  tone?: "light" | "dark";
  className?: string;
}) {
  const trail = [{ name: "Home", path: "/" }, ...crumbs];

  return (
    <>
      <nav aria-label="Breadcrumb" className={className}>
        <ol
          className={cn(
            "flex flex-wrap items-center gap-1 text-sm",
            tone === "dark" ? "text-on-ink-muted" : "text-muted-foreground",
          )}
        >
          {trail.map((crumb, index) => {
            const isLast = index === trail.length - 1;
            return (
              <li key={crumb.path} className="flex items-center gap-1">
                {index > 0 ? <ChevronRightIcon className="size-3.5 opacity-60" aria-hidden /> : null}
                {isLast ? (
                  <span aria-current="page" className={cn("line-clamp-1 font-medium", tone === "dark" ? "text-on-ink" : "text-foreground")}>
                    {crumb.name}
                  </span>
                ) : (
                  <Link
                    href={crumb.path}
                    className={cn("transition-colors", tone === "dark" ? "hover:text-brand" : "hover:text-primary")}
                  >
                    {crumb.name}
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
      <JsonLd schema={breadcrumbSchema(trail)} />
    </>
  );
}
