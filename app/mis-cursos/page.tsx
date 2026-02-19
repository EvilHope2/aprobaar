"use client";

import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { getLessonsByCourse } from "@/lib/demo/selectors";
import { useCurrentUser, useLearnixStore } from "@/lib/demo/store";
import { calcProgress } from "@/lib/utils";

export default function MisCursosPage() {
  const user = useCurrentUser();
  const courses = useLearnixStore((state) => state.courses);
  const lessons = useLearnixStore((state) => state.lessons);
  const enrollments = useLearnixStore((state) => state.enrollments);
  const lessonProgress = useLearnixStore((state) => state.lessonProgress);

  if (!user) {
    return (
      <Card>
        <CardContent className="p-6 text-sm text-muted-foreground">
          Necesitás iniciar sesión para ver tu biblioteca.{" "}
          <Link className="text-primary" href="/auth/login?next=/mis-cursos">
            Ir a login
          </Link>
        </CardContent>
      </Card>
    );
  }

  const myEnrollments = enrollments.filter((enrollment) => enrollment.userId === user.id);

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-3xl font-semibold tracking-tight">Mis cursos</h1>
        <p className="text-muted-foreground">Biblioteca de cursos comprados y su avance.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {myEnrollments.length === 0 ? (
          <Card>
            <CardContent className="p-6 text-sm text-muted-foreground">
              Todavía no compraste cursos. Explorá el catálogo para empezar.
            </CardContent>
          </Card>
        ) : (
          myEnrollments.map((enrollment) => {
            const course = courses.find((item) => item.id === enrollment.courseId);
            if (!course) return null;

            const courseLessons = getLessonsByCourse(lessons, course.id);
            const completed = lessonProgress.filter(
              (lp) => lp.enrollmentId === enrollment.id,
            ).length;
            const progress = calcProgress(completed, courseLessons.length);

            return (
              <Card key={enrollment.id}>
                <CardHeader>
                  <CardTitle className="text-lg">{course.title}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Badge variant="secondary">{progress}% completado</Badge>
                  <Progress value={progress} />
                  <div className="text-sm text-muted-foreground">
                    {completed}/{courseLessons.length} lecciones completadas
                  </div>
                  <Button asChild>
                    <Link href={`/aprender/${course.id}`}>Continuar curso</Link>
                  </Button>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}


