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

    const existente = await prisma.aplicacionSanitaria.findFirst({
      where: { id, establesimiento: user.establesimiento },
    });
    if (!existente)
      return new NextResponse("Aplicación no encontrada", { status: 404 });

    const actualizado = await auditUpdate(
      "AplicacionSanitaria",
      user.usuario,
      id,
      () => prisma.aplicacionSanitaria.findUnique({ where: { id } }),
      () =>
        prisma.aplicacionSanitaria.update({
          where: { id },
          data: {
            ...(data.fecha !== undefined && { fecha: new Date(data.fecha) }),
            ...(data.dosis !== undefined && { dosis: data.dosis }),
            ...(data.responsable !== undefined && {
              responsable: data.responsable,
            }),
            ...(data.observacion !== undefined && {
              observacion: data.observacion,
            }),
            ...(data.loteFarmaco !== undefined && {
              loteFarmaco: data.loteFarmaco,
            }),
            ...(data.vencimiento !== undefined && {
              vencimiento: data.vencimiento ? new Date(data.vencimiento) : null,
            }),
          },
        })
    );
    return NextResponse.json(actualizado);
  } catch (error) {
    console.log("[APLICACION_SANITARIA PUT]", error);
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
    const existente = await prisma.aplicacionSanitaria.findFirst({
      where: { id, establesimiento: user.establesimiento },
    });
    if (!existente)
      return new NextResponse("Aplicación no encontrada", { status: 404 });

    await auditDelete(
      "AplicacionSanitaria",
      user.usuario,
      id,
      () => prisma.aplicacionSanitaria.findUnique({ where: { id } }),
      () => prisma.aplicacionSanitaria.delete({ where: { id } })
    );
    return NextResponse.json({ message: "Aplicación eliminada." });
  } catch (error) {
    console.log("[APLICACION_SANITARIA DELETE]", error);
    return new NextResponse("Error interno del servidor", { status: 500 });
  }
}
