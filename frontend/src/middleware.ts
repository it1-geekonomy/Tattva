import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  HOME_CATEGORY_COOKIE,
  parseHomeCategory,
} from "@/shared/constants/category";
import {
  categorySegment,
  isModularPath,
  isPremiumPath,
} from "@/shared/constants/client-routes";

function shouldBypass(pathname: string): boolean {
  return (
    pathname.startsWith("/control") ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/_next")
  );
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (shouldBypass(pathname)) {
    return NextResponse.next();
  }

  if (pathname === "/premium" || pathname.startsWith("/premium/")) {
    const publicPath = pathname.replace(/^\/premium/, "") || "/";
    return NextResponse.redirect(new URL(publicPath, request.url));
  }
  if (pathname === "/modular" || pathname.startsWith("/modular/")) {
    const publicPath = pathname.replace(/^\/modular/, "") || "/";
    return NextResponse.redirect(new URL(publicPath, request.url));
  }

  const category = parseHomeCategory(
    request.cookies.get(HOME_CATEGORY_COOKIE)?.value
  );
  const segment = categorySegment(category);

  const modularRoute = pathname.startsWith("/blogs/") ? "/blogs" : pathname;
  const allowed =
    category === "Modular"
      ? isModularPath(modularRoute)
      : isPremiumPath(pathname);

  if (!allowed) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  const rewritePath =
    pathname === "/" ? `/${segment}` : `/${segment}${pathname}`;

  const url = request.nextUrl.clone();
  url.pathname = rewritePath;
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|woff2?)$).*)",
  ],
};