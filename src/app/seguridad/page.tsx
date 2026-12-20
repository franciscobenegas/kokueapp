import { redirect } from "next/navigation";
import { getUserFromToken } from "@/utils/getUserFromToken";
import { ShieldCheck } from "lucide-react";
import {
  AuditoriaList,
  AccesosUsuarios,
  CambiarPassword,
} from "./components";

export default async function SeguridadPage() {
  const user = await getUserFromToken();
  if (!user) {
    redirect("/auth/login");
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <ShieldCheck className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Seguridad</h1>
          <p className="text-sm text-muted-foreground">
            Auditoría de operaciones, control de accesos y contraseña de tu
            cuenta.
          </p>
        </div>
      </div>

      <AuditoriaList />
      <AccesosUsuarios />
      <CambiarPassword />
    </div>
  );
}
