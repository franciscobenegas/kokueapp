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

    const existente = await prisma.productoSanitario.findFirst({
      where: { id, establesimiento: user.establesimiento },
    });
    if (!existente)
      return new NextResponse("Producto no encontrado", { status: 404 });

    const actualizado = await auditUpdate(
      "ProductoSanitario",
      user.usuario,
      id,
      () => prisma.productoSanitario.findUnique({ where: { id } }),
      () =>
        prisma.productoSanitario.update({
          where: { id },
          data: {
            ...(data.nombre !== undefined && { nombre: data.nombre }),
            ...(data.tipo !== undefined && { tipo: data.tipo }),
            ...(data.descripcion !== undefined && {
              descripcion: data.descripcion,
            }),
            ...(data.dosisUnidad !== undefined && {
              dosisUnidad: data.dosisUnidad,
            }),
            ...(data.frecuenciaDias !== undefined && {
              frecuenciaDias: data.frecuenciaDias,
            }),
            ...(data.stock !== undefined && { stock: data.stock }),
            ...(data.stockMinimo !== undefined && {
              stockMinimo: data.stockMinimo,
            }),
          },
        })
    );
    return NextResponse.json(actualizado);
  } catch (error) {
    console.log("[PRODUCTO_SANITARIO PUT]", error);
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
    const existente = await prisma.productoSanitario.findFirst({
      where: { id, establesimiento: user.establesimiento },
    });
    if (!existente)
      return new NextResponse("Producto no encontrado", { status: 404 });

    await auditDelete(
      "ProductoSanitario",
      user.usuario,
      id,
      () => prisma.productoSanitario.findUnique({ where: { id } }),
      () => prisma.productoSanitario.delete({ where: { id } })
    );
    return NextResponse.json({ message: "Producto eliminado." });
  } catch (error) {
    console.log("[PRODUCTO_SANITARIO DELETE]", error);
    return new NextResponse("Error interno del servidor", { status: 500 });
  }
}
