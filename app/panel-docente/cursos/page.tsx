"use client";

import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useCurrentUser, useLearnixStore } from "@/lib/demo/store";

export default function PanelDocenteCursosPage() {
  const user = useCurrentUser();
  const courses = useLearnixStore((state) => state.courses);

  if (!user || (user.role !== "teacher" && user.role !== "admin")) {
    return (
      <Card>
        <CardContent className="p-6 text-sm text-muted-foreground">
          Acceso docente requerido.{" "}
          <Link className="text-primary" href="/auth/login?next=/panel-docente/cursos">
            Iniciar sesión
          </Link>
        </CardContent>
      </Card>
    );
  }

  const myCourses = courses.filter((course) => course.teacherId === user.id);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-semibold tracking-tight">Mis cursos</h1>
        <Button asChild>
          <Link href="/panel-docente/cursos/nuevo">Crear curso</Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Listado</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {myCourses.map((course) => (
            <div key={course.id} className="flex items-center justify-between rounded-md border p-3">
              <div>
                <p className="font-medium">{course.title}</p>
                <p className="text-sm text-muted-foreground">{course.category}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="secondary">{course.status}</Badge>
                <Button variant="outline" size="sm" asChild>
                  <Link href={`/panel-docente/cursos/${course.id}/editar`}>Editar</Link>
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}


