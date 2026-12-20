import { NextRequest, NextResponse } from "next/server";
import prisma from "@/libs/prisma";
import { getUserFromToken } from "@/utils/getUserFromToken";
import { comparePassword } from "@/utils/hash";
import bcrypt from "bcryptjs";

export const dynamic = "force-dynamic";

export async function PUT(req: NextRequest) {
  try {
    const token = await getUserFromToken();
    if (!token) {
      return NextResponse.json({ message: "No autorizado" }, { status: 401 });
    }

    const { actual, nueva } = await req.json();

    if (!actual || !nueva) {
      return NextResponse.json(
        { message: "Debe ingresar la contraseña actual y la nueva." },
        { status: 400 }
      );
    }

    if (typeof nueva !== "string" || nueva.length < 6) {
      return NextResponse.json(
        { message: "La nueva contraseña debe tener al menos 6 caracteres." },
        { status: 400 }
      );
    }

    const usuario = await prisma.usuario.findUnique({
      where: { username: token.usuario },
    });

    if (!usuario) {
      return NextResponse.json(
        { message: "Usuario no encontrado" },
        { status: 404 }
      );
    }

    const esValida = await comparePassword(actual, usuario.password);
    if (!esValida) {
      return NextResponse.json(
        { message: "La contraseña actual es incorrecta." },
        { status: 400 }
      );
    }

    const salt = bcrypt.genSaltSync(10);
    const hash = bcrypt.hashSync(nueva, salt);

    await prisma.usuario.update({
      where: { id: usuario.id },
      data: { password: hash },
    });

    return NextResponse.json({ message: "Contraseña actualizada correctamente." });
  } catch (error) {
    console.error("[PERFIL PASSWORD PUT]", error);
    return NextResponse.json({ message: "Error interno" }, { status: 500 });
  }
}
