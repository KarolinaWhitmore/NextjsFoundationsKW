import Link from "next/link";
import { redirectToPageB } from "./actions";
import { RouterActions } from "./router-actions";

const headingClassName =
  "scroll-mt-4 font-bold text-3xl text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background";

const actionClassName =
  "inline-flex rounded-md border border-border px-3 py-2 font-medium text-foreground text-sm hover:bg-white/6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export default function NavDemoPage() {
  return (
    <main className="max-w-2xl pb-8">
      <h1 className={`mb-6 ${headingClassName}`} tabIndex={-1}>
        Navigation Demo
      </h1>

      <div className="space-y-6">
        <section className="rounded-lg border border-border bg-card p-4 text-card-foreground">
          <h2 className="mb-4 font-semibold text-xl">
            Soft Navigation with Link
          </h2>
          <p className="text-muted-foreground">
            The sidebar links Go to Page A and Go to Page B use next/link. The
            page does not fully reload, and the sidebar stays mounted.
          </p>
        </section>

        <section className="rounded-lg border border-border bg-card p-4 text-card-foreground">
          <h2 className="mb-4 font-semibold text-xl">
            Hard Navigation (Avoid)
          </h2>
          <p className="text-muted-foreground">
            Hard nav to Page A is a plain anchor. The browser refresh indicator
            appears, and the page loads from scratch.
          </p>
          <a className={`mt-4 ${actionClassName}`} href="/nav-demo/page-a">
            Hard nav to Page A
          </a>
        </section>

        <section className="rounded-lg border border-border bg-card p-4 text-card-foreground">
          <h2 className="mb-4 font-semibold text-xl">
            Programmatic Navigation
          </h2>
          <p className="text-muted-foreground">
            These buttons call useRouter. push adds a history entry. replace
            swaps the current entry, so Back skips this page.
          </p>
          <RouterActions />
        </section>

        <section className="rounded-lg border border-border bg-card p-4 text-card-foreground">
          <h2 className="mb-4 font-semibold text-xl">State Preservation</h2>
          <p className="text-muted-foreground">
            Open Page A from the sidebar, then use the browser Back button. The
            sidebar stays mounted. Hard nav to Page A loads a new document.
          </p>
        </section>

        <section className="rounded-lg border border-border bg-card p-4 text-card-foreground">
          <h2 className="mb-4 font-semibold text-xl">
            Server Navigation with redirect()
          </h2>
          <p className="text-muted-foreground">
            A Server Action redirect adds a history entry. A redirect while the
            page renders replaces the current entry, so Back does not return to
            the blocked gate.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <form action={redirectToPageB}>
              <button className={actionClassName} type="submit">
                redirect() after submit
              </button>
            </form>
            <Link className={actionClassName} href="/nav-demo/gate">
              Server redirect (blocked)
            </Link>
          </div>
        </section>
      </div>

      <div className="mt-8 rounded-lg bg-muted p-4 text-foreground">
        <h3 className="mb-2 font-semibold">Key Concepts</h3>
        <ul className="list-inside list-disc space-y-1 text-muted-foreground text-sm">
          <li>
            <strong className="text-foreground">Soft navigation:</strong>{" "}
            Client-side transitions, preserves layout state
          </li>
          <li>
            <strong className="text-foreground">Hard navigation:</strong> Full
            page reload, clears state
          </li>
          <li>
            <strong className="text-foreground">Link component:</strong>{" "}
            Declarative soft navigation
          </li>
          <li>
            <strong className="text-foreground">useRouter:</strong> Programmatic
            client-side navigation
          </li>
          <li>
            <strong className="text-foreground">redirect():</strong> Server-side
            navigation from a Server Component or Server Action
          </li>
        </ul>
      </div>
    </main>
  );
}
