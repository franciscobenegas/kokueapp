"use client";
import { useState, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  History,
  User,
  Calendar,
  Edit,
  Plus,
  Trash2,
  ArrowRight,
  RotateCw,
} from "lucide-react";
import { toast } from "sonner";

interface AuditValues {
  fecha?: string;
  numeroAnimal?: string | number;
  propietarioId?: string;
  categoriaId?: string;
  causaId?: string;
  potreroId?: string;
  ubicacionGps?: string;
  foto1?: string;
  foto2?: string;
  foto3?: string;
  usuario?: string;
  establesimiento?: string;
  [key: string]: unknown; // fallback
}

interface AuditRecord {
  id: string;
  tabla: string;
  registroId: string;
  accion: string;
  oldValues: AuditValues | null;
  newValues: AuditValues | null;
  usuarioId: string;
  createdAt: string;
}

interface AuditTabProps {
  recordId: string;
  tableName?: string;
}

export function AuditTab({ recordId }: AuditTabProps) {
  const [auditRecords, setAuditRecords] = useState<AuditRecord[]>([]);
  const [loading, setLoading] = useState(true);
  // Mapa id -> nombre para resolver los códigos (propietario, motivo, categoría, etc.)
  const [names, setNames] = useState<Record<string, string>>({});

  useEffect(() => {
    const loadNames = async () => {
      const endpoints = [
        "/api/propietario",
        "/api/categoria",
        "/api/causamortandad",
        "/api/potrero",
        "/api/motivoentrada",
        "/api/motivosalida",
        "/api/motivopesaje",
      ];
      try {
        const results = await Promise.all(
          endpoints.map((url) =>
            fetch(url)
              .then((r) => (r.ok ? r.json() : []))
              .catch(() => [])
          )
        );
        const map: Record<string, string> = {};
        (results.flat() as { id?: string; nombre?: string }[]).forEach(
          (item) => {
            if (item?.id && item?.nombre) map[item.id] = item.nombre;
          }
        );
        setNames(map);
      } catch {
        /* si falla, se muestran solo los códigos */
      }
    };

    loadNames();
  }, []);

  useEffect(() => {
    const fetchAuditRecords = async () => {
      try {
        const response = await fetch(`/api/audit/record/${recordId}`);
        if (response.ok) {
          const data = await response.json();
          setAuditRecords(data);
        } else {
          toast.error("Error al cargar el historial de auditoría");
        }
      } catch (error) {
        console.error("Error fetching audit records:", error);
        toast.error("Error al cargar el historial de auditoría");
      } finally {
        setLoading(false);
      }
    };

    fetchAuditRecords();
  }, [recordId]);

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("es-ES", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  const getActionIcon = (action: string) => {
    switch (action) {
      case "CREATE":
        return <Plus className="h-4 w-4 text-green-600" />;
      case "UPDATE":
        return <Edit className="h-4 w-4 text-blue-600" />;
      case "DELETE":
        return <Trash2 className="h-4 w-4 text-red-600" />;
      default:
        return <History className="h-4 w-4" />;
    }
  };

  const getActionBadge = (action: string) => {
    const variants = {
      CREATE: "default",
      UPDATE: "secondary",
      DELETE: "destructive",
    } as const;

    return (
      <Badge variant={variants[action as keyof typeof variants] || "outline"}>
        {action === "CREATE"
          ? "Creado"
          : action === "UPDATE"
          ? "Editado"
          : "Eliminado"}
      </Badge>
    );
  };

  const renderFieldChanges = (
    oldValues: Record<string, unknown> | null,
    newValues: Record<string, unknown> | null
  ) => {
    if (!oldValues || !newValues) return null;

    const changes: {
      field: string;
      oldValue: unknown;
      newValue: unknown;
    }[] = [];

    Object.keys({ ...oldValues, ...newValues }).forEach((key) => {
      const oldVal = formatFieldValue(oldValues[key]);
      const newVal = formatFieldValue(newValues[key]);

      if (oldVal !== newVal) {
        changes.push({
          field: key,
          oldValue: oldVal,
          newValue: newVal,
        });
      }
    });

    if (changes.length === 0) return null;

    return (
      <div className="mt-3 space-y-2">
        <h4 className="text-sm font-medium text-muted-foreground">
          Campos modificados:
        </h4>
        {changes.map((change, index) => (
          <div
            key={index}
            className="flex flex-col gap-1.5 rounded-lg bg-muted/40 p-3 sm:flex-row sm:items-center sm:gap-3"
          >
            <span className="text-sm font-semibold sm:w-40 sm:flex-shrink-0">
              {getFieldLabel(change.field)}:
            </span>
            <div className="flex flex-1 flex-wrap items-center gap-2">
              <span className="rounded bg-red-50 px-2 py-1 text-sm text-red-600 break-words">
                {formatFieldValue(change.oldValue)}
                {resolveName(change.field, change.oldValue) && (
                  <span className="ml-1 font-semibold">
                    ({resolveName(change.field, change.oldValue)})
                  </span>
                )}
              </span>
              <ArrowRight className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
              <span className="rounded bg-green-50 px-2 py-1 text-sm text-green-600 break-words">
                {formatFieldValue(change.newValue)}
                {resolveName(change.field, change.newValue) && (
                  <span className="ml-1 font-semibold">
                    ({resolveName(change.field, change.newValue)})
                  </span>
                )}
              </span>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const getFieldLabel = (field: string): string => {
    const labels: Record<string, string> = {
      fecha: "Fecha",
      numeroAnimal: "Número Animal",
      numeroVaca: "Número Vaca",
      numeroTernero: "Número Ternero",
      propietarioId: "Propietario",
      categoriaId: "Categoría",
      causaId: "Causa",
      motivoId: "Motivo",
      potreroId: "Potrero",
      ubicacionGps: "Ubicación GPS",
      NombreEstanciaOrigen: "Estancia Origen",
      NombreEstanciaSalida: "Estancia Salida",
      nombre: "Nombre",
      sexo: "Sexo",
      edad: "Edad",
      pelaje: "Pelaje",
      peso: "Peso",
      cantidad: "Cantidad",
      promedioKilos: "Promedio Kilos",
      observacion: "Observación",
      foto1: "Foto 1",
      foto2: "Foto 2",
      foto3: "Foto 3",
      usuario: "Usuario",
      establesimiento: "Establecimiento",
      createdAt: "Creado",
      updatedAt: "Actualizado",
    };
    return labels[field] || field;
  };

  const formatFieldValue = (value: unknown): string => {
    if (value === null || value === undefined) return "Sin valor";
    if (typeof value === "boolean") return value ? "Sí" : "No";
    if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}T/.test(value)) {
      // Probablemente una fecha ISO
      try {
        return new Date(value).toLocaleString("es-ES", {
          year: "numeric",
          month: "short",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        });
      } catch {
        return value;
      }
    }
    return String(value);
  };

  // Campos que son códigos (IDs) y conviene mostrar con su nombre
  const ID_FIELDS = new Set([
    "propietarioId",
    "categoriaId",
    "causaId",
    "potreroId",
    "motivoId",
  ]);

  const resolveName = (field: string, value: unknown): string | null => {
    if (!ID_FIELDS.has(field)) return null;
    if (typeof value !== "string") return null;
    return names[value] ?? null;
  };

  // Renderiza un valor; si es un código con nombre conocido, muestra el nombre + el código
  const renderValue = (field: string, value: unknown) => {
    const name = resolveName(field, value);
    if (name) {
      return (
        <span className="text-sm break-words">
          <span className="font-semibold text-foreground">{name}</span>
          <span className="ml-2 text-xs text-muted-foreground break-all">
            {formatFieldValue(value)}
          </span>
        </span>
      );
    }
    return (
      <span className="text-sm font-medium text-foreground break-words">
        {formatFieldValue(value)}
      </span>
    );
  };

  const renderValuesGrid = (
    values: Record<string, unknown>,
    variant: "create" | "delete"
  ) => {
    const entries = Object.entries(values).filter(([key]) => key !== "id");
    const accent =
      variant === "create"
        ? "bg-green-50 border-green-100"
        : "bg-red-50 border-red-100";

    return (
      <div
        className={`grid grid-cols-1 gap-x-6 gap-y-3 rounded-lg border p-4 sm:grid-cols-2 ${accent}`}
      >
        {entries.map(([key, value]) => (
          <div key={key} className="flex flex-col gap-0.5 min-w-0">
            <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {getFieldLabel(key)}
            </span>
            {renderValue(key, value)}
          </div>
        ))}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <RotateCw className="h-12 w-12 animate-spin mx-auto mb-2 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">Cargando historial...</p>
        </div>
      </div>
    );
  }

  if (auditRecords.length === 0) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <History className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">
            No hay registros de auditoría disponibles
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      <ScrollArea className="h-[560px] w-full pr-4 mb-5">
        <div className="space-y-4">
          {auditRecords.map((record) => (
            <Card
              key={record.id}
              className="border-l-4 border-l-primary/20 w-full"
            >
              <CardHeader className="pb-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <CardTitle className="text-lg flex items-center gap-2">
                    {getActionIcon(record.accion)}
                    {getActionBadge(record.accion)}
                  </CardTitle>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    {formatDate(record.createdAt)}
                  </div>
                </div>
              </CardHeader>

              <CardContent className="pt-0">
                <div className="flex items-center gap-2 text-sm mb-3">
                  <User className="h-4 w-4" />
                  <span className="text-muted-foreground">Usuario:</span>
                  <span className="font-medium">{record.usuarioId}</span>
                </div>

                <Separator className="my-3" />

                {record.accion === "CREATE" && record.newValues && (
                  <div>
                    <h4 className="text-sm font-medium text-muted-foreground mb-3">
                      Registro creado con los siguientes datos:
                    </h4>
                    {renderValuesGrid(record.newValues, "create")}
                  </div>
                )}

                {record.accion === "UPDATE" &&
                  renderFieldChanges(record.oldValues, record.newValues)}

                {record.accion === "DELETE" && record.oldValues && (
                  <div>
                    <h4 className="text-sm font-medium text-muted-foreground mb-3">
                      Registro eliminado:
                    </h4>
                    {renderValuesGrid(record.oldValues, "delete")}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
