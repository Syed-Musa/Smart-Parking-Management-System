import { useMemo } from "react";
import { useTheme } from "@/providers/ThemeProvider";

export function useChartTheme() {
  const { theme } = useTheme();

  return useMemo(
    () => ({
      isDark: theme === "dark",
      grid: theme === "dark" ? "oklch(0.32 0.04 260 / 0.5)" : "oklch(0.88 0.02 255 / 0.8)",
      axis: theme === "dark" ? "oklch(0.68 0.03 260)" : "oklch(0.48 0.03 260)",
      tooltipBg: theme === "dark" ? "oklch(0.18 0.03 260)" : "oklch(1 0 0)",
      tooltipBorder: theme === "dark" ? "oklch(0.32 0.04 260)" : "oklch(0.88 0.02 255)",
      primary: theme === "dark" ? "oklch(0.68 0.17 255)" : "oklch(0.52 0.19 255)",
      accent: theme === "dark" ? "oklch(0.72 0.14 195)" : "oklch(0.62 0.2 195)",
      muted: theme === "dark" ? "oklch(0.55 0.2 25)" : "oklch(0.55 0.22 25)",
      success: theme === "dark" ? "oklch(0.72 0.17 155)" : "oklch(0.55 0.15 155)",
    }),
    [theme]
  );
}
