"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  // Until the theme is resolved on the client, show a stable placeholder so the
  // server and client markup match (next-themes `resolvedTheme` differs pre-hydration).
  const icon = !mounted ? (
    <Sun className="size-4" />
  ) : resolvedTheme === "dark" ? (
    <Sun className="size-4" />
  ) : (
    <Moon className="size-4" />
  );

  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label="Toggle theme"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
    >
      {icon}
    </Button>
  );
}
