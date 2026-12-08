"use client";

export default function ErrorBoundary({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  const message = error instanceof Error ? error.message : String(error);

  return (
    <div className="rounded border border-white bg-black p-4 text-white">
      <h2 className="mb-2 font-semibold text-lg text-white">
        Something went wrong
      </h2>
      <p className="mb-4 text-sm text-white">{message}</p>
      <button
        type="button"
        onClick={() => retry()}
        className="rounded border border-white bg-black px-4 py-2 text-white hover:bg-white/10"
      >
        Try again
      </button>
    </div>
  );
}
