import prisma from "@/libs/prisma";
import { getUserFromToken } from "@/utils/getUserFromToken";
import { AuditoriaDataTable, type AuditRow } from "./data-table";

export async function AuditoriaList() {
  const user = await getUserFromToken();
  if (!user?.establesimiento) return null;

  // La tabla Auditoria guarda el `username` en `usuarioId` y no tiene
  // `establesimiento`, así que scopeamos por los usuarios del establecimiento.
  const usuarios = await prisma.usuario.findMany({
    where: { establesimiento: user.establesimiento },
    select: { username: true },
  });
  const usernames = usuarios.map((u) => u.username);

  const registros = await prisma.auditoria.findMany({
    where: { usuarioId: { in: usernames } },
    orderBy: { createdAt: "desc" },
    take: 500,
  });

  const data: AuditRow[] = registros.map((r) => ({
    id: r.id,
    tabla: r.tabla,
    registroId: r.registroId,
    accion: r.accion,
    usuarioId: r.usuarioId,
    createdAt: r.createdAt,
    oldValues:
      typeof r.oldValues === "string" ? JSON.parse(r.oldValues) : r.oldValues,
    newValues:
      typeof r.newValues === "string" ? JSON.parse(r.newValues) : r.newValues,
  }));

  return <AuditoriaDataTable data={data} />;
}
