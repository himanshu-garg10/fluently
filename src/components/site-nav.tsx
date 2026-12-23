"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Settings, Mic, MessageCircle, Dumbbell, Theater, BarChart3 } from "lucide-react";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/theme-toggle";
import { BrandMark } from "@/components/primitives";

const LINKS = [
  { href: "/practice", label: "Practice", icon: Mic },
  { href: "/ai-speak", label: "AI Speak", icon: MessageCircle },
  { href: "/techniques", label: "Techniques", icon: Dumbbell },
  { href: "/scenarios", label: "Scenarios", icon: Theater },
  { href: "/progress", label: "Progress", icon: BarChart3 },
];

export function SiteNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  // close the mobile menu on route change
  useEffect(() => setOpen(false), [pathname]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <BrandMark />

        {/* Desktop links */}
        <nav className="hidden items-center gap-0.5 md:flex">
          {LINKS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "press rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
                isActive(href) && "bg-accent text-foreground",
              )}
            >
              {label}
            </Link>
          ))}
          <Link
            href="/settings"
            aria-label="Settings"
            className={cn(
              "press ml-1 rounded-md p-2 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
              isActive("/settings") && "bg-accent text-foreground",
            )}
          >
            <Settings className="size-4" />
          </Link>
          <ThemeToggle />
        </nav>

        {/* Mobile controls */}
        <div className="flex items-center gap-1 md:hidden">
          <Link
            href="/settings"
            aria-label="Settings"
            className="rounded-md p-2 text-muted-foreground"
          >
            <Settings className="size-5" />
          </Link>
          <button
            className="press rounded-md p-2 text-muted-foreground"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu panel */}
      {open && (
        <div className="border-t border-border/70 bg-background/95 backdrop-blur-md md:hidden">
          <nav className="mx-auto flex max-w-6xl flex-col gap-0.5 px-4 py-3">
            {LINKS.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className={cn(
                  "press flex items-center gap-3 rounded-lg px-3 py-3 text-[15px] font-medium text-muted-foreground",
                  isActive(href) && "bg-accent text-foreground",
                )}
              >
                <Icon className="size-5" />
                {label}
              </Link>
            ))}
            <div className="mt-1 flex items-center justify-between px-3 py-1">
              <span className="text-xs uppercase tracking-wide text-muted-foreground">
                Appearance
              </span>
              <ThemeToggle />
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
