"use client";

import { useRouter } from "next/navigation";

const actionClassName =
  "rounded-md border border-border px-3 py-2 font-medium text-foreground text-sm hover:bg-white/6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function RouterActions() {
  const router = useRouter();

  return (
    <div className="mt-4 flex flex-wrap gap-3">
      <button
        className={actionClassName}
        onClick={() => router.push("/nav-demo/page-a")}
        type="button"
      >
        router.push()
      </button>
      <button
        className={actionClassName}
        onClick={() => router.back()}
        type="button"
      >
        router.back()
      </button>
      <button
        className={actionClassName}
        onClick={() => router.replace("/nav-demo/page-b")}
        type="button"
      >
        router.replace()
      </button>
    </div>
  );
}
