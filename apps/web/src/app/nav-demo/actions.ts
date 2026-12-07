"use server";

import { redirect } from "next/navigation";

export async function redirectToPageB() {
  redirect("/nav-demo/page-b");
}
