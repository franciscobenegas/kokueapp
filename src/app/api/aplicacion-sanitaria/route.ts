import { NextRequest, NextResponse } from "next/server";
import prisma from "@/libs/prisma";
import { getUserFromToken } from "@/utils/getUserFromToken";
import { auditCreate } from "@/utils/auditoria";
import { z } from "zod";

export const dynamic = "force-dynamic";

const AplicacionSchema = z.object({
  productoId: z.string().min(1, "Seleccione el producto."),
  fecha: z.string().min(1, "La fecha es obligatoria."),
  dosis: z.coerce.number().optional().nullable(),
  responsable: z.string().optional().nullable(),
  observacion: z.string().optional().nullable(),
  loteFarmaco: z.string().optional().nullable(),
  vencimiento: z.string().optional().nullable(),
  // destino
  potreroId: z.string().optional().nullable(),
  categoriaId: z.string().optional().nullable(),
  // individual: lista de caravanas
  caravanas: z.array(z.string()).optional(),
});

export async function GET() {
  try {
    const user = await getUserFromToken();
    if (!user?.establesimiento)
      return new NextResponse("No autorizado", { status: 401 });

    const aplicaciones = await prisma.aplicacionSanitaria.findMany({
      where: { establesimiento: user.establesimiento },
      orderBy: { fecha: "desc" },
      include: {
        producto: { select: { nombre: true, tipo: true } },
        _count: { select: { items: true } },
      },
      take: 300,
    });
    return NextResponse.json(aplicaciones);
  } catch (error) {
    console.log("[APLICACION_SANITARIA GET]", error);
    return new NextResponse("Error interno del servidor", { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getUserFromToken();
    if (!user) return new NextResponse("Usuario no autenticado", { status: 401 });
    const { usuario, establesimiento } = user;

    const parsed = AplicacionSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0].message },
        { status: 400 }
      );
    }
    const d = parsed.data;

    const producto = await prisma.productoSanitario.findFirst({
      where: { id: d.productoId, establesimiento },
    });
    if (!producto)
      return NextResponse.json(
        { message: "Producto no encontrado." },
        { status: 404 }
      );

    const fecha = new Date(d.fecha);
    const proximaDosis = producto.frecuenciaDias
      ? new Date(fecha.getTime() + producto.frecuenciaDias * 86400000)
      : null;

    // Resolver caravanas -> animales (registro individual)
    let animalIds: string[] = [];
    if (d.caravanas && d.caravanas.length) {
      const limpias = d.caravanas
        .map((c) => c.trim())
        .filter((c) => c.length);
      const animales = await prisma.animal.findMany({
        where: { establesimiento, caravana: { in: limpias } },
        select: { id: true },
      });
      animalIds = animales.map((a) => a.id);
    }

    const nueva = await auditCreate("AplicacionSanitaria", usuario, () =>
      prisma.aplicacionSanitaria.create({
        data: {
          fecha,
          productoId: d.productoId,
          dosis: d.dosis ?? null,
          responsable: d.responsable ?? null,
          observacion: d.observacion ?? null,
          loteFarmaco: d.loteFarmaco ?? null,
          vencimiento: d.vencimiento ? new Date(d.vencimiento) : null,
          proximaDosis,
          potreroId: d.potreroId || null,
          categoriaId: d.categoriaId || null,
          usuario,
          establesimiento,
          ...(animalIds.length
            ? { items: { create: animalIds.map((animalId) => ({ animalId })) } }
            : {}),
        },
      })
    );

    return NextResponse.json({ ...nueva, animalesRegistrados: animalIds.length });
  } catch (error) {
    console.log("[APLICACION_SANITARIA POST]", error);
    return new NextResponse("Error interno del servidor", { status: 500 });
  }
}
