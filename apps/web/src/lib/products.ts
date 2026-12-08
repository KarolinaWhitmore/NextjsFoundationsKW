import { cacheLife, cacheTag } from "next/cache";

export type Product = {
  id: string;
  name: string;
  price: number;
  inventory: number;
};

export type ProductUpdate = {
  name?: string;
  price?: number;
  inventory?: number;
};

const catalog = new Map<string, Product>([
  ["123", { id: "123", name: "Widget Pro", price: 99, inventory: 12 }],
  ["124", { id: "124", name: "Gadget Plus", price: 149, inventory: 7 }],
  ["125", { id: "125", name: "Tool Master", price: 199, inventory: 3 }],
]);

function waitForCatalog() {
  return new Promise((resolve) => setTimeout(resolve, 300));
}

export async function getProducts(): Promise<Product[]> {
  "use cache";
  cacheLife("products");
  cacheTag("products");

  await waitForCatalog();

  return [...catalog.values()].map((product) => ({ ...product }));
}

export async function getProduct(id: string): Promise<Product | null> {
  "use cache";
  cacheLife("products");
  cacheTag("products", `product-${id}`);

  await waitForCatalog();

  const product = catalog.get(id);
  return product ? { ...product } : null;
}

export async function updateProductRecord(
  id: string,
  data: ProductUpdate
): Promise<Product | null> {
  const current = catalog.get(id);
  if (!current) {
    return null;
  }

  const next = { ...current, ...data };
  catalog.set(id, next);
  return { ...next };
}
