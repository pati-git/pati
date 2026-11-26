import { createServerFn } from "@tanstack/react-start";
import type { Product, Category } from "./site";
import { query } from "./mysql";
import {
  readCatalogFromStorage,
  persistCatalogToStorage,
  type CatalogStore,
} from "./catalogStorage";
import {
  assertAdminAuthorized,
  sanitizeString,
  validatePrice,
  validateSafeId,
  validateSafeImageUrl,
  validateSafeSlug,
} from "./security";

export type { CatalogStore };

/* -------------------------------------------------------------
 * SERVER FUNCTIONS ACCESSIBLES CÔTÉ SERVEUR ET CLIENT
 * ------------------------------------------------------------*/

export const getCatalogServerFn = createServerFn({ method: "GET" }).handler(async () => {
  return await readCatalogFromStorage();
});

export const saveProductServerFn = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    if (!input || typeof input !== "object" || !("product" in input)) {
      throw new Error("Produit invalide.");
    }
    return input as { product: Product; authToken?: string };
  })
  .handler(async ({ data }) => {
    // Vérification de sécurité administrateur
    assertAdminAuthorized(data.authToken);

    const raw = data.product;
    const cleanId = validateSafeId(raw.id);
    const cleanName = sanitizeString(raw.name, 150);
    if (!cleanName) {
      throw new Error("Le nom du produit est obligatoire.");
    }
    const cleanDescription = raw.description ? sanitizeString(raw.description, 3000) : null;
    const cleanPrice = validatePrice(raw.price);
    const cleanCategoryId = raw.category_id ? validateSafeId(raw.category_id) : null;
    const cleanImageUrl = validateSafeImageUrl(raw.image_url);

    const product: Product = {
      id: cleanId,
      name: cleanName,
      description: cleanDescription,
      price: cleanPrice,
      category_id: cleanCategoryId,
      image_url: cleanImageUrl,
      featured: Boolean(raw.featured),
      available: Boolean(raw.available),
    };

    // 1. Persistance universelle dans TiDB Cloud (accessible par tous les terminaux)
    try {
      await query(
        `INSERT INTO pati_produits (id, name, description, price, category_id, image_url, featured, available, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())
         ON DUPLICATE KEY UPDATE
           name = VALUES(name),
           description = VALUES(description),
           price = VALUES(price),
           category_id = VALUES(category_id),
           image_url = VALUES(image_url),
           featured = VALUES(featured),
           available = VALUES(available),
           updated_at = NOW()`,
        [
          product.id,
          product.name,
          product.description,
          product.price,
          product.category_id,
          product.image_url,
          product.featured ? 1 : 0,
          product.available ? 1 : 0,
        ]
      );
    } catch (dbErr) {
      console.error("[saveProductServerFn] Erreur d'enregistrement TiDB Cloud :", dbErr);
    }

    const store = await readCatalogFromStorage();

    // Retirer des identifiants supprimés
    const deletedIds = new Set(store.deletedProductIds || []);
    deletedIds.delete(product.id);

    // Mettre à jour ou ajouter dans le cache mémoire
    const list = [...store.products];
    const index = list.findIndex((p) => p.id === product.id);
    if (index >= 0) {
      list[index] = product;
    } else {
      list.unshift(product);
    }

    const updatedStore: CatalogStore = {
      ...store,
      products: list,
      deletedProductIds: Array.from(deletedIds),
    };

    await persistCatalogToStorage(updatedStore);
    return updatedStore;
  });

export const toggleProductAvailabilityServerFn = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    if (!input || typeof input !== "object" || !("id" in input)) {
      throw new Error("Identifiant manquant.");
    }
    return input as { id: string; available?: boolean; authToken?: string };
  })
  .handler(async ({ data }) => {
    assertAdminAuthorized(data.authToken);
    const safeId = validateSafeId(data.id);

    const store = await readCatalogFromStorage();
    let nextAvailable = typeof data.available === "boolean" ? data.available : true;

    const list = store.products.map((p) => {
      if (p.id === safeId) {
        nextAvailable = typeof data.available === "boolean" ? data.available : !p.available;
        return {
          ...p,
          available: nextAvailable,
        };
      }
      return p;
    });

    // Mise à jour TiDB Cloud
    try {
      await query("UPDATE pati_produits SET available = ?, updated_at = NOW() WHERE id = ?", [
        nextAvailable ? 1 : 0,
        safeId,
      ]);
    } catch (dbErr) {
      console.error("[toggleProductAvailabilityServerFn] Erreur TiDB Cloud :", dbErr);
    }

    const updatedStore: CatalogStore = {
      ...store,
      products: list,
    };

    await persistCatalogToStorage(updatedStore);
    return updatedStore;
  });

