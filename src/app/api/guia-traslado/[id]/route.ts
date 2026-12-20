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

    const existente = await prisma.guiaTraslado.findFirst({
      where: { id, establesimiento: user.establesimiento },
    });
    if (!existente)
      return new NextResponse("Guía no encontrada", { status: 404 });

    const actualizada = await auditUpdate(
      "GuiaTraslado",
      user.usuario,
      id,
      () => prisma.guiaTraslado.findUnique({ where: { id } }),
      () =>
        prisma.guiaTraslado.update({
          where: { id },
          data: {
            ...(data.numero !== undefined && { numero: data.numero }),
            ...(data.fecha !== undefined && { fecha: new Date(data.fecha) }),
            ...(data.origen !== undefined && { origen: data.origen }),
            ...(data.destino !== undefined && { destino: data.destino }),
            ...(data.transportista !== undefined && {
              transportista: data.transportista,
            }),
            ...(data.chapaCamion !== undefined && {
              chapaCamion: data.chapaCamion,
            }),
            ...(data.cantidadAnimales !== undefined && {
              cantidadAnimales: data.cantidadAnimales,
            }),
            ...(data.estado !== undefined && { estado: data.estado }),
            ...(data.observacion !== undefined && {
              observacion: data.observacion,
            }),
          },
        })
    );
    return NextResponse.json(actualizada);
  } catch (error) {
    console.log("[GUIA PUT]", error);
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
    const existente = await prisma.guiaTraslado.findFirst({
      where: { id, establesimiento: user.establesimiento },
    });
    if (!existente)
      return new NextResponse("Guía no encontrada", { status: 404 });

    await auditDelete(
      "GuiaTraslado",
      user.usuario,
      id,
      () => prisma.guiaTraslado.findUnique({ where: { id } }),
      () => prisma.guiaTraslado.delete({ where: { id } })
    );
    return NextResponse.json({ message: "Guía eliminada." });
  } catch (error) {
    console.log("[GUIA DELETE]", error);
    return new NextResponse("Error interno del servidor", { status: 500 });
  }
}
