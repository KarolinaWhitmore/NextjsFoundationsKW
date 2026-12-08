import Link from "next/link";
import { getProducts } from "@/lib/products";

export default async function ProductsPage() {
  const products = await getProducts();

  return (
    <main className="mx-auto max-w-3xl">
      <header className="mb-8">
        <h1 className="font-bold text-3xl">Product catalog</h1>
        <p className="mt-2 text-muted-foreground">
          Shared product data is cached. Open a product to edit it and refresh
          the cache.
        </p>
      </header>

      <ul className="space-y-4">
        {products.map((product) => (
          <li key={product.id} className="rounded-lg border p-4">
            <Link
              className="font-semibold hover:underline"
              href={`/products/${product.id}`}
            >
              {product.name}
            </Link>
            <p className="mt-1 text-muted-foreground text-sm">
              ${product.price} · {product.inventory} in stock
            </p>
          </li>
        ))}
      </ul>
    </main>
  );
}
