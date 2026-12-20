"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus, Loader2 } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
import { defaultUnico } from "@/utils/defaultUnico";
import { DetalleModal } from "@/components/DetalleModal/DetalleModal";
import { AccionesMenu } from "@/components/AccionesMenu/AccionesMenu";

type Hembra = { id: string; caravana: string };

type Servicio = {
  id: string;
  fecha: string | Date;
  tipo: string;
  vacaId: string;
  toroCaravana: string | null;
  observacion: string | null;
  vaca: { caravana: string } | null;
};

type Diagnostico = {
  id: string;
  fecha: string | Date;
  animalId: string;
  resultado: string;
  observacion: string | null;
  animal: { caravana: string } | null;
};

interface Props {
  servicios: Servicio[];
  diagnosticos: Diagnostico[];
  hembras: Hembra[];
}

const tipoServicio: Record<string, string> = {
  MONTA_NATURAL: "Monta natural",
  IA: "Inseminación",
  IATF: "IATF",
};

const resultadoBadge: Record<string, string> = {
  PRENADA: "bg-green-100 text-green-800 hover:bg-green-100",
  VACIA: "bg-red-100 text-red-800 hover:bg-red-100",
  PENDIENTE: "bg-amber-100 text-amber-900 hover:bg-amber-100",
};

