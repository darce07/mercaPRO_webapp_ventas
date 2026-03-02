import { CatalogPageClient } from "@/components/marketplace/catalog-page-client";
import { categories } from "@/lib/marketplace-data";
import { getAllProducts } from "@/lib/product-repository";

type CatalogPageProps = {
  searchParams: Promise<{
    categoria?: string;
    category?: string;
    condition?: string;
  }>;
};

export default async function CatalogPage({ searchParams }: CatalogPageProps) {
  const products = await getAllProducts();
  const params = await searchParams;
  const rawCategory = params.categoria ?? params.category;
  const initialCategory = normalizeCategory(rawCategory);
  const initialCondition = normalizeCondition(params.condition);

  return (
    <CatalogPageClient
      initialProducts={products}
      initialCategory={initialCategory}
      initialCondition={initialCondition}
    />
  );
}

function normalizeCategory(value?: string) {
  if (!value) return "Todos";
  return categories.includes(value as (typeof categories)[number])
    ? value
    : "Todos";
}

function normalizeCondition(value?: string) {
  if (value === "Nuevo" || value === "Usado 9/10" || value === "Usado 8/10") {
    return value;
  }
  return "Todos";
}
