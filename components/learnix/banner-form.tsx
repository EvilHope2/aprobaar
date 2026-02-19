"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { bannerSchema } from "@/lib/validations";

type BannerValues = z.infer<typeof bannerSchema>;

interface BannerFormProps {
  initialValues?: Partial<BannerValues>;
  submitLabel: string;
  onSubmit: (values: BannerValues) => void | Promise<void>;
}

export function BannerForm({ initialValues, onSubmit, submitLabel }: BannerFormProps) {
  const [enabled, setEnabled] = useState(initialValues?.enabled ?? true);

  const form = useForm<BannerValues>({
    resolver: zodResolver(bannerSchema),
    defaultValues: {
      title: initialValues?.title ?? "",
      subtitle: initialValues?.subtitle ?? "",
      ctaText: initialValues?.ctaText ?? "",
      ctaLink: initialValues?.ctaLink ?? "/cursos",
      badgeText: initialValues?.badgeText ?? "Promo",
      enabled,
      order: initialValues?.order ?? 1,
    },
  });

  return (
    <form className="grid gap-3" onSubmit={form.handleSubmit(onSubmit)}>
      <Input placeholder="Título" {...form.register("title")} />
      <Input placeholder="Subtítulo" {...form.register("subtitle")} />
      <div className="grid gap-3 md:grid-cols-2">
        <Input placeholder="CTA" {...form.register("ctaText")} />
        <Input placeholder="Link CTA" {...form.register("ctaLink")} />
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <Input placeholder="Badge" {...form.register("badgeText")} />
        <Input
          type="number"
          placeholder="Order"
          {...form.register("order", { valueAsNumber: true })}
        />
      </div>
      <label className="flex items-center justify-between rounded-md border px-3 py-2 text-sm">
        Banner habilitado
        <Switch
          checked={enabled}
          onCheckedChange={(value) => {
            setEnabled(value);
            form.setValue("enabled", value);
          }}
        />
      </label>
      <Button type="submit">{submitLabel}</Button>
    </form>
  );
}

export type { BannerValues };


