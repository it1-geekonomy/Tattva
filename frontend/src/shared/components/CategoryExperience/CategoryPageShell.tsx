"use client";

import type { ReactNode } from "react";

export function CategoryPageShell({ children }: { children: ReactNode }) {
  return <main className="min-h-[50vh] flex-1">{children}</main>;
}