"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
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
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { courseSchema } from "@/lib/validations";

type CourseValues = z.infer<typeof courseSchema>;

interface CourseFormProps {
  initialValues?: Partial<CourseValues>;
  onSubmit: (values: CourseValues) => void | Promise<void>;
  submitLabel: string;
}

const defaultValues: CourseValues = {
  title: "",
  subtitle: "",
  description: "",
  category: "Apoyo Escolar",
  level: "Inicial",
  price: 25000,
  discountPercent: 0,
  durationMinutes: 60,
  type: "video",
  previewUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
  thumbnailUrl: "",
  couponCode: "",
  couponDiscountPercent: 0,
  status: "draft",
};

export function CourseForm({ initialValues, onSubmit, submitLabel }: CourseFormProps) {
  const [uploading, setUploading] = useState(false);

  const form = useForm<CourseValues>({
    resolver: zodResolver(courseSchema),
    defaultValues: {
      ...defaultValues,
      ...initialValues,
    },
  });

  const uploadThumbnail = async (file?: File) => {
    if (!file || DEMO_MODE) return;
    setUploading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const ext = file.name.split(".").pop() ?? "png";
      const path = `thumbnails/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const upload = await supabase.storage.from("thumbnails").upload(path, file, {
        cacheControl: "3600",
        upsert: false,
      });
      if (upload.error) throw upload.error;

      const { data } = supabase.storage.from("thumbnails").getPublicUrl(path);
      form.setValue("thumbnailUrl", data.publicUrl, { shouldValidate: true });
    } finally {
      setUploading(false);
    }
  };

  return (
    <form className="grid gap-4 md:grid-cols-2" onSubmit={form.handleSubmit(onSubmit)}>
      <div className="space-y-2 md:col-span-2">
        <label className="text-sm font-medium">Título</label>
        <Input {...form.register("title")} />
        <p className="text-xs text-destructive">{form.formState.errors.title?.message}</p>
      </div>

      <div className="space-y-2 md:col-span-2">
        <label className="text-sm font-medium">Subtítulo</label>
        <Input {...form.register("subtitle")} />
        <p className="text-xs text-destructive">{form.formState.errors.subtitle?.message}</p>
      </div>

      <div className="space-y-2 md:col-span-2">
        <label className="text-sm font-medium">Descripción</label>
        <Textarea rows={4} {...form.register("description")} />
        <p className="text-xs text-destructive">{form.formState.errors.description?.message}</p>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Categoría</label>
        <Input {...form.register("category")} />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Nivel</label>
        <Select defaultValue={form.getValues("level")} onValueChange={(v) => form.setValue("level", v as CourseValues["level"])}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="Inicial">Inicial</SelectItem>
            <SelectItem value="Intermedio">Intermedio</SelectItem>
            <SelectItem value="Avanzado">Avanzado</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Precio ARS</label>
        <Input type="number" {...form.register("price", { valueAsNumber: true })} />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Descuento %</label>
        <Input type="number" {...form.register("discountPercent", { valueAsNumber: true })} />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Duración (min)</label>
        <Input type="number" {...form.register("durationMinutes", { valueAsNumber: true })} />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Tipo</label>
        <Select defaultValue={form.getValues("type")} onValueChange={(v) => form.setValue("type", v as CourseValues["type"])}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="video">Video</SelectItem>
            <SelectItem value="pdf">PDF</SelectItem>
            <SelectItem value="mixed">Mixto</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2 md:col-span-2">
        <label className="text-sm font-medium">URL preview video</label>
        <Input {...form.register("previewUrl")} />
      </div>

      <div className="space-y-2 md:col-span-2">
        <label className="text-sm font-medium">URL thumbnail (opcional)</label>
        <Input {...form.register("thumbnailUrl")} />
        {!DEMO_MODE ? (
          <Input
            type="file"
            accept="image/*"
            disabled={uploading}
            onChange={(event) => void uploadThumbnail(event.target.files?.[0])}
          />
        ) : null}
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Cupón</label>
        <Input {...form.register("couponCode")} />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Cupón descuento %</label>
        <Input
          type="number"
          {...form.register("couponDiscountPercent", { valueAsNumber: true })}
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Estado</label>
        <Select defaultValue={form.getValues("status")} onValueChange={(v) => form.setValue("status", v as CourseValues["status"])}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="draft">Borrador</SelectItem>
            <SelectItem value="published">Publicado</SelectItem>
            <SelectItem value="hidden">Oculto</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="md:col-span-2">
        <Button type="submit">{submitLabel}</Button>
      </div>
    </form>
  );
}

export type { CourseValues };
