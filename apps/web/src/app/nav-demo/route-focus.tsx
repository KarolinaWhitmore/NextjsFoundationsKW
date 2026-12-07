"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

export function RouteFocus({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const containerRef = useRef<HTMLDivElement>(null);
  const previousPath = useRef(pathname);

  useEffect(() => {
    if (previousPath.current === pathname) {
      return;
    }

    previousPath.current = pathname;
    const heading = containerRef.current?.querySelector("h1");

    if (!(heading instanceof HTMLElement)) {
      return;
    }

    if (!heading.hasAttribute("tabindex")) {
      heading.tabIndex = -1;
    }

    heading.focus();
  }, [pathname]);

  return <div ref={containerRef}>{children}</div>;
}
