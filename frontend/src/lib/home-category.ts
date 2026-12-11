"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { resolvePathForCategory } from "@/shared/constants/client-routes";
import {
  CATEGORIES,
  HOME_CATEGORY_COOKIE,
  type Category,
} from "@/shared/constants/category";

export async function updateHomeCategory(
  category: Category,
  pathname: string
): Promise<{ path: string }> {
  if (!CATEGORIES.includes(category)) {
    return { path: "/" };
  }

  (await cookies()).set(HOME_CATEGORY_COOKIE, category, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
  });

  return { path: resolvePathForCategory(pathname, category) };
}

/** Fallback for non-JS submits (e.g. legacy forms). */
export async function selectHomeCategory(category: Category) {
  const referer = (await headers()).get("referer");
  let pathname = "/";
  if (referer) {
    try {
      pathname = new URL(referer).pathname;
    } catch {
      pathname = "/";
    }
  }

  const { path } = await updateHomeCategory(category, pathname);
  redirect(path);
}