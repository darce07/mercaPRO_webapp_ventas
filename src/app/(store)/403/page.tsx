import Link from "next/link";
import { ShieldAlert } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function ForbiddenPage() {
  return (
    <div className="mx-auto flex min-h-[55vh] w-full max-w-xl items-center">
      <div className="w-full rounded-3xl border border-border/70 bg-card p-8 text-center shadow-sm">
        <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-full bg-amber-100 text-amber-700">
          <ShieldAlert className="size-5" />
        </div>
        <h1 className="text-2xl font-semibold">No tienes permisos</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Esta seccion es exclusiva para usuarios con rol administrador.
        </p>
        <div className="mt-5 flex justify-center gap-2">
          <Button variant="outline" asChild>
            <Link href="/">Volver al inicio</Link>
          </Button>
          <Button asChild>
            <Link href="/cuenta">Ir a mi cuenta</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
