"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { toast } from "sonner";

import { CourseForm, type CourseValues } from "@/components/learnix/course-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { DEMO_MODE } from "@/lib/config";
import { useCurrentUser, useLearnixStore } from "@/lib/demo/store";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function EditarCursoPage() {
  const params = useParams<{ id: string }>();
  const user = useCurrentUser();
  const courses = useLearnixStore((state) => state.courses);
  const modules = useLearnixStore((state) => state.modules);
  const lessons = useLearnixStore((state) => state.lessons);

  const updateCourse = useLearnixStore((state) => state.updateCourse);
  const createModule = useLearnixStore((state) => state.createModule);
  const createLesson = useLearnixStore((state) => state.createLesson);

  const [moduleTitle, setModuleTitle] = useState("");
  const [moduleOrder, setModuleOrder] = useState(1);

  const [lessonTitle, setLessonTitle] = useState("");
  const [lessonModuleId, setLessonModuleId] = useState("");
  const [lessonType, setLessonType] = useState<"video" | "pdf" | "text">("video");
  const [lessonOrder, setLessonOrder] = useState(1);
  const [videoUrl, setVideoUrl] = useState("");
  const [textContent, setTextContent] = useState("");
  const [pdfPath, setPdfPath] = useState("");
  const [uploading, setUploading] = useState(false);

  if (!user || (user.role !== "teacher" && user.role !== "admin")) {
    return (
      <Card>
        <CardContent className="p-6 text-sm text-muted-foreground">
          Acceso docente requerido. <Link className="text-primary" href={`/auth/login?next=/panel-docente/cursos/${params.id}/editar`}>Iniciar sesión</Link>
        </CardContent>
      </Card>
    );
  }

  const course = courses.find((item) => item.id === params.id && (item.teacherId === user.id || user.role === "admin"));
  if (!course) {
    return (
      <Card>
        <CardContent className="p-6 text-sm text-muted-foreground">Curso no encontrado.</CardContent>
      </Card>
    );
  }

  const courseModules = modules.filter((m) => m.courseId === course.id).sort((a, b) => a.order - b.order);
  const courseLessons = lessons.filter((l) => l.courseId === course.id).sort((a, b) => a.order - b.order);

  const onSubmit = async (values: CourseValues) => {
    await updateCourse(course.id, {
      ...values,
      learningPoints: course.learningPoints,
    });
    toast.success("Curso actualizado");
  };

  const onCreateModule = async () => {
    if (!moduleTitle.trim()) return;
    await createModule(course.id, moduleTitle.trim(), moduleOrder);
    setModuleTitle("");
    setModuleOrder(moduleOrder + 1);
    toast.success("Modulo creado");
  };

  const uploadPdf = async (file?: File) => {
    if (!file) return;
    if (DEMO_MODE) {
      setPdfPath(`demo/${file.name}`);
      return;
    }

    setUploading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const ext = file.name.split(".").pop() ?? "pdf";
      const path = `course-${course.id}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const upload = await supabase.storage.from("course-pdfs").upload(path, file, {
        cacheControl: "3600",
        upsert: false,
      });
      if (upload.error) throw upload.error;
      setPdfPath(path);
      toast.success("PDF subido");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Error subiendo PDF");
    } finally {
      setUploading(false);
    }
  };

  const onCreateLesson = async () => {
    if (!lessonModuleId || !lessonTitle.trim()) return;
    await createLesson(course.id, {
      moduleId: lessonModuleId,
      title: lessonTitle.trim(),
      type: lessonType,
      sortOrder: lessonOrder,
      contentUrl: lessonType === "video" ? videoUrl : undefined,
      filePath: lessonType === "pdf" ? pdfPath : undefined,
      textContent: lessonType === "text" ? textContent : undefined,
    });

    setLessonTitle("");
    setVideoUrl("");
    setTextContent("");
    setPdfPath("");
    setLessonOrder(lessonOrder + 1);
    toast.success("Leccion creada");
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <h1 className="text-3xl font-semibold tracking-tight">Editar curso</h1>
        <Badge variant="secondary">{course.status}</Badge>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{course.title}</CardTitle>
        </CardHeader>
        <CardContent>
          <CourseForm
            initialValues={{
              title: course.title,
              subtitle: course.subtitle,
              description: course.description,
              category: course.category,
              level: course.level,
              price: course.price,
              discountPercent: course.discountPercent,
              durationMinutes: course.durationMinutes,
              type: course.type,
              previewUrl: course.previewUrl,
              thumbnailUrl: course.thumbnailUrl,
              couponCode: course.couponCode,
              couponDiscountPercent: course.couponDiscountPercent,
              status: course.status,
            }}
            onSubmit={onSubmit}
            submitLabel="Guardar cambios"
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>CRUD modulos</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid gap-3 md:grid-cols-3">
            <Input value={moduleTitle} onChange={(e) => setModuleTitle(e.target.value)} placeholder="Titulo del modulo" />
            <Input type="number" value={moduleOrder} onChange={(e) => setModuleOrder(Number(e.target.value))} />
            <Button onClick={() => void onCreateModule()}>Crear modulo</Button>
          </div>

          <div className="space-y-2">
            {courseModules.map((module) => (
              <div key={module.id} className="rounded-md border p-3 text-sm">
                {module.order}. {module.title}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>CRUD lecciones (video/pdf/text)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid gap-3 md:grid-cols-2">
            <Input value={lessonTitle} onChange={(e) => setLessonTitle(e.target.value)} placeholder="Titulo de leccion" />
            <Select value={lessonModuleId} onValueChange={setLessonModuleId}>
              <SelectTrigger>
                <SelectValue placeholder="Modulo" />
              </SelectTrigger>
              <SelectContent>
                {courseModules.map((module) => (
                  <SelectItem key={module.id} value={module.id}>{module.title}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={lessonType} onValueChange={(value) => setLessonType(value as "video" | "pdf" | "text")}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="video">video</SelectItem>
                <SelectItem value="pdf">pdf</SelectItem>
                <SelectItem value="text">text</SelectItem>
              </SelectContent>
            </Select>

            <Input type="number" value={lessonOrder} onChange={(e) => setLessonOrder(Number(e.target.value))} placeholder="sort_order" />
          </div>

          {lessonType === "video" ? (
            <Input value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} placeholder="URL del video" />
          ) : null}

          {lessonType === "pdf" ? (
            <div className="space-y-2">
              <Input type="file" accept="application/pdf" disabled={uploading} onChange={(e) => void uploadPdf(e.target.files?.[0])} />
              {pdfPath ? <p className="text-xs text-muted-foreground">file_path: {pdfPath}</p> : null}
            </div>
          ) : null}

          {lessonType === "text" ? (
            <Textarea value={textContent} onChange={(e) => setTextContent(e.target.value)} rows={4} placeholder="Contenido de lectura" />
          ) : null}

          <Button onClick={() => void onCreateLesson()}>Crear leccion</Button>

          <div className="space-y-2">
            {courseLessons.map((lesson) => (
              <div key={lesson.id} className="rounded-md border p-3 text-sm">
                {lesson.order}. {lesson.title} - {lesson.type}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
