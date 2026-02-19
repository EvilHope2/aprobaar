"use client";

import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useCurrentUser, useLearnixStore } from "@/lib/demo/store";
import { formatArs } from "@/lib/utils";

export default function AdminPage() {
  const user = useCurrentUser();
  const users = useLearnixStore((state) => state.users);
  const courses = useLearnixStore((state) => state.courses);
  const enrollments = useLearnixStore((state) => state.enrollments);

  if (!user || user.role !== "admin") {
    return (
      <Card>
        <CardContent className="p-6 text-sm text-muted-foreground">
          Acceso restringido.{" "}
          <Link className="text-primary" href="/auth/login?next=/admin">
            Iniciar sesión como admin
          </Link>
        </CardContent>
      </Card>
    );
  }

  const studentCount = users.filter((u) => u.role === "student").length;
  const teacherCount = users.filter((u) => u.role === "teacher").length;
  const totalDemoSales = enrollments.reduce((acc, item) => acc + item.pricePaid, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Admin Learnix</h1>
        <p className="text-muted-foreground">Métricas generales y herramientas de moderación.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card><CardHeader><CardTitle className="text-sm text-muted-foreground">Total cursos</CardTitle></CardHeader><CardContent className="text-2xl font-semibold">{courses.length}</CardContent></Card>
        <Card><CardHeader><CardTitle className="text-sm text-muted-foreground">Total alumnos</CardTitle></CardHeader><CardContent className="text-2xl font-semibold">{studentCount}</CardContent></Card>
        <Card><CardHeader><CardTitle className="text-sm text-muted-foreground">Total docentes</CardTitle></CardHeader><CardContent className="text-2xl font-semibold">{teacherCount}</CardContent></Card>
        <Card><CardHeader><CardTitle className="text-sm text-muted-foreground">Ventas demo</CardTitle></CardHeader><CardContent className="text-2xl font-semibold">{formatArs(totalDemoSales)}</CardContent></Card>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button asChild><Link href="/admin/banners">Gestionar banners</Link></Button>
        <Button variant="outline" asChild><Link href="/admin/cursos">Moderar cursos</Link></Button>
        <Button variant="outline" asChild><Link href="/admin/usuarios">Gestionar usuarios</Link></Button>
      </div>
    </div>
  );
}


