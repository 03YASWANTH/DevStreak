"use client";

import { Moon, Sun} from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const toggleTheme = () => {
    if (resolvedTheme === "light") {
      setTheme("dark");
    } else {
      setTheme("light");
    }
  };

  const getIcon = () => {
    if (!mounted) {
      return <span className="inline-block h-4 w-4 rounded-sm bg-foreground/20" />;
    }
    return resolvedTheme === "dark" ? (
      <Moon className="h-4 w-4" />
    ) : (
      <Sun className="h-4 w-4" />
    );
  };


  return (
    <button
      onClick={toggleTheme}
      className={`flex items-center justify-center w-9 h-9 p-0 hover:rounded-md` }
    >
      {getIcon()}
    </button>
  );
}
