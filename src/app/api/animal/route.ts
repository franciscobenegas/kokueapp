import { NextRequest, NextResponse } from "next/server";
import prisma from "@/libs/prisma";
import { getUserFromToken } from "@/utils/getUserFromToken";
import { auditCreate } from "@/utils/auditoria";
import { z } from "zod";

export const dynamic = "force-dynamic";

const AnimalSchema = z.object({
  caravana: z.string().min(1, "La caravana es obligatoria."),
  nombre: z.string().optional().nullable(),
  sexo: z.enum(["Macho", "Hembra"]),
  pelaje: z
    .enum([
      "Negro",
      "Colorado",
      "Blanco",
      "Bayo",
      "Barcino",
      "Overo",
      "Hosco",
      "Pampa",
    ])
    .optional()
    .nullable(),
  fechaNacimiento: z.string().optional().nullable(),
  pesoActual: z.number().optional().nullable(),
  estado: z.enum(["ACTIVO", "VENDIDO", "MUERTO"]).optional(),
  categoriaId: z.string().optional().nullable(),
  razaId: z.string().optional().nullable(),
  propietarioId: z.string().optional().nullable(),
  potreroId: z.string().optional().nullable(),
  madreCaravana: z.string().optional().nullable(),
  padreCaravana: z.string().optional().nullable(),
  observacion: z.string().optional().nullable(),
  foto: z.string().optional().nullable(),
});

export async function GET(req: NextRequest) {
  try {
    const user = await getUserFromToken();
    if (!user?.establesimiento)
      return new NextResponse("No autorizado", { status: 401 });

    const { searchParams } = new URL(req.url);
    const estado = searchParams.get("estado");
    const search = searchParams.get("search");

    const animales = await prisma.animal.findMany({
      where: {
        establesimiento: user.establesimiento,
        ...(estado ? { estado: estado as "ACTIVO" | "VENDIDO" | "MUERTO" } : {}),
        ...(search
          ? { caravana: { contains: search, mode: "insensitive" } }
          : {}),
      },
      orderBy: { createdAt: "desc" },
      include: {
        categoria: { select: { nombre: true } },
        raza: { select: { nombre: true } },
        propietario: { select: { nombre: true } },
        potrero: { select: { nombre: true } },
      },
    });

    return NextResponse.json(animales);
  } catch (error) {
    console.log("[ANIMAL GET]", error);
    return new NextResponse("Error interno del servidor", { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getUserFromToken();
    if (!user) return new NextResponse("Usuario no autenticado", { status: 401 });

    const { usuario, establesimiento } = user;

    const body = await req.json();
    const parsed = AnimalSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0].message },
        { status: 400 }
      );
    }
    const data = parsed.data;

    // Caravana única por establecimiento
    const existente = await prisma.animal.findFirst({
      where: { establesimiento, caravana: data.caravana },
    });
    if (existente) {
      return NextResponse.json(
        { message: `Ya existe un animal con la caravana ${data.caravana}.` },
        { status: 400 }
      );
    }

    const nuevo = await auditCreate("Animal", usuario, () =>
      prisma.animal.create({
        data: {
          caravana: data.caravana,
          nombre: data.nombre ?? null,
          sexo: data.sexo,
          pelaje: data.pelaje ?? null,
          fechaNacimiento: data.fechaNacimiento
            ? new Date(data.fechaNacimiento)
            : null,
          pesoActual: data.pesoActual ?? null,
          estado: data.estado ?? "ACTIVO",
          categoriaId: data.categoriaId || null,
          razaId: data.razaId || null,
          propietarioId: data.propietarioId || null,
          potreroId: data.potreroId || null,
          madreCaravana: data.madreCaravana ?? null,
          padreCaravana: data.padreCaravana ?? null,
          observacion: data.observacion ?? null,
          foto: data.foto ?? null,
          usuario,
          establesimiento,
        },
      })
    );

    return NextResponse.json(nuevo);
  } catch (error) {
    console.log("[ANIMAL POST]", error);
    return new NextResponse("Error interno del servidor", { status: 500 });
  }
}
