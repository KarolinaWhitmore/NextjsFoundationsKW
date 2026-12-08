import { Suspense } from "react";

export default function DocsPage(props: {
  params: Promise<{ slug: string[] }>;
}) {
  return (
    <Suspense fallback={<p className="p-8">Loading documentation...</p>}>
      <DocsContent params={props.params} />
    </Suspense>
  );
}

async function DocsContent({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const resolved = await params;

  // params.slug is an array of path segments
  const path = resolved.slug.join("/");

  return (
    <div className="p-8">
      <h1 className="mb-4 font-bold text-2xl">Documentation</h1>
      <p className="mb-2">Full path: /docs/{path}</p>
      <p className="mb-4">Segments: {resolved.slug.length}</p>
      <ul className="list-disc pl-6">
        {resolved.slug.map((segment, i) => {
          const path = resolved.slug.slice(0, i + 1).join("/");

          return (
            <li key={path}>
              Segment {i}: {segment}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
