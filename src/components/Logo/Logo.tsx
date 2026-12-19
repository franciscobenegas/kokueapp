"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSidebar } from "@/components/ui/sidebar";
import logo from "../../public/Logo_KOKUEAPP.png";
export function Logo() {
  const router = useRouter();
  const { toggleSidebar } = useSidebar();

  return (
    <div className="min-h-20 flex items-center justify-between px-6 border-b gap-2">
      <div
        onClick={() => router.push("/")}
        className="flex items-center cursor-pointer gap-2"
      >
        <Image
          src={logo}
          alt="Logo"
          width={60}
          height={60}
          className="dark:invert"
        />
        <h1 className="font-bold text-xl text-primary">KokueApp</h1>
      </div>
      <Button
        variant="ghost"
        size="icon"
        onClick={toggleSidebar}
        title="Ocultar menú"
        className="hidden xl:flex shrink-0"
      >
        <ChevronLeft size={20} />
      </Button>
    </div>
  );
}
