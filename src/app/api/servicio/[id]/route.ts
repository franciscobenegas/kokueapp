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

    const existente = await prisma.servicio.findFirst({
      where: { id, establesimiento: user.establesimiento },
    });
    if (!existente)
      return new NextResponse("Servicio no encontrado", { status: 404 });

    const actualizado = await auditUpdate(
      "Servicio",
      user.usuario,
      id,
      () => prisma.servicio.findUnique({ where: { id } }),
      () =>
        prisma.servicio.update({
          where: { id },
          data: {
            ...(data.fecha !== undefined && { fecha: new Date(data.fecha) }),
            ...(data.tipo !== undefined && { tipo: data.tipo }),
            ...(data.vacaId !== undefined && { vacaId: data.vacaId }),
            ...(data.toroCaravana !== undefined && {
              toroCaravana: data.toroCaravana,
            }),
            ...(data.observacion !== undefined && {
              observacion: data.observacion,
            }),
          },
        })
    );
    return NextResponse.json(actualizado);
  } catch (error) {
    console.log("[SERVICIO PUT]", error);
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
    const existente = await prisma.servicio.findFirst({
      where: { id, establesimiento: user.establesimiento },
    });
    if (!existente)
      return new NextResponse("Servicio no encontrado", { status: 404 });

    await auditDelete(
      "Servicio",
      user.usuario,
      id,
      () => prisma.servicio.findUnique({ where: { id } }),
      () => prisma.servicio.delete({ where: { id } })
    );
    return NextResponse.json({ message: "Servicio eliminado." });
  } catch (error) {
    console.log("[SERVICIO DELETE]", error);
    return new NextResponse("Error interno del servidor", { status: 500 });
  }
}
