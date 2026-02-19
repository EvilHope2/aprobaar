"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";

import { CourseCard } from "@/components/learnix/course-card";
import { CoursesSkeletonGrid } from "@/components/learnix/courses-skeleton-grid";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useLearnixStore } from "@/lib/demo/store";

export function CursosClientPage() {
  const searchParams = useSearchParams();
  const courses = useLearnixStore((state) => state.courses);

  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [category, setCategory] = useState("all");
  const [level, setLevel] = useState("all");
  const [type, setType] = useState("all");
  const [offersOnly, setOffersOnly] = useState(false);

  const published = courses.filter((course) => course.status === "published");
  const categories = Array.from(new Set(published.map((course) => course.category)));

  const filtered = useMemo(() => {
    return published.filter((course) => {
      const matchesQuery =
        course.title.toLowerCase().includes(query.toLowerCase()) ||
        course.subtitle.toLowerCase().includes(query.toLowerCase());
      const matchesCategory = category === "all" || course.category === category;
      const matchesLevel = level === "all" || course.level === level;
      const matchesType = type === "all" || course.type === type;
      const matchesOffer = !offersOnly || course.discountPercent > 0;
      return matchesQuery && matchesCategory && matchesLevel && matchesType && matchesOffer;
    });
  }, [category, level, offersOnly, published, query, type]);

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">Catalogo de cursos</h1>
        <p className="text-muted-foreground">
          Encontra cursos por categoria, nivel, tipo de contenido y promociones activas.
        </p>
      </div>

      <div className="grid gap-3 rounded-xl border bg-card p-4 md:grid-cols-6">
        <Input
          className="md:col-span-2"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Buscar cursos..."
        />
        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger>
            <SelectValue placeholder="Categoria" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas las categorias</SelectItem>
            {categories.map((item) => (
              <SelectItem key={item} value={item}>
                {item}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={level} onValueChange={setLevel}>
          <SelectTrigger>
            <SelectValue placeholder="Nivel" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos los niveles</SelectItem>
            <SelectItem value="Inicial">Inicial</SelectItem>
            <SelectItem value="Intermedio">Intermedio</SelectItem>
            <SelectItem value="Avanzado">Avanzado</SelectItem>
          </SelectContent>
        </Select>

        <Select value={type} onValueChange={setType}>
          <SelectTrigger>
            <SelectValue placeholder="Tipo" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todo tipo</SelectItem>
            <SelectItem value="video">Video</SelectItem>
            <SelectItem value="pdf">PDF</SelectItem>
            <SelectItem value="mixed">Mixto</SelectItem>
          </SelectContent>
        </Select>

        <label className="flex items-center justify-between rounded-md border px-3 py-2 text-sm">
          En oferta
          <Switch checked={offersOnly} onCheckedChange={setOffersOnly} />
        </label>
      </div>

      <div className="flex items-center gap-2">
        <Badge variant="secondary">{filtered.length} resultados</Badge>
      </div>

      {published.length === 0 ? (
        <CoursesSkeletonGrid />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      )}
    </div>
  );
}
