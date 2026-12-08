import { Suspense } from "react";

export default function ShopPage(props: {
  params: Promise<{ slug?: string[] }>;
}) {
  return (
    <Suspense fallback={<p className="p-8">Loading shop...</p>}>
      <ShopContent params={props.params} />
    </Suspense>
  );
}

async function ShopContent({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}) {
  const resolved = await params;

  // params.slug is undefined when no segments present
  const categories = resolved.slug || [];
  const isRoot = categories.length === 0;

  return (
    <div className="p-8">
      <h1 className="mb-4 font-bold text-2xl">
        {isRoot ? "All Products" : "Filtered Products"}
      </h1>
      {isRoot ? (
        <p>Showing all categories</p>
      ) : (
        <div>
          <p className="mb-2">Category path: /{categories.join("/")}</p>
          <p className="mb-4">Depth: {categories.length}</p>
          <ul className="list-disc pl-6">
            {categories.map((category, i) => {
              const path = categories.slice(0, i + 1).join("/");

              return (
                <li key={path}>
                  Level {i + 1}: {category}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
