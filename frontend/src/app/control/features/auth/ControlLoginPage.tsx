"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
} from "lucide-react";

type LoginResponse = {
  data?: {
    accessToken?: unknown;
  };
  message?: unknown;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function getErrorMessage(value: unknown): string | undefined {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) {
    const messages = value.filter(
      (message): message is string => typeof message === "string",
    );
    return messages.length ? messages.join(", ") : undefined;
  }
  return undefined;
}

const apiBaseUrl = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:6061/api"
).replace(/\/+$/, "");

export function ControlLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setIsSubmitting(true);

    try {
      const response = await fetch(`${apiBaseUrl}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const result: unknown = await response.json();
      const payload: LoginResponse = isRecord(result) ? result : {};

      if (!response.ok) {
        throw new Error(
          getErrorMessage(payload.message) ??
            "Unable to sign in. Please try again.",
        );
      }

      const accessToken = payload.data?.accessToken;
      if (typeof accessToken !== "string" || !accessToken) {
        throw new Error(
          "The sign-in response did not include an access token.",
        );
      }

      window.localStorage.setItem("tattva-admin-token", accessToken);
      window.localStorage.removeItem("tattva-admin-user");
      router.replace("/control");
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to connect to the sign-in service.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="grid min-h-screen lg:grid-cols-[1.05fr_0.95fr]">
      <section className="relative hidden overflow-hidden bg-[#461120] px-12 py-10 text-white lg:flex lg:flex-col lg:justify-between xl:px-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-36 top-1/4 size-[34rem] rounded-full border border-white/10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 top-[30%] size-[25rem] rounded-full border border-white/10"
        />
        <Link
          className="relative inline-flex w-fit items-center gap-3"
          href="/"
          aria-label="Tattva Lifespaces home"
        >
          <span className="grid size-11 place-items-center border border-white/50 text-lg font-semibold">
            T
          </span>
          <span className="leading-tight">
            <span className="block text-lg font-semibold tracking-wide">
              TATTVA
            </span>
            <span className="block text-[10px] tracking-[0.3em] text-white/65">
              LIFESPACES
            </span>
          </span>
        </Link>

        <div className="relative max-w-xl pb-16">
          <span className="mb-5 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.24em] text-[#e7b5c2]">
            <span className="size-1.5 rounded-full bg-[#d792a5]" />
            Tattva Control Centre
          </span>
          <h1 className="max-w-lg text-5xl font-medium leading-[1.12] tracking-tight xl:text-6xl">
            Thoughtful spaces.
            <br />
            <span className="font-light italic text-[#e4bdc7]">
              Thoughtfully managed.
            </span>
          </h1>
          <p className="mt-6 max-w-md text-sm leading-7 text-white/65">
            Sign in to manage your website content, enquiries, and the details
            that make every Tattva space feel like home.
          </p>
        </div>

        <div className="relative flex items-center gap-2 text-xs text-white/55">
          <ShieldCheck className="size-4 text-[#d792a5]" />A secure workspace
          for the Tattva team
        </div>
      </section>

      <section className="flex min-h-screen items-center justify-center px-6 py-12 sm:px-10">
        <div className="w-full max-w-[420px]">
          <Link
            className="mb-12 inline-flex items-center gap-3 lg:hidden"
            href="/"
            aria-label="Tattva Lifespaces home"
          >
            <span className="grid size-10 place-items-center border border-[#494949] text-lg font-semibold text-[#910f33]">
              T
            </span>
            <span className="leading-tight">
              <span className="block text-base font-semibold tracking-wide text-[#910f33]">
                TATTVA
              </span>
              <span className="block text-[9px] tracking-[0.3em] text-[#494949]">
                LIFESPACES
              </span>
            </span>
          </Link>

          <div className="mb-9">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#ac2a4e]">
              Welcome back
            </p>
            <h2 className="text-3xl font-semibold tracking-tight text-[#292526]">
              Sign in to your account
            </h2>
            <p className="mt-3 text-sm leading-6 text-[#777173]">
              Enter your admin credentials to continue to the CMS.
            </p>
          </div>

          <form className="space-y-5" onSubmit={handleSubmit}>
            <div>
              <label
                className="mb-2 block text-sm font-medium text-[#383234]"
                htmlFor="email"
              >
                Email address
              </label>
              <div className="relative">
                <Mail
                  aria-hidden="true"
                  className="absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-[#9b9295]"
                />
                <input
                  autoComplete="username"
                  className="h-12 w-full rounded-md border border-[#e7e1e2] bg-white pl-11 pr-4 text-sm text-[#292526] outline-none transition placeholder:text-[#aaa2a4] focus:border-[#ac2a4e] focus:ring-2 focus:ring-[#ac2a4e]/10"
                  id="email"
                  name="email"
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="name@tattva.com"
                  required
                  type="email"
                  value={email}
                />
              </div>
            </div>

            <div>
              <label
                className="mb-2 block text-sm font-medium text-[#383234]"
                htmlFor="password"
              >
                Password
              </label>
              <div className="relative">
                <LockKeyhole
                  aria-hidden="true"
                  className="absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-[#9b9295]"
                />
                <input
                  autoComplete="current-password"
                  className="h-12 w-full rounded-md border border-[#e7e1e2] bg-white pl-11 pr-12 text-sm text-[#292526] outline-none transition placeholder:text-[#aaa2a4] focus:border-[#ac2a4e] focus:ring-2 focus:ring-[#ac2a4e]/10"
                  id="password"
                  name="password"
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  required
                  type={showPassword ? "text" : "password"}
                  value={password}
                />
                <button
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 grid size-8 -translate-y-1/2 place-items-center text-[#8b8285] hover:text-[#461120]"
                  onClick={() => setShowPassword((visible) => !visible)}
                  type="button"
                >
                  {showPassword ? (
                    <EyeOff className="size-[18px]" />
                  ) : (
                    <Eye className="size-[18px]" />
                  )}
                </button>
              </div>
            </div>

            {errorMessage ? (
              <p
                aria-live="polite"
                className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                role="alert"
              >
                {errorMessage}
              </p>
            ) : null}

            <button
              className="flex h-12 w-full items-center justify-center gap-2 rounded-md bg-[#ac2a4e] px-5 text-sm font-semibold text-white transition hover:bg-[#8f1f3e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ac2a4e] disabled:cursor-not-allowed disabled:opacity-65"
              disabled={isSubmitting}
              type="submit"
            >
              {isSubmitting ? "Signing in..." : "Sign in"}
              {!isSubmitting ? <ArrowRight className="size-4" /> : null}
            </button>
          </form>

          <div className="mt-8 border-t border-[#e8e2e3] pt-5">
            <p className="text-center text-xs leading-5 text-[#8b8285]">
              This area is for authorised Tattva administrators only.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
