import { redirect } from "next/navigation";
import { getUserFromToken } from "@/utils/getUserFromToken";
import prisma from "@/libs/prisma";
import { HeartPulse } from "lucide-react";
import { ReproduccionClient } from "./components/ReproduccionClient";

export default async function ReproduccionPage() {
  const user = await getUserFromToken();
  if (!user?.establesimiento) {
    redirect("/auth/login");
  }
  const where = { establesimiento: user.establesimiento };

  const [servicios, diagnosticos, hembras] = await Promise.all([
    prisma.servicio.findMany({
      where,
      orderBy: { fecha: "desc" },
      include: { vaca: { select: { caravana: true } } },
      take: 300,
    }),
    prisma.diagnosticoPrenez.findMany({
      where,
      orderBy: { fecha: "desc" },
      include: { animal: { select: { caravana: true } } },
      take: 300,
    }),
    prisma.animal.findMany({
      where: { ...where, sexo: "Hembra", estado: "ACTIVO" },
      select: { id: true, caravana: true },
      orderBy: { caravana: "asc" },
    }),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <HeartPulse className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Reproducción</h1>
          <p className="text-sm text-muted-foreground">
            Servicios, diagnósticos de preñez e índices reproductivos.
          </p>
        </div>
      </div>

      <ReproduccionClient
        servicios={servicios.map((s) => ({
          id: s.id,
          fecha: s.fecha,
          tipo: s.tipo,
          vacaId: s.vacaId,
          toroCaravana: s.toroCaravana,
          observacion: s.observacion,
          vaca: s.vaca,
        }))}
        diagnosticos={diagnosticos.map((d) => ({
          id: d.id,
          fecha: d.fecha,
          animalId: d.animalId,
          resultado: d.resultado,
          observacion: d.observacion,
          animal: d.animal,
        }))}
        hembras={hembras}
      />
    </div>
  );
}
