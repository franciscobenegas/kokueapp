import prisma from "@/libs/prisma";
import { getUserFromToken } from "@/utils/getUserFromToken";
import { redirect } from "next/navigation";
import React from "react";
import { HeaderMotivoEntradaId } from "./components/HeaderMotivoEntradaId";
import { InfoMotivoEntrada } from "./components/InfoMotivoEntrada";

export default async function MotivoEntradaIdPage({
  params,
}: {
  params: Promise<{ motivoentradaId: string }>;
}) {
  const user = await getUserFromToken();

  if (!user) {
    return redirect("/auth/login");
  }

  const motivoEntrada = await prisma.motivoEntrada.findUnique({
    where: { id: (await params).motivoentradaId },
  });

  if (!motivoEntrada) {
    return redirect("/");
  }

  return (
    <div>
      <HeaderMotivoEntradaId />
      <InfoMotivoEntrada MotivoEntrada={motivoEntrada} />
    </div>
  );
}
