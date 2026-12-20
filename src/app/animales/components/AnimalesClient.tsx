"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Plus, Loader2, Search } from "lucide-react";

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
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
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
import { defaultUnico } from "@/utils/defaultUnico";
import { formatDateSingle } from "@/utils/formatDate";
import { DetalleModal } from "@/components/DetalleModal/DetalleModal";
import { AccionesMenu } from "@/components/AccionesMenu/AccionesMenu";

type Ref = { id: string; nombre: string };

type AnimalRow = {
  id: string;
  caravana: string;
  nombre: string | null;
  sexo: string;
  estado: string;
  pelaje: string | null;
  fechaNacimiento: string | Date | null;
  pesoActual: number | null;
  categoriaId: string | null;
  razaId: string | null;
  propietarioId: string | null;
  potreroId: string | null;
  madreCaravana: string | null;
  padreCaravana: string | null;
  observacion: string | null;
  categoria: { nombre: string } | null;
  raza: { nombre: string } | null;
  propietario: { nombre: string } | null;
  potrero: { nombre: string } | null;
};

interface Props {
  animales: AnimalRow[];
  categorias: Ref[];
  razas: Ref[];
  propietarios: Ref[];
  potreros: Ref[];
}

const pelajes = [
  "Negro",
  "Colorado",
  "Blanco",
  "Bayo",
  "Barcino",
  "Overo",
  "Hosco",
  "Pampa",
] as const;

const AnimalSchema = z.object({
  caravana: z.string().min(1, "La caravana es obligatoria."),
  nombre: z.string().optional(),
  sexo: z.enum(["Macho", "Hembra"], { required_error: "Seleccione el sexo." }),
  pelaje: z.string().optional(),
  fechaNacimiento: z.string().optional(),
  pesoActual: z.coerce.number().optional(),
  categoriaId: z.string().optional(),
  razaId: z.string().optional(),
  propietarioId: z.string().optional(),
  potreroId: z.string().optional(),
  madreCaravana: z.string().optional(),
  padreCaravana: z.string().optional(),
  observacion: z.string().optional(),
});

const estadoBadge: Record<string, string> = {
  ACTIVO: "bg-green-100 text-green-800 hover:bg-green-100",
  VENDIDO: "bg-blue-100 text-blue-800 hover:bg-blue-100",
  MUERTO: "bg-gray-200 text-gray-700 hover:bg-gray-200",
};

