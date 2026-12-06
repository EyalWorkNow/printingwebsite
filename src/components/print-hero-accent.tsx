import type { ReactNode } from "react";

export function PrintHeroAccent({ children }: { children: ReactNode }) {
  return (
    <span className="bg-gradient-to-l from-[#b23d8a] via-[#9a6200] to-[#3f7020] bg-clip-text text-transparent dark:from-[#dd7bbb] dark:via-[#d79f1e] dark:to-[#5a922c]">
      {children}
    </span>
  );
}
