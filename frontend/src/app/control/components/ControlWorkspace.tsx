"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, LogOut, Menu, ShieldCheck, X } from "lucide-react";
import { BrandMark } from "@/shared/components/Brand";
import { ControlConfirmProvider } from "./ControlConfirmDialog";
import { adminApi, isRecord, type AdminUser } from "../lib/admin-api";
import { collectionGroups } from "../lib/collections";

type CurrentUserResponse = {
  data?: unknown;
};

const ADMIN_USER_STORAGE_KEY = "tattva-admin-user";
const SIDEBAR_SCROLL_STORAGE_KEY = "tattva-control-sidebar-scroll";
let memoryCachedUser: AdminUser | null = null;
let savedSidebarScrollTop = 0;

function parseAdminUser(data: unknown): AdminUser | null {
  if (
    !isRecord(data) ||
    typeof data.id !== "string" ||
    typeof data.fullName !== "string" ||
    typeof data.email !== "string" ||
    typeof data.role !== "string"
  ) {
    return null;
  }

  return {
    id: data.id,
    fullName: data.fullName,
    email: data.email,
    role: data.role,
  };
}

function readCachedUser(): AdminUser | null {
  if (memoryCachedUser) return memoryCachedUser;
  try {
    const raw = window.localStorage.getItem(ADMIN_USER_STORAGE_KEY);
    if (!raw) return null;
    const parsed = parseAdminUser(JSON.parse(raw));
    if (parsed) memoryCachedUser = parsed;
    return parsed;
  } catch {
    return null;
  }
}

function writeCachedUser(user: AdminUser) {
  memoryCachedUser = user;
  try {
    window.localStorage.setItem(ADMIN_USER_STORAGE_KEY, JSON.stringify(user));
  } catch {
    // Ignore storage quota errors; in-memory cache still works.
  }
}

function clearCachedSession() {
  memoryCachedUser = null;
  window.localStorage.removeItem("tattva-admin-token");
  window.localStorage.removeItem(ADMIN_USER_STORAGE_KEY);
}

type ControlWorkspaceProps = {
  children: (user: AdminUser) => ReactNode;
};

function ControlBrandLink({
  className,
  trackingClass = "tracking-[0.25em]",
  onClick,
}: {
  className: string;
  trackingClass?: string;
  onClick: () => void;
}) {
  return (
    <Link
      className={className}
      href="/control"
      aria-label="Tattva Control Centre"
      onClick={onClick}
    >
      <BrandMark />
      <span className="min-w-0 leading-tight">
        <span className="block text-sm font-bold tracking-wide text-[#910f33]">
          TATTVA
        </span>
        <span className={`block text-[9px] ${trackingClass} text-[#494949]`}>
          CONTROL CENTRE
        </span>
      </span>
    </Link>
  );
}

