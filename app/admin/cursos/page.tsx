"use client";

import Link from "next/link";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useCurrentUser, useLearnixStore } from "@/lib/demo/store";

export default function AdminCursosPage() {
  const user = useCurrentUser();
  const courses = useLearnixStore((state) => state.courses);
  const updateCourseStatus = useLearnixStore((state) => state.updateCourseStatus);

  if (!user || user.role !== "admin") {
    return (
      <Card>
        <CardContent className="p-6 text-sm text-muted-foreground">
          Acceso restringido.{" "}
          <Link className="text-primary" href="/auth/login?next=/admin/cursos">
            Iniciar sesión como admin
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-semibold tracking-tight">Moderación de cursos</h1>
      <Card>
        <CardHeader>
          <CardTitle>Listado completo</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {courses.map((course) => (
            <div key={course.id} className="flex items-center justify-between rounded-md border p-3">
              <div>
                <p className="font-medium">{course.title}</p>
                <p className="text-sm text-muted-foreground">{course.category}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="secondary">{course.status}</Badge>
                <Button size="sm" variant="outline" onClick={async () => { await updateCourseStatus(course.id, "published"); toast.success("Curso publicado"); }}>
                  Publicar
                </Button>
                <Button size="sm" variant="outline" onClick={async () => { await updateCourseStatus(course.id, "hidden"); toast.success("Curso ocultado"); }}>
                  Ocultar
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}


