import { NextRequest, NextResponse } from "next/server";
import prisma from "@/libs/prisma";
import { getUserFromToken } from "@/utils/getUserFromToken";
import { auditCreate } from "@/utils/auditoria";
import { z } from "zod";

export const dynamic = "force-dynamic";

const FinanzaSchema = z.object({
  fecha: z.string().min(1, "La fecha es obligatoria."),
  tipo: z.enum(["INGRESO", "EGRESO"]),
  categoria: z
    .enum([
      "VENTA_HACIENDA",
      "COMPRA_HACIENDA",
      "SANIDAD",
      "ALIMENTACION",
      "PERSONAL",
      "INFRAESTRUCTURA",
      "OTRO",
    ])
    .optional(),
  concepto: z.string().min(1, "El concepto es obligatorio."),
  monto: z.coerce.number().positive("El monto debe ser mayor a 0."),
  observacion: z.string().optional().nullable(),
});

export async function GET() {
  try {
    const user = await getUserFromToken();
    if (!user?.establesimiento)
      return new NextResponse("No autorizado", { status: 401 });

    const movimientos = await prisma.movimientoFinanciero.findMany({
      where: { establesimiento: user.establesimiento },
      orderBy: { fecha: "desc" },
      take: 500,
    });
    return NextResponse.json(movimientos);
  } catch (error) {
    console.log("[FINANZA GET]", error);
    return new NextResponse("Error interno del servidor", { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getUserFromToken();
    if (!user) return new NextResponse("Usuario no autenticado", { status: 401 });
    const { usuario, establesimiento } = user;

    const parsed = FinanzaSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0].message },
        { status: 400 }
      );
    }
    const d = parsed.data;

    const nuevo = await auditCreate("MovimientoFinanciero", usuario, () =>
      prisma.movimientoFinanciero.create({
        data: {
          fecha: new Date(d.fecha),
          tipo: d.tipo,
          categoria: d.categoria ?? "OTRO",
          concepto: d.concepto,
          monto: d.monto,
          observacion: d.observacion ?? null,
          usuario,
          establesimiento,
        },
      })
    );
    return NextResponse.json(nuevo);
  } catch (error) {
    console.log("[FINANZA POST]", error);
    return new NextResponse("Error interno del servidor", { status: 500 });
  }
}
