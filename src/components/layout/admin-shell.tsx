"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ExternalLinkIcon,
  FolderTreeIcon,
  ImagesIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  MenuIcon,
  NewspaperIcon,
  PackageIcon,
  Share2Icon,
  UserCogIcon,
  XIcon,
} from "lucide-react";
import { Logo } from "@/components/marketing/logo";
import { Button } from "@/components/ui/button";
import { logout } from "@/features/auth/authSlice";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { label: "Overview", href: "/admin", icon: LayoutDashboardIcon },
  { label: "Products", href: "/admin/products", icon: PackageIcon },
  { label: "Categories", href: "/admin/categories", icon: FolderTreeIcon },
  { label: "Blog", href: "/admin/blog", icon: NewspaperIcon },
  { label: "Gallery", href: "/admin/gallery", icon: ImagesIcon },
  { label: "Social media", href: "/admin/social", icon: Share2Icon },
  { label: "Account", href: "/admin/account", icon: UserCogIcon },
];

function isActive(pathname: string, href: string) {
  return href === "/admin" ? pathname === href : pathname.startsWith(href);
}

function SidebarPanel({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-col gap-1 p-3">
      <Link href="/admin" onClick={onNavigate} className="mb-4 block px-2 pt-1">
        <Logo className="h-10 w-auto" />
      </Link>
      <nav aria-label="Admin" className="flex flex-col gap-0.5">
        {NAV_ITEMS.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium transition-colors duration-(--duration-fast) ease-(--ease-standard)",
                active
                  ? "bg-accent text-accent-foreground"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground",
              )}
            >
              <item.icon className="size-4 shrink-0" aria-hidden />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <a
        href="/"
        target="_blank"
        rel="noopener"
        className="mt-auto flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
      >
        <ExternalLinkIcon className="size-4 shrink-0" aria-hidden />
        View website
      </a>
    </div>
  );
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const dispatch = useAppDispatch();
  const admin = useAppSelector((state) => state.auth.admin);
  const [drawerOnPath, setDrawerOnPath] = React.useState<string | null>(null);
  // Tied to the path it was opened on, so navigating closes it by itself.
  const drawerOpen = drawerOnPath === pathname;

  function signOut() {
    void dispatch(logout());
    router.replace("/admin/login");
  }

  return (
    <div className="flex min-h-dvh bg-muted">
      <aside className="sticky top-0 hidden h-dvh w-56 shrink-0 border-r border-border bg-card lg:block">
        <SidebarPanel />
      </aside>

      {drawerOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 animate-[fade-in_var(--motion-fast)_var(--ease-out-soft)] bg-black/50"
            onClick={() => setDrawerOnPath(null)}
            aria-hidden
          />
          <aside className="absolute inset-y-0 left-0 w-64 animate-[drawer-in_var(--motion-base)_var(--ease-out-soft)] bg-card">
            <SidebarPanel onNavigate={() => setDrawerOnPath(null)} />
          </aside>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-border bg-card px-4">
          <Button
            variant="outline"
            size="icon"
            className="lg:hidden"
            aria-label="Open menu"
            onClick={() => setDrawerOnPath(pathname)}
          >
            {drawerOpen ? <XIcon /> : <MenuIcon />}
          </Button>
          <span className="hidden lg:block" />
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-muted-foreground sm:block">{admin?.name}</span>
            <Button variant="outline" onClick={signOut}>
              <LogOutIcon />
              Sign out
            </Button>
          </div>
        </header>
        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