export const toggleProductFeaturedServerFn = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    if (!input || typeof input !== "object" || !("id" in input)) {
      throw new Error("Identifiant manquant.");
    }
    return input as { id: string; featured?: boolean; authToken?: string };
  })
  .handler(async ({ data }) => {
    assertAdminAuthorized(data.authToken);
    const safeId = validateSafeId(data.id);

    const store = await readCatalogFromStorage();
    let nextFeatured = typeof data.featured === "boolean" ? data.featured : false;

    const list = store.products.map((p) => {
      if (p.id === safeId) {
        nextFeatured = typeof data.featured === "boolean" ? data.featured : !p.featured;
        return {
          ...p,
          featured: nextFeatured,
        };
      }
      return p;
    });

    // Mise à jour TiDB Cloud
    try {
      await query("UPDATE pati_produits SET featured = ?, updated_at = NOW() WHERE id = ?", [
        nextFeatured ? 1 : 0,
        safeId,
      ]);
    } catch (dbErr) {
      console.error("[toggleProductFeaturedServerFn] Erreur TiDB Cloud :", dbErr);
    }

    const updatedStore: CatalogStore = {
      ...store,
      products: list,
    };

    await persistCatalogToStorage(updatedStore);
    return updatedStore;
  });

export const deleteProductServerFn = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    if (!input || typeof input !== "object" || !("id" in input)) {
      throw new Error("Identifiant manquant.");
    }
    return input as { id: string; authToken?: string };
  })
  .handler(async ({ data }) => {
    assertAdminAuthorized(data.authToken);
    const safeId = validateSafeId(data.id);

    // Suppression dans TiDB Cloud
    try {
      await query("DELETE FROM pati_produits WHERE id = ?", [safeId]);
    } catch (dbErr) {
      console.error("[deleteProductServerFn] Erreur TiDB Cloud :", dbErr);
    }

    const store = await readCatalogFromStorage();
    const deletedIds = new Set(store.deletedProductIds || []);
    deletedIds.add(safeId);

    const list = store.products.filter((p) => p.id !== safeId);

    const updatedStore: CatalogStore = {
      ...store,
      products: list,
      deletedProductIds: Array.from(deletedIds),
    };

    await persistCatalogToStorage(updatedStore);
    return updatedStore;
  });

export const saveCategoryServerFn = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    if (!input || typeof input !== "object" || !("category" in input)) {
      throw new Error("Catégorie invalide.");
    }
    return input as { category: Category; authToken?: string };
  })
  .handler(async ({ data }) => {
    assertAdminAuthorized(data.authToken);

    const raw = data.category;
    const cleanId = validateSafeId(raw.id);
    const cleanName = sanitizeString(raw.name, 100);
    if (!cleanName) {
      throw new Error("Le nom de la catégorie est obligatoire.");
    }
    const cleanSlug = validateSafeSlug(raw.slug, cleanId);
    const cleanDescription = raw.description ? sanitizeString(raw.description, 1000) : null;
    const cleanPosition =
      raw.position != null && Number.isFinite(Number(raw.position))
        ? Math.max(0, Math.min(10000, Math.round(Number(raw.position))))
        : 1;
    const cleanImageUrl = validateSafeImageUrl(raw.image_url);

    const category: Category = {
      id: cleanId,
      name: cleanName,
      slug: cleanSlug,
      description: cleanDescription,
      position: cleanPosition,
      image_url: cleanImageUrl,
    };

    // Persistance dans TiDB Cloud
    try {
      await query(
        `INSERT INTO pati_categories (id, name, slug, description, position, image_url, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, NOW())
         ON DUPLICATE KEY UPDATE
           name = VALUES(name),
           slug = VALUES(slug),
           description = VALUES(description),
           position = VALUES(position),
           image_url = VALUES(image_url),
           updated_at = NOW()`,
        [
          category.id,
          category.name,
          category.slug,
          category.description,
          category.position,
          category.image_url,
        ]
      );
    } catch (dbErr) {
      console.error("[saveCategoryServerFn] Erreur TiDB Cloud :", dbErr);
    }

    const store = await readCatalogFromStorage();
    const deletedIds = new Set(store.deletedCategoryIds || []);
    deletedIds.delete(category.id);

    const list = [...store.categories];
    const index = list.findIndex((c) => c.id === category.id);
    if (index >= 0) {
      list[index] = category;
    } else {
      list.push(category);
    }

    const updatedStore: CatalogStore = {
      ...store,
      categories: list,
      deletedCategoryIds: Array.from(deletedIds),
    };

    await persistCatalogToStorage(updatedStore);
    return updatedStore;
  });

export const deleteCategoryServerFn = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    if (!input || typeof input !== "object" || !("id" in input)) {
      throw new Error("Identifiant manquant.");
    }
    return input as { id: string; authToken?: string };
  })
  .handler(async ({ data }) => {
    assertAdminAuthorized(data.authToken);
    const safeId = validateSafeId(data.id);

    // Suppression dans TiDB Cloud
    try {
      await query("DELETE FROM pati_categories WHERE id = ?", [safeId]);
    } catch (dbErr) {
      console.error("[deleteCategoryServerFn] Erreur TiDB Cloud :", dbErr);
    }

    const store = await readCatalogFromStorage();
    const deletedIds = new Set(store.deletedCategoryIds || []);
    deletedIds.add(safeId);

    const list = store.categories.filter((c) => c.id !== safeId);

    const updatedStore: CatalogStore = {
      ...store,
      categories: list,
      deletedCategoryIds: Array.from(deletedIds),
    };

    await persistCatalogToStorage(updatedStore);
    return updatedStore;
  });
