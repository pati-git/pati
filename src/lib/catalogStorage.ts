import fs from "node:fs/promises";
import path from "node:path";
import type { Product, Category } from "./site";
import { defaultProducts, defaultCategories } from "./defaultData";
import catalogSeed from "@/data/catalog.json";
import { query } from "./mysql";

export interface CatalogStore {
  categories: Category[];
  products: Product[];
  deletedProductIds: string[];
  deletedCategoryIds: string[];
}

const SEED_CATALOG = catalogSeed as unknown as CatalogStore;
const TMP_CATALOG_FILE = path.resolve("/tmp", "crochet_pati_catalog.json");

declare global {
  // eslint-disable-next-line no-var
  var __PATI_SERVER_CATALOG__: CatalogStore | undefined;
}

export async function readCatalogFromStorage(): Promise<CatalogStore> {
  // 1. Tenter de lire directement depuis la base cloud MySQL (TiDB Cloud)
  try {
    const dbProducts = await query<any[]>("SELECT * FROM pati_produits ORDER BY created_at DESC");
    const dbCategories = await query<any[]>("SELECT * FROM pati_categories ORDER BY position ASC");

    if (Array.isArray(dbProducts) && dbProducts.length > 0) {
      const products: Product[] = dbProducts.map((p) => ({
        id: String(p.id),
        name: String(p.name),
        description: p.description ? String(p.description) : null,
        price: p.price != null ? Number(p.price) : null,
        category_id: p.category_id ? String(p.category_id) : null,
        image_url: p.image_url ? String(p.image_url) : null,
        featured: Boolean(p.featured),
        available: Boolean(p.available),
      }));

      const categories: Category[] =
        Array.isArray(dbCategories) && dbCategories.length > 0
          ? dbCategories.map((c) => ({
              id: String(c.id),
              name: String(c.name),
              slug: c.slug ? String(c.slug) : String(c.id),
              description: c.description ? String(c.description) : null,
              position: c.position != null ? Number(c.position) : 1,
              image_url: c.image_url ? String(c.image_url) : null,
            }))
          : defaultCategories;

      const store: CatalogStore = {
        categories,
        products,
        deletedProductIds: [],
        deletedCategoryIds: [],
      };
      globalThis.__PATI_SERVER_CATALOG__ = store;
      return store;
    }
  } catch (err) {
    console.warn("[catalogStorage] Lecture TiDB Cloud indisponible, fallback vers cache/graine :", err);
  }

  // 2. Si déjà en mémoire vive du serveur
  if (globalThis.__PATI_SERVER_CATALOG__) {
    return globalThis.__PATI_SERVER_CATALOG__;
  }

  // 3. Tenter de lire l'état persistant de l'instance (serverless : /tmp)
  try {
    const rawTmp = await fs.readFile(TMP_CATALOG_FILE, "utf-8");
    const parsedTmp = JSON.parse(rawTmp) as CatalogStore;
    if (parsedTmp && Array.isArray(parsedTmp.products) && parsedTmp.products.length > 0) {
      globalThis.__PATI_SERVER_CATALOG__ = parsedTmp;
      return parsedTmp;
    }
  } catch {
    // Aucun fichier trouvé
  }

  // 4. Graine embarquée dans le bundle : identique en local et en production
  const seed = structuredClone(SEED_CATALOG);
  if (seed && Array.isArray(seed.products) && Array.isArray(seed.categories)) {
    globalThis.__PATI_SERVER_CATALOG__ = seed;
    return seed;
  }

  // 5. Initialisation par défaut
  const initialStore: CatalogStore = {
    categories: defaultCategories,
    products: defaultProducts,
    deletedProductIds: [],
    deletedCategoryIds: [],
  };
  globalThis.__PATI_SERVER_CATALOG__ = initialStore;
  return initialStore;
}

export async function persistCatalogToStorage(store: CatalogStore): Promise<void> {
  globalThis.__PATI_SERVER_CATALOG__ = store;
  const serialized = JSON.stringify(store, null, 2);

  try {
    await fs.writeFile(TMP_CATALOG_FILE, serialized, "utf-8");
  } catch {
    // Ignore
  }
}