export function AnimalesClient({
  animales,
  categorias,
  razas,
  propietarios,
  potreros,
}: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [estado, setEstado] = useState("all");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [viewing, setViewing] = useState<AnimalRow | null>(null);

  const defaults = {
    caravana: "",
    nombre: "",
    sexo: undefined as unknown as "Macho" | "Hembra",
    pelaje: "",
    fechaNacimiento: "",
    categoriaId: "",
    razaId: "",
    propietarioId: defaultUnico(propietarios),
    potreroId: "",
    madreCaravana: "",
    padreCaravana: "",
    observacion: "",
  };

  const form = useForm<z.infer<typeof AnimalSchema>>({
    resolver: zodResolver(AnimalSchema),
    defaultValues: defaults,
  });

  const filtered = useMemo(() => {
    return animales.filter((a) => {
      if (estado !== "all" && a.estado !== estado) return false;
      if (search) {
        const t = search.toLowerCase();
        const hay =
          a.caravana.toLowerCase().includes(t) ||
          a.nombre?.toLowerCase().includes(t);
        if (!hay) return false;
      }
      return true;
    });
  }, [animales, search, estado]);

  const abrirNuevo = () => {
    setEditingId(null);
    form.reset(defaults);
    setOpen(true);
  };

  const abrirEditar = (a: AnimalRow) => {
    setEditingId(a.id);
    form.reset({
      caravana: a.caravana,
      nombre: a.nombre ?? "",
      sexo: a.sexo as "Macho" | "Hembra",
      pelaje: a.pelaje ?? "",
      fechaNacimiento: a.fechaNacimiento
        ? new Date(a.fechaNacimiento).toISOString().slice(0, 10)
        : "",
      pesoActual: a.pesoActual ?? undefined,
      categoriaId: a.categoriaId ?? "",
      razaId: a.razaId ?? "",
      propietarioId: a.propietarioId ?? "",
      potreroId: a.potreroId ?? "",
      madreCaravana: a.madreCaravana ?? "",
      padreCaravana: a.padreCaravana ?? "",
      observacion: a.observacion ?? "",
    });
    setOpen(true);
  };

  const onSubmit = async (values: z.infer<typeof AnimalSchema>) => {
    try {
      setLoading(true);
      const resp = await fetch(
        editingId ? `/api/animal/${editingId}` : "/api/animal",
        {
          method: editingId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...values,
            pesoActual: values.pesoActual || undefined,
          }),
        }
      );
      const data = await resp.json().catch(() => ({}));
      if (resp.ok) {
        toast.success("Éxito", {
          description: editingId ? "Animal actualizado." : "Animal registrado.",
        });
        setOpen(false);
        router.refresh();
      } else {
        toast.error("Error", {
          description: data.message || "No se pudo guardar el animal.",
        });
      }
    } catch (e) {
      toast.error("Error", {
        description: e instanceof Error ? e.message : String(e),
      });
    } finally {
      setLoading(false);
    }
  };

  const onDelete = async (a: AnimalRow) => {
    if (!confirm(`¿Eliminar el animal ${a.caravana}?`)) return;
    const resp = await fetch(`/api/animal/${a.id}`, { method: "DELETE" });
    if (resp.ok) {
      toast.success("Animal eliminado.");
      router.refresh();
    } else {
      toast.error("No se pudo eliminar.");
    }
  };

  const selectField = (
    name: "categoriaId" | "razaId" | "propietarioId" | "potreroId",
    label: string,
    options: Ref[]
  ) => (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <Select value={field.value} onValueChange={field.onChange}>
            <FormControl>
              <SelectTrigger>
                <SelectValue placeholder="Seleccione" />
              </SelectTrigger>
            </FormControl>
            <SelectContent>
              {options.map((o) => (
                <SelectItem key={o.id} value={o.id}>
                  {o.nombre}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FormMessage />
        </FormItem>
      )}
    />
  );

  return (
    <Card>
      <CardContent className="pt-6">
        {/* Barra de acciones */}
        <div className="flex flex-col md:flex-row gap-3 mb-4 md:items-center md:justify-between">
          <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
            <div className="relative">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por caravana o nombre..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-8 md:w-72"
              />
            </div>
            <Select value={estado} onValueChange={setEstado}>
              <SelectTrigger className="md:w-40">
                <SelectValue placeholder="Estado" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos los estados</SelectItem>
                <SelectItem value="ACTIVO">Activo</SelectItem>
                <SelectItem value="VENDIDO">Vendido</SelectItem>
                <SelectItem value="MUERTO">Muerto</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button onClick={abrirNuevo} className="gap-2">
            <Plus className="h-4 w-4" /> Nuevo animal
          </Button>
        </div>

        {/* Tabla */}
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Caravana</TableHead>
                <TableHead>Nombre</TableHead>
                <TableHead>Sexo</TableHead>
                <TableHead>Categoría</TableHead>
                <TableHead>Raza</TableHead>
                <TableHead>Propietario</TableHead>
                <TableHead>Potrero</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="w-10"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length ? (
                filtered.map((a) => (
                  <TableRow key={a.id}>
                    <TableCell className="font-medium">{a.caravana}</TableCell>
                    <TableCell>{a.nombre || "—"}</TableCell>
                    <TableCell>{a.sexo}</TableCell>
                    <TableCell>{a.categoria?.nombre || "—"}</TableCell>
                    <TableCell>{a.raza?.nombre || "—"}</TableCell>
                    <TableCell>{a.propietario?.nombre || "—"}</TableCell>
                    <TableCell>{a.potrero?.nombre || "—"}</TableCell>
                    <TableCell>
                      <Badge
                        variant="secondary"
                        className={
                          estadoBadge[a.estado] ||
                          "bg-gray-100 text-gray-800 hover:bg-gray-100"
                        }
                      >
                        {a.estado}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <AccionesMenu
                        onVer={() => setViewing(a)}
                        onEditar={() => abrirEditar(a)}
                        onEliminar={() => onDelete(a)}
                      />
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={9} className="h-24 text-center">
                    No hay animales registrados.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
        <p className="text-sm text-muted-foreground mt-3">
          {filtered.length} animal(es)
        </p>
      </CardContent>

      {/* Modal alta/edición */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingId ? "Editar animal" : "Nuevo animal"}</DialogTitle>
            <DialogDescription>
              Ficha individual del animal por su caravana.
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="grid grid-cols-1 md:grid-cols-2 gap-4"
            >
              <FormField
                control={form.control}
                name="caravana"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Caravana *</FormLabel>
                    <FormControl>
                      <Input placeholder="Ej: AR-00123" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="nombre"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nombre (opcional)</FormLabel>
                    <FormControl>
                      <Input placeholder="Ej: La Overa" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="sexo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Sexo *</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Seleccione" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Macho">Macho</SelectItem>
                        <SelectItem value="Hembra">Hembra</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="pelaje"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Pelaje</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Seleccione" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {pelajes.map((p) => (
                          <SelectItem key={p} value={p}>
                            {p}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {selectField("categoriaId", "Categoría", categorias)}
              {selectField("razaId", "Raza", razas)}
              {selectField("propietarioId", "Propietario", propietarios)}
              {selectField("potreroId", "Potrero", potreros)}
              <FormField
                control={form.control}
                name="fechaNacimiento"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Fecha de nacimiento</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="pesoActual"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Peso actual (kg)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.1"
                        placeholder="0"
                        {...field}
                        value={field.value ?? ""}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="madreCaravana"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Caravana madre</FormLabel>
                    <FormControl>
                      <Input placeholder="Opcional" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="padreCaravana"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Caravana padre</FormLabel>
                    <FormControl>
                      <Input placeholder="Opcional" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="md:col-span-2 flex gap-3 pt-2">
                <Button type="submit" disabled={loading} className="flex-1">
                  {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {editingId ? "Guardar cambios" : "Registrar animal"}
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setOpen(false)}
                  disabled={loading}
                >
                  Cancelar
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Ver */}
      <DetalleModal
        open={!!viewing}
        onClose={() => setViewing(null)}
        title={`Animal ${viewing?.caravana ?? ""}`}
        items={
          viewing
            ? [
                { label: "Nombre", value: viewing.nombre },
                { label: "Sexo", value: viewing.sexo },
                { label: "Estado", value: viewing.estado },
                { label: "Pelaje", value: viewing.pelaje },
                { label: "Categoría", value: viewing.categoria?.nombre },
                { label: "Raza", value: viewing.raza?.nombre },
                { label: "Propietario", value: viewing.propietario?.nombre },
                { label: "Potrero", value: viewing.potrero?.nombre },
                {
                  label: "Nacimiento",
                  value: viewing.fechaNacimiento
                    ? formatDateSingle(viewing.fechaNacimiento as Date)
                    : null,
                },
                { label: "Peso actual", value: viewing.pesoActual },
                { label: "Caravana madre", value: viewing.madreCaravana },
                { label: "Caravana padre", value: viewing.padreCaravana },
                { label: "Observación", value: viewing.observacion },
              ]
            : []
        }
      />
    </Card>
  );
}
