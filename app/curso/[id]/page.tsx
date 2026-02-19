"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { getLessonsByCourse, getModulesByCourse } from "@/lib/demo/selectors";
import { useCurrentUser, useLearnixStore } from "@/lib/demo/store";
import { formatArs, withDiscount } from "@/lib/utils";

export default function CursoDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const user = useCurrentUser();

  const courses = useLearnixStore((state) => state.courses);
  const users = useLearnixStore((state) => state.users);
  const modules = useLearnixStore((state) => state.modules);
  const lessons = useLearnixStore((state) => state.lessons);
  const reviews = useLearnixStore((state) => state.reviews);
  const enrollments = useLearnixStore((state) => state.enrollments);
  const purchaseCourse = useLearnixStore((state) => state.purchaseCourse);

  const [coupon, setCoupon] = useState("");

  const course = courses.find((item) => item.id === params.id);
  const teacher = users.find((item) => item.id === course?.teacherId);

  const courseModules = useMemo(
    () => (course ? getModulesByCourse(modules, course.id) : []),
    [course, modules],
  );
  const courseLessons = useMemo(
    () => (course ? getLessonsByCourse(lessons, course.id) : []),
    [course, lessons],
  );

  if (!course) {
    return (
      <Card>
        <CardContent className="p-6">Curso no encontrado.</CardContent>
      </Card>
    );
  }

  const isEnrolled = Boolean(
    user && enrollments.some((enrollment) => enrollment.courseId === course.id && enrollment.userId === user.id),
  );

  const courseReviews = reviews.filter((review) => review.courseId === course.id);
  const basePrice = withDiscount(course.price, course.discountPercent);

  const couponValid =
    coupon &&
    course.couponCode &&
    course.couponDiscountPercent &&
    coupon.toUpperCase() === course.couponCode.toUpperCase();
  const finalPrice = couponValid ? withDiscount(basePrice, course.couponDiscountPercent) : basePrice;

  const handlePurchase = async () => {
    const result = await purchaseCourse(course.id, coupon);
    if (!result.ok) {
      toast.error(result.message);
      if (!user) router.push(`/auth/login?next=/curso/${course.id}`);
      return;
    }
    toast.success(result.message);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <div className="space-y-6">
        <section className="rounded-2xl border bg-card p-6">
          <div className="space-y-3">
            <div className="flex gap-2">
              <Badge variant="secondary">{course.category}</Badge>
              {course.discountPercent > 0 ? <Badge>{course.discountPercent}% OFF</Badge> : null}
            </div>
            <h1 className="text-3xl font-semibold tracking-tight">{course.title}</h1>
            <p className="text-muted-foreground">{course.subtitle}</p>
            <p className="text-sm text-muted-foreground">Por {teacher?.name ?? "Docente"}</p>
          </div>

          <div className="mt-6 overflow-hidden rounded-xl border bg-muted/40">
            <iframe
              title={`preview-${course.title}`}
              src={course.previewUrl}
              className="aspect-video w-full"
              allowFullScreen
            />
          </div>
        </section>

        <Card>
          <CardHeader>
            <CardTitle>Lo que vas a aprender</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {course.learningPoints.map((point) => (
                <li key={point}>- {point}</li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Temario</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {courseModules.map((module) => (
              <div key={module.id} className="space-y-2">
                <h3 className="font-medium">{module.title}</h3>
                <ul className="space-y-1 text-sm text-muted-foreground">
                  {courseLessons
                    .filter((lesson) => lesson.moduleId === module.id)
                    .map((lesson) => (
                      <li key={lesson.id} className="flex items-center justify-between rounded-md border px-3 py-2">
                        <span>{lesson.title}</span>
                        <Badge variant="outline">{lesson.type}</Badge>
                      </li>
                    ))}
                </ul>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Reseñas ({courseReviews.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {courseReviews.length === 0 ? (
              <p className="text-sm text-muted-foreground">Sin reseñas todavía.</p>
            ) : (
              courseReviews.map((review) => {
                const reviewer = users.find((u) => u.id === review.userId);
                return (
                  <div key={review.id} className="rounded-md border p-3">
                    <p className="text-sm font-medium">
                      {reviewer?.name ?? "Alumno"} - {review.rating}/5
                    </p>
                    <p className="text-sm text-muted-foreground">{review.comment}</p>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>
      </div>

      <aside className="space-y-4 lg:sticky lg:top-24 lg:h-fit">
        <Card>
          <CardHeader>
            <CardTitle>Comprar curso</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1">
              {course.discountPercent > 0 ? (
                <p className="text-sm text-muted-foreground line-through">{formatArs(course.price)}</p>
              ) : null}
              <p className="text-3xl font-semibold">{formatArs(finalPrice)}</p>
              <p className="text-xs text-muted-foreground">Pago demo habilitado</p>
            </div>
            <Separator />
            <div className="space-y-2">
              <label className="text-sm font-medium">Cupón</label>
              <Input
                value={coupon}
                onChange={(event) => setCoupon(event.target.value)}
                placeholder="Ej: VUELTAACLASE"
              />
            </div>
            {course.couponCode ? (
              <p className="text-xs text-muted-foreground">Cupón de prueba: {course.couponCode}</p>
            ) : null}

            {isEnrolled ? (
              <Button className="w-full" asChild>
                <Link href={`/aprender/${course.id}`}>Ir a aprender</Link>
              </Button>
            ) : (
              <Button className="w-full" onClick={() => void handlePurchase()}>
                Comprar (demo)
              </Button>
            )}
          </CardContent>
        </Card>
      </aside>
    </div>
  );
}


