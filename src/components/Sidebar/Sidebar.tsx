"use client";
import React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { SidebarRoutes } from "../SidebarRoutes";
import { SidebarRoutesCollapsed } from "../SidebarRoutes/SidebarRoutesCollapsed";
import { Logo } from "../Logo";
import { Button } from "@/components/ui/button";
import { useSession } from "@/hooks/useSession";
import { useSidebar } from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";
import logo from "../../public/Logo_KOKUEAPP.png";

export function Sidebar() {
  const { user, loading } = useSession();
  const { open, toggleSidebar } = useSidebar();
  const router = useRouter();

  // Si está cargando, no mostrar nada o mostrar un loader
  if (loading) {
    return null; // o puedes retornar un <LoadingSpinner /> si prefieres
  }

  return (
    <div
      className={cn(
        "h-full hidden transition-all duration-300",
        user.email && open && "xl:block w-72 xl:fixed",
        user.email && !open && "xl:block xl:w-20 xl:fixed",
      )}
    >
      <div className="h-screen">
        <div className="h-full flex flex-col border-r">
          {open ? (
            <>
              <Logo />
              <SidebarRoutes />
            </>
          ) : (
            <>
              {/* Encabezado compacto con logo + botón para expandir */}
              <div className="min-h-20 flex flex-col items-center justify-center gap-1 border-b">
                <Image
                  src={logo}
                  alt="Logo"
                  width={40}
                  height={40}
                  className="dark:invert cursor-pointer"
                  onClick={() => router.push("/")}
                />
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={toggleSidebar}
                  title="Expandir menú"
                  className="h-7 w-7"
                >
                  <ChevronRight size={18} />
                </Button>
              </div>
              <SidebarRoutesCollapsed />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
