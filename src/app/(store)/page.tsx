import { HomeHybrid } from "@/components/marketplace/home-hybrid";
import { getAllProducts } from "@/lib/product-repository";

export default async function HomePage() {
  const products = await getAllProducts();
  return <HomeHybrid products={products} />;
}
