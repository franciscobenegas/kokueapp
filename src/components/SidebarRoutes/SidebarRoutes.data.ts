import {
  BarChart4,
  Settings,
  ShieldCheck,
  LayoutDashboard,
  AudioWaveform,
  Command,
  Frame,
  GalleryVerticalEnd,
  Map,
  PieChart,
  Settings2,
  NotebookTextIcon,
  Skull,
  Baby,
  LogIn,
  LogOut,
  Weight,
  ArrowLeftRight,
  Tags,
  Dna,
  Stethoscope,
  Scale,
  ArrowDownToLine,
  ArrowUpFromLine,
  MapPinned,
  Warehouse,
  Users,
  Beef,
  PawPrint,
  Syringe,
  HeartPulse,
  Wallet,
  Truck,
} from "lucide-react";

export const dataToolsSidear = [
  {
    icon: LayoutDashboard,
    label: "Estancia",
    href: "/configuracion/estancia",
  },
  {
    icon: BarChart4,
    label: "Reportes",
    href: "/reportes",
  },
  {
    icon: Wallet,
    label: "Finanzas",
    href: "/finanzas",
  },
  {
    icon: Truck,
    label: "Trazabilidad",
    href: "/trazabilidad",
  },
  {
    icon: BarChart4,
    label: "Analiticas",
    href: "/analiticas",
  },
];

export const dataSupportSidear = [
  {
    icon: Settings,
    label: "Configuraciones",
    href: "/configs",
  },
  {
    icon: ShieldCheck,
    label: "Seguridad",
    href: "/seguridad",
  },
];

export const data = {
  user: {
    name: "shadcn",
    email: "m@example.com",
    avatar: "/avatars/shadcn.jpg",
  },
  teams: [
    {
      name: "Acme Inc",
      logo: GalleryVerticalEnd,
      plan: "Enterprise",
    },
    {
      name: "Acme Corp.",
      logo: AudioWaveform,
      plan: "Startup",
    },
    {
      name: "Evil Corp.",
      logo: Command,
      plan: "Free",
    },
  ],
  navMain: [
    {
      title: "Parte Diaria",
      url: "#",
      icon: NotebookTextIcon,
      isActive: true,
      items: [
        {
          title: "Mortandad",
          url: "/diaria/mortandad",
          icon: Skull,
        },
        {
          title: "Nacimiento",
          url: "/diaria/nacimiento",
          icon: Baby,
        },
        {
          title: "Entrada",
          url: "/diaria/entrada",
          icon: LogIn,
        },
        {
          title: "Salida",
          url: "/diaria/salida",
          icon: LogOut,
        },
        {
          title: "Pesaje",
          url: "/diaria/pesaje",
          icon: Weight,
        },
        {
          title: "Movimientos",
          url: "/diaria/movimientos",
          icon: ArrowLeftRight,
        },
      ],
    },

    {
      title: "Hacienda",
      url: "#",
      icon: Beef,
      items: [
        {
          title: "Animales",
          url: "/animales",
          icon: PawPrint,
        },
        {
          title: "Sanidad",
          url: "/sanidad",
          icon: Syringe,
        },
        {
          title: "Reproducción",
          url: "/reproduccion",
          icon: HeartPulse,
        },
      ],
    },

    {
      title: "Configuraicones",
      url: "#",
      icon: Settings2,
      items: [
        {
          title: "Categoria",
          url: "/configuracion/categorias",
          icon: Tags,
        },
        {
          title: "Tipo Razas",
          url: "/configuracion/tiporazas",
          icon: Dna,
        },
        {
          title: "Causa Mortandad",
          url: "/configuracion/causamortandad",
          icon: Stethoscope,
        },
        {
          title: "Motivo Pesaje",
          url: "/configuracion/motivopesaje",
          icon: Scale,
        },
        {
          title: "Motivo Entrada",
          url: "/configuracion/motivoentrada",
          icon: ArrowDownToLine,
        },
        {
          title: "Motivo Salida",
          url: "/configuracion/motivosalida",
          icon: ArrowUpFromLine,
        },
        {
          title: "Potrero",
          url: "/configuracion/potrero",
          icon: MapPinned,
        },
        {
          title: "Establecimiento",
          url: "/configuracion/estancia",
          icon: Warehouse,
        },
        {
          title: "Usuarios",
          url: "/configuracion/usuarios",
          icon: Users,
        },
      ],
    },
  ],
  projects: [
    {
      name: "Design Engineering",
      url: "#",
      icon: Frame,
    },
    {
      name: "Sales & Marketing",
      url: "#",
      icon: PieChart,
    },
    {
      name: "Travel",
      url: "#",
      icon: Map,
    },
  ],
};
