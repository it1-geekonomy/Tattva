"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import {
  CATEGORIES,
  HOME_CATEGORY_COOKIE,
  type Category,
} from "@/shared/constants/category";

export async function selectHomeCategory(category: Category) {
  if (!CATEGORIES.includes(category)) return;
  (await cookies()).set(HOME_CATEGORY_COOKIE, category, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
  });
  revalidatePath("/", "layout");
}
