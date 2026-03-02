"use client";

import { SlidersHorizontal } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

type FilterDrawerProps = {
  categories: string[];
  activeCategory: string;
  activeCondition: string;
  onCategoryChange: (value: string) => void;
  onConditionChange: (value: string) => void;
};

const conditions = ["Todos", "Nuevo", "Usado 9/10", "Usado 8/10"];

export function FilterDrawer({
  categories,
  activeCategory,
  activeCondition,
  onCategoryChange,
  onConditionChange,
}: FilterDrawerProps) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" className="gap-2 md:hidden">
          <SlidersHorizontal className="size-4" />
          Filtros
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-80">
        <SheetHeader>
          <SheetTitle>Filtrar productos</SheetTitle>
        </SheetHeader>

        <div className="space-y-6 px-4 pb-6">
          <div className="space-y-3">
            <p className="text-sm font-medium">Categoria</p>
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant={activeCategory === "Todos" ? "default" : "outline"}
                onClick={() => onCategoryChange("Todos")}
              >
                Todos
              </Button>
              {categories.map((category) => (
                <Button
                  key={category}
                  size="sm"
                  variant={activeCategory === category ? "default" : "outline"}
                  onClick={() => onCategoryChange(category)}
                >
                  {category}
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-sm font-medium">Condicion</p>
            <div className="flex flex-wrap gap-2">
              {conditions.map((condition) => (
                <Button
                  key={condition}
                  size="sm"
                  variant={activeCondition === condition ? "default" : "outline"}
                  onClick={() => onConditionChange(condition)}
                >
                  {condition}
                </Button>
              ))}
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
