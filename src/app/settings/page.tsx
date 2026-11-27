import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { getAuthUser } from "@/lib/supabase/server";
import { signOutAction } from "@/lib/auth/actions";
import { ThemePreference } from "@/components/theme-preference";
import { ChangePasswordButton } from "./change-password-button";
import { DeleteAccountButton } from "./delete-account-button";

export const metadata: Metadata = {
  title: "Ajustes",
};

function initialsOf(fullName: string, email: string) {
  const fromName = fullName
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("");
  return (fromName || email.slice(0, 2) || "?").toUpperCase();
}

export default async function SettingsPage() {
  const { user } = await getAuthUser();
  const fullName =
    typeof user?.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name
      : "";
  const email = user?.email ?? "";
  const displayName = fullName || email.split("@")[0] || "Tu cuenta";

  return (
    <div className="flex flex-col gap-6 pt-7 sm:pt-10">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
          Cuenta y ajustes
        </p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight sm:text-4xl">Ajustes</h1>
        <p className="mt-2 text-sm text-muted-foreground">Tu cuenta, tu sesión y tus preferencias.</p>
      </header>

      <section className="rounded-xl border border-border bg-card p-5">
        <div className="flex items-center gap-4">
          <div className="flex size-12 items-center justify-center rounded-lg bg-foreground text-sm font-semibold text-background">
            {initialsOf(fullName, email)}
          </div>
          <div className="min-w-0">
            <p className="truncate font-semibold">{displayName}</p>
            <p className="mt-0.5 truncate text-xs text-muted-foreground">{email}</p>
          </div>
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          Preferencias
        </h2>
        <div className="rounded-xl border border-border bg-card p-5">
          <ThemePreference />
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          Accesos rápidos
        </h2>
        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <Link
            href="/admin"
            className="flex items-center justify-between px-4 py-4 text-sm font-semibold transition hover:bg-muted"
          >
            Mis cartas
            <ChevronRight className="size-4 text-muted-foreground" />
          </Link>
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          Sesión
        </h2>
        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <ChangePasswordButton />
          <form action={signOutAction} className="border-t border-border">
            <button
              type="submit"
              className="block w-full px-4 py-4 text-left text-sm font-semibold text-accent-strong transition hover:bg-muted"
            >
              Cerrar sesión
            </button>
          </form>
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          Zona de riesgo
        </h2>
        <div className="overflow-hidden rounded-xl border border-destructive/30 bg-card">
          <DeleteAccountButton />
        </div>
      </section>
    </div>
  );
}
