"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useCurrentUser, useLearnixStore } from "@/lib/demo/store";
import { profileSchema } from "@/lib/validations";

type ProfileValues = z.infer<typeof profileSchema>;

export default function PerfilPage() {
  const router = useRouter();
  const user = useCurrentUser();
  const updateProfile = useLearnixStore((state) => state.updateProfile);

  const form = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name ?? "",
      bio: user?.bio ?? "",
    },
  });

  useEffect(() => {
    if (!user) {
      router.push("/auth/login?next=/perfil");
      return;
    }

    form.reset({
      name: user.name,
      bio: user.bio ?? "",
    });
  }, [form, router, user]);

  if (!user) return null;

  const onSubmit = async (values: ProfileValues) => {
    await updateProfile(user.id, values);
    toast.success("Perfil actualizado");
  };

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">Mi perfil</h1>
        <div className="flex gap-2">
          <Badge variant="secondary">{user.role}</Badge>
          {user.role === "teacher" && user.verifiedTeacher ? <Badge>Docente verificado</Badge> : null}
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Datos básicos</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
            <div className="space-y-2">
              <label className="text-sm font-medium">Nombre</label>
              <Input {...form.register("name")} />
              <p className="text-xs text-destructive">{form.formState.errors.name?.message}</p>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Bio</label>
              <Textarea {...form.register("bio")} rows={4} />
              <p className="text-xs text-destructive">{form.formState.errors.bio?.message}</p>
            </div>
            <Button type="submit">Guardar cambios</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}



