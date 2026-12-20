import { redirect } from "next/navigation";
import { getUserFromToken } from "@/utils/getUserFromToken";
import prisma from "@/libs/prisma";
import { Beef } from "lucide-react";
import { AnimalesClient } from "./components/AnimalesClient";

export default async function AnimalesPage() {
  const user = await getUserFromToken();
  if (!user?.establesimiento) {
    redirect("/auth/login");
  }

  const where = { establesimiento: user.establesimiento };

  const [animales, categorias, razas, propietarios, potreros] =
    await Promise.all([
      prisma.animal.findMany({
        where,
        orderBy: { createdAt: "desc" },
        include: {
          categoria: { select: { nombre: true } },
          raza: { select: { nombre: true } },
          propietario: { select: { nombre: true } },
          potrero: { select: { nombre: true } },
        },
      }),
      prisma.categoria.findMany({
        where,
        select: { id: true, nombre: true },
        orderBy: { nombre: "asc" },
      }),
      prisma.tipoRaza.findMany({
        where,
        select: { id: true, nombre: true },
        orderBy: { nombre: "asc" },
      }),
      prisma.propietario.findMany({
        where,
        select: { id: true, nombre: true },
        orderBy: { nombre: "asc" },
      }),
      prisma.potrero.findMany({
        where,
        select: { id: true, nombre: true },
        orderBy: { nombre: "asc" },
      }),
    ]);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Beef className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Hacienda — Animales</h1>
          <p className="text-sm text-muted-foreground">
            Ficha individual de cada animal por caravana. Base para sanidad,
            reproducción y trazabilidad.
          </p>
        </div>
      </div>

      <AnimalesClient
        animales={animales}
        categorias={categorias}
        razas={razas}
        propietarios={propietarios}
        potreros={potreros}
      />
    </div>
  );
}
