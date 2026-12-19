import React from "react";
import { getUserFromToken } from "@/utils/getUserFromToken";
import { redirect } from "next/navigation";
import prisma from "@/libs/prisma";
import { HeadersTipoRaza } from "./components/HeadersTipoRaza";
import { InfoTipoRazas } from "./components/InfoTipoRazas";

export default async function TipoRazasPageId({
  params,
}: {
  params: Promise<{ tiporazasId: string }>;
}) {
  const user = await getUserFromToken();
  if (!user) {
    return redirect("/auth/login");
  }

  const tipoRazas = await prisma.tipoRaza.findUnique({
    where: { id: (await params).tiporazasId },
  });

  if (!tipoRazas) {
    return redirect("/");
  }

  return (
    <div>
      <HeadersTipoRaza />
      <InfoTipoRazas TipoRaza={tipoRazas} />
    </div>
  );
}
