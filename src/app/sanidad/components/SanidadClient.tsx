"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus, Loader2, BellRing, Syringe } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { Separator } from "@/components/ui/separator";
import { formatDateSingle } from "@/utils/formatDate";
import { DetalleModal } from "@/components/DetalleModal/DetalleModal";
import { AccionesMenu } from "@/components/AccionesMenu/AccionesMenu";

type Ref = { id: string; nombre: string };

type Producto = {
  id: string;
  nombre: string;
  tipo: string;
  dosisUnidad: string | null;
  frecuenciaDias: number | null;
  stock: number;
  stockMinimo: number;
};

type Aplicacion = {
  id: string;
  fecha: string | Date;
  proximaDosis: string | Date | null;
  dosis: number | null;
  responsable: string | null;
  observacion: string | null;
  producto: { nombre: string; tipo: string } | null;
  items: number;
};

interface Props {
  productos: Producto[];
  aplicaciones: Aplicacion[];
  potreros: Ref[];
  categorias: Ref[];
}

const tipos = ["VACUNA", "ANTIPARASITARIO", "VITAMINA", "ANTIBIOTICO", "OTRO"];

const prodVacio = {
  nombre: "",
  tipo: "VACUNA",
  dosisUnidad: "",
  frecuenciaDias: "",
  stock: "",
  stockMinimo: "",
};

