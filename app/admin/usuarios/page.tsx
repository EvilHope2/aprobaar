"use client";

import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useCurrentUser, useLearnixStore } from "@/lib/demo/store";

export default function AdminUsuariosPage() {
  const user = useCurrentUser();
  const users = useLearnixStore((state) => state.users);
  const toggleTeacherVerified = useLearnixStore((state) => state.toggleTeacherVerified);
  const setUserRole = useLearnixStore((state) => state.setUserRole);

  if (!user || user.role !== "admin") {
    return (
      <Card>
        <CardContent className="p-6 text-sm text-muted-foreground">
          Acceso restringido.{" "}
          <Link className="text-primary" href="/auth/login?next=/admin/usuarios">
            Iniciar sesión como admin
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-semibold tracking-tight">Usuarios</h1>
      <Card>
        <CardHeader>
          <CardTitle>Gestión de roles y docentes verificados</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {users.map((item) => (
            <div key={item.id} className="flex items-center justify-between rounded-md border p-3">
              <div>
                <p className="font-medium">{item.name}</p>
                <p className="text-sm text-muted-foreground">{item.email}</p>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant="secondary">{item.role}</Badge>
                <Select
                  defaultValue={item.role}
                  onValueChange={(value) => void setUserRole(item.id, value as "student" | "teacher" | "admin")}
                >
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="student">student</SelectItem>
                    <SelectItem value="teacher">teacher</SelectItem>
                    <SelectItem value="admin">admin</SelectItem>
                  </SelectContent>
                </Select>
                {item.role === "teacher" ? (
                  <label className="flex items-center gap-2 text-xs text-muted-foreground">
                    Verificado
                    <Switch
                      checked={item.verifiedTeacher}
                      onCheckedChange={(checked) => void toggleTeacherVerified(item.id, checked)}
                    />
                  </label>
                ) : null}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}



