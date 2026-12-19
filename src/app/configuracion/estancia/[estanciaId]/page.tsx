import React from "react";
import { getUserFromToken } from "@/utils/getUserFromToken";
import { redirect } from "next/navigation";
import prisma from "@/libs/prisma";
import { Headers } from "./components/Headers";
import { InfoEstancia } from "./components/InfoEstancia";

export default async function EstanciaPageId({
  params,
}: {
  params: Promise<{ estanciaId: string }>;
}) {
   const user = await getUserFromToken();

   // 🚫 Si no hay usuario autenticado, redirigir al login
   if (!user) {
     redirect("/auth/login");
   }

  const estancia = await prisma.estancia.findUnique({
    where: { id: (await params).estanciaId },
  });

  if (!estancia) {
    return redirect("/");
  }

  return (
    <div>
      <Headers />
      <InfoEstancia estancia={estancia} />
    </div>
  );
}
