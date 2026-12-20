import { NextRequest, NextResponse } from "next/server";
import prisma from "@/libs/prisma";
import { getUserFromToken } from "@/utils/getUserFromToken";
import { auditCreate } from "@/utils/auditoria";
import { z } from "zod";

export const dynamic = "force-dynamic";

const ServicioSchema = z.object({
  fecha: z.string().min(1, "La fecha es obligatoria."),
  tipo: z.enum(["MONTA_NATURAL", "IA", "IATF"]).optional(),
  vacaId: z.string().min(1, "Seleccione la vaca."),
  toroCaravana: z.string().optional().nullable(),
  observacion: z.string().optional().nullable(),
});

export async function GET() {
  try {
    const user = await getUserFromToken();
    if (!user?.establesimiento)
      return new NextResponse("No autorizado", { status: 401 });

    const servicios = await prisma.servicio.findMany({
      where: { establesimiento: user.establesimiento },
      orderBy: { fecha: "desc" },
      include: { vaca: { select: { caravana: true } } },
      take: 300,
    });
    return NextResponse.json(servicios);
  } catch (error) {
    console.log("[SERVICIO GET]", error);
    return new NextResponse("Error interno del servidor", { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getUserFromToken();
    if (!user) return new NextResponse("Usuario no autenticado", { status: 401 });
    const { usuario, establesimiento } = user;

    const parsed = ServicioSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0].message },
        { status: 400 }
      );
    }
    const d = parsed.data;

    const nuevo = await auditCreate("Servicio", usuario, () =>
      prisma.servicio.create({
        data: {
          fecha: new Date(d.fecha),
          tipo: d.tipo ?? "MONTA_NATURAL",
          vacaId: d.vacaId,
          toroCaravana: d.toroCaravana ?? null,
          observacion: d.observacion ?? null,
          usuario,
          establesimiento,
        },
      })
    );
    return NextResponse.json(nuevo);
  } catch (error) {
    console.log("[SERVICIO POST]", error);
    return new NextResponse("Error interno del servidor", { status: 500 });
  }
}
