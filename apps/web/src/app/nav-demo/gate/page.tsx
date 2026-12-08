import { redirect } from "next/navigation";
import { Suspense } from "react";

const headingClassName =
  "scroll-mt-4 font-bold text-2xl text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background";

export default function GatePage({
  searchParams,
}: {
  searchParams: Promise<{ allowed?: string }>;
}) {
  return (
    <Suspense
      fallback={<p className="text-muted-foreground">Checking access...</p>}
    >
      <GateContent searchParams={searchParams} />
    </Suspense>
  );
}

async function GateContent({
  searchParams,
}: {
  searchParams: Promise<{ allowed?: string }>;
}) {
  const { allowed } = await searchParams;

  if (allowed !== "1") {
    redirect("/nav-demo");
  }

  return (
    <main className="max-w-2xl pb-8">
      <h1 className={`mb-4 ${headingClassName}`} tabIndex={-1}>
        Gate opened
      </h1>
      <p className="text-muted-foreground">
        This page rendered because the server allowed it. Without that flag,
        redirect() runs before this UI and replaces the gate in history. Use the
        sidebar to go back.
      </p>
    </main>
  );
}
