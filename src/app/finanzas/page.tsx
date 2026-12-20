import { redirect } from "next/navigation";
import { getUserFromToken } from "@/utils/getUserFromToken";
import prisma from "@/libs/prisma";
import { Wallet } from "lucide-react";
import { FinanzasClient } from "./components/FinanzasClient";

export default async function FinanzasPage() {
  const user = await getUserFromToken();
  if (!user?.establesimiento) {
    redirect("/auth/login");
  }

  const movimientos = await prisma.movimientoFinanciero.findMany({
    where: { establesimiento: user.establesimiento },
    orderBy: { fecha: "desc" },
    take: 500,
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Wallet className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Finanzas</h1>
          <p className="text-sm text-muted-foreground">
            Ingresos, egresos y balance del establecimiento.
          </p>
        </div>
      </div>

      <FinanzasClient
        movimientos={movimientos.map((m) => ({
          id: m.id,
          fecha: m.fecha,
          tipo: m.tipo,
          categoria: m.categoria,
          concepto: m.concepto,
          monto: m.monto,
          observacion: m.observacion,
        }))}
      />
    </div>
  );
}
