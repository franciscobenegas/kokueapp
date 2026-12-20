"use client";
import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Separator } from "../ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { data, dataSupportSidear, dataToolsSidear } from "./SidebarRoutes.data";

type RailItem = { title: string; url: string; icon?: LucideIcon };

export function SidebarRoutesCollapsed({
  onItemClick,
}: {
  onItemClick?: () => void;
}) {
  const pathname = usePathname();

  // Aplanamos los sub-items de cada grupo + herramientas + soporte en grupos
  // de íconos, separados visualmente.
  const railGroups: RailItem[][] = [
    ...data.navMain.map((g) => (g.items ?? []) as RailItem[]),
    dataToolsSidear.map((i) => ({
      title: i.label,
      url: i.href,
      icon: i.icon,
    })),
    dataSupportSidear.map((i) => ({
      title: i.label,
      url: i.href,
      icon: i.icon,
    })),
  ].filter((g) => g.length > 0);

  return (
    <TooltipProvider delayDuration={0}>
      <nav className="flex-1 overflow-y-auto overflow-x-hidden py-4">
        <div className="flex flex-col items-center gap-1">
          {railGroups.map((group, gi) => (
            <React.Fragment key={gi}>
              {gi > 0 && <Separator className="my-2 w-8" />}
              {group.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.url;
                return (
                  <Tooltip key={item.url}>
                    <TooltipTrigger asChild>
                      <Link
                        href={item.url}
                        onClick={onItemClick}
                        className={cn(
                          "flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-300/20 hover:text-primary dark:text-slate-300",
                          active && "bg-primary/10 text-primary"
                        )}
                      >
                        {Icon && <Icon className="h-5 w-5" />}
                        <span className="sr-only">{item.title}</span>
                      </Link>
                    </TooltipTrigger>
                    <TooltipContent side="right">{item.title}</TooltipContent>
                  </Tooltip>
                );
              })}
            </React.Fragment>
          ))}
        </div>
      </nav>
    </TooltipProvider>
  );
}
