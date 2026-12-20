"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus, Loader2 } from "lucide-react";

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
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { formatDateSingle } from "@/utils/formatDate";
import { DetalleModal } from "@/components/DetalleModal/DetalleModal";
import { AccionesMenu } from "@/components/AccionesMenu/AccionesMenu";

type Guia = {
  id: string;
  numero: string;
  fecha: string | Date;
  origen: string;
  destino: string;
  transportista: string | null;
  chapaCamion: string | null;
  cantidadAnimales: number;
  estado: string;
  observacion: string | null;
};

const estadoBadge: Record<string, string> = {
  EMITIDA: "bg-blue-100 text-blue-800 hover:bg-blue-100",
  EN_TRANSITO: "bg-amber-100 text-amber-900 hover:bg-amber-100",
  CERRADA: "bg-green-100 text-green-800 hover:bg-green-100",
  ANULADA: "bg-gray-200 text-gray-700 hover:bg-gray-200",
};

const vacio = {
  numero: "",
  fecha: "",
  origen: "",
  destino: "",
  transportista: "",
  chapaCamion: "",
  cantidadAnimales: "",
  estado: "EMITIDA",
  observacion: "",
};

export function TrazabilidadClient({ guias }: { guias: Guia[] }) {
  const router = useRouter();
  const hoy = new Date().toISOString().slice(0, 10);
  const [openForm, setOpenForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [viewing, setViewing] = useState<Guia | null>(null);
  const [form, setForm] = useState({ ...vacio, fecha: hoy });

  const abrirNuevo = () => {
    setEditingId(null);
    setForm({ ...vacio, fecha: hoy });
    setOpenForm(true);
  };

  const abrirEditar = (g: Guia) => {
    setEditingId(g.id);
    setForm({
      numero: g.numero,
      fecha: new Date(g.fecha).toISOString().slice(0, 10),
      origen: g.origen,
      destino: g.destino,
      transportista: g.transportista ?? "",
      chapaCamion: g.chapaCamion ?? "",
      cantidadAnimales: String(g.cantidadAnimales ?? ""),
      estado: g.estado,
      observacion: g.observacion ?? "",
    });
    setOpenForm(true);
  };

  const guardar = async () => {
    if (!form.numero.trim() || !form.origen.trim() || !form.destino.trim()) {
      toast.error("Número, origen y destino son obligatorios.");
      return;
    }
    setLoading(true);
    const resp = await fetch(
      editingId ? `/api/guia-traslado/${editingId}` : "/api/guia-traslado",
      {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          numero: form.numero,
          fecha: form.fecha,
          origen: form.origen,
          destino: form.destino,
          transportista: form.transportista || null,
          chapaCamion: form.chapaCamion || null,
          cantidadAnimales: form.cantidadAnimales
            ? Number(form.cantidadAnimales)
            : 0,
          estado: form.estado,
          observacion: form.observacion || null,
        }),
      }
    );
    setLoading(false);
    if (resp.ok) {
      toast.success(editingId ? "Guía actualizada." : "Guía registrada.");
      setOpenForm(false);
      router.refresh();
    } else {
      const d = await resp.json().catch(() => ({}));
      toast.error("Error", { description: d.message || "No se pudo guardar." });
    }
  };

  const eliminar = async (g: Guia) => {
    if (!confirm(`¿Eliminar la guía ${g.numero}?`)) return;
    const resp = await fetch(`/api/guia-traslado/${g.id}`, { method: "DELETE" });
    if (resp.ok) {
      toast.success("Guía eliminada.");
      router.refresh();
    } else toast.error("No se pudo eliminar.");
  };

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex justify-end mb-4">
          <Button onClick={abrirNuevo} className="gap-2">
            <Plus className="h-4 w-4" /> Nueva guía
          </Button>
        </div>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>N°</TableHead>
                <TableHead>Fecha</TableHead>
                <TableHead>Origen</TableHead>
                <TableHead>Destino</TableHead>
                <TableHead>Transportista</TableHead>
                <TableHead className="text-right">Animales</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="w-10"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {guias.length ? (
                guias.map((g) => (
                  <TableRow key={g.id}>
                    <TableCell className="font-medium">{g.numero}</TableCell>
                    <TableCell>{formatDateSingle(g.fecha as Date)}</TableCell>
                    <TableCell>{g.origen}</TableCell>
                    <TableCell>{g.destino}</TableCell>
                    <TableCell>{g.transportista || "—"}</TableCell>
                    <TableCell className="text-right">
                      {g.cantidadAnimales}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="secondary"
                        className={
                          estadoBadge[g.estado] || "bg-gray-100 text-gray-800"
                        }
                      >
                        {g.estado.replace(/_/g, " ")}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <AccionesMenu
                        onVer={() => setViewing(g)}
                        onEditar={() => abrirEditar(g)}
                        onEliminar={() => eliminar(g)}
                      />
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={8} className="h-24 text-center">
                    No hay guías registradas.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>

      {/* Form crear/editar */}
      <Dialog open={openForm} onOpenChange={setOpenForm}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingId ? "Editar guía" : "Nueva guía de traslado"}
            </DialogTitle>
            <DialogDescription>
              Documento de traslado de hacienda (COTA).
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <Label>Número / COTA *</Label>
              <Input
                value={form.numero}
                onChange={(e) => setForm({ ...form, numero: e.target.value })}
              />
            </div>
            <div>
              <Label>Fecha *</Label>
              <Input
                type="date"
                value={form.fecha}
                onChange={(e) => setForm({ ...form, fecha: e.target.value })}
              />
            </div>
            <div>
              <Label>Origen *</Label>
              <Input
                value={form.origen}
                onChange={(e) => setForm({ ...form, origen: e.target.value })}
              />
            </div>
            <div>
              <Label>Destino *</Label>
              <Input
                value={form.destino}
                onChange={(e) => setForm({ ...form, destino: e.target.value })}
              />
            </div>
            <div>
              <Label>Transportista</Label>
              <Input
                value={form.transportista}
                onChange={(e) =>
                  setForm({ ...form, transportista: e.target.value })
                }
              />
            </div>
            <div>
              <Label>Chapa del camión</Label>
              <Input
                value={form.chapaCamion}
                onChange={(e) =>
                  setForm({ ...form, chapaCamion: e.target.value })
                }
              />
            </div>
            <div>
              <Label>Cantidad de animales</Label>
              <Input
                type="number"
                value={form.cantidadAnimales}
                onChange={(e) =>
                  setForm({ ...form, cantidadAnimales: e.target.value })
                }
              />
            </div>
            <div>
              <Label>Estado</Label>
              <Select
                value={form.estado}
                onValueChange={(v) => setForm({ ...form, estado: v })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="EMITIDA">Emitida</SelectItem>
                  <SelectItem value="EN_TRANSITO">En tránsito</SelectItem>
                  <SelectItem value="CERRADA">Cerrada</SelectItem>
                  <SelectItem value="ANULADA">Anulada</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="sm:col-span-2">
              <Label>Observación</Label>
              <Input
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
        title={`Guía ${viewing?.numero ?? ""}`}
        items={
          viewing
            ? [
                { label: "Fecha", value: formatDateSingle(viewing.fecha as Date) },
                { label: "Estado", value: viewing.estado.replace(/_/g, " ") },
                { label: "Origen", value: viewing.origen },
                { label: "Destino", value: viewing.destino },
                { label: "Transportista", value: viewing.transportista },
                { label: "Chapa", value: viewing.chapaCamion },
                { label: "Animales", value: viewing.cantidadAnimales },
                { label: "Observación", value: viewing.observacion },
              ]
            : []
        }
      />
    </Card>
  );
}
