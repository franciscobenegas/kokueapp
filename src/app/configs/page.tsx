import Link from "next/link";
import { redirect } from "next/navigation";
import { getUserFromToken } from "@/utils/getUserFromToken";
import prisma from "@/libs/prisma";
import {
  Settings,
  UserRound,
  Building2,
  Users,
  Tags,
  MapPinned,
  LayoutDashboard,
  ChevronRight,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Apariencia } from "./components/Apariencia/Apariencia";

const accesos = [
  {
    label: "Mi perfil",
    description: "Nombre, teléfono, foto y usuario",
    href: "/perfil",
    icon: UserRound,
  },
  {
    label: "Establecimiento",
    description: "Datos de la estancia",
    href: "/configuracion/estancia",
    icon: Building2,
  },
  {
    label: "Usuarios",
    description: "Altas y permisos de acceso",
    href: "/configuracion/usuarios",
    icon: Users,
  },
  {
    label: "Categorías",
    description: "Catálogo de categorías de animales",
    href: "/configuracion/categorias",
    icon: Tags,
  },
  {
    label: "Potreros",
    description: "Gestión de potreros",
    href: "/configuracion/potrero",
    icon: MapPinned,
  },
  {
    label: "Dashboard",
    description: "Resumen general del establecimiento",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
];

export default async function ConfigsPage() {
  const user = await getUserFromToken();
  if (!user) {
    redirect("/auth/login");
  }

  const [usuario, estancia] = await Promise.all([
    prisma.usuario.findUnique({
      where: { username: user.usuario },
      select: {
        username: true,
        email: true,
        rol: true,
        nombreCompleto: true,
        establesimiento: true,
      },
    }),
    prisma.estancia.findFirst({
      where: { establesimiento: user.establesimiento },
      select: { nombre: true, localidad: true, departamento: true },
    }),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Settings className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Configuraciones</h1>
          <p className="text-sm text-muted-foreground">
            Preferencias de la aplicación y accesos rápidos a la administración.
          </p>
        </div>
      </div>

      {/* Resumen de la cuenta */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserRound className="h-5 w-5 text-primary" /> Mi cuenta
          </CardTitle>
          <CardDescription>
            Datos de tu usuario y establecimiento actual.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
            <div>
              <dt className="text-muted-foreground">Usuario</dt>
              <dd className="font-medium">
                {usuario?.nombreCompleto || usuario?.username || user.usuario}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Email</dt>
              <dd className="font-medium">{usuario?.email ?? "—"}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Rol</dt>
              <dd>
                <Badge
                  variant="secondary"
                  className="bg-primary/10 text-primary hover:bg-primary/10"
                >
                  {usuario?.rol === "PEON" ? "Peón" : "Administrador"}
                </Badge>
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Establecimiento</dt>
              <dd className="font-medium">
                {estancia?.nombre || user.establesimiento}
              </dd>
            </div>
            {estancia && (
              <div>
                <dt className="text-muted-foreground">Ubicación</dt>
                <dd className="font-medium">
                  {estancia.localidad}, {estancia.departamento}
                </dd>
              </div>
            )}
          </dl>
        </CardContent>
      </Card>

      {/* Apariencia */}
      <Apariencia />

      {/* Accesos rápidos */}
      <Card>
        <CardHeader>
          <CardTitle>Accesos rápidos</CardTitle>
          <CardDescription>
            Ir directo a las secciones de administración.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {accesos.map(({ label, description, href, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className="group flex items-center gap-3 rounded-lg border p-4 transition-colors hover:border-primary hover:bg-accent/40"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{label}</p>
                  <p className="text-xs text-muted-foreground truncate">
                    {description}
                  </p>
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
              </Link>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
