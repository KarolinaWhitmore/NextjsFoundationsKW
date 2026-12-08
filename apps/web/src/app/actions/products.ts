"use server";

import { updateTag } from "next/cache";
import { updateProductRecord } from "@/lib/products";

export type ProductUpdateState = {
  success?: boolean;
  error?: string;
};

export async function updateProduct(
  _prevState: ProductUpdateState,
  formData: FormData
): Promise<ProductUpdateState> {
  const id = formData.get("id");
  const name = formData.get("name");
  const price = Number(formData.get("price"));
  const inventory = Number(formData.get("inventory"));

  if (typeof id !== "string" || id.length === 0) {
    return { success: false, error: "Product not found" };
  }

  if (typeof name !== "string" || name.trim().length === 0) {
    return { success: false, error: "Name is required" };
  }

  if (!Number.isFinite(price) || price < 0) {
    return { success: false, error: "Price must be zero or greater" };
  }

  if (!Number.isInteger(inventory) || inventory < 0) {
    return { success: false, error: "Inventory must be a whole number" };
  }

  try {
    const updated = await updateProductRecord(id, {
      name: name.trim(),
      price,
      inventory,
    });

    if (!updated) {
      return { success: false, error: "Product not found" };
    }

    updateTag(`product-${id}`);
    updateTag("products");

    return { success: true };
  } catch (error) {
    console.error("Failed to update product:", error);
    return { success: false, error: "Failed to update product" };
  }
}