export function SanidadClient({
  productos,
  aplicaciones,
  potreros,
  categorias,
}: Props) {
  const router = useRouter();
  const hoy = new Date().toISOString().slice(0, 10);

  // ── Productos ──
  const [openProd, setOpenProd] = useState(false);
  const [loadingProd, setLoadingProd] = useState(false);
  const [editProdId, setEditProdId] = useState<string | null>(null);
  const [viewProd, setViewProd] = useState<Producto | null>(null);
  const [prod, setProd] = useState(prodVacio);

  const abrirNuevoProd = () => {
    setEditProdId(null);
    setProd(prodVacio);
    setOpenProd(true);
  };
  const abrirEditarProd = (p: Producto) => {
    setEditProdId(p.id);
    setProd({
      nombre: p.nombre,
      tipo: p.tipo,
      dosisUnidad: p.dosisUnidad ?? "",
      frecuenciaDias: p.frecuenciaDias ? String(p.frecuenciaDias) : "",
      stock: String(p.stock),
      stockMinimo: String(p.stockMinimo),
    });
    setOpenProd(true);
  };

  const guardarProducto = async () => {
    if (!prod.nombre.trim()) {
      toast.error("El nombre es obligatorio.");
      return;
    }
    setLoadingProd(true);
    const resp = await fetch(
      editProdId
        ? `/api/producto-sanitario/${editProdId}`
        : "/api/producto-sanitario",
      {
        method: editProdId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: prod.nombre,
          tipo: prod.tipo,
          dosisUnidad: prod.dosisUnidad || null,
          frecuenciaDias: prod.frecuenciaDias ? Number(prod.frecuenciaDias) : null,
          stock: prod.stock ? Number(prod.stock) : 0,
          stockMinimo: prod.stockMinimo ? Number(prod.stockMinimo) : 0,
        }),
      }
    );
    setLoadingProd(false);
    const data = await resp.json().catch(() => ({}));
    if (resp.ok) {
      toast.success(editProdId ? "Producto actualizado." : "Producto registrado.");
      setOpenProd(false);
      if (!editProdId && data?.id) {
        setApp((a) => ({ ...a, productoId: data.id }));
      }
      router.refresh();
    } else {
      toast.error("Error", { description: data.message || "No se pudo guardar." });
    }
  };

  const eliminarProducto = async (p: Producto) => {
    if (!confirm(`¿Eliminar el producto ${p.nombre}?`)) return;
    const resp = await fetch(`/api/producto-sanitario/${p.id}`, {
      method: "DELETE",
    });
    if (resp.ok) {
      toast.success("Producto eliminado.");
      router.refresh();
    } else toast.error("No se pudo eliminar.");
  };

  // ── Aplicaciones (crear) ──
  const [openApp, setOpenApp] = useState(false);
  const [loadingApp, setLoadingApp] = useState(false);
  const [destino, setDestino] = useState<"INDIVIDUAL" | "LOTE">("INDIVIDUAL");
  const appVacio = {
    productoId: "",
    fecha: hoy,
    dosis: "",
    responsable: "",
    caravanas: "",
    potreroId: "",
    categoriaId: "",
    loteFarmaco: "",
    vencimiento: "",
    observacion: "",
  };
  const [app, setApp] = useState(appVacio);

  const crearAplicacion = async () => {
    if (!app.productoId) {
      toast.error("Seleccione el producto.");
      return;
    }
    const caravanas =
      destino === "INDIVIDUAL"
        ? app.caravanas
            .split(/[\n,]/)
            .map((c) => c.trim())
            .filter(Boolean)
        : [];
    if (destino === "INDIVIDUAL" && caravanas.length === 0) {
      toast.error("Ingrese al menos una caravana.");
      return;
    }
    setLoadingApp(true);
    const resp = await fetch("/api/aplicacion-sanitaria", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productoId: app.productoId,
        fecha: app.fecha,
        dosis: app.dosis ? Number(app.dosis) : null,
        responsable: app.responsable || null,
        loteFarmaco: app.loteFarmaco || null,
        vencimiento: app.vencimiento || null,
        observacion: app.observacion || null,
        caravanas: destino === "INDIVIDUAL" ? caravanas : undefined,
        potreroId: destino === "LOTE" ? app.potreroId || null : null,
        categoriaId: destino === "LOTE" ? app.categoriaId || null : null,
      }),
    });
    setLoadingApp(false);
    const data = await resp.json().catch(() => ({}));
    if (resp.ok) {
      toast.success("Aplicación registrada", {
        description:
          destino === "INDIVIDUAL"
            ? `${data.animalesRegistrados ?? 0} animal(es) registrados.`
            : "Aplicación por lote registrada.",
      });
      setOpenApp(false);
      setApp(appVacio);
      router.refresh();
    } else {
      toast.error("Error", { description: data.message || "No se pudo registrar." });
    }
  };

  // ── Aplicaciones (editar / ver) ──
  const [openEditApp, setOpenEditApp] = useState(false);
  const [editAppId, setEditAppId] = useState<string | null>(null);
  const [viewApp, setViewApp] = useState<Aplicacion | null>(null);
  const [appEdit, setAppEdit] = useState({
    fecha: hoy,
    dosis: "",
    responsable: "",
    observacion: "",
  });

  const abrirEditarApp = (a: Aplicacion) => {
    setEditAppId(a.id);
    setAppEdit({
      fecha: new Date(a.fecha).toISOString().slice(0, 10),
      dosis: a.dosis ? String(a.dosis) : "",
      responsable: a.responsable ?? "",
      observacion: a.observacion ?? "",
    });
    setOpenEditApp(true);
  };

  const guardarAppEdit = async () => {
    if (!editAppId) return;
    setLoadingApp(true);
    const resp = await fetch(`/api/aplicacion-sanitaria/${editAppId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fecha: appEdit.fecha,
        dosis: appEdit.dosis ? Number(appEdit.dosis) : null,
        responsable: appEdit.responsable || null,
        observacion: appEdit.observacion || null,
      }),
    });
    setLoadingApp(false);
    if (resp.ok) {
      toast.success("Aplicación actualizada.");
      setOpenEditApp(false);
      router.refresh();
    } else {
      const d = await resp.json().catch(() => ({}));
      toast.error("Error", { description: d.message || "No se pudo actualizar." });
    }
  };

  const eliminarApp = async (a: Aplicacion) => {
    if (!confirm(`¿Eliminar la aplicación de ${a.producto?.nombre ?? ""}?`))
      return;
    const resp = await fetch(`/api/aplicacion-sanitaria/${a.id}`, {
      method: "DELETE",
    });
    if (resp.ok) {
      toast.success("Aplicación eliminada.");
      router.refresh();
    } else toast.error("No se pudo eliminar.");
  };

  const proximas = useMemo(
    () =>
      aplicaciones
        .filter((a) => a.proximaDosis && new Date(a.proximaDosis) >= new Date())
        .sort(
          (a, b) =>
            new Date(a.proximaDosis!).getTime() -
            new Date(b.proximaDosis!).getTime()
        )
        .slice(0, 8),
    [aplicaciones]
  );

  return (
    <Tabs defaultValue="aplicaciones" className="w-full">
      <TabsList>
        <TabsTrigger value="aplicaciones">Aplicaciones</TabsTrigger>
        <TabsTrigger value="productos">Productos</TabsTrigger>
      </TabsList>

      {/* ── APLICACIONES ── */}
      <TabsContent value="aplicaciones" className="space-y-4 mt-4">
        {proximas.length > 0 && (
          <Card className="border-amber-300 bg-amber-50 dark:bg-amber-950/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-amber-700 dark:text-amber-400">
                <BellRing className="h-5 w-5" /> Próximas dosis / refuerzos
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {proximas.map((p) => (
                  <Badge
                    key={p.id}
                    variant="secondary"
                    className="bg-amber-100 text-amber-900 hover:bg-amber-100"
                  >
                    {p.producto?.nombre} ·{" "}
                    {formatDateSingle(p.proximaDosis as Date)}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardContent className="pt-6">
            <div className="flex justify-end mb-4">
              <Button onClick={() => setOpenApp(true)} className="gap-2">
                <Plus className="h-4 w-4" /> Registrar aplicación
              </Button>
            </div>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Fecha</TableHead>
                    <TableHead>Producto</TableHead>
                    <TableHead>Dosis</TableHead>
                    <TableHead>Alcance</TableHead>
                    <TableHead>Responsable</TableHead>
                    <TableHead>Próxima dosis</TableHead>
                    <TableHead className="w-10"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {aplicaciones.length ? (
                    aplicaciones.map((a) => (
                      <TableRow key={a.id}>
                        <TableCell>{formatDateSingle(a.fecha as Date)}</TableCell>
                        <TableCell className="font-medium">
                          {a.producto?.nombre || "—"}
                        </TableCell>
                        <TableCell>{a.dosis ?? "—"}</TableCell>
                        <TableCell>
                          {a.items > 0 ? `${a.items} animal(es)` : "Por lote"}
                        </TableCell>
                        <TableCell>{a.responsable || "—"}</TableCell>
                        <TableCell>
                          {a.proximaDosis
                            ? formatDateSingle(a.proximaDosis as Date)
                            : "—"}
                        </TableCell>
                        <TableCell>
                          <AccionesMenu
                            onVer={() => setViewApp(a)}
                            onEditar={() => abrirEditarApp(a)}
                            onEliminar={() => eliminarApp(a)}
                          />
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={7} className="h-24 text-center">
                        No hay aplicaciones registradas.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      {/* ── PRODUCTOS ── */}
      <TabsContent value="productos" className="mt-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex justify-end mb-4">
              <Button onClick={abrirNuevoProd} className="gap-2">
                <Plus className="h-4 w-4" /> Nuevo producto
              </Button>
            </div>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nombre</TableHead>
                    <TableHead>Tipo</TableHead>
                    <TableHead>Unidad</TableHead>
                    <TableHead>Frecuencia (días)</TableHead>
                    <TableHead>Stock</TableHead>
                    <TableHead className="w-10"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {productos.length ? (
                    productos.map((p) => (
                      <TableRow key={p.id}>
                        <TableCell className="font-medium">{p.nombre}</TableCell>
                        <TableCell>
                          <Badge variant="secondary">{p.tipo}</Badge>
                        </TableCell>
                        <TableCell>{p.dosisUnidad || "—"}</TableCell>
                        <TableCell>{p.frecuenciaDias ?? "—"}</TableCell>
                        <TableCell>
                          <span
                            className={
                              p.stock <= p.stockMinimo
                                ? "text-destructive font-medium"
                                : ""
                            }
                          >
                            {p.stock}
                          </span>
                        </TableCell>
                        <TableCell>
                          <AccionesMenu
                            onVer={() => setViewProd(p)}
                            onEditar={() => abrirEditarProd(p)}
                            onEliminar={() => eliminarProducto(p)}
                          />
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={6} className="h-24 text-center">
                        No hay productos registrados.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      {/* Modal producto (crear/editar) */}
      <Dialog open={openProd} onOpenChange={setOpenProd}>
        <DialogContent className="max-w-lg z-[60]">
          <DialogHeader>
            <DialogTitle>
              {editProdId ? "Editar producto" : "Nuevo producto sanitario"}
            </DialogTitle>
            <DialogDescription>
              Vacuna, antiparasitario, vitamina u otro insumo.
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <Label>Nombre *</Label>
              <Input
                value={prod.nombre}
                onChange={(e) => setProd({ ...prod, nombre: e.target.value })}
                placeholder="Ej: Aftosa, Ivermectina 1%"
              />
            </div>
            <div>
              <Label>Tipo</Label>
              <Select
                value={prod.tipo}
                onValueChange={(v) => setProd({ ...prod, tipo: v })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {tipos.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Unidad de dosis</Label>
              <Input
                value={prod.dosisUnidad}
                onChange={(e) =>
                  setProd({ ...prod, dosisUnidad: e.target.value })
                }
                placeholder="ml, cc, dosis"
              />
            </div>
            <div>
              <Label>Frecuencia (días)</Label>
              <Input
                type="number"
                value={prod.frecuenciaDias}
                onChange={(e) =>
                  setProd({ ...prod, frecuenciaDias: e.target.value })
                }
                placeholder="Ej: 365"
              />
            </div>
            <div>
              <Label>Stock</Label>
              <Input
                type="number"
                value={prod.stock}
                onChange={(e) => setProd({ ...prod, stock: e.target.value })}
              />
            </div>
            <div>
              <Label>Stock mínimo</Label>
              <Input
                type="number"
                value={prod.stockMinimo}
                onChange={(e) =>
                  setProd({ ...prod, stockMinimo: e.target.value })
                }
              />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <Button
              onClick={guardarProducto}
              disabled={loadingProd}
              className="flex-1"
            >
              {loadingProd && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {editProdId ? "Guardar cambios" : "Guardar"}
            </Button>
            <Button variant="secondary" onClick={() => setOpenProd(false)}>
              Cancelar
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Modal aplicación (crear) */}
      <Dialog open={openApp} onOpenChange={setOpenApp}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Syringe className="h-5 w-5 text-primary" /> Registrar aplicación
            </DialogTitle>
            <DialogDescription>
              Vacunación/tratamiento individual (por caravanas) o por lote.
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <Label>Producto *</Label>
              <Select
                value={app.productoId}
                onValueChange={(v) => {
                  if (v === "__nuevo__") {
                    abrirNuevoProd();
                    return;
                  }
                  setApp({ ...app, productoId: v });
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Seleccione" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem
                    value="__nuevo__"
                    className="text-primary font-medium focus:text-primary"
                  >
                    <span className="flex items-center gap-1">
                      <Plus className="h-3.5 w-3.5" /> Agregar nuevo producto
                    </span>
                  </SelectItem>
                  {productos.length > 0 && <Separator className="my-1" />}
                  {productos.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.nombre}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Fecha *</Label>
              <Input
                type="date"
                value={app.fecha}
                max={hoy}
                onChange={(e) => setApp({ ...app, fecha: e.target.value })}
              />
            </div>
            <div>
              <Label>Dosis</Label>
              <Input
                type="number"
                step="0.1"
                value={app.dosis}
                onChange={(e) => setApp({ ...app, dosis: e.target.value })}
              />
            </div>
            <div>
              <Label>Responsable</Label>
              <Input
                value={app.responsable}
                onChange={(e) =>
                  setApp({ ...app, responsable: e.target.value })
                }
              />
            </div>

            <div className="sm:col-span-2">
              <Label>Alcance</Label>
              <Select
                value={destino}
                onValueChange={(v) => setDestino(v as "INDIVIDUAL" | "LOTE")}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="INDIVIDUAL">
                    Individual (por caravanas)
                  </SelectItem>
                  <SelectItem value="LOTE">Por lote (potrero/categoría)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {destino === "INDIVIDUAL" ? (
              <div className="sm:col-span-2">
                <Label>Caravanas (separadas por coma o salto de línea)</Label>
                <Textarea
                  rows={3}
                  value={app.caravanas}
                  onChange={(e) =>
                    setApp({ ...app, caravanas: e.target.value })
                  }
                  placeholder="AR-001, AR-002, AR-003"
                />
              </div>
            ) : (
              <>
                <div>
                  <Label>Potrero</Label>
                  <Select
                    value={app.potreroId}
                    onValueChange={(v) => setApp({ ...app, potreroId: v })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Opcional" />
                    </SelectTrigger>
                    <SelectContent>
                      {potreros.map((p) => (
                        <SelectItem key={p.id} value={p.id}>
                          {p.nombre}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Categoría</Label>
                  <Select
                    value={app.categoriaId}
                    onValueChange={(v) => setApp({ ...app, categoriaId: v })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Opcional" />
                    </SelectTrigger>
                    <SelectContent>
                      {categorias.map((c) => (
                        <SelectItem key={c.id} value={c.id}>
                          {c.nombre}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </>
            )}

            <div>
              <Label>Lote del fármaco</Label>
              <Input
                value={app.loteFarmaco}
                onChange={(e) =>
                  setApp({ ...app, loteFarmaco: e.target.value })
                }
              />
            </div>
            <div>
              <Label>Vencimiento del fármaco</Label>
              <Input
                type="date"
                value={app.vencimiento}
                onChange={(e) =>
                  setApp({ ...app, vencimiento: e.target.value })
                }
              />
            </div>
            <div className="sm:col-span-2">
              <Label>Observación</Label>
              <Textarea
                rows={2}
                value={app.observacion}
                onChange={(e) =>
                  setApp({ ...app, observacion: e.target.value })
                }
              />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <Button onClick={crearAplicacion} disabled={loadingApp} className="flex-1">
              {loadingApp && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Registrar
            </Button>
            <Button variant="secondary" onClick={() => setOpenApp(false)}>
              Cancelar
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Modal editar aplicación (encabezado) */}
      <Dialog open={openEditApp} onOpenChange={setOpenEditApp}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Editar aplicación</DialogTitle>
            <DialogDescription>
              Podés ajustar fecha, dosis, responsable y observación.
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <Label>Fecha</Label>
              <Input
                type="date"
                value={appEdit.fecha}
                onChange={(e) =>
                  setAppEdit({ ...appEdit, fecha: e.target.value })
                }
              />
            </div>
            <div>
              <Label>Dosis</Label>
              <Input
                type="number"
                step="0.1"
                value={appEdit.dosis}
                onChange={(e) =>
                  setAppEdit({ ...appEdit, dosis: e.target.value })
                }
              />
            </div>
            <div className="sm:col-span-2">
              <Label>Responsable</Label>
              <Input
                value={appEdit.responsable}
                onChange={(e) =>
                  setAppEdit({ ...appEdit, responsable: e.target.value })
                }
              />
            </div>
            <div className="sm:col-span-2">
              <Label>Observación</Label>
              <Textarea
                rows={2}
                value={appEdit.observacion}
                onChange={(e) =>
                  setAppEdit({ ...appEdit, observacion: e.target.value })
                }
              />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <Button onClick={guardarAppEdit} disabled={loadingApp} className="flex-1">
              {loadingApp && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Guardar cambios
            </Button>
            <Button variant="secondary" onClick={() => setOpenEditApp(false)}>
              Cancelar
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Ver producto */}
      <DetalleModal
        open={!!viewProd}
        onClose={() => setViewProd(null)}
        title={`Producto: ${viewProd?.nombre ?? ""}`}
        items={
          viewProd
            ? [
                { label: "Tipo", value: viewProd.tipo },
                { label: "Unidad de dosis", value: viewProd.dosisUnidad },
                { label: "Frecuencia (días)", value: viewProd.frecuenciaDias },
                { label: "Stock", value: viewProd.stock },
                { label: "Stock mínimo", value: viewProd.stockMinimo },
              ]
            : []
        }
      />

      {/* Ver aplicación */}
      <DetalleModal
        open={!!viewApp}
        onClose={() => setViewApp(null)}
        title="Detalle de la aplicación"
        items={
          viewApp
            ? [
                { label: "Fecha", value: formatDateSingle(viewApp.fecha as Date) },
                { label: "Producto", value: viewApp.producto?.nombre },
                { label: "Dosis", value: viewApp.dosis },
                {
                  label: "Alcance",
                  value:
                    viewApp.items > 0
                      ? `${viewApp.items} animal(es)`
                      : "Por lote",
                },
                { label: "Responsable", value: viewApp.responsable },
                {
                  label: "Próxima dosis",
                  value: viewApp.proximaDosis
                    ? formatDateSingle(viewApp.proximaDosis as Date)
                    : null,
                },
                { label: "Observación", value: viewApp.observacion },
              ]
            : []
        }
      />
    </Tabs>
  );
}
