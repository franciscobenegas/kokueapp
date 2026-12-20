"use client";

import { useMemo, useState } from "react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { History, Eye } from "lucide-react";
import { formatDate } from "@/utils/formatDate";

export type AuditRow = {
  id: string;
  tabla: string;
  registroId: string;
  accion: string;
  usuarioId: string;
  createdAt: string | Date;
  oldValues: unknown;
  newValues: unknown;
};

const accionColors: Record<string, string> = {
  CREATE: "bg-green-100 text-green-800 hover:bg-green-100",
  UPDATE: "bg-blue-100 text-blue-800 hover:bg-blue-100",
  DELETE: "bg-red-100 text-red-800 hover:bg-red-100",
};

const accionLabel: Record<string, string> = {
  CREATE: "Creación",
  UPDATE: "Modificación",
  DELETE: "Eliminación",
};

const PAGE_SIZE = 10;

export function AuditoriaDataTable({ data }: { data: AuditRow[] }) {
  const [tabla, setTabla] = useState("all");
  const [accion, setAccion] = useState("all");
  const [usuario, setUsuario] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [detalle, setDetalle] = useState<AuditRow | null>(null);

  const tablas = useMemo(
    () => [...new Set(data.map((d) => d.tabla).filter(Boolean))].sort(),
    [data]
  );
  const usuarios = useMemo(
    () => [...new Set(data.map((d) => d.usuarioId).filter(Boolean))].sort(),
    [data]
  );

  const filtered = useMemo(() => {
    return data.filter((d) => {
      if (tabla !== "all" && d.tabla !== tabla) return false;
      if (accion !== "all" && d.accion !== accion) return false;
      if (usuario !== "all" && d.usuarioId !== usuario) return false;
      if (search) {
        const term = search.toLowerCase();
        const hay =
          d.tabla?.toLowerCase().includes(term) ||
          d.usuarioId?.toLowerCase().includes(term) ||
          d.registroId?.toLowerCase().includes(term);
        if (!hay) return false;
      }
      return true;
    });
  }, [data, tabla, accion, usuario, search]);

  const pageCount = Math.ceil(filtered.length / PAGE_SIZE) || 1;
  const currentPage = Math.min(page, pageCount - 1);
  const rows = filtered.slice(
    currentPage * PAGE_SIZE,
    currentPage * PAGE_SIZE + PAGE_SIZE
  );

  const resetPage = () => setPage(0);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <History className="h-5 w-5 text-primary" /> Bitácora de auditoría
        </CardTitle>
        <CardDescription>
          Registro de todas las operaciones (altas, modificaciones y
          eliminaciones) realizadas en el establecimiento.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {/* Filtros */}
        <div className="flex flex-col md:flex-row gap-3 mb-4">
          <Input
            placeholder="Buscar por tabla, usuario o registro..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              resetPage();
            }}
            className="md:max-w-xs"
          />
          <Select
            value={tabla}
            onValueChange={(v) => {
              setTabla(v);
              resetPage();
            }}
          >
            <SelectTrigger className="md:w-44">
              <SelectValue placeholder="Tabla" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas las tablas</SelectItem>
              {tablas.map((t) => (
                <SelectItem key={t} value={t}>
                  {t}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={accion}
            onValueChange={(v) => {
              setAccion(v);
              resetPage();
            }}
          >
            <SelectTrigger className="md:w-44">
              <SelectValue placeholder="Acción" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas las acciones</SelectItem>
              <SelectItem value="CREATE">Creación</SelectItem>
              <SelectItem value="UPDATE">Modificación</SelectItem>
              <SelectItem value="DELETE">Eliminación</SelectItem>
            </SelectContent>
          </Select>
          <Select
            value={usuario}
            onValueChange={(v) => {
              setUsuario(v);
              resetPage();
            }}
          >
            <SelectTrigger className="md:w-44">
              <SelectValue placeholder="Usuario" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los usuarios</SelectItem>
              {usuarios.map((u) => (
                <SelectItem key={u} value={u}>
                  {u}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Tabla */}
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Fecha</TableHead>
                <TableHead>Usuario</TableHead>
                <TableHead>Acción</TableHead>
                <TableHead>Tabla</TableHead>
                <TableHead>Registro</TableHead>
                <TableHead className="text-right">Detalle</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.length ? (
                rows.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="whitespace-nowrap">
                      {formatDate(r.createdAt as Date)}
                    </TableCell>
                    <TableCell>{r.usuarioId}</TableCell>
                    <TableCell>
                      <Badge
                        className={
                          accionColors[r.accion] ||
                          "bg-gray-100 text-gray-800 hover:bg-gray-100"
                        }
                        variant="secondary"
                      >
                        {accionLabel[r.accion] || r.accion}
                      </Badge>
                    </TableCell>
                    <TableCell>{r.tabla}</TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      {r.registroId.slice(0, 8)}…
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setDetalle(r)}
                        aria-label="Ver detalle"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center">
                    No hay registros de auditoría.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        {/* Paginación */}
        <div className="flex items-center justify-between py-4">
          <p className="text-sm text-muted-foreground">
            {filtered.length} registro(s) · Página {currentPage + 1} de{" "}
            {pageCount}
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              disabled={currentPage === 0}
            >
              Anterior
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))}
              disabled={currentPage >= pageCount - 1}
            >
              Siguiente
            </Button>
          </div>
        </div>
      </CardContent>

      {/* Detalle de cambios */}
      <Dialog open={!!detalle} onOpenChange={(o) => !o && setDetalle(null)}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {detalle && (
                <Badge
                  className={
                    accionColors[detalle.accion] ||
                    "bg-gray-100 text-gray-800"
                  }
                  variant="secondary"
                >
                  {detalle ? accionLabel[detalle.accion] || detalle.accion : ""}
                </Badge>
              )}
              {detalle?.tabla}
            </DialogTitle>
            <DialogDescription>
              {detalle &&
                `${detalle.usuarioId} · ${formatDate(
                  detalle.createdAt as Date
                )} · Registro ${detalle.registroId}`}
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm font-medium mb-1">Valores anteriores</p>
              <pre className="text-xs bg-muted rounded-md p-3 overflow-x-auto max-h-80">
                {detalle?.oldValues
                  ? JSON.stringify(detalle.oldValues, null, 2)
                  : "—"}
              </pre>
            </div>
            <div>
              <p className="text-sm font-medium mb-1">Valores nuevos</p>
              <pre className="text-xs bg-muted rounded-md p-3 overflow-x-auto max-h-80">
                {detalle?.newValues
                  ? JSON.stringify(detalle.newValues, null, 2)
                  : "—"}
              </pre>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
