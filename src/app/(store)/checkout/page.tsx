import { ElementType } from "react";
import { CreditCard, Landmark, Wallet } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function CheckoutPage() {
  return (
    <div className="mx-auto grid w-full max-w-5xl gap-6 lg:grid-cols-[1.2fr_0.8fr]">
      <section className="space-y-4">
        <Card className="rounded-3xl border-border/70 shadow-sm">
          <CardHeader>
            <CardTitle>Direccion de entrega</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2">
            <Input placeholder="Nombre completo" />
            <Input placeholder="Telefono" />
            <Input placeholder="Ciudad" />
            <Input placeholder="Distrito" />
            <Input className="sm:col-span-2" placeholder="Direccion exacta" />
          </CardContent>
        </Card>

        <Card className="rounded-3xl border-border/70 shadow-sm">
          <CardHeader>
            <CardTitle>Metodo de pago</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid gap-2 sm:grid-cols-3">
              <PayOption icon={CreditCard} label="Tarjeta" />
              <PayOption icon={Wallet} label="Yape / Plin" />
              <PayOption icon={Landmark} label="Transferencia" />
            </div>
            <Select defaultValue="contra-entrega">
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Selecciona modalidad" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="contra-entrega">Pago contra entrega</SelectItem>
                <SelectItem value="online">Pago online</SelectItem>
              </SelectContent>
            </Select>
          </CardContent>
        </Card>
      </section>

      <aside className="h-fit rounded-3xl border border-border/70 bg-card p-5 shadow-sm">
        <h2 className="text-lg font-semibold">Confirmacion</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Revisa direccion, metodo de pago y tiempos de entrega antes de finalizar.
        </p>
        <Button className="mt-4 w-full rounded-xl">Confirmar pedido</Button>
      </aside>
    </div>
  );
}

type PayOptionProps = {
  icon: ElementType;
  label: string;
};

function PayOption({ icon: Icon, label }: PayOptionProps) {
  return (
    <button className="flex h-16 items-center gap-2 rounded-xl border border-border/70 bg-muted/35 px-3 text-sm font-medium transition hover:border-primary/40">
      <Icon className="size-4 text-primary" />
      {label}
    </button>
  );
}
