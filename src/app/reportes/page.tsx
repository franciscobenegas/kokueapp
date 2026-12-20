import { redirect } from "next/navigation";
import { getUserFromToken } from "@/utils/getUserFromToken";
import prisma from "@/libs/prisma";
import { BarChart4, TrendingUp, Scale, Skull, Boxes } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export default async function ReportesPage() {
  const user = await getUserFromToken();
  if (!user?.establesimiento) {
    redirect("/auth/login");
  }
  const establesimiento = user.establesimiento;
  const where = { establesimiento };

  const [categorias, movPorTipo, mortandades, pesajes] = await Promise.all([
    prisma.categoria.findMany({
      where,
      select: { nombre: true, cantidad: true },
      orderBy: { nombre: "asc" },
    }),
    prisma.movimiento.groupBy({
      by: ["tipo"],
      where,
      _count: { _all: true },
      _sum: { cantidad: true },
    }),
    prisma.mortandad.findMany({
      where,
      select: { causa: { select: { nombre: true } } },
    }),
    prisma.pesaje.findMany({
      where,
      select: { numeroAnimal: true, peso: true, fecha: true },
      orderBy: { fecha: "asc" },
    }),
  ]);

  const totalCabezas = categorias.reduce((s, c) => s + c.cantidad, 0);

  // Mortandad por causa
  const porCausa = new Map<string, number>();
  for (const m of mortandades) {
    const n = m.causa?.nombre ?? "Sin causa";
    porCausa.set(n, (porCausa.get(n) ?? 0) + 1);
  }
  const mortandadRanking = [...porCausa.entries()].sort((a, b) => b[1] - a[1]);

  // GDP (ganancia diaria de peso) por animal con >= 2 pesajes
  const porAnimal = new Map<
    string,
    { primero: { peso: number; fecha: Date }; ultimo: { peso: number; fecha: Date } }
  >();
  for (const p of pesajes) {
    const key = p.numeroAnimal;
    const reg = { peso: p.peso, fecha: p.fecha };
    const cur = porAnimal.get(key);
    if (!cur) porAnimal.set(key, { primero: reg, ultimo: reg });
    else cur.ultimo = reg;
  }
  const gdps: number[] = [];
  for (const { primero, ultimo } of porAnimal.values()) {
    const dias =
      (ultimo.fecha.getTime() - primero.fecha.getTime()) / 86400000;
    if (dias > 0) gdps.push((ultimo.peso - primero.peso) / dias);
  }
  const gdpProm =
    gdps.length > 0 ? gdps.reduce((s, g) => s + g, 0) / gdps.length : 0;

  const tipoLabel: Record<string, string> = {
    ENTRADA: "Entradas",
    SALIDA: "Salidas",
    NACIMIENTO: "Nacimientos",
    MORTANDAD: "Mortandades",
  };

  const stat = (
    icon: React.ReactNode,
    label: string,
    value: string | number,
    hint?: string
  ) => (
    <Card>
      <CardContent className="pt-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            {icon}
          </div>
          <div>
            <p className="text-2xl font-bold">{value}</p>
            <p className="text-xs text-muted-foreground">{label}</p>
          </div>
        </div>
        {hint && <p className="text-xs text-muted-foreground mt-2">{hint}</p>}
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <BarChart4 className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Reportes</h1>
          <p className="text-sm text-muted-foreground">
            Evolución de hacienda, ganancia de peso y mortalidad.
          </p>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stat(<Boxes className="h-5 w-5" />, "Cabezas en stock", totalCabezas)}
        {stat(
          <Scale className="h-5 w-5" />,
          "GDP promedio (kg/día)",
          gdpProm.toFixed(3),
          `${gdps.length} animal(es) con ≥2 pesajes`
        )}
        {stat(
          <Skull className="h-5 w-5" />,
          "Mortandades totales",
          mortandades.length
        )}
        {stat(
          <TrendingUp className="h-5 w-5" />,
          "Movimientos registrados",
          movPorTipo.reduce((s, m) => s + m._count._all, 0)
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Stock por categoría */}
        <Card>
          <CardHeader>
            <CardTitle>Stock por categoría</CardTitle>
            <CardDescription>Existencias actuales por categoría.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Categoría</TableHead>
                    <TableHead className="text-right">Cabezas</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {categorias.length ? (
                    categorias.map((c) => (
                      <TableRow key={c.nombre}>
                        <TableCell>{c.nombre}</TableCell>
                        <TableCell className="text-right font-medium">
                          {c.cantidad}
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={2} className="h-16 text-center">
                        Sin datos.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Movimientos por tipo */}
        <Card>
          <CardHeader>
            <CardTitle>Movimientos por tipo</CardTitle>
            <CardDescription>
              Conteo y total de cabezas por tipo de operación.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Tipo</TableHead>
                    <TableHead className="text-right">Operaciones</TableHead>
                    <TableHead className="text-right">Cabezas</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {movPorTipo.length ? (
                    movPorTipo.map((m) => (
                      <TableRow key={m.tipo}>
                        <TableCell>{tipoLabel[m.tipo] || m.tipo}</TableCell>
                        <TableCell className="text-right">
                          {m._count._all}
                        </TableCell>
                        <TableCell className="text-right font-medium">
                          {m._sum.cantidad ?? 0}
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={3} className="h-16 text-center">
                        Sin movimientos.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Mortandad por causa */}
      <Card>
        <CardHeader>
          <CardTitle>Mortandad por causa</CardTitle>
          <CardDescription>Ranking de causas de mortandad.</CardDescription>
        </CardHeader>
        <CardContent>
          {mortandadRanking.length ? (
            <div className="space-y-2">
              {mortandadRanking.map(([causa, cant]) => {
                const pct = Math.round((cant / mortandades.length) * 100);
                return (
                  <div key={causa} className="flex items-center gap-3">
                    <span className="w-40 shrink-0 text-sm">{causa}</span>
                    <div className="flex-1 h-3 rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full bg-primary"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <Badge variant="secondary">
                      {cant} ({pct}%)
                    </Badge>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              No hay mortandades registradas.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
