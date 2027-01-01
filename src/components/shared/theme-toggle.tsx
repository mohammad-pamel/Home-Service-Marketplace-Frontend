"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";

export default function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();

  const handleToggle = () => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  };

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      onClick={handleToggle}
      aria-label="Toggle theme"
      title="Toggle theme"
      className="size-10 rounded-md text-foreground hover:bg-muted"
    >
      <Sun className="size-5 hidden dark:block" aria-hidden="true" />
      <Moon className="size-5 block dark:hidden" aria-hidden="true" />
    </Button>
  );
}
