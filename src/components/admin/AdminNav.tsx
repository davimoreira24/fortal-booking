"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGrid, Palette, Users, Compass } from "lucide-react";
import { SignOutButton } from "@/components/admin/SignOutButton";

const links = [
  { href: "/admin", label: "Visão geral", icon: LayoutGrid },
  { href: "/admin/services", label: "Passeios", icon: Compass },
  { href: "/admin/passengers", label: "Lista de passageiros", icon: Users },
  { href: "/admin/branding", label: "Marca & WhatsApp", icon: Palette },
];

export function AdminNav() {
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-30 border-b border-[#1a2e4a12] bg-[#f6f1e8]/90 backdrop-blur-lg">
      <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-3 md:flex-row md:items-center md:justify-between">
        <Link
          href="/admin"
          className="text-lg font-semibold text-[#1a2e4a]"
          style={{ fontFamily: "var(--font-playfair), serif" }}
        >
          FortalBooking
        </Link>
        <nav className="flex flex-1 flex-wrap items-center gap-2 md:justify-center">
          {links.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || (href !== "/admin" && pathname.startsWith(href));
            return (
              <Link
                key={href}
                href={href}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition ${
                  active
                    ? "bg-[#1a2e4a] text-white shadow-md"
                    : "text-[#1a2e4a] hover:bg-[#1a2e4a0d]"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span className="hidden sm:inline">{label}</span>
                <span className="sm:hidden">{label.split(" ")[0]}</span>
              </Link>
            );
          })}
        </nav>
        <div className="flex items-center justify-end gap-2">
          <Link
            href="/"
            target="_blank"
            className="text-sm font-medium text-[#b85c38] underline-offset-2 hover:underline"
          >
            Ver site
          </Link>
          <SignOutButton />
        </div>
      </div>
    </header>
  );
}
