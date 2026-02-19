"use client";

import Link from "next/link";

import { CourseCard } from "@/components/learnix/course-card";
import { HeroBanner } from "@/components/learnix/hero-banner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLearnixStore } from "@/lib/demo/store";

export default function HomePage() {
  const courses = useLearnixStore((state) => state.courses);
  const banners = useLearnixStore((state) => state.banners);

  const published = courses.filter((course) => course.status === "published");
  const offers = published.filter((course) => course.discountPercent > 0).slice(0, 3);
  const topSales = published.slice().sort((a, b) => b.rating - a.rating).slice(0, 3);
  const newest = published.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 3);
  const categories = Array.from(new Set(published.map((course) => course.category))).slice(0, 8);

  return (
    <div className="space-y-10">
      <HeroBanner banners={banners} />

      <section className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">Cursos publicados</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">{published.length}</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">Docentes activos</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">
            {new Set(published.map((course) => course.teacherId)).size}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">Marketplace abierto</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">Argentina</CardContent>
        </Card>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold tracking-tight">Ofertas</h2>
          <Button variant="outline" asChild>
            <Link href="/cursos">Ver catálogo completo</Link>
          </Button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {offers.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight">Top ventas</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {topSales.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight">Nuevos</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {newest.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold tracking-tight">Categorías</h2>
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <Badge key={category} variant="secondary" className="px-3 py-1 text-sm">
              {category}
            </Badge>
          ))}
        </div>
      </section>
    </div>
  );
}
