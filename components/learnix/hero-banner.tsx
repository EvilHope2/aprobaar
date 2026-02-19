"use client";

import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Banner } from "@/lib/types";

export function HeroBanner({ banners }: { banners: Banner[] }) {
  const banner = banners
    .filter((item) => item.enabled)
    .sort((a, b) => a.order - b.order)[0];

  if (!banner) return null;

  return (
    <section className="relative overflow-hidden rounded-2xl border bg-gradient-to-br from-zinc-900 via-zinc-800 to-zinc-700 p-6 text-white sm:p-10">
      <div className="absolute -left-12 top-0 size-36 rounded-full bg-primary/30 blur-3xl" />
      <div className="absolute bottom-0 right-0 size-52 rounded-full bg-white/10 blur-3xl" />
      <div className="relative max-w-2xl space-y-4">
        <Badge className="bg-white/10 text-white">{banner.badgeText}</Badge>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{banner.title}</h1>
        <p className="text-sm text-zinc-100 sm:text-base">{banner.subtitle}</p>
        <Button asChild>
          <Link href={banner.ctaLink}>{banner.ctaText}</Link>
        </Button>
      </div>
    </section>
  );
}


