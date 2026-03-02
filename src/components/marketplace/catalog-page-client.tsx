"use client";

import { useEffect, useMemo, useState } from "react";

import { FilterDrawer } from "@/components/marketplace/filter-drawer";
import { ProductCard } from "@/components/marketplace/product-card";
import { SectionSkeleton } from "@/components/marketplace/section-skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { categories, type Product } from "@/lib/marketplace-data";

const conditionFilters = ["Todos", "Nuevo", "Usado 9/10", "Usado 8/10"];

type CatalogPageClientProps = {
  initialProducts: Product[];
  initialCategory: string;
  initialCondition: string;
};

export function CatalogPageClient({
  initialProducts,
  initialCategory,
  initialCondition,
}: CatalogPageClientProps) {
  const [activeCategory, setActiveCategory] = useState(initialCategory);
  const [activeCondition, setActiveCondition] = useState(initialCondition);
  const [sortBy, setSortBy] = useState("relevancia");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setActiveCategory(initialCategory);
  }, [initialCategory]);

  useEffect(() => {
    setActiveCondition(initialCondition);
  }, [initialCondition]);

  useEffect(() => {
    const timer = window.setTimeout(() => setIsLoading(false), 850);
    return () => window.clearTimeout(timer);
  }, []);

  const filteredProducts = useMemo(() => {
    const base = initialProducts.filter((product) => {
      const byCategory =
        activeCategory === "Todos" || product.category === activeCategory;
      const byCondition =
        activeCondition === "Todos" || product.condition === activeCondition;
      return byCategory && byCondition;
    });

    if (sortBy === "precio-asc") {
      return [...base].sort((a, b) => a.price - b.price);
    }
    if (sortBy === "precio-desc") {
      return [...base].sort((a, b) => b.price - a.price);
    }
    return base;
  }, [activeCategory, activeCondition, sortBy, initialProducts]);

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <Badge className="rounded-full border-0 bg-orange-100 text-orange-700">
          Catalogo marketplace
        </Badge>
        <h1 className="text-2xl font-semibold">Explora por categoria</h1>
        <p className="text-sm text-muted-foreground">
          Filtros mobile en drawer + panel desktop para conversion rapida.
        </p>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/70 bg-card p-3">
        <FilterDrawer
          categories={[...categories]}
          activeCategory={activeCategory}
          activeCondition={activeCondition}
          onCategoryChange={setActiveCategory}
          onConditionChange={setActiveCondition}
        />

        <div className="hidden flex-wrap items-center gap-2 md:flex">
          <FilterPill
            label="Todos"
            isActive={activeCategory === "Todos"}
            onClick={() => setActiveCategory("Todos")}
          />
          {categories.map((category) => (
            <FilterPill
              key={category}
              label={category}
              isActive={activeCategory === category}
              onClick={() => setActiveCategory(category)}
            />
          ))}
        </div>

        <Select value={sortBy} onValueChange={setSortBy}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Ordenar por" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="relevancia">Relevancia</SelectItem>
            <SelectItem value="precio-asc">Precio: menor a mayor</SelectItem>
            <SelectItem value="precio-desc">Precio: mayor a menor</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        <aside className="hidden h-fit space-y-4 rounded-2xl border border-border/70 bg-card p-4 lg:block">
          <div className="space-y-2">
            <p className="text-sm font-medium">Condicion</p>
            <div className="flex flex-wrap gap-2">
              {conditionFilters.map((condition) => (
                <FilterPill
                  key={condition}
                  label={condition}
                  isActive={activeCondition === condition}
                  onClick={() => setActiveCondition(condition)}
                />
              ))}
            </div>
          </div>
        </aside>

        <section>
          {isLoading ? (
            <SectionSkeleton count={12} />
          ) : filteredProducts.length > 0 ? (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4 xl:grid-cols-6">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} compact density="dense" />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-border/70 p-8 text-center">
              <h3 className="font-semibold">No hay resultados</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Prueba con otra categoria o condicion.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

type FilterPillProps = {
  label: string;
  isActive: boolean;
  onClick: () => void;
};

function FilterPill({ label, isActive, onClick }: FilterPillProps) {
  return (
    <Button
      size="sm"
      variant={isActive ? "default" : "outline"}
      className="rounded-full"
      onClick={onClick}
    >
      {label}
    </Button>
  );
}
