"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BookOpen, LayoutDashboard, Shield } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useCurrentUser, useLearnixStore } from "@/lib/demo/store";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", label: "Inicio" },
  { href: "/cursos", label: "Cursos" },
  { href: "/mis-cursos", label: "Mis cursos" },
];

export function SiteHeader() {
  const user = useCurrentUser();
  const logout = useLearnixStore((state) => state.logout);
  const pathname = usePathname();
  const router = useRouter();
  const onSearch = (value: string) => {
    if (!value.trim()) return;
    router.push(`/cursos?q=${encodeURIComponent(value.trim())}`);
  };

  const onLogout = async () => {
    await logout();
    router.push("/");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2 text-lg font-semibold tracking-tight">
          <div className="rounded-md bg-primary p-1.5 text-primary-foreground">
            <BookOpen className="size-4" />
          </div>
          Learnix
        </Link>

        <nav className="hidden items-center gap-5 md:flex">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "text-sm text-muted-foreground transition-colors hover:text-foreground",
                pathname === item.href && "font-medium text-foreground",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden w-full max-w-xs md:block">
          <Input
            placeholder="Buscar cursos..."
            onKeyDown={(event) => {
              if (event.key === "Enter") onSearch((event.target as HTMLInputElement).value);
            }}
          />
        </div>

        <div className="flex items-center gap-2">
          {user?.role === "teacher" || user?.role === "admin" ? (
            <Button variant="outline" size="sm" asChild>
              <Link href="/panel-docente">
                <LayoutDashboard className="size-4" />
                Panel docente
              </Link>
            </Button>
          ) : null}

          {user?.role === "admin" ? (
            <Button variant="outline" size="sm" asChild>
              <Link href="/admin">
                <Shield className="size-4" />
                Admin
              </Link>
            </Button>
          ) : null}

          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button size="sm">{user.name.split(" ")[0]}</Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>{user.email}</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/perfil">Mi perfil</Link>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => void onLogout()}>Cerrar sesión</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/auth/login">Ingresar</Link>
              </Button>
              <Button size="sm" asChild>
                <Link href="/auth/register">Crear cuenta</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
