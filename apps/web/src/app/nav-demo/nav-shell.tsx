"use client";

import { cn } from "@repo/ui/lib/utils";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { type ReactNode, type Ref, useEffect, useRef, useState } from "react";

const icon = "text-[#0D17D5]";
const line = "border-border";
const panel = "bg-background text-foreground";

function Mark() {
  return (
    <svg
      aria-hidden="true"
      className={cn("size-5 shrink-0", icon)}
      fill="currentColor"
      viewBox="0 0 24 24"
    >
      <path d="M3 11.2 20.5 4.2 13.8 21l-2.4-7.4L3 11.2Z" />
    </svg>
  );
}

function MenuIcon() {
  return (
    <svg
      aria-hidden="true"
      className="size-5"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeWidth="1.75"
      viewBox="0 0 24 24"
    >
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      aria-hidden="true"
      className="size-5"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeWidth="1.75"
      viewBox="0 0 24 24"
    >
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

function RowIcon({ children }: { children: ReactNode }) {
  return (
    <svg
      aria-hidden="true"
      className={cn("size-5 shrink-0", icon)}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.75"
      viewBox="0 0 24 24"
    >
      {children}
    </svg>
  );
}

function GroupLabel({ children }: { children: ReactNode }) {
  return (
    <p className="px-4 pt-5 pb-2 font-medium text-[11px] text-muted-foreground uppercase tracking-[0.14em]">
      {children}
    </p>
  );
}

function rowClassName(active = false) {
  return cn(
    "flex w-full items-center gap-3 border-b px-4 py-3.5 text-left font-medium text-[15px] text-foreground transition-colors hover:bg-white/4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
    line,
    active && "bg-white/6"
  );
}

function DemoNav({
  onNavigate,
  onClose,
  closeRef,
}: {
  onNavigate?: () => void;
  onClose?: () => void;
  closeRef?: Ref<HTMLButtonElement>;
}) {
  const pathname = usePathname();
  const active = (href: string) => pathname === href;

  return (
    <nav aria-label="Demo" className="flex flex-col">
      <div className={cn("flex items-center gap-3 border-b px-4 py-4", line)}>
        <Mark />
        <span className="font-semibold text-lg tracking-tight">Navigation</span>
        {onClose ? (
          <button
            aria-label="Close navigation"
            className="ml-auto rounded-md p-1 text-foreground hover:bg-white/6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            onClick={onClose}
            ref={closeRef}
            type="button"
          >
            <CloseIcon />
          </button>
        ) : null}
      </div>

      <GroupLabel>Pages</GroupLabel>
      <Link
        className={rowClassName(active("/nav-demo"))}
        href="/nav-demo"
        onClick={onNavigate}
      >
        <RowIcon>
          <path d="M10 19 3 12l7-7" />
          <path d="M3 12h18" />
        </RowIcon>
        Back to Demo
      </Link>
      <Link
        className={rowClassName(active("/nav-demo/page-a"))}
        href="/nav-demo/page-a"
        onClick={onNavigate}
      >
        <RowIcon>
          <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z" />
          <path d="M14 3v5h5" />
        </RowIcon>
        Go to Page A
      </Link>
      <Link
        className={rowClassName(active("/nav-demo/page-b"))}
        href="/nav-demo/page-b"
        onClick={onNavigate}
      >
        <RowIcon>
          <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z" />
          <path d="M14 3v5h5M9 13h6M9 17h4" />
        </RowIcon>
        Go to Page B
      </Link>
      <Link
        className={rowClassName(active("/nav-demo/gate"))}
        href="/nav-demo/gate?allowed=1"
        onClick={onNavigate}
      >
        <RowIcon>
          <path d="M4 21V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v16" />
          <path d="M9 21v-6h6v6M10 11h.01" />
        </RowIcon>
        Gate
      </Link>
    </nav>
  );
}

export function NavShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const previousPath = useRef(pathname);

  useEffect(() => {
    if (previousPath.current === pathname) {
      return;
    }

    previousPath.current = pathname;
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) {
      return;
    }

    closeRef.current?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="-my-8 ml-[calc(50%-50vw)] flex min-h-screen w-screen">
      <aside
        className={cn(
          "sticky top-0 hidden h-screen w-80 shrink-0 overflow-y-auto border-r md:block",
          panel,
          line
        )}
      >
        <DemoNav />
      </aside>

      <div className="min-w-0 flex-1 px-6 py-8 md:px-10">
        <div className="mb-6 md:hidden">
          <button
            aria-controls="nav-demo-menu"
            aria-expanded={open}
            className="inline-flex items-center gap-3 rounded-2xl border border-border bg-background px-4 py-3 text-foreground shadow-lg"
            onClick={() => setOpen(true)}
            type="button"
          >
            <MenuIcon />
            <Mark />
            <span className="font-semibold tracking-tight">Navigation</span>
          </button>
        </div>
        {children}
      </div>

      {open ? (
        <div className="md:hidden">
          <button
            aria-label="Close navigation"
            className="fixed inset-0 z-40 bg-black/60"
            onClick={() => setOpen(false)}
            type="button"
          />
          <aside
            className={cn(
              "fixed inset-y-0 left-0 z-50 w-80 max-w-[85vw] overflow-y-auto border-r",
              panel,
              line
            )}
            id="nav-demo-menu"
          >
            <DemoNav
              closeRef={closeRef}
              onClose={() => setOpen(false)}
              onNavigate={() => setOpen(false)}
            />
          </aside>
        </div>
      ) : null}
    </div>
  );
}
