import { NextRequest, NextResponse } from "next/server";
import prisma from "@/libs/prisma";
import { getUserFromToken } from "@/utils/getUserFromToken";
import { auditCreate } from "@/utils/auditoria";
import { z } from "zod";

export const dynamic = "force-dynamic";

const DiagnosticoSchema = z.object({
  fecha: z.string().min(1, "La fecha es obligatoria."),
  animalId: z.string().min(1, "Seleccione el animal."),
  servicioId: z.string().optional().nullable(),
  resultado: z.enum(["PENDIENTE", "PRENADA", "VACIA"]).optional(),
  observacion: z.string().optional().nullable(),
});

export async function GET() {
  try {
    const user = await getUserFromToken();
    if (!user?.establesimiento)
      return new NextResponse("No autorizado", { status: 401 });

    const diagnosticos = await prisma.diagnosticoPrenez.findMany({
      where: { establesimiento: user.establesimiento },
      orderBy: { fecha: "desc" },
      include: { animal: { select: { caravana: true } } },
      take: 300,
    });
    return NextResponse.json(diagnosticos);
  } catch (error) {
    console.log("[DIAGNOSTICO GET]", error);
    return new NextResponse("Error interno del servidor", { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getUserFromToken();
    if (!user) return new NextResponse("Usuario no autenticado", { status: 401 });
    const { usuario, establesimiento } = user;

    const parsed = DiagnosticoSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0].message },
        { status: 400 }
      );
    }
    const d = parsed.data;

    const nuevo = await auditCreate("DiagnosticoPrenez", usuario, () =>
      prisma.diagnosticoPrenez.create({
        data: {
          fecha: new Date(d.fecha),
          animalId: d.animalId,
          servicioId: d.servicioId || null,
          resultado: d.resultado ?? "PENDIENTE",
          observacion: d.observacion ?? null,
          usuario,
          establesimiento,
        },
      })
    );
    return NextResponse.json(nuevo);
  } catch (error) {
    console.log("[DIAGNOSTICO POST]", error);
    return new NextResponse("Error interno del servidor", { status: 500 });
  }
}
