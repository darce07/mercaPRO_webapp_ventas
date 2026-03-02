import { randomUUID } from "node:crypto";
import Database from "better-sqlite3";
import { existsSync, mkdirSync } from "node:fs";
import path from "node:path";

import type { Product } from "@/lib/marketplace-data";
import {
  productReferenceImages,
  products as fallbackProducts,
} from "@/lib/marketplace-data";

export type ProductSuggestion = {
  id: string;
  slug: string;
  title: string;
  price: number;
  image: string;
  badge: string;
  category: string;
};

export type ProductMutationInput = {
  slug: string;
  title: string;
  category: string;
  price: number;
  originalPrice?: number | null;
  badge: Product["badge"];
  condition: Product["condition"];
  city: string;
  stockLabel: string;
  shippingEta: string;
  image: string;
  description: string;
  specs: string[];
};

export type ProductPatchInput = Partial<ProductMutationInput>;

export type PromotionInput = {
  title: string;
  description: string;
  discountPercent: number;
  active?: boolean;
};

export type PromotionPatchInput = Partial<PromotionInput>;

export type AuctionInput = {
  productId: string;
  startPrice: number;
  endsAt: string;
  status?: "active" | "closed" | "draft";
};

export type AuctionPatchInput = Partial<AuctionInput>;

type ProductRow = {
  id: string;
  slug: string;
  title: string;
  category: string;
  price: number;
  originalPrice: number | null;
  badge: string;
  condition: string;
  city: string;
  stockLabel: string;
  shippingEta: string;
  image: string;
  description: string;
  specs: string;
};

let dbInstance: Database.Database | null = null;

