"use client";

import { MoreHorizontal, Eye, SquarePen, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function AccionesMenu({
  onVer,
  onEditar,
  onEliminar,
}: {
  onVer?: () => void;
  onEditar?: () => void;
  onEliminar?: () => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-8 w-8 p-0">
          <span className="sr-only">Abrir menú</span>
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Acciones</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {onVer && (
          <DropdownMenuItem onClick={onVer}>
            <Eye className="mr-2 h-4 w-4" /> Ver
          </DropdownMenuItem>
        )}
        {onEditar && (
          <DropdownMenuItem onClick={onEditar}>
            <SquarePen className="mr-2 h-4 w-4" /> Editar
          </DropdownMenuItem>
        )}
        {(onVer || onEditar) && onEliminar && <DropdownMenuSeparator />}
        {onEliminar && (
          <DropdownMenuItem onClick={onEliminar} className="text-red-600">
            <Trash2 className="mr-2 h-4 w-4" /> Eliminar
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
