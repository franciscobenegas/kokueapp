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

    const existente = await prisma.movimientoFinanciero.findFirst({
      where: { id, establesimiento: user.establesimiento },
    });
    if (!existente)
      return new NextResponse("Movimiento no encontrado", { status: 404 });

    const actualizado = await auditUpdate(
      "MovimientoFinanciero",
      user.usuario,
      id,
      () => prisma.movimientoFinanciero.findUnique({ where: { id } }),
      () =>
        prisma.movimientoFinanciero.update({
          where: { id },
          data: {
            ...(data.fecha !== undefined && { fecha: new Date(data.fecha) }),
            ...(data.tipo !== undefined && { tipo: data.tipo }),
            ...(data.categoria !== undefined && { categoria: data.categoria }),
            ...(data.concepto !== undefined && { concepto: data.concepto }),
            ...(data.monto !== undefined && { monto: data.monto }),
            ...(data.observacion !== undefined && {
              observacion: data.observacion,
            }),
          },
        })
    );
    return NextResponse.json(actualizado);
  } catch (error) {
    console.log("[FINANZA PUT]", error);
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
    const existente = await prisma.movimientoFinanciero.findFirst({
      where: { id, establesimiento: user.establesimiento },
    });
    if (!existente)
      return new NextResponse("Movimiento no encontrado", { status: 404 });

    await auditDelete(
      "MovimientoFinanciero",
      user.usuario,
      id,
      () => prisma.movimientoFinanciero.findUnique({ where: { id } }),
      () => prisma.movimientoFinanciero.delete({ where: { id } })
    );
    return NextResponse.json({ message: "Movimiento eliminado." });
  } catch (error) {
    console.log("[FINANZA DELETE]", error);
    return new NextResponse("Error interno del servidor", { status: 500 });
  }
}
