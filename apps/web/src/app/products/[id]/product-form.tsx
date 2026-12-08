"use client";

import { Button } from "@repo/ui/components/button";
import { useActionState } from "react";
import { type ProductUpdateState, updateProduct } from "@/app/actions/products";
import type { Product } from "@/lib/products";

const initialState: ProductUpdateState = {};

export function ProductForm({ product }: { product: Product }) {
  const [state, formAction, isPending] = useActionState(
    updateProduct,
    initialState
  );

  return (
    <form action={formAction} className="mt-8 space-y-4">
      <h2 className="font-semibold text-lg">Edit product</h2>
      <input name="id" type="hidden" value={product.id} />

      <div>
        <label className="mb-1 block font-medium text-sm" htmlFor="name">
          Name
        </label>
        <input
          className="w-full rounded-md border border-input bg-background px-3 py-2"
          defaultValue={product.name}
          id="name"
          name="name"
          required
          type="text"
        />
      </div>

      <div>
        <label className="mb-1 block font-medium text-sm" htmlFor="price">
          Price
        </label>
        <input
          className="w-full rounded-md border border-input bg-background px-3 py-2"
          defaultValue={product.price}
          id="price"
          min="0"
          name="price"
          required
          step="1"
          type="number"
        />
      </div>

      <div>
        <label className="mb-1 block font-medium text-sm" htmlFor="inventory">
          Inventory
        </label>
        <input
          className="w-full rounded-md border border-input bg-background px-3 py-2"
          defaultValue={product.inventory}
          id="inventory"
          min="0"
          name="inventory"
          required
          step="1"
          type="number"
        />
      </div>

      <Button disabled={isPending} type="submit" variant="brand">
        {isPending ? "Saving..." : "Save Changes"}
      </Button>

      {state.success ? (
        <p className="text-green-600" aria-live="polite">
          Product updated. Cached data was refreshed.
        </p>
      ) : null}
      {state.error ? (
        <p className="text-red-600" aria-live="polite">
          {state.error}
        </p>
      ) : null}
    </form>
  );
}
