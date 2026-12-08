import { Suspense } from "react";
import { getProduct } from "@/lib/products";
import { ProductForm } from "./product-form";

export default function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div className="mx-auto max-w-3xl">
      <header className="mb-8">
        <h1 className="font-bold text-3xl">Product Details</h1>
      </header>

      <Suspense fallback={<ProductSkeleton />}>
        <ProductDetails params={params} />
      </Suspense>

      <footer className="mt-8 text-muted-foreground text-sm">ACME Corp</footer>
    </div>
  );
}

async function ProductDetails({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await getProduct(id);

  if (!product) {
    return <p>Product not found.</p>;
  }

  return (
    <div>
      <h2 className="font-semibold text-2xl">{product.name}</h2>
      <p className="mt-2">Price: ${product.price}</p>
      <p>In Stock: {product.inventory}</p>
      <ProductForm product={product} />
    </div>
  );
}

function ProductSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="mb-4 h-8 w-48 rounded bg-gray-200" />
      <div className="mb-2 h-6 w-32 rounded bg-gray-200" />
      <div className="h-6 w-24 rounded bg-gray-200" />
    </div>
  );
}
