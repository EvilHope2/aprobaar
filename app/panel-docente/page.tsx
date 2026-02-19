"use client";

import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useCurrentUser, useLearnixStore } from "@/lib/demo/store";
import { formatArs } from "@/lib/utils";

export default function PanelDocentePage() {
  const user = useCurrentUser();
  const courses = useLearnixStore((state) => state.courses);
  const enrollments = useLearnixStore((state) => state.enrollments);

  if (!user || (user.role !== "teacher" && user.role !== "admin")) {
    return (
      <Card>
        <CardContent className="p-6 text-sm text-muted-foreground">
          Acceso docente requerido.{" "}
          <Link className="text-primary" href="/auth/login?next=/panel-docente">
            Iniciar sesión
          </Link>
        </CardContent>
      </Card>
    );
  }

  const myCourses = courses.filter((course) => course.teacherId === user.id);
  const published = myCourses.filter((course) => course.status === "published").length;
  const students = enrollments.filter((enrollment) =>
    myCourses.some((course) => course.id === enrollment.courseId),
  ).length;
  const revenue = enrollments
    .filter((enrollment) => myCourses.some((course) => course.id === enrollment.courseId))
    .reduce((acc, enrollment) => acc + enrollment.pricePaid, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Panel docente</h1>
          <p className="text-muted-foreground">Gestioná cursos, ventas demo y alumnos.</p>
        </div>
        <Button asChild>
          <Link href="/panel-docente/cursos/nuevo">Nuevo curso</Link>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader><CardTitle className="text-sm text-muted-foreground">Mis cursos</CardTitle></CardHeader>
          <CardContent className="text-2xl font-semibold">{myCourses.length}</CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-sm text-muted-foreground">Publicados</CardTitle></CardHeader>
          <CardContent className="text-2xl font-semibold">{published}</CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-sm text-muted-foreground">Ingresos demo</CardTitle></CardHeader>
          <CardContent className="text-2xl font-semibold">{formatArs(revenue)}</CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Cursos recientes</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {myCourses.map((course) => (
            <div key={course.id} className="flex items-center justify-between rounded-md border p-3">
              <div>
                <p className="font-medium">{course.title}</p>
                <p className="text-sm text-muted-foreground">{students} alumnos - {course.rating.toFixed(1)} rating</p>
              </div>
              <div className="flex gap-2">
                <Badge variant="secondary">{course.status}</Badge>
                <Button size="sm" variant="outline" asChild>
                  <Link href={`/panel-docente/cursos/${course.id}/editar`}>Editar</Link>
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Button variant="outline" asChild>
        <Link href="/panel-docente/cursos">Ver todos mis cursos</Link>
      </Button>
    </div>
  );
}


