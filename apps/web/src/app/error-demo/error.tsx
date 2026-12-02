"use client";

import { useEffect } from "react";

export default function ErrorDemoBoundary({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error("Error demo boundary caught:", error);
  }, [error]);

  const message = error instanceof Error ? error.message : String(error);

  return (
    <div className="rounded border border-orange-300 bg-orange-50 p-4">
      <h2 className="mb-2 font-semibold text-lg text-orange-800">
        Something went wrong
      </h2>
      <p className="mb-4 text-orange-700 text-sm">{message}</p>
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => retry()}
          className="rounded bg-orange-600 px-4 py-2 text-white hover:bg-orange-700"
        >
          Try Again
        </button>
        <a
          href="/error-demo"
          className="rounded border border-orange-600 px-4 py-2 text-orange-700 hover:bg-orange-100"
        >
          Reload Page
        </a>
      </div>
    </div>
  );
}
