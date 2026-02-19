"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { CourseForm, type CourseValues } from "@/components/learnix/course-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useCurrentUser, useLearnixStore } from "@/lib/demo/store";

export default function NuevoCursoPage() {
  const router = useRouter();
  const user = useCurrentUser();
  const createCourse = useLearnixStore((state) => state.createCourse);

  if (!user || (user.role !== "teacher" && user.role !== "admin")) {
    return (
      <Card>
        <CardContent className="p-6 text-sm text-muted-foreground">
          Acceso docente requerido.{" "}
          <Link className="text-primary" href="/auth/login?next=/panel-docente/cursos/nuevo">
            Iniciar sesión
          </Link>
        </CardContent>
      </Card>
    );
  }

  const onSubmit = async (values: CourseValues) => {
    const courseId = await createCourse(user.id, {
      ...values,
      learningPoints: ["Punto de aprendizaje 1", "Punto de aprendizaje 2"],
    });

    toast.success("Curso creado en modo demo");
    router.push(`/panel-docente/cursos/${courseId}/editar`);
  };

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-semibold tracking-tight">Nuevo curso</h1>
      <Card>
        <CardHeader>
          <CardTitle>Datos del curso</CardTitle>
        </CardHeader>
        <CardContent>
          <CourseForm onSubmit={onSubmit} submitLabel="Crear curso" />
        </CardContent>
      </Card>
    </div>
  );
}