function getDb() {
  if (dbInstance) return dbInstance;

  const dataDir = path.join(process.cwd(), "data");
  if (!existsSync(dataDir)) {
    mkdirSync(dataDir, { recursive: true });
  }

  const dbPath = path.join(dataDir, "marketplace.db");
  const db = new Database(dbPath);

  db.exec(`
    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      price REAL NOT NULL,
      original_price REAL,
      badge TEXT NOT NULL,
      condition TEXT NOT NULL,
      city TEXT NOT NULL,
      stock_label TEXT NOT NULL,
      shipping_eta TEXT NOT NULL,
      image TEXT NOT NULL,
      description TEXT NOT NULL,
      specs TEXT NOT NULL
    );
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS promotions (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      discount_percent REAL NOT NULL,
      active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS auctions (
      id TEXT PRIMARY KEY,
      product_id TEXT NOT NULL,
      start_price REAL NOT NULL,
      ends_at TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'active',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      customer_name TEXT NOT NULL,
      total REAL NOT NULL,
      status TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);

  const rowCount = db
    .prepare("SELECT COUNT(*) as count FROM products")
    .get() as { count: number };

  if (rowCount.count === 0) {
    const insert = db.prepare(`
      INSERT INTO products (
        id, slug, title, category, price, original_price, badge, condition,
        city, stock_label, shipping_eta, image, description, specs
      )
      VALUES (
        @id, @slug, @title, @category, @price, @originalPrice, @badge, @condition,
        @city, @stockLabel, @shippingEta, @image, @description, @specs
      );
    `);

    const seedTransaction = db.transaction((seedProducts: Product[]) => {
      for (const product of seedProducts) {
        insert.run({
          id: product.id,
          slug: product.slug,
          title: product.title,
          category: product.category,
          price: product.price,
          originalPrice: product.originalPrice ?? null,
          badge: product.badge,
          condition: product.condition,
          city: product.city,
          stockLabel: product.stockLabel,
          shippingEta: product.shippingEta,
          image: product.image,
          description: product.description,
          specs: JSON.stringify(product.specs),
        });
      }
    });

    seedTransaction(fallbackProducts);
  }

  syncSeedReferenceImages(db);

  dbInstance = db;
  return dbInstance;
}

export async function getAllProducts(): Promise<Product[]> {
  try {
    const db = getDb();
    const rows = db
      .prepare(`
        SELECT
          id, slug, title, category, price, original_price as originalPrice,
          badge, condition, city, stock_label as stockLabel,
          shipping_eta as shippingEta, image, description, specs
        FROM products
        ORDER BY title ASC;
      `)
      .all() as ProductRow[];

    return rows.map(mapRowToProduct);
  } catch {
    return [...fallbackProducts];
  }
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  try {
    const db = getDb();
    const row = db
      .prepare(`
        SELECT
          id, slug, title, category, price, original_price as originalPrice,
          badge, condition, city, stock_label as stockLabel,
          shipping_eta as shippingEta, image, description, specs
        FROM products
        WHERE slug = ?
        LIMIT 1;
      `)
      .get(slug) as ProductRow | undefined;

    if (row) return mapRowToProduct(row);
  } catch {
    // Fall back below.
  }

  const fallback = fallbackProducts.find((product) => product.slug === slug);
  return fallback ?? null;
}

export async function searchProductSuggestions(
  query: string,
  limit = 8,
): Promise<ProductSuggestion[]> {
  const cleanQuery = query.trim();
  if (!cleanQuery) return [];

  try {
    const db = getDb();
    const rows = db
      .prepare(`
        SELECT
          id, slug, title, price, image, badge, category
        FROM products
        WHERE
          LOWER(title) LIKE LOWER(?) OR
          LOWER(category) LIKE LOWER(?) OR
          LOWER(badge) LIKE LOWER(?) OR
          LOWER(city) LIKE LOWER(?)
        ORDER BY
          CASE
            WHEN LOWER(title) LIKE LOWER(?) THEN 0
            WHEN LOWER(category) LIKE LOWER(?) THEN 1
            ELSE 2
          END,
          title ASC
        LIMIT ?;
      `)
      .all(
        `%${cleanQuery}%`,
        `%${cleanQuery}%`,
        `%${cleanQuery}%`,
        `%${cleanQuery}%`,
        `${cleanQuery}%`,
        `${cleanQuery}%`,
        limit,
      ) as ProductSuggestion[];

    return rows;
  } catch {
    return fallbackSearch(cleanQuery, limit);
  }
}

export async function createProduct(input: ProductMutationInput) {
  const db = getDb();
  const productId = randomUUID();

  db.prepare(
    `
    INSERT INTO products (
      id, slug, title, category, price, original_price, badge, condition,
      city, stock_label, shipping_eta, image, description, specs
    )
    VALUES (
      @id, @slug, @title, @category, @price, @originalPrice, @badge, @condition,
      @city, @stockLabel, @shippingEta, @image, @description, @specs
    );
  `,
  ).run({
    id: productId,
    slug: input.slug,
    title: input.title,
    category: input.category,
    price: input.price,
    originalPrice: input.originalPrice ?? null,
    badge: input.badge,
    condition: input.condition,
    city: input.city,
    stockLabel: input.stockLabel,
    shippingEta: input.shippingEta,
    image: input.image,
    description: input.description,
    specs: JSON.stringify(input.specs),
  });

  return productId;
}

export async function updateProduct(id: string, patch: ProductPatchInput) {
  const db = getDb();
  const updates: string[] = [];
  const params: Record<string, unknown> = { id };

  if (patch.slug !== undefined) {
    updates.push("slug = @slug");
    params.slug = patch.slug;
  }
  if (patch.title !== undefined) {
    updates.push("title = @title");
    params.title = patch.title;
  }
  if (patch.category !== undefined) {
    updates.push("category = @category");
    params.category = patch.category;
  }
  if (patch.price !== undefined) {
    updates.push("price = @price");
    params.price = patch.price;
  }
  if (patch.originalPrice !== undefined) {
    updates.push("original_price = @originalPrice");
    params.originalPrice = patch.originalPrice;
  }
  if (patch.badge !== undefined) {
    updates.push("badge = @badge");
    params.badge = patch.badge;
  }
  if (patch.condition !== undefined) {
    updates.push("condition = @condition");
    params.condition = patch.condition;
  }
  if (patch.city !== undefined) {
    updates.push("city = @city");
    params.city = patch.city;
  }
  if (patch.stockLabel !== undefined) {
    updates.push("stock_label = @stockLabel");
    params.stockLabel = patch.stockLabel;
  }
  if (patch.shippingEta !== undefined) {
    updates.push("shipping_eta = @shippingEta");
    params.shippingEta = patch.shippingEta;
  }
  if (patch.image !== undefined) {
    updates.push("image = @image");
    params.image = patch.image;
  }
  if (patch.description !== undefined) {
    updates.push("description = @description");
    params.description = patch.description;
  }
  if (patch.specs !== undefined) {
    updates.push("specs = @specs");
    params.specs = JSON.stringify(patch.specs);
  }

  if (updates.length === 0) return false;

  const result = db
    .prepare(`UPDATE products SET ${updates.join(", ")} WHERE id = @id;`)
    .run(params);

  return result.changes > 0;
}

export async function deleteProduct(id: string) {
  const db = getDb();
  const result = db.prepare("DELETE FROM products WHERE id = ?;").run(id);
  return result.changes > 0;
}

export async function createPromotion(input: PromotionInput) {
  const db = getDb();
  const id = randomUUID();

  db.prepare(
    `
    INSERT INTO promotions (id, title, description, discount_percent, active)
    VALUES (@id, @title, @description, @discountPercent, @active);
  `,
  ).run({
    id,
    title: input.title,
    description: input.description,
    discountPercent: input.discountPercent,
    active: input.active === false ? 0 : 1,
  });

  return id;
}

export async function updatePromotion(id: string, patch: PromotionPatchInput) {
  const db = getDb();
  const updates: string[] = [];
  const params: Record<string, unknown> = { id };

  if (patch.title !== undefined) {
    updates.push("title = @title");
    params.title = patch.title;
  }
  if (patch.description !== undefined) {
    updates.push("description = @description");
    params.description = patch.description;
  }
  if (patch.discountPercent !== undefined) {
    updates.push("discount_percent = @discountPercent");
    params.discountPercent = patch.discountPercent;
  }
  if (patch.active !== undefined) {
    updates.push("active = @active");
    params.active = patch.active ? 1 : 0;
  }

  if (updates.length === 0) return false;

  const result = db
    .prepare(`UPDATE promotions SET ${updates.join(", ")} WHERE id = @id;`)
    .run(params);
  return result.changes > 0;
}

export async function deletePromotion(id: string) {
  const db = getDb();
  const result = db.prepare("DELETE FROM promotions WHERE id = ?;").run(id);
  return result.changes > 0;
}

export async function createAuction(input: AuctionInput) {
  const db = getDb();
  const id = randomUUID();

  db.prepare(
    `
    INSERT INTO auctions (id, product_id, start_price, ends_at, status)
    VALUES (@id, @productId, @startPrice, @endsAt, @status);
  `,
  ).run({
    id,
    productId: input.productId,
    startPrice: input.startPrice,
    endsAt: input.endsAt,
    status: input.status ?? "active",
  });

  return id;
}

export async function updateAuction(id: string, patch: AuctionPatchInput) {
  const db = getDb();
  const updates: string[] = [];
  const params: Record<string, unknown> = { id };

  if (patch.productId !== undefined) {
    updates.push("product_id = @productId");
    params.productId = patch.productId;
  }
  if (patch.startPrice !== undefined) {
    updates.push("start_price = @startPrice");
    params.startPrice = patch.startPrice;
  }
  if (patch.endsAt !== undefined) {
    updates.push("ends_at = @endsAt");
    params.endsAt = patch.endsAt;
  }
  if (patch.status !== undefined) {
    updates.push("status = @status");
    params.status = patch.status;
  }

  if (updates.length === 0) return false;

  const result = db
    .prepare(`UPDATE auctions SET ${updates.join(", ")} WHERE id = @id;`)
    .run(params);
  return result.changes > 0;
}

export async function deleteAuction(id: string) {
  const db = getDb();
  const result = db.prepare("DELETE FROM auctions WHERE id = ?;").run(id);
  return result.changes > 0;
}

export async function updateOrderStatus(id: string, status: string) {
  const db = getDb();
  const result = db
    .prepare(
      `
      UPDATE orders
      SET status = @status, updated_at = CURRENT_TIMESTAMP
      WHERE id = @id;
    `,
    )
    .run({ id, status });

  return result.changes > 0;
}

function syncSeedReferenceImages(db: Database.Database) {
  const updateImage = db.prepare(`
    UPDATE products
    SET image = @image
    WHERE id = @id AND image LIKE 'https://picsum.photos/%';
  `);

  const applyUpdates = db.transaction((entries: Array<[string, string]>) => {
    for (const [id, image] of entries) {
      updateImage.run({ id, image });
    }
  });

  applyUpdates(Object.entries(productReferenceImages));
}

function mapRowToProduct(row: ProductRow): Product {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    category: row.category,
    price: row.price,
    originalPrice: row.originalPrice ?? undefined,
    badge: row.badge as Product["badge"],
    condition: row.condition as Product["condition"],
    city: row.city,
    stockLabel: row.stockLabel,
    shippingEta: row.shippingEta,
    image: row.image,
    description: row.description,
    specs: parseSpecs(row.specs),
  };
}

function parseSpecs(specs: string): string[] {
  try {
    const parsed = JSON.parse(specs);
    if (Array.isArray(parsed)) {
      return parsed.filter((item): item is string => typeof item === "string");
    }
    return [];
  } catch {
    return [];
  }
}

function fallbackSearch(query: string, limit: number): ProductSuggestion[] {
  const normalizedQuery = normalize(query);

  return fallbackProducts
    .map((product) => {
      const haystack = normalize(
        `${product.title} ${product.category} ${product.badge} ${product.city}`,
      );
      const score = normalize(product.title).startsWith(normalizedQuery)
        ? 3
        : haystack.includes(normalizedQuery)
          ? 1
          : 0;
      return { score, product };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || a.product.title.localeCompare(b.product.title))
    .slice(0, limit)
    .map(({ product }) => ({
      id: product.id,
      slug: product.slug,
      title: product.title,
      price: product.price,
      image: product.image,
      badge: product.badge,
      category: product.category,
    }));
}

function normalize(value: string) {
  return value
    .normalize("NFD")
    .replaceAll(/\p{Diacritic}/gu, "")
    .toLowerCase();
}