function ControlSidebar({
  user,
  onSignOut,
  isOpen,
  onClose,
}: {
  user: AdminUser;
  onSignOut: () => void;
  isOpen: boolean;
  onClose: () => void;
}) {
  const pathname = usePathname();
  const navRef = useRef<HTMLElement | null>(null);

  useLayoutEffect(() => {
    const nav = navRef.current;
    if (!nav) return;

    let targetScroll = savedSidebarScrollTop;
    if (targetScroll === 0 && typeof window !== "undefined") {
      const stored = window.sessionStorage.getItem(SIDEBAR_SCROLL_STORAGE_KEY);
      if (stored) {
        const parsed = Number(stored);
        if (Number.isFinite(parsed) && parsed > 0) {
          targetScroll = parsed;
          savedSidebarScrollTop = parsed;
        }
      }
    }

    if (targetScroll > 0) {
      nav.scrollTop = targetScroll;
    }
  }, [pathname]);

  function handleNavScroll(scrollTop: number) {
    savedSidebarScrollTop = scrollTop;
    if (typeof window !== "undefined") {
      window.sessionStorage.setItem(
        SIDEBAR_SCROLL_STORAGE_KEY,
        String(scrollTop),
      );
    }
  }

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-50 flex h-dvh w-[min(20rem,85vw)] flex-col border-r border-[#e9e3e3] bg-white shadow-xl transition-transform lg:sticky lg:top-0 lg:z-auto lg:h-screen lg:w-auto lg:translate-x-0 lg:shadow-none ${
        isOpen ? "translate-x-0" : "-translate-x-full"
      }`}
      id="control-sidebar"
    >
      <ControlBrandLink
        className="flex items-center gap-3 border-b border-[#f0ebeb] px-6 py-5"
        onClick={onClose}
      />

      <nav
        aria-label="Admin navigation"
        className="control-sidebar-nav min-h-0 flex-1 overflow-y-auto p-4"
        onScroll={(e) => handleNavScroll(e.currentTarget.scrollTop)}
        ref={navRef}
      >
        <p className="px-3 pb-3 pt-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a1989a]">
          Workspace
        </p>
        <Link
          className={`flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-semibold ${
            pathname === "/control"
              ? "bg-[#f8eef1] text-[#921f40]"
              : "text-[#716a6c] hover:bg-[#f8f5f5] hover:text-[#461120]"
          }`}
          href="/control"
          onClick={onClose}
        >
          <LayoutDashboard className="size-[17px]" />
          Overview
        </Link>

        {collectionGroups.map((group) => {
          const visibleItems = group.items.filter(
            (item) => user.role === "ADMIN" || !item.adminOnly,
          );
          if (visibleItems.length === 0) return null;

          return (
            <section className="mt-5" key={group.id}>
              <div className="flex items-center justify-between px-3 pb-2">
                <h2
                  className={`text-[10px] font-bold uppercase tracking-[0.14em] ${group.color}`}
                >
                  {group.label}
                </h2>
                <span className="text-[10px] text-[#a1989a]">
                  {visibleItems.length}
                </span>
              </div>
              <p className="px-3 pb-1 text-[10px] text-[#a1989a]">
                {group.scope}
              </p>
              {visibleItems.map((item) => {
                const Icon = item.icon;
                const isActive =
                  !item.href.includes("#") && pathname === item.href;
                return (
                  <Link
                    className={`flex items-center gap-2.5 rounded-md px-3 py-2 text-[13px] font-medium transition ${
                      isActive
                        ? "bg-[#f8eef1] text-[#921f40]"
                        : "text-[#716a6c] hover:bg-[#f8f5f5] hover:text-[#461120]"
                    }`}
                    href={item.href}
                    key={item.id}
                    onClick={onClose}
                  >
                    <Icon className="size-4 shrink-0" />
                    <span className="truncate">{item.title}</span>
                  </Link>
                );
              })}
            </section>
          );
        })}
      </nav>

      <div className="border-t border-[#f0ebeb] p-4">
        <div className="flex items-center gap-3 rounded-md bg-[#faf8f8] p-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#f2e3e8] text-sm font-semibold text-[#921f40]">
            {user.fullName.charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-[#332e30]">
              {user.fullName}
            </p>
            <p className="truncate text-xs text-[#8b8285]">{user.email}</p>
          </div>
          <button
            aria-label="Sign out"
            className="grid size-8 shrink-0 place-items-center rounded-md text-[#8b8285] transition hover:bg-white hover:text-[#ac2a4e]"
            onClick={onSignOut}
            title="Sign out"
            type="button"
          >
            <LogOut className="size-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}

export function ControlWorkspace({ children }: ControlWorkspaceProps) {
  const router = useRouter();
  const [user, setUser] = useState<AdminUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    let active = true;
    if (!window.localStorage.getItem("tattva-admin-token")) {
      clearCachedSession();
      router.replace("/control/login");
      return () => {
        active = false;
      };
    }

    const cachedUser = readCachedUser();
    if (cachedUser) {
      setUser(cachedUser);
      setIsLoading(false);
      return () => {
        active = false;
      };
    }

    async function loadCurrentUser() {
      try {
        const result: unknown = await adminApi("/auth/me");
        const payload: CurrentUserResponse = isRecord(result) ? result : {};
        const parsedUser = parseAdminUser(payload.data);

        if (!parsedUser) {
          throw new Error("The account response is incomplete.");
        }

        writeCachedUser(parsedUser);
        if (active) {
          setUser(parsedUser);
        }
      } catch (error) {
        if (active) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Could not verify your admin session.",
          );
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }

    void loadCurrentUser();

    return () => {
      active = false;
    };
  }, [router]);

  function signOut() {
    clearCachedSession();
    router.replace("/control/login");
  }

  if (isLoading) {
    return (
      <main className="grid min-h-screen place-items-center px-6">
        <p className="text-sm text-[#777173]" role="status">
          Checking your secure session...
        </p>
      </main>
    );
  }

  if (errorMessage || !user) {
    return (
      <main className="grid min-h-screen place-items-center px-6">
        <div className="max-w-md rounded-xl border border-[#e8e2e3] bg-white p-8 text-center shadow-sm">
          <ShieldCheck className="mx-auto size-9 text-[#ac2a4e]" />
          <h1 className="mt-4 text-xl font-semibold text-[#292526]">
            Session could not be verified
          </h1>
          <p className="mt-2 text-sm leading-6 text-[#777173]">
            {errorMessage || "Please sign in to access the control centre."}
          </p>
          <button
            className="mt-6 rounded-md bg-[#ac2a4e] px-5 py-3 text-sm font-semibold text-white hover:bg-[#8f1f3e]"
            onClick={signOut}
            type="button"
          >
            Return to sign in
          </button>
        </div>
      </main>
    );
  }

  return (
    <ControlConfirmProvider>
      <div className="min-h-screen lg:grid lg:grid-cols-[250px_1fr]">
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-[#e9e3e3] bg-white px-4 py-3 lg:hidden">
        <ControlBrandLink
          className="flex min-w-0 items-center gap-3"
          trackingClass="tracking-[0.2em]"
          onClick={() => setIsMobileMenuOpen(false)}
        />
        <button
          aria-controls="control-sidebar"
          aria-expanded={isMobileMenuOpen}
          aria-label={isMobileMenuOpen ? "Close navigation" : "Open navigation"}
          className="grid size-10 shrink-0 place-items-center rounded-md border border-[#e6dfe0] text-[#554d4f]"
          onClick={() => setIsMobileMenuOpen((open) => !open)}
          type="button"
        >
          {isMobileMenuOpen ? (
            <X className="size-5" />
          ) : (
            <Menu className="size-5" />
          )}
        </button>
      </header>
      {isMobileMenuOpen ? (
        <button
          aria-label="Close navigation"
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
          type="button"
        />
      ) : null}
      <ControlSidebar
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        onSignOut={signOut}
        user={user}
      />
      <main className="min-w-0 px-4 py-6 sm:px-6 sm:py-8 lg:px-10 lg:py-10">
        <div className="w-full">{children(user)}</div>
      </main>
      </div>
    </ControlConfirmProvider>
  );
}
