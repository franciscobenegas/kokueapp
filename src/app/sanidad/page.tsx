import { redirect } from "next/navigation";
import { getUserFromToken } from "@/utils/getUserFromToken";
import prisma from "@/libs/prisma";
import { Syringe } from "lucide-react";
import { SanidadClient } from "./components/SanidadClient";

export default async function SanidadPage() {
  const user = await getUserFromToken();
  if (!user?.establesimiento) {
    redirect("/auth/login");
  }
  const where = { establesimiento: user.establesimiento };

  const [productos, aplicaciones, potreros, categorias] = await Promise.all([
    prisma.productoSanitario.findMany({ where, orderBy: { nombre: "asc" } }),
    prisma.aplicacionSanitaria.findMany({
      where,
      orderBy: { fecha: "desc" },
      include: {
        producto: { select: { nombre: true, tipo: true } },
        _count: { select: { items: true } },
      },
      take: 300,
    }),
    prisma.potrero.findMany({
      where,
      select: { id: true, nombre: true },
      orderBy: { nombre: "asc" },
    }),
    prisma.categoria.findMany({
      where,
      select: { id: true, nombre: true },
      orderBy: { nombre: "asc" },
    }),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Syringe className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Sanidad</h1>
          <p className="text-sm text-muted-foreground">
            Catálogo de productos, registro de vacunas/tratamientos y próximas
            dosis.
          </p>
        </div>
      </div>

      <SanidadClient
        productos={productos.map((p) => ({
          id: p.id,
          nombre: p.nombre,
          tipo: p.tipo,
          dosisUnidad: p.dosisUnidad,
          frecuenciaDias: p.frecuenciaDias,
          stock: p.stock,
          stockMinimo: p.stockMinimo,
        }))}
        aplicaciones={aplicaciones.map((a) => ({
          id: a.id,
          fecha: a.fecha,
          proximaDosis: a.proximaDosis,
          dosis: a.dosis,
          responsable: a.responsable,
          observacion: a.observacion,
          producto: a.producto,
          items: a._count.items,
        }))}
        potreros={potreros}
        categorias={categorias}
      />
    </div>
  );
}
