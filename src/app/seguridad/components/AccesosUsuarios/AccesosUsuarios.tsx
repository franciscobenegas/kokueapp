import prisma from "@/libs/prisma";
import { getUserFromToken } from "@/utils/getUserFromToken";
import Link from "next/link";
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
import { Button } from "@/components/ui/button";
import { Users, Settings2 } from "lucide-react";

export async function AccesosUsuarios() {
  const user = await getUserFromToken();
  if (!user?.establesimiento) return null;

  const usuarios = await prisma.usuario.findMany({
    where: { establesimiento: user.establesimiento },
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      username: true,
      email: true,
      rol: true,
      activo: true,
      nombreCompleto: true,
    },
  });

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" /> Accesos y usuarios
            </CardTitle>
            <CardDescription>
              Usuarios con acceso al establecimiento, su rol y estado.
            </CardDescription>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link href="/configuracion/usuarios">
              <Settings2 className="h-4 w-4 mr-2" /> Gestionar
            </Link>
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Usuario</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Rol</TableHead>
                <TableHead>Estado</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {usuarios.length ? (
                usuarios.map((u) => (
                  <TableRow key={u.id}>
                    <TableCell className="font-medium">
                      {u.nombreCompleto || u.username}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {u.email}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="secondary"
                        className={
                          u.rol === "ADMIN"
                            ? "bg-primary/10 text-primary hover:bg-primary/10"
                            : "bg-muted text-muted-foreground hover:bg-muted"
                        }
                      >
                        {u.rol === "ADMIN" ? "Administrador" : "Peón"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="secondary"
                        className={
                          u.activo
                            ? "bg-green-100 text-green-800 hover:bg-green-100"
                            : "bg-red-100 text-red-800 hover:bg-red-100"
                        }
                      >
                        {u.activo ? "Activo" : "Inactivo"}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="h-24 text-center">
                    No hay usuarios registrados.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
