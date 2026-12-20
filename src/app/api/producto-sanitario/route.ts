import { NextRequest, NextResponse } from "next/server";
import prisma from "@/libs/prisma";
import { getUserFromToken } from "@/utils/getUserFromToken";
import { auditCreate } from "@/utils/auditoria";
import { z } from "zod";

export const dynamic = "force-dynamic";

const ProductoSchema = z.object({
  nombre: z.string().min(1, "El nombre es obligatorio."),
  tipo: z
    .enum(["VACUNA", "ANTIPARASITARIO", "VITAMINA", "ANTIBIOTICO", "OTRO"])
    .optional(),
  descripcion: z.string().optional().nullable(),
  dosisUnidad: z.string().optional().nullable(),
  frecuenciaDias: z.coerce.number().int().optional().nullable(),
  stock: z.coerce.number().optional(),
  stockMinimo: z.coerce.number().optional(),
});

export async function GET() {
  try {
    const user = await getUserFromToken();
    if (!user?.establesimiento)
      return new NextResponse("No autorizado", { status: 401 });

    const productos = await prisma.productoSanitario.findMany({
      where: { establesimiento: user.establesimiento },
      orderBy: { nombre: "asc" },
    });
    return NextResponse.json(productos);
  } catch (error) {
    console.log("[PRODUCTO_SANITARIO GET]", error);
    return new NextResponse("Error interno del servidor", { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getUserFromToken();
    if (!user) return new NextResponse("Usuario no autenticado", { status: 401 });
    const { usuario, establesimiento } = user;

    const parsed = ProductoSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0].message },
        { status: 400 }
      );
    }
    const d = parsed.data;

    const nuevo = await auditCreate("ProductoSanitario", usuario, () =>
      prisma.productoSanitario.create({
        data: {
          nombre: d.nombre,
          tipo: d.tipo ?? "VACUNA",
          descripcion: d.descripcion ?? null,
          dosisUnidad: d.dosisUnidad ?? null,
          frecuenciaDias: d.frecuenciaDias ?? null,
          stock: d.stock ?? 0,
          stockMinimo: d.stockMinimo ?? 0,
          usuario,
          establesimiento,
        },
      })
    );
    return NextResponse.json(nuevo);
  } catch (error) {
    console.log("[PRODUCTO_SANITARIO POST]", error);
    return new NextResponse("Error interno del servidor", { status: 500 });
  }
}
