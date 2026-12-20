"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Plus,
  Loader2,
  ArrowUpCircle,
  ArrowDownCircle,
  Scale,
} from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { formatDateSingle } from "@/utils/formatDate";
import { DetalleModal } from "@/components/DetalleModal/DetalleModal";
import { AccionesMenu } from "@/components/AccionesMenu/AccionesMenu";

type Mov = {
  id: string;
  fecha: string | Date;
  tipo: string;
  categoria: string;
  concepto: string;
  monto: number;
  observacion: string | null;
};

const categorias = [
  "VENTA_HACIENDA",
  "COMPRA_HACIENDA",
  "SANIDAD",
  "ALIMENTACION",
  "PERSONAL",
  "INFRAESTRUCTURA",
  "OTRO",
];

const money = (n: number) =>
  "₲ " + n.toLocaleString("es-PY", { maximumFractionDigits: 0 });

const vacio = {
  fecha: "",
  tipo: "INGRESO",
  categoria: "VENTA_HACIENDA",
  concepto: "",
  monto: "",
  observacion: "",
};

export function FinanzasClient({ movimientos }: { movimientos: Mov[] }) {
  const router = useRouter();
  const hoy = new Date().toISOString().slice(0, 10);
  const [openForm, setOpenForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [viewing, setViewing] = useState<Mov | null>(null);
  const [form, setForm] = useState({ ...vacio, fecha: hoy });

  const { ingresos, egresos, balance } = useMemo(() => {
    let ingresos = 0;
    let egresos = 0;
    for (const m of movimientos) {
      if (m.tipo === "INGRESO") ingresos += m.monto;
      else egresos += m.monto;
    }
    return { ingresos, egresos, balance: ingresos - egresos };
  }, [movimientos]);

  const abrirNuevo = () => {
    setEditingId(null);
    setForm({ ...vacio, fecha: hoy });
    setOpenForm(true);
  };

  const abrirEditar = (m: Mov) => {
    setEditingId(m.id);
    setForm({
      fecha: new Date(m.fecha).toISOString().slice(0, 10),
      tipo: m.tipo,
      categoria: m.categoria,
      concepto: m.concepto,
      monto: String(m.monto),
      observacion: m.observacion ?? "",
    });
    setOpenForm(true);
  };

  const guardar = async () => {
    if (!form.concepto.trim() || !form.monto) {
      toast.error("Concepto y monto son obligatorios.");
      return;
    }
    setLoading(true);
    const resp = await fetch(
      editingId ? `/api/finanza/${editingId}` : "/api/finanza",
      {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fecha: form.fecha,
          tipo: form.tipo,
          categoria: form.categoria,
          concepto: form.concepto,
          monto: Number(form.monto),
          observacion: form.observacion || null,
        }),
      }
    );
    setLoading(false);
    if (resp.ok) {
      toast.success(editingId ? "Movimiento actualizado." : "Movimiento registrado.");
      setOpenForm(false);
      router.refresh();
    } else {
      const d = await resp.json().catch(() => ({}));
      toast.error("Error", { description: d.message || "No se pudo guardar." });
    }
  };

  const eliminar = async (m: Mov) => {
    if (!confirm(`¿Eliminar el movimiento "${m.concepto}"?`)) return;
    const resp = await fetch(`/api/finanza/${m.id}`, { method: "DELETE" });
    if (resp.ok) {
      toast.success("Movimiento eliminado.");
      router.refresh();
    } else toast.error("No se pudo eliminar.");
  };

  const kpi = (
    icon: React.ReactNode,
    label: string,
    value: string,
    color: string
  ) => (
    <Card>
      <CardContent className="pt-6">
        <div className="flex items-center gap-3">
          <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${color}`}>
            {icon}
          </div>
          <div>
            <p className="text-xl font-bold">{value}</p>
            <p className="text-xs text-muted-foreground">{label}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {kpi(
          <ArrowUpCircle className="h-5 w-5" />,
          "Ingresos",
          money(ingresos),
          "bg-green-100 text-green-700"
        )}
        {kpi(
          <ArrowDownCircle className="h-5 w-5" />,
          "Egresos",
          money(egresos),
          "bg-red-100 text-red-700"
        )}
        {kpi(
          <Scale className="h-5 w-5" />,
          "Balance",
          money(balance),
          balance >= 0 ? "bg-primary/10 text-primary" : "bg-red-100 text-red-700"
        )}
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="flex justify-end mb-4">
            <Button onClick={abrirNuevo} className="gap-2">
              <Plus className="h-4 w-4" /> Nuevo movimiento
            </Button>
          </div>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Fecha</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Categoría</TableHead>
                  <TableHead>Concepto</TableHead>
                  <TableHead className="text-right">Monto</TableHead>
                  <TableHead className="w-10"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {movimientos.length ? (
                  movimientos.map((m) => (
                    <TableRow key={m.id}>
                      <TableCell>{formatDateSingle(m.fecha as Date)}</TableCell>
                      <TableCell>
                        <Badge
                          variant="secondary"
                          className={
                            m.tipo === "INGRESO"
                              ? "bg-green-100 text-green-800 hover:bg-green-100"
                              : "bg-red-100 text-red-800 hover:bg-red-100"
                          }
                        >
                          {m.tipo}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs">
                        {m.categoria.replace(/_/g, " ")}
                      </TableCell>
                      <TableCell>{m.concepto}</TableCell>
                      <TableCell className="text-right font-medium">
                        {money(m.monto)}
                      </TableCell>
                      <TableCell>
                        <AccionesMenu
                          onVer={() => setViewing(m)}
                          onEditar={() => abrirEditar(m)}
                          onEliminar={() => eliminar(m)}
                        />
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} className="h-24 text-center">
                      No hay movimientos financieros.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Form (crear/editar) */}
      <Dialog open={openForm} onOpenChange={setOpenForm}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editingId ? "Editar movimiento" : "Nuevo movimiento financiero"}
            </DialogTitle>
            <DialogDescription>Registra un ingreso o egreso.</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <Label>Fecha *</Label>
              <Input
                type="date"
                value={form.fecha}
                onChange={(e) => setForm({ ...form, fecha: e.target.value })}
              />
            </div>
            <div>
              <Label>Tipo</Label>
              <Select
                value={form.tipo}
                onValueChange={(v) => setForm({ ...form, tipo: v })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="INGRESO">Ingreso</SelectItem>
                  <SelectItem value="EGRESO">Egreso</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="sm:col-span-2">
              <Label>Categoría</Label>
              <Select
                value={form.categoria}
                onValueChange={(v) => setForm({ ...form, categoria: v })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {categorias.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c.replace(/_/g, " ")}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="sm:col-span-2">
              <Label>Concepto *</Label>
              <Input
                value={form.concepto}
                onChange={(e) => setForm({ ...form, concepto: e.target.value })}
                placeholder="Ej: Venta de 20 novillos"
              />
            </div>
            <div className="sm:col-span-2">
              <Label>Monto (₲) *</Label>
              <Input
                type="number"
                value={form.monto}
                onChange={(e) => setForm({ ...form, monto: e.target.value })}
                placeholder="0"
              />
            </div>
            <div className="sm:col-span-2">
              <Label>Observación</Label>
              <Textarea
                rows={2}
                value={form.observacion}
                onChange={(e) =>
                  setForm({ ...form, observacion: e.target.value })
                }
              />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <Button onClick={guardar} disabled={loading} className="flex-1">
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {editingId ? "Guardar cambios" : "Guardar"}
            </Button>
            <Button variant="secondary" onClick={() => setOpenForm(false)}>
              Cancelar
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Ver */}
      <DetalleModal
        open={!!viewing}
        onClose={() => setViewing(null)}
        title="Detalle del movimiento"
        items={
          viewing
            ? [
                { label: "Fecha", value: formatDateSingle(viewing.fecha as Date) },
                { label: "Tipo", value: viewing.tipo },
                { label: "Categoría", value: viewing.categoria.replace(/_/g, " ") },
                { label: "Concepto", value: viewing.concepto },
                { label: "Monto", value: money(viewing.monto) },
                { label: "Observación", value: viewing.observacion },
              ]
            : []
        }
      />
    </div>
  );
}
