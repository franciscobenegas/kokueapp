import prisma from "@/libs/prisma";
import { getUserFromToken } from "@/utils/getUserFromToken";
import { redirect } from "next/navigation";
import React from "react";
import { HeaderViewMortandadId } from "./components/HeaderViewMortandadId";
import { InfoViewMortandad } from "./components/InfoViewMortandad";

export default async function ViewMortandadPageId({
  params,
}: {
  params: Promise<{ mortandadId: string }>;
}) {
  const user = await getUserFromToken();
  if (!user) {
    return redirect("/auth/login");
  }

  const mortandad = await prisma.mortandad.findUnique({
    where: { id: (await params).mortandadId },
    include: {
      propietario: true,
      categoria: true,
      causa: true,
      potrero: true,
    },
  });

  if (!mortandad) {
    return redirect("/");
  }

  return (
    <div>
      <HeaderViewMortandadId />
      <InfoViewMortandad mortandad={mortandad} />
    </div>
  );
}
