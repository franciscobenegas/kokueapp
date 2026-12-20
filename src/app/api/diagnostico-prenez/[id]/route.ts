import { NextRequest, NextResponse } from "next/server";
import prisma from "@/libs/prisma";
import { getUserFromToken } from "@/utils/getUserFromToken";
import { auditUpdate, auditDelete } from "@/utils/auditoria";

export const dynamic = "force-dynamic";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getUserFromToken();
    if (!user?.establesimiento)
      return new NextResponse("No autorizado", { status: 401 });

    const { id } = await params;
    const data = await req.json();

    const existente = await prisma.diagnosticoPrenez.findFirst({
      where: { id, establesimiento: user.establesimiento },
    });
    if (!existente)
      return new NextResponse("Diagnóstico no encontrado", { status: 404 });

    const actualizado = await auditUpdate(
      "DiagnosticoPrenez",
      user.usuario,
      id,
      () => prisma.diagnosticoPrenez.findUnique({ where: { id } }),
      () =>
        prisma.diagnosticoPrenez.update({
          where: { id },
          data: {
            ...(data.fecha !== undefined && { fecha: new Date(data.fecha) }),
            ...(data.animalId !== undefined && { animalId: data.animalId }),
            ...(data.resultado !== undefined && { resultado: data.resultado }),
            ...(data.observacion !== undefined && {
              observacion: data.observacion,
            }),
          },
        })
    );
    return NextResponse.json(actualizado);
  } catch (error) {
    console.log("[DIAGNOSTICO PUT]", error);
    return new NextResponse("Error interno del servidor", { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getUserFromToken();
    if (!user?.establesimiento)
      return new NextResponse("No autorizado", { status: 401 });

    const { id } = await params;
    const existente = await prisma.diagnosticoPrenez.findFirst({
      where: { id, establesimiento: user.establesimiento },
    });
    if (!existente)
      return new NextResponse("Diagnóstico no encontrado", { status: 404 });

    await auditDelete(
      "DiagnosticoPrenez",
      user.usuario,
      id,
      () => prisma.diagnosticoPrenez.findUnique({ where: { id } }),
      () => prisma.diagnosticoPrenez.delete({ where: { id } })
    );
    return NextResponse.json({ message: "Diagnóstico eliminado." });
  } catch (error) {
    console.log("[DIAGNOSTICO DELETE]", error);
    return new NextResponse("Error interno del servidor", { status: 500 });
  }
}
