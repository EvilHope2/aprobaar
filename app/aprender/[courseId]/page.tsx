"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { getLessonsByCourse, getModulesByCourse } from "@/lib/demo/selectors";
import { useCurrentUser, useLearnixStore } from "@/lib/demo/store";
import { reviewSchema } from "@/lib/validations";

type ReviewValues = z.infer<typeof reviewSchema>;

export default function AprenderPage() {
  const params = useParams<{ courseId: string }>();
  const user = useCurrentUser();

  const courses = useLearnixStore((state) => state.courses);
  const modules = useLearnixStore((state) => state.modules);
  const lessons = useLearnixStore((state) => state.lessons);
  const enrollments = useLearnixStore((state) => state.enrollments);
  const progressItems = useLearnixStore((state) => state.lessonProgress);
  const toggleLessonProgress = useLearnixStore((state) => state.toggleLessonProgress);
  const submitReview = useLearnixStore((state) => state.submitReview);

  const course = courses.find((item) => item.id === params.courseId);
  const enrollment = enrollments.find(
    (item) => item.courseId === params.courseId && item.userId === user?.id,
  );

  const courseModules = useMemo(
    () => (course ? getModulesByCourse(modules, course.id) : []),
    [course, modules],
  );
  const courseLessons = useMemo(
    () => (course ? getLessonsByCourse(lessons, course.id) : []),
    [course, lessons],
  );

  const [activeLessonId, setActiveLessonId] = useState("");
  const activeLesson = courseLessons.find((lesson) => lesson.id === activeLessonId) ?? courseLessons[0];

  const completedIds = useMemo(() => {
    if (!enrollment) return new Set<string>();

    return new Set(
      progressItems
        .filter((item) => item.enrollmentId === enrollment.id)
        .map((item) => item.lessonId),
    );
  }, [enrollment, progressItems]);

  const completedCount = courseLessons.filter((lesson) => completedIds.has(lesson.id)).length;
  const progress = Math.round((completedCount / Math.max(courseLessons.length, 1)) * 100);

  const reviewForm = useForm<ReviewValues>({
    resolver: zodResolver(reviewSchema),
    defaultValues: {
      rating: 5,
      comment: "",
    },
  });

  if (!user) {
    return (
      <Card>
        <CardContent className="p-6 text-sm text-muted-foreground">
          Necesitás iniciar sesión para acceder al curso.{" "}
          <Link className="text-primary" href={`/auth/login?next=/aprender/${params.courseId}`}>
            Ir a login
          </Link>
        </CardContent>
      </Card>
    );
  }

  if (!course || !enrollment) {
    return (
      <Card>
        <CardContent className="p-6 text-sm text-muted-foreground">
          Necesitás comprar este curso para acceder al contenido.
        </CardContent>
      </Card>
    );
  }

  const onSubmitReview = async (values: ReviewValues) => {
    const result = await submitReview(course.id, values.rating, values.comment);
    if (!result.ok) {
      toast.error(result.message);
      return;
    }
    toast.success(result.message);
    reviewForm.reset({ rating: 5, comment: "" });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
      <aside className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>{course.title}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Badge>{progress}% completado</Badge>
            <Progress value={progress} />
            {courseModules.map((module) => (
              <div key={module.id} className="space-y-2">
                <h3 className="text-sm font-medium">{module.title}</h3>
                <div className="space-y-1">
                  {courseLessons
                    .filter((lesson) => lesson.moduleId === module.id)
                    .map((lesson) => {
                      const completed = completedIds.has(lesson.id);
                      return (
                        <button
                          key={lesson.id}
                          className="flex w-full items-center justify-between rounded-md border px-2 py-1.5 text-left text-sm hover:bg-muted"
                          onClick={() => setActiveLessonId(lesson.id)}
                          type="button"
                        >
                          <span>{lesson.title}</span>
                          {completed ? <Badge variant="secondary">OK</Badge> : null}
                        </button>
                      );
                    })}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </aside>

      <section className="space-y-4">
        {activeLesson ? (
          <Card>
            <CardHeader>
              <CardTitle>{activeLesson.title}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Badge variant="outline">{activeLesson.type}</Badge>

              {activeLesson.type === "video" && activeLesson.contentUrl ? (
                <div className="overflow-hidden rounded-md border">
                  <iframe className="aspect-video w-full" src={activeLesson.contentUrl} title={activeLesson.title} />
                </div>
              ) : null}

              {activeLesson.type === "pdf" && activeLesson.contentUrl ? (
                <div className="space-y-2">
                  <Button asChild>
                    <a href={activeLesson.contentUrl} target="_blank" rel="noreferrer">
                      Abrir PDF
                    </a>
                  </Button>
                  {activeLesson.materialUrl ? (
                    <Button variant="outline" asChild>
                      <a href={activeLesson.materialUrl} download>
                        Descargar material
                      </a>
                    </Button>
                  ) : null}
                </div>
              ) : null}

              {activeLesson.type === "text" ? (
                <p className="text-sm text-muted-foreground">{activeLesson.textContent}</p>
              ) : null}

              <Button
                onClick={() =>
                  void toggleLessonProgress(course.id, activeLesson.id, !completedIds.has(activeLesson.id))
                }
              >
                {completedIds.has(activeLesson.id) ? "Marcar como pendiente" : "Marcar completada"}
              </Button>
            </CardContent>
          </Card>
        ) : null}

        <Card>
          <CardHeader>
            <CardTitle>Dejá tu reseña</CardTitle>
          </CardHeader>
          <CardContent>
            <form className="space-y-3" onSubmit={reviewForm.handleSubmit(onSubmitReview)}>
              <div className="space-y-2">
                <label className="text-sm font-medium">Rating (1-5)</label>
                <Input
                  type="number"
                  min={1}
                  max={5}
                  {...reviewForm.register("rating", { valueAsNumber: true })}
                />
                <p className="text-xs text-destructive">{reviewForm.formState.errors.rating?.message}</p>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Comentario</label>
                <Textarea rows={4} {...reviewForm.register("comment")} />
                <p className="text-xs text-destructive">{reviewForm.formState.errors.comment?.message}</p>
              </div>
              <Button disabled={progress < 100} type="submit">
                Publicar reseña
              </Button>
              {progress < 100 ? (
                <p className="text-xs text-muted-foreground">Completá el curso para habilitar la reseña.</p>
              ) : null}
            </form>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}

