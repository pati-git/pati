import { AUTHORIZED_HASHES } from "./adminAuth";

/**
 * Nettoie une chaîne de caractères contre les injections XSS
 * en supprimant les balises HTML et attributs dangereux.
 */
export function sanitizeString(val: unknown, maxLen = 255): string {
  if (val == null) return "";
  let str = String(val).trim();

  // Supprimer les balises scripts, iframes, objets, styles
  str = str.replace(/<\s*(script|iframe|object|embed|style|meta|link)[^>]*>.*?<\s*\/\s*\1\s*>/gis, "");
  str = str.replace(/<\s*(script|iframe|object|embed|style|meta|link)[^>]*\/?>/gis, "");

  // Supprimer les attributs on* (onclick, onerror, onload, etc.)
  str = str.replace(/\bon[a-z]+\s*=\s*(['"]).*?\1/gis, "");
  str = str.replace(/\bon[a-z]+\s*=\s*[^>\s]+/gis, "");

  // Supprimer les préfixes javascript:, vbscript:, data:text/html
  str = str.replace(/javascript\s*:/gis, "");
  str = str.replace(/vbscript\s*:/gis, "");
  str = str.replace(/data\s*:\s*text\/html/gis, "");

  // Échapper les chevrons restants pour empêcher toute interprétation HTML brute
  str = str.replace(/</g, "&lt;").replace(/>/g, "&gt;");

  if (str.length > maxLen) {
    str = str.slice(0, maxLen);
  }
  return str;
}

/**
 * Valide et nettoie un identifiant (id de produit ou catégorie).
 * N'autorise que les caractères alphanumériques, tirets et underscores.
 * Évite toute injection SQL ou path traversal.
 */
export function validateSafeId(id: unknown): string {
  if (!id || typeof id !== "string") {
    throw new Error("Identifiant manquant ou invalide.");
  }
  const cleanId = id.trim();
  if (!/^[a-zA-Z0-9_\-]{1,64}$/.test(cleanId)) {
    throw new Error("Format d'identifiant non sécurisé.");
  }
  return cleanId;
}

/**
 * Valide et nettoie un slug d'URL (lettres minuscules, chiffres, tirets).
 */
export function validateSafeSlug(slug: unknown, fallbackId: string): string {
  if (!slug || typeof slug !== "string") {
    return fallbackId.toLowerCase().replace(/[^a-z0-9_-]/g, "-").slice(0, 100);
  }
  const clean = slug
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9_-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 100);

  return clean || fallbackId.toLowerCase().slice(0, 100);
}

/**
 * Valide strictement une URL d'image pour prévenir les injections XSS.
 * N'autorise que http://, https://, chemins relatifs sécurisés (/...)
 * ou data:image/(png|jpeg|jpg|webp|gif) sécurisé en base64.
 */
export function validateSafeImageUrl(url: unknown): string | null {
  if (!url || typeof url !== "string") return null;
  const clean = url.trim();
  if (!clean) return null;

  // Rejet immédiat de protocoles suspects
  const lower = clean.toLowerCase();
  if (
    lower.startsWith("javascript:") ||
    lower.startsWith("vbscript:") ||
    lower.startsWith("data:text/html") ||
    lower.includes("<script") ||
    lower.includes("onload=") ||
    lower.includes("onerror=")
  ) {
    throw new Error("URL d'image non autorisée ou potentiellement dangereuse.");
  }

  // Vérifier format autorisé
  if (
    lower.startsWith("https://") ||
    lower.startsWith("http://") ||
    lower.startsWith("/") ||
    /^data:image\/(webp|jpeg|jpg|png|gif);base64,[A-Za-z0-9+/=]+$/.test(clean)
  ) {
    return clean;
  }

  throw new Error("Format d'image ou protocole non valide.");
}

/**
 * Valide un prix numérique (positif et fini).
 */
export function validatePrice(price: unknown): number | null {
  if (price == null || price === "") return null;
  const num = Number(price);
  if (isNaN(num) || !isFinite(num) || num < 0 || num > 100_000_000) {
    throw new Error("Prix invalide.");
  }
  return Math.round(num * 100) / 100;
}

/**
 * Vérifie l'autorisation administrateur pour toute mutation serveur.
 */
export function assertAdminAuthorized(token?: string | null): void {
  if (!token || typeof token !== "string") {
    throw new Error("Action non autorisée : token administrateur manquant.");
  }
  const clean = token.trim();
  const isAuthorized = AUTHORIZED_HASHES.includes(clean);

  // Vérifier éventuel token administrateur secret configuré en environnement
  const envSecret = typeof process !== "undefined" && process.env ? process.env["ADMIN_SECRET_TOKEN"] : undefined;
  const isEnvMatch = envSecret && clean === envSecret;

  if (!isAuthorized && !isEnvMatch) {
    throw new Error("Action non autorisée : session administrateur invalide ou expirée.");
  }
}
