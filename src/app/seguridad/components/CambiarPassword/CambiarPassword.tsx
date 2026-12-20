"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { KeyRound, Loader2 } from "lucide-react";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const PasswordSchema = z
  .object({
    actual: z.string().min(1, "Ingrese su contraseña actual."),
    nueva: z.string().min(6, "La nueva contraseña debe tener al menos 6 caracteres."),
    confirmar: z.string().min(1, "Confirme la nueva contraseña."),
  })
  .refine((data) => data.nueva === data.confirmar, {
    message: "Las contraseñas no coinciden.",
    path: ["confirmar"],
  });

export function CambiarPassword() {
  const [loading, setLoading] = useState(false);

  const form = useForm<z.infer<typeof PasswordSchema>>({
    resolver: zodResolver(PasswordSchema),
    defaultValues: { actual: "", nueva: "", confirmar: "" },
  });

  const onSubmit = async (values: z.infer<typeof PasswordSchema>) => {
    try {
      setLoading(true);
      const resp = await fetch("/api/perfil/password", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ actual: values.actual, nueva: values.nueva }),
      });

      const data = await resp.json().catch(() => ({}));

      if (resp.ok) {
        toast.success("Éxito", {
          description: data.message || "Contraseña actualizada correctamente.",
        });
        form.reset();
      } else {
        toast.error("Error", {
          description: data.message || "No se pudo cambiar la contraseña.",
        });
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      toast.error("Error", { description: message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <KeyRound className="h-5 w-5 text-primary" /> Cambiar mi contraseña
        </CardTitle>
        <CardDescription>
          Actualiza la contraseña de tu cuenta. Deberás ingresar la contraseña
          actual para confirmar.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-4 max-w-md"
          >
            <FormField
              control={form.control}
              name="actual"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Contraseña actual</FormLabel>
                  <FormControl>
                    <Input type="password" placeholder="••••••••" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="nueva"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nueva contraseña</FormLabel>
                  <FormControl>
                    <Input type="password" placeholder="Mínimo 6 caracteres" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="confirmar"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Confirmar nueva contraseña</FormLabel>
                  <FormControl>
                    <Input type="password" placeholder="Repita la nueva contraseña" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {loading ? "Guardando..." : "Actualizar contraseña"}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