export function ReproduccionClient({
  servicios,
  diagnosticos,
  hembras,
}: Props) {
  const router = useRouter();
  const hoy = new Date().toISOString().slice(0, 10);

  const [loading, setLoading] = useState(false);

  // Servicios
  const [openServ, setOpenServ] = useState(false);
  const [editServId, setEditServId] = useState<string | null>(null);
  const [viewServ, setViewServ] = useState<Servicio | null>(null);
  const servVacio = {
    fecha: hoy,
    tipo: "MONTA_NATURAL",
    vacaId: defaultUnico(hembras),
    toroCaravana: "",
    observacion: "",
  };
  const [serv, setServ] = useState(servVacio);

  // Diagnósticos
  const [openDiag, setOpenDiag] = useState(false);
  const [editDiagId, setEditDiagId] = useState<string | null>(null);
  const [viewDiag, setViewDiag] = useState<Diagnostico | null>(null);
  const diagVacio = {
    fecha: hoy,
    animalId: defaultUnico(hembras),
    resultado: "PENDIENTE",
    observacion: "",
  };
  const [diag, setDiag] = useState(diagVacio);

  const indices = useMemo(() => {
    const total = diagnosticos.length;
    const prenadas = diagnosticos.filter((d) => d.resultado === "PRENADA").length;
    const vacias = diagnosticos.filter((d) => d.resultado === "VACIA").length;
    const pendientes = diagnosticos.filter(
      (d) => d.resultado === "PENDIENTE"
    ).length;
    const tasa = total > 0 ? Math.round((prenadas / total) * 100) : 0;
    return { total, prenadas, vacias, pendientes, tasa };
  }, [diagnosticos]);

  // ── Servicios ──
  const abrirNuevoServ = () => {
    setEditServId(null);
    setServ({ ...servVacio });
    setOpenServ(true);
  };
  const abrirEditarServ = (s: Servicio) => {
    setEditServId(s.id);
    setServ({
      fecha: new Date(s.fecha).toISOString().slice(0, 10),
      tipo: s.tipo,
      vacaId: s.vacaId,
      toroCaravana: s.toroCaravana ?? "",
      observacion: s.observacion ?? "",
    });
    setOpenServ(true);
  };
  const guardarServicio = async () => {
    if (!serv.vacaId) {
      toast.error("Seleccione la vaca.");
      return;
    }
    setLoading(true);
    const resp = await fetch(
      editServId ? `/api/servicio/${editServId}` : "/api/servicio",
      {
        method: editServId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fecha: serv.fecha,
          tipo: serv.tipo,
          vacaId: serv.vacaId,
          toroCaravana: serv.toroCaravana || null,
          observacion: serv.observacion || null,
        }),
      }
    );
    setLoading(false);
    if (resp.ok) {
      toast.success(editServId ? "Servicio actualizado." : "Servicio registrado.");
      setOpenServ(false);
      router.refresh();
    } else {
      const d = await resp.json().catch(() => ({}));
      toast.error("Error", { description: d.message || "No se pudo guardar." });
    }
  };
  const eliminarServicio = async (s: Servicio) => {
    if (!confirm(`¿Eliminar el servicio de ${s.vaca?.caravana ?? ""}?`)) return;
    const resp = await fetch(`/api/servicio/${s.id}`, { method: "DELETE" });
    if (resp.ok) {
      toast.success("Servicio eliminado.");
      router.refresh();
    } else toast.error("No se pudo eliminar.");
  };

  // ── Diagnósticos ──
  const abrirNuevoDiag = () => {
    setEditDiagId(null);
    setDiag({ ...diagVacio });
    setOpenDiag(true);
  };
  const abrirEditarDiag = (d: Diagnostico) => {
    setEditDiagId(d.id);
    setDiag({
      fecha: new Date(d.fecha).toISOString().slice(0, 10),
      animalId: d.animalId,
      resultado: d.resultado,
      observacion: d.observacion ?? "",
    });
    setOpenDiag(true);
  };
  const guardarDiagnostico = async () => {
    if (!diag.animalId) {
      toast.error("Seleccione el animal.");
      return;
    }
    setLoading(true);
    const resp = await fetch(
      editDiagId ? `/api/diagnostico-prenez/${editDiagId}` : "/api/diagnostico-prenez",
      {
        method: editDiagId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fecha: diag.fecha,
          animalId: diag.animalId,
          resultado: diag.resultado,
          observacion: diag.observacion || null,
        }),
      }
    );
    setLoading(false);
    if (resp.ok) {
      toast.success(editDiagId ? "Diagnóstico actualizado." : "Diagnóstico registrado.");
      setOpenDiag(false);
      router.refresh();
    } else {
      const d = await resp.json().catch(() => ({}));
      toast.error("Error", { description: d.message || "No se pudo guardar." });
    }
  };
  const eliminarDiagnostico = async (d: Diagnostico) => {
    if (!confirm(`¿Eliminar el diagnóstico de ${d.animal?.caravana ?? ""}?`))
      return;
    const resp = await fetch(`/api/diagnostico-prenez/${d.id}`, {
      method: "DELETE",
    });
    if (resp.ok) {
      toast.success("Diagnóstico eliminado.");
      router.refresh();
    } else toast.error("No se pudo eliminar.");
  };

  const idx = (label: string, value: string | number) => (
    <Card>
      <CardContent className="pt-6">
        <p className="text-2xl font-bold">{value}</p>
        <p className="text-xs text-muted-foreground">{label}</p>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {idx("Tasa de preñez", `${indices.tasa}%`)}
        {idx("Diagnósticos", indices.total)}
        {idx("Preñadas", indices.prenadas)}
        {idx("Vacías", indices.vacias)}
        {idx("Pendientes", indices.pendientes)}
      </div>

      <Tabs defaultValue="servicios" className="w-full">
        <TabsList>
          <TabsTrigger value="servicios">Servicios</TabsTrigger>
          <TabsTrigger value="diagnosticos">Diagnósticos</TabsTrigger>
        </TabsList>

        <TabsContent value="servicios" className="mt-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex justify-end mb-4">
                <Button onClick={abrirNuevoServ} className="gap-2">
                  <Plus className="h-4 w-4" /> Nuevo servicio
                </Button>
              </div>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Fecha</TableHead>
                      <TableHead>Vaca</TableHead>
                      <TableHead>Tipo</TableHead>
                      <TableHead>Toro</TableHead>
                      <TableHead className="w-10"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {servicios.length ? (
                      servicios.map((s) => (
                        <TableRow key={s.id}>
                          <TableCell>{formatDateSingle(s.fecha as Date)}</TableCell>
                          <TableCell className="font-medium">
                            {s.vaca?.caravana || "—"}
                          </TableCell>
                          <TableCell>{tipoServicio[s.tipo] || s.tipo}</TableCell>
                          <TableCell>{s.toroCaravana || "—"}</TableCell>
                          <TableCell>
                            <AccionesMenu
                              onVer={() => setViewServ(s)}
                              onEditar={() => abrirEditarServ(s)}
                              onEliminar={() => eliminarServicio(s)}
                            />
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={5} className="h-24 text-center">
                          No hay servicios registrados.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="diagnosticos" className="mt-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex justify-end mb-4">
                <Button onClick={abrirNuevoDiag} className="gap-2">
                  <Plus className="h-4 w-4" /> Nuevo diagnóstico
                </Button>
              </div>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Fecha</TableHead>
                      <TableHead>Animal</TableHead>
                      <TableHead>Resultado</TableHead>
                      <TableHead className="w-10"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {diagnosticos.length ? (
                      diagnosticos.map((d) => (
                        <TableRow key={d.id}>
                          <TableCell>{formatDateSingle(d.fecha as Date)}</TableCell>
                          <TableCell className="font-medium">
                            {d.animal?.caravana || "—"}
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant="secondary"
                              className={
                                resultadoBadge[d.resultado] ||
                                "bg-gray-100 text-gray-800"
                              }
                            >
                              {d.resultado}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <AccionesMenu
                              onVer={() => setViewDiag(d)}
                              onEditar={() => abrirEditarDiag(d)}
                              onEliminar={() => eliminarDiagnostico(d)}
                            />
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={4} className="h-24 text-center">
                          No hay diagnósticos registrados.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Modal servicio */}
      <Dialog open={openServ} onOpenChange={setOpenServ}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editServId ? "Editar servicio" : "Nuevo servicio"}
            </DialogTitle>
            <DialogDescription>
              Registra una monta, inseminación o IATF.
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <Label>Fecha *</Label>
              <Input
                type="date"
                value={serv.fecha}
                max={hoy}
                onChange={(e) => setServ({ ...serv, fecha: e.target.value })}
              />
            </div>
            <div>
              <Label>Tipo</Label>
              <Select
                value={serv.tipo}
                onValueChange={(v) => setServ({ ...serv, tipo: v })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="MONTA_NATURAL">Monta natural</SelectItem>
                  <SelectItem value="IA">Inseminación</SelectItem>
                  <SelectItem value="IATF">IATF</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="sm:col-span-2">
              <Label>Vaca *</Label>
              <Select
                value={serv.vacaId}
                onValueChange={(v) => setServ({ ...serv, vacaId: v })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Seleccione" />
                </SelectTrigger>
                <SelectContent>
                  {hembras.map((h) => (
                    <SelectItem key={h.id} value={h.id}>
                      {h.caravana}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="sm:col-span-2">
              <Label>Caravana del toro</Label>
              <Input
                value={serv.toroCaravana}
                onChange={(e) =>
                  setServ({ ...serv, toroCaravana: e.target.value })
                }
                placeholder="Opcional"
              />
            </div>
            <div className="sm:col-span-2">
              <Label>Observación</Label>
              <Textarea
                rows={2}
                value={serv.observacion}
                onChange={(e) =>
                  setServ({ ...serv, observacion: e.target.value })
                }
              />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <Button onClick={guardarServicio} disabled={loading} className="flex-1">
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {editServId ? "Guardar cambios" : "Guardar"}
            </Button>
            <Button variant="secondary" onClick={() => setOpenServ(false)}>
              Cancelar
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Modal diagnóstico */}
      <Dialog open={openDiag} onOpenChange={setOpenDiag}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editDiagId ? "Editar diagnóstico" : "Nuevo diagnóstico de preñez"}
            </DialogTitle>
            <DialogDescription>
              Resultado del tacto/ecografía de la vaca.
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <Label>Fecha *</Label>
              <Input
                type="date"
                value={diag.fecha}
                max={hoy}
                onChange={(e) => setDiag({ ...diag, fecha: e.target.value })}
              />
            </div>
            <div>
              <Label>Resultado</Label>
              <Select
                value={diag.resultado}
                onValueChange={(v) => setDiag({ ...diag, resultado: v })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="PENDIENTE">Pendiente</SelectItem>
                  <SelectItem value="PRENADA">Preñada</SelectItem>
                  <SelectItem value="VACIA">Vacía</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="sm:col-span-2">
              <Label>Vaca *</Label>
              <Select
                value={diag.animalId}
                onValueChange={(v) => setDiag({ ...diag, animalId: v })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Seleccione" />
                </SelectTrigger>
                <SelectContent>
                  {hembras.map((h) => (
                    <SelectItem key={h.id} value={h.id}>
                      {h.caravana}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="sm:col-span-2">
              <Label>Observación</Label>
              <Textarea
                rows={2}
                value={diag.observacion}
                onChange={(e) =>
                  setDiag({ ...diag, observacion: e.target.value })
                }
              />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <Button
              onClick={guardarDiagnostico}
              disabled={loading}
              className="flex-1"
            >
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {editDiagId ? "Guardar cambios" : "Guardar"}
            </Button>
            <Button variant="secondary" onClick={() => setOpenDiag(false)}>
              Cancelar
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Ver servicio */}
      <DetalleModal
        open={!!viewServ}
        onClose={() => setViewServ(null)}
        title="Detalle del servicio"
        items={
          viewServ
            ? [
                { label: "Fecha", value: formatDateSingle(viewServ.fecha as Date) },
                { label: "Vaca", value: viewServ.vaca?.caravana },
                { label: "Tipo", value: tipoServicio[viewServ.tipo] || viewServ.tipo },
                { label: "Toro", value: viewServ.toroCaravana },
                { label: "Observación", value: viewServ.observacion },
              ]
            : []
        }
      />

      {/* Ver diagnóstico */}
      <DetalleModal
        open={!!viewDiag}
        onClose={() => setViewDiag(null)}
        title="Detalle del diagnóstico"
        items={
          viewDiag
            ? [
                { label: "Fecha", value: formatDateSingle(viewDiag.fecha as Date) },
                { label: "Vaca", value: viewDiag.animal?.caravana },
                { label: "Resultado", value: viewDiag.resultado },
                { label: "Observación", value: viewDiag.observacion },
              ]
            : []
        }
      />
    </div>
  );
}
