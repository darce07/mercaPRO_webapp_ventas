"use client";

import Image from "next/image";
import Link from "next/link";
import { ElementType, useEffect, useMemo, useState } from "react";
import {
  Clock3,
  CreditCard,
  Gavel,
  Headset,
  ShieldCheck,
  Truck,
} from "lucide-react";

import { ProductCard } from "@/components/marketplace/product-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Product } from "@/lib/marketplace-data";
import { formatPen } from "@/lib/format";

const fastFilters = [
  { id: "all", label: "Todo" },
  { id: "24-48", label: "24-48h" },
  { id: "48-72", label: "48-72h" },
  { id: "lima", label: "Lima" },
  { id: "nacional", label: "Envio nacional" },
] as const;

type FastFilterId = (typeof fastFilters)[number]["id"];

type HomeHybridProps = {
  products: Product[];
};

export function HomeHybrid({ products }: HomeHybridProps) {
  const [fastFilter, setFastFilter] = useState<FastFilterId>("all");
  const [timeLeftMs, setTimeLeftMs] = useState(0);
  const [dealDeadline] = useState(
    () => Date.now() + (2 * 60 * 60 + 13 * 60 + 45) * 1000,
  );

  useEffect(() => {
    const tick = () => setTimeLeftMs(Math.max(0, dealDeadline - Date.now()));
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [dealDeadline]);

  const remates = useMemo(
    () =>
      products
        .filter((product) => product.badge === "Remate" || product.badge === "Oferta")
        .slice(0, 4),
    [products],
  );

  const importadosRapidos = useMemo(
    () => products.filter((product) => product.condition === "Nuevo"),
    [products],
  );

  const importadosFiltrados = useMemo(() => {
    if (fastFilter === "all") return importadosRapidos.slice(0, 8);
    if (fastFilter === "24-48") {
      return importadosRapidos
        .filter((product) => /24|hoy|48h/i.test(product.shippingEta))
        .slice(0, 8);
    }
    if (fastFilter === "48-72") {
      return importadosRapidos
        .filter((product) => /48|72|3-5/i.test(product.shippingEta))
        .slice(0, 8);
    }
    if (fastFilter === "lima") {
      return importadosRapidos
        .filter((product) => product.city.toLowerCase() === "lima")
        .slice(0, 8);
    }
    return importadosRapidos
      .filter((product) => product.city.toLowerCase() !== "lima")
      .slice(0, 8);
  }, [importadosRapidos, fastFilter]);

  const masVendidos = useMemo(() => {
    return [...products]
      .sort((a, b) => scoreProduct(b) - scoreProduct(a))
      .slice(0, 4);
  }, [products]);

  const nuevosImportados = useMemo(
    () =>
      products
        .filter((product) => product.badge === "Nuevo" || product.condition === "Nuevo")
        .slice(0, 8),
    [products],
  );

  const segundaMano = useMemo(
    () =>
      products.filter(
        (product) =>
          product.badge === "Segunda mano" || product.condition.startsWith("Usado"),
      ),
    [products],
  );

  const subastas = useMemo(
    () => products.filter((product) => product.badge === "Subasta"),
    [products],
  );

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary to-blue-900 p-6 text-white shadow-sm md:p-9">
        <div className="pointer-events-none absolute -top-16 -right-16 size-48 rounded-full bg-orange-400/30 blur-2xl" />
        <div className="pointer-events-none absolute -left-12 bottom-0 size-40 rounded-full bg-white/15 blur-2xl" />

        <div className="relative z-10 max-w-2xl space-y-4">
          <Badge className="rounded-full border-0 bg-white/20 px-3 py-1 text-white">
            Marketplace Peru serio y rapido
          </Badge>

          <h1 className="text-3xl leading-tight font-semibold md:text-4xl">
            Importados y remates con entrega estimada clara en todo Peru.
          </h1>

          <p className="text-sm text-white/85 md:text-base">
            Compra con confianza, precios competitivos y seguimiento simple desde
            tu cuenta.
          </p>

          <div className="flex flex-wrap gap-3">
            <Button className="rounded-full bg-white text-primary hover:bg-white/90" asChild>
              <Link href="/catalogo?condition=Nuevo">Comprar importados</Link>
            </Button>
            <Button
              className="rounded-full border-white/60 bg-transparent text-white hover:bg-white/10 hover:text-white"
              variant="outline"
              asChild
            >
              <Link href="#remates">Ver remates</Link>
            </Button>
          </div>

          <div className="flex flex-wrap gap-2 text-xs">
            <Pill icon={ShieldCheck} text="Pago seguro" />
            <Pill icon={Truck} text="Entrega estimada" />
            <Pill icon={Headset} text="Soporte WhatsApp" />
          </div>

          <div className="flex items-center gap-4 text-sm text-white/90">
            <Link className="underline-offset-4 hover:underline" href="#segunda-mano">
              Segunda mano
            </Link>
            <Link className="underline-offset-4 hover:underline" href="#subastas">
              Subastas
            </Link>
          </div>
        </div>
      </section>

      <section className="grid gap-3 rounded-3xl border border-border/70 bg-card p-4 sm:grid-cols-3">
        <TrustTile
          icon={CreditCard}
          title="Pagos: Yape, Plin y Tarjeta"
          subtitle="Checkout rapido y protegido"
        />
        <TrustTile
          icon={Truck}
          title="Entrega estimada por ciudad"
          subtitle="Ventanas de 24 a 72 horas"
        />
        <TrustTile
          icon={Headset}
          title="Soporte por WhatsApp"
          subtitle="Asistencia previa y postventa"
        />
      </section>

      <section id="remates" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold">Remates y ofertas relampago</h2>
            <p className="text-sm text-muted-foreground">
              Zona de promo intensa, controlada y enfocada en conversion.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge className="rounded-full border-0 bg-red-100 px-3 py-1 text-red-700">
              Hasta -40%
            </Badge>
            <Badge className="rounded-full border-0 bg-orange-100 px-3 py-1 text-orange-700">
              Termina en {formatCountdown(timeLeftMs)}
            </Badge>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {remates.map((product, index) => (
            <FlashDealCard key={product.id} product={product} index={index} />
          ))}
        </div>
      </section>

      <section id="importados" className="space-y-4">
        <div className="space-y-1">
          <h2 className="text-xl font-semibold">Entrega rapida en Peru</h2>
          <p className="text-sm text-muted-foreground">
            Importados con stock y ventana de entrega visible desde la card.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {fastFilters.map((filter) => (
            <Button
              key={filter.id}
              size="sm"
              variant={fastFilter === filter.id ? "default" : "outline"}
              className="rounded-full"
              onClick={() => setFastFilter(filter.id)}
            >
              {filter.label}
            </Button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {importadosFiltrados.map((product) => (
            <ProductCard key={product.id} product={product} compact />
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className="text-xl font-semibold">Mas vendidos</h2>
          <p className="text-sm text-muted-foreground">
            Productos con traccion constante, sin urgencia artificial.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {masVendidos.map((product) => (
            <ProductCard key={product.id} product={product} compact />
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Nuevos importados</h2>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {nuevosImportados.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <section id="segunda-mano" className="space-y-4">
        <div className="space-y-1">
          <h2 className="text-xl font-semibold">Segunda mano verificada</h2>
          <p className="text-sm text-muted-foreground">
            Condicion clara, detalles del estado y compra confiable.
          </p>
        </div>
        {segundaMano.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {segundaMano.map((product) => (
              <ProductCard key={product.id} product={product} compact />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border/70 p-6 text-sm text-muted-foreground">
            Aun no hay publicaciones de segunda mano disponibles.
          </div>
        )}
      </section>

      <section id="subastas" className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold">Subastas activas</h2>
            <p className="text-sm text-muted-foreground">
              Modulo compacto con puja actual y cierre estimado.
            </p>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link href="/catalogo">Ver todo</Link>
          </Button>
        </div>

        {subastas.length > 0 ? (
          <div className="flex max-w-full gap-3 overflow-x-auto overscroll-x-contain pb-2">
            {subastas.map((product, index) => (
              <Link
                key={product.id}
                href={`/producto/${product.slug}`}
                className="min-w-[230px] rounded-2xl border border-border/70 bg-card p-3 shadow-sm transition hover:shadow-md"
              >
                <div className="relative mb-3 aspect-[4/3] overflow-hidden rounded-xl">
                  <Image
                    src={product.image}
                    alt={product.title}
                    fill
                    sizes="230px"
                    className="object-cover"
                  />
                </div>
                <p className="line-clamp-2 text-sm font-medium">{product.title}</p>
                <p className="mt-1 text-base font-semibold">{formatPen(product.price)}</p>
                <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                  <Clock3 className="size-3.5" />
                  Cierra en {2 + index}h {15 + index * 4}m
                </p>
                <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                  <Gavel className="size-3.5" />
                  {10 + index * 5} pujas
                </p>
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border/70 p-6 text-sm text-muted-foreground">
            No hay subastas activas por el momento.
          </div>
        )}
      </section>
    </div>
  );
}

type FlashDealCardProps = {
  product: Product;
  index: number;
};

function FlashDealCard({ product, index }: FlashDealCardProps) {
  const stockLeft = extractStock(product.stockLabel) ?? Math.max(2, 8 - index);
  const sold = 90 + index * 34;
  const total = sold + stockLeft;
  const percent = Math.min(100, Math.round((sold / total) * 100));

  return (
    <Link
      href={`/producto/${product.slug}`}
      className="rounded-2xl border border-border/70 bg-card p-3 shadow-sm transition hover:shadow-md"
    >
      <div className="relative mb-3 aspect-[4/5] overflow-hidden rounded-xl">
        <Image src={product.image} alt={product.title} fill sizes="280px" className="object-cover" />
        <Badge className="absolute top-2 left-2 rounded-full border-0 bg-red-100 text-red-700">
          {product.badge}
        </Badge>
      </div>

      <p className="line-clamp-2 text-sm font-medium">{product.title}</p>
      <p className="mt-1 text-lg font-semibold">{formatPen(product.price)}</p>
      {product.originalPrice ? (
        <p className="text-xs text-muted-foreground line-through">
          Antes {formatPen(product.originalPrice)}
        </p>
      ) : null}

      <div className="mt-2 space-y-1">
        <p className="text-xs text-red-700">Quedan {stockLeft}</p>
        <p className="text-xs text-muted-foreground">Vendidos {sold}</p>
        <div className="h-1.5 overflow-hidden rounded-full bg-muted">
          <div className="h-full bg-orange-500" style={{ width: `${percent}%` }} />
        </div>
      </div>
    </Link>
  );
}

type PillProps = {
  icon: ElementType;
  text: string;
};

function Pill({ icon: Icon, text }: PillProps) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-white/35 bg-white/10 px-3 py-1">
      <Icon className="size-3.5" />
      {text}
    </span>
  );
}

type TrustTileProps = {
  icon: ElementType;
  title: string;
  subtitle: string;
};

function TrustTile({ icon: Icon, title, subtitle }: TrustTileProps) {
  return (
    <div className="rounded-2xl border border-border/60 bg-muted/35 p-4">
      <div className="mb-2 flex size-8 items-center justify-center rounded-full bg-primary/10 text-primary">
        <Icon className="size-4" />
      </div>
      <p className="text-sm font-medium">{title}</p>
      <p className="text-xs text-muted-foreground">{subtitle}</p>
    </div>
  );
}

function extractStock(stockLabel: string) {
  const matched = stockLabel.match(/(\d+)/);
  if (!matched) return null;
  return Number(matched[1]);
}

function scoreProduct(product: Product) {
  let score = 0;
  if (product.badge === "Oferta" || product.badge === "Remate") score += 6;
  if (product.condition === "Nuevo") score += 3;
  if (/hoy|24|48/i.test(product.shippingEta)) score += 2;
  return score;
}

function formatCountdown(ms: number) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const hours = String(Math.floor(totalSeconds / 3600)).padStart(2, "0");
  const minutes = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, "0");
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return `${hours}:${minutes}:${seconds}`;
}
