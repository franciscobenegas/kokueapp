import { NextRequest, NextResponse } from "next/server";
import prisma from "@/libs/prisma";
import { getUserFromToken } from "@/utils/getUserFromToken";
import { auditCreate } from "@/utils/auditoria";
import { z } from "zod";

export const dynamic = "force-dynamic";

const GuiaSchema = z.object({
  numero: z.string().min(1, "El número de guía es obligatorio."),
  fecha: z.string().min(1, "La fecha es obligatoria."),
  origen: z.string().min(1, "El origen es obligatorio."),
  destino: z.string().min(1, "El destino es obligatorio."),
  transportista: z.string().optional().nullable(),
  chapaCamion: z.string().optional().nullable(),
  cantidadAnimales: z.coerce.number().int().optional(),
  estado: z.enum(["EMITIDA", "EN_TRANSITO", "CERRADA", "ANULADA"]).optional(),
  observacion: z.string().optional().nullable(),
});

export async function GET() {
  try {
    const user = await getUserFromToken();
    if (!user?.establesimiento)
      return new NextResponse("No autorizado", { status: 401 });

    const guias = await prisma.guiaTraslado.findMany({
      where: { establesimiento: user.establesimiento },
      orderBy: { fecha: "desc" },
      take: 500,
    });
    return NextResponse.json(guias);
  } catch (error) {
    console.log("[GUIA GET]", error);
    return new NextResponse("Error interno del servidor", { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getUserFromToken();
    if (!user) return new NextResponse("Usuario no autenticado", { status: 401 });
    const { usuario, establesimiento } = user;

    const parsed = GuiaSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0].message },
        { status: 400 }
      );
    }
    const d = parsed.data;

    const nueva = await auditCreate("GuiaTraslado", usuario, () =>
      prisma.guiaTraslado.create({
        data: {
          numero: d.numero,
          fecha: new Date(d.fecha),
          origen: d.origen,
          destino: d.destino,
          transportista: d.transportista ?? null,
          chapaCamion: d.chapaCamion ?? null,
          cantidadAnimales: d.cantidadAnimales ?? 0,
          estado: d.estado ?? "EMITIDA",
          observacion: d.observacion ?? null,
          usuario,
          establesimiento,
        },
      })
    );
    return NextResponse.json(nueva);
  } catch (error) {
    console.log("[GUIA POST]", error);
    return new NextResponse("Error interno del servidor", { status: 500 });
  }
}
