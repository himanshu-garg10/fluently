"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Mic, MessageCircle, Dumbbell, Theater, BarChart3 } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Sticky bottom bar, mobile only. The two main actions (Practice, AI Speak)
 * are the big thumb targets; the secondary pages sit as smaller text links
 * so nothing the user is doing gets hidden under a control.
 */
const SECONDARY = [
  { href: "/techniques", label: "Techniques", icon: Dumbbell },
  { href: "/scenarios", label: "Scenarios", icon: Theater },
  { href: "/progress", label: "Progress", icon: BarChart3 },
];

export function MobileActions() {
  const pathname = usePathname();
  const active = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <nav
      aria-label="Main actions"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border/70 bg-background/95 backdrop-blur-md sm:hidden"
    >
      <div className="mx-auto flex max-w-md items-stretch justify-around gap-1 px-3 pb-[max(env(safe-area-inset-bottom),0.5rem)] pt-2">
        <PrimaryAction href="/practice" icon={Mic} label="Practice" active={active("/practice")} />
        <div className="flex flex-1 flex-col items-center justify-center gap-1.5">
          <div className="flex w-full justify-around">
            {SECONDARY.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex flex-col items-center gap-0.5 rounded-lg px-2 py-1 text-[10px] font-medium text-muted-foreground transition-colors",
                  active(href) && "text-foreground",
                )}
              >
                <Icon className="size-4" />
                {label}
              </Link>
            ))}
          </div>
        </div>
        <PrimaryAction
          href="/ai-speak"
          icon={MessageCircle}
          label="AI Speak"
          active={active("/ai-speak")}
          secondary
        />
      </div>
    </nav>
  );
}

function PrimaryAction({
  href,
  icon: Icon,
  label,
  active,
  secondary,
}: {
  href: string;
  icon: typeof Mic;
  label: string;
  active: boolean;
  secondary?: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "press flex flex-1 flex-col items-center justify-center gap-1 rounded-xl py-2 text-[11px] font-semibold transition-colors",
        active ? "text-foreground" : "text-muted-foreground",
      )}
    >
      <span
        className={cn(
          "flex size-11 items-center justify-center rounded-full transition-colors",
          active ? "bg-primary text-primary-foreground" : "bg-muted text-foreground",
          secondary && !active && "ring-1 ring-inset ring-border",
        )}
      >
        <Icon className="size-5" />
      </span>
      {label}
    </Link>
  );
}
