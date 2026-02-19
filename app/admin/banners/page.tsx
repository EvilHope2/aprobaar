"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";

import { BannerForm, type BannerValues } from "@/components/learnix/banner-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useCurrentUser, useLearnixStore } from "@/lib/demo/store";

export default function AdminBannersPage() {
  const user = useCurrentUser();
  const banners = useLearnixStore((state) => state.banners);
  const createBanner = useLearnixStore((state) => state.createBanner);
  const updateBanner = useLearnixStore((state) => state.updateBanner);
  const deleteBanner = useLearnixStore((state) => state.deleteBanner);

  const [openCreate, setOpenCreate] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  if (!user || user.role !== "admin") {
    return (
      <Card>
        <CardContent className="p-6 text-sm text-muted-foreground">
          Acceso restringido.{" "}
          <Link className="text-primary" href="/auth/login?next=/admin/banners">
            Iniciar sesión como admin
          </Link>
        </CardContent>
      </Card>
    );
  }

  const editingBanner = banners.find((item) => item.id === editingId);

  const onCreate = async (values: BannerValues) => {
    await createBanner(values);
    toast.success("Banner creado");
    setOpenCreate(false);
  };

  const onEdit = async (values: BannerValues) => {
    if (!editingId) return;
    await updateBanner(editingId, values);
    toast.success("Banner actualizado");
    setEditingId(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-semibold tracking-tight">Banners Home</h1>
        <Dialog open={openCreate} onOpenChange={setOpenCreate}>
          <DialogTrigger asChild>
            <Button>Nuevo banner</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Crear banner</DialogTitle>
            </DialogHeader>
            <BannerForm submitLabel="Crear" onSubmit={onCreate} />
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>CRUD de banners editables</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {banners
            .slice()
            .sort((a, b) => a.order - b.order)
            .map((banner) => (
              <div key={banner.id} className="space-y-2 rounded-md border p-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="font-medium">{banner.title}</p>
                    <p className="text-sm text-muted-foreground">{banner.subtitle}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={banner.enabled ? "default" : "secondary"}>
                      {banner.enabled ? "Activo" : "Inactivo"}
                    </Badge>
                    <Button size="sm" variant="outline" onClick={() => setEditingId(banner.id)}>
                      Editar
                    </Button>
                    <Button size="sm" variant="destructive" onClick={() => void deleteBanner(banner.id)}>
                      Borrar
                    </Button>
                  </div>
                </div>
              </div>
            ))}
        </CardContent>
      </Card>

      <Dialog open={Boolean(editingId)} onOpenChange={(open) => !open && setEditingId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar banner</DialogTitle>
          </DialogHeader>
          {editingBanner ? (
            <BannerForm
              initialValues={editingBanner}
              submitLabel="Guardar"
              onSubmit={onEdit}
            />
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}


