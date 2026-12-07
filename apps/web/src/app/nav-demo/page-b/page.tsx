const headingClassName =
  "scroll-mt-4 font-bold text-2xl text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background";

export default function PageB() {
  return (
    <main className="max-w-2xl pb-8">
      <h1 className={`mb-4 ${headingClassName}`} tabIndex={-1}>
        Page B
      </h1>
      <p className="text-muted-foreground">
        You navigated here via soft navigation. The sidebar stayed in place.
        Use it to continue.
      </p>
    </main>
  );
}
