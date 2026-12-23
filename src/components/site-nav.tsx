"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Settings } from "lucide-react";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/theme-toggle";
import { BrandMark } from "@/components/primitives";

/* Max four primary links. Scenarios stays reachable from the home page,
   the footer and the mobile action bar — it is a feature, not an entry point. */
const LINKS = [
  { href: "/practice", label: "Practice" },
  { href: "/ai-speak", label: "AI Speak" },
  { href: "/techniques", label: "Techniques" },
  { href: "/progress", label: "Progress" },
];

export function SiteNav() {
  const pathname = usePathname();

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <BrandMark />

        <nav className="hidden items-center gap-0.5 sm:flex" aria-label="Primary">
          {LINKS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              aria-current={isActive(href) ? "page" : undefined}
              className={cn(
                "press rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
                isActive(href) &&
                  "bg-accent font-semibold text-foreground underline decoration-primary decoration-2 underline-offset-4",
              )}
            >
              {label}
            </Link>
          ))}
          <Link
            href="/settings"
            aria-label="Settings"
            aria-current={isActive("/settings") ? "page" : undefined}
            className={cn(
              "press ml-1 rounded-md p-2 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
              isActive("/settings") && "bg-accent text-foreground",
            )}
          >
            <Settings className="size-4" />
          </Link>
          <ThemeToggle />
        </nav>

        {/* Mobile: brand + settings + theme. The bottom action bar owns the
            main destinations, so there is no hamburger here. */}
        <div className="flex items-center gap-1 sm:hidden">
          <Link
            href="/settings"
            aria-label="Settings"
            className="rounded-md p-2 text-muted-foreground"
          >
            <Settings className="size-5" />
          </Link>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
