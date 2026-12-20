import { redirect } from "next/navigation";
import { getUserFromToken } from "@/utils/getUserFromToken";
import prisma from "@/libs/prisma";
import { Truck } from "lucide-react";
import { TrazabilidadClient } from "./components/TrazabilidadClient";

export default async function TrazabilidadPage() {
  const user = await getUserFromToken();
  if (!user?.establesimiento) {
    redirect("/auth/login");
  }

  const guias = await prisma.guiaTraslado.findMany({
    where: { establesimiento: user.establesimiento },
    orderBy: { fecha: "desc" },
    take: 500,
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Truck className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Trazabilidad — Guías de traslado</h1>
          <p className="text-sm text-muted-foreground">
            Registro de guías de traslado (COTA) para movimientos de hacienda.
          </p>
        </div>
      </div>

      <TrazabilidadClient
        guias={guias.map((g) => ({
          id: g.id,
          numero: g.numero,
          fecha: g.fecha,
          origen: g.origen,
          destino: g.destino,
          transportista: g.transportista,
          chapaCamion: g.chapaCamion,
          cantidadAnimales: g.cantidadAnimales,
          estado: g.estado,
          observacion: g.observacion,
        }))}
      />
    </div>
  );
}
