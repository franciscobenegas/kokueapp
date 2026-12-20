import { NextRequest, NextResponse } from "next/server";
import prisma from "@/libs/prisma";
import { getUserFromToken } from "@/utils/getUserFromToken";
import { auditUpdate, auditDelete } from "@/utils/auditoria";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ animalId: string }> }
) {
  try {
    const user = await getUserFromToken();
    if (!user?.establesimiento)
      return new NextResponse("No autorizado", { status: 401 });

    const { animalId } = await params;
    const animal = await prisma.animal.findFirst({
      where: { id: animalId, establesimiento: user.establesimiento },
      include: {
        categoria: true,
        raza: true,
        propietario: true,
        potrero: true,
      },
    });

    if (!animal)
      return new NextResponse("Animal no encontrado", { status: 404 });
    return NextResponse.json(animal);
  } catch (error) {
    console.log("[ANIMAL ID GET]", error);
    return new NextResponse("Error interno del servidor", { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ animalId: string }> }
) {
  try {
    const user = await getUserFromToken();
    if (!user?.establesimiento)
      return new NextResponse("No autorizado", { status: 401 });

    const { animalId } = await params;
    const data = await req.json();

    const existente = await prisma.animal.findFirst({
      where: { id: animalId, establesimiento: user.establesimiento },
    });
    if (!existente)
      return new NextResponse("Animal no encontrado", { status: 404 });

    const actualizado = await auditUpdate(
      "Animal",
      user.usuario,
      animalId,
      () => prisma.animal.findUnique({ where: { id: animalId } }),
      () =>
        prisma.animal.update({
          where: { id: animalId },
          data: {
            ...(data.caravana !== undefined && { caravana: data.caravana }),
            ...(data.nombre !== undefined && { nombre: data.nombre }),
            ...(data.sexo !== undefined && { sexo: data.sexo }),
            ...(data.pelaje !== undefined && { pelaje: data.pelaje }),
            ...(data.fechaNacimiento !== undefined && {
              fechaNacimiento: data.fechaNacimiento
                ? new Date(data.fechaNacimiento)
                : null,
            }),
            ...(data.pesoActual !== undefined && {
              pesoActual: data.pesoActual,
            }),
            ...(data.estado !== undefined && { estado: data.estado }),
            ...(data.categoriaId !== undefined && {
              categoriaId: data.categoriaId || null,
            }),
            ...(data.razaId !== undefined && { razaId: data.razaId || null }),
            ...(data.propietarioId !== undefined && {
              propietarioId: data.propietarioId || null,
            }),
            ...(data.potreroId !== undefined && {
              potreroId: data.potreroId || null,
            }),
            ...(data.madreCaravana !== undefined && {
              madreCaravana: data.madreCaravana,
            }),
            ...(data.padreCaravana !== undefined && {
              padreCaravana: data.padreCaravana,
            }),
            ...(data.observacion !== undefined && {
              observacion: data.observacion,
            }),
            ...(data.foto !== undefined && { foto: data.foto }),
          },
        })
    );

    return NextResponse.json(actualizado);
  } catch (error) {
    console.log("[ANIMAL ID PUT]", error);
    return new NextResponse("Error interno del servidor", { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ animalId: string }> }
) {
  try {
    const user = await getUserFromToken();
    if (!user?.establesimiento)
      return new NextResponse("No autorizado", { status: 401 });

    const { animalId } = await params;
    const existente = await prisma.animal.findFirst({
      where: { id: animalId, establesimiento: user.establesimiento },
    });
    if (!existente)
      return new NextResponse("Animal no encontrado", { status: 404 });

    await auditDelete(
      "Animal",
      user.usuario,
      animalId,
      () => prisma.animal.findUnique({ where: { id: animalId } }),
      () => prisma.animal.delete({ where: { id: animalId } })
    );

    return NextResponse.json({ message: "Animal eliminado correctamente." });
  } catch (error) {
    console.log("[ANIMAL ID DELETE]", error);
    return new NextResponse("Error interno del servidor", { status: 500 });
  }
}
