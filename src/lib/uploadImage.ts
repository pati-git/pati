import { createServerFn } from "@tanstack/react-start";
import fs from "node:fs/promises";
import path from "node:path";
import { assertAdminAuthorized } from "./security";

export interface SaveProductImageInput {
  fileName: string;
  base64Data: string;
  authToken?: string;
}

export const saveProductImageServerFn = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    if (!input || typeof input !== "object") {
      throw new Error("Données d'image invalides.");
    }
    const { fileName, base64Data, authToken } = input as {
      fileName?: string;
      base64Data?: string;
      authToken?: string;
    };
    if (!fileName || typeof fileName !== "string" || !base64Data || typeof base64Data !== "string") {
      throw new Error("Nom de fichier ou contenu de l'image manquant.");
    }

    // Validation stricte du type MIME et du contenu base64 (anti-XSS et anti-upload malveillant)
    const mimeMatch = base64Data.match(/^data:image\/(webp|jpeg|jpg|png|gif);base64,([A-Za-z0-9+/=]+)$/);
    if (!mimeMatch) {
      throw new Error("Format d'image non supporté ou données invalides. Formats autorisés : WebP, JPEG, PNG, GIF.");
    }

    // Limite de taille : 10 Mo en base64 (~7.5 Mo binaire)
    if (base64Data.length > 10 * 1024 * 1024) {
      throw new Error("L'image dépasse la taille maximale autorisée (7.5 Mo).");
    }

    return { fileName, base64Data, authToken };
  })
  .handler(async ({ data }) => {
    // Vérification de l'autorisation administrateur
    assertAdminAuthorized(data.authToken);

    // Écriture de sauvegarde en local si le système de fichiers est disponible
    try {
      const cleanBase64 = data.base64Data.replace(/^data:image\/[a-z0-9.+]+;base64,/, "");
      const buffer = Buffer.from(cleanBase64, "base64");

      const targetDir = path.resolve(process.cwd(), "public", "images", "products");
      await fs.mkdir(targetDir, { recursive: true });

      // Sécurisation stricte du nom de fichier (protection path traversal)
      const baseExt = path.extname(data.fileName).toLowerCase();
      const safeExt = [".webp", ".jpg", ".jpeg", ".png", ".gif"].includes(baseExt) ? baseExt : ".webp";
      const rawNameWithoutExt = path.basename(data.fileName, baseExt);
      const safeBaseName = rawNameWithoutExt
        .toLowerCase()
        .replace(/[^a-z0-9_-]/g, "-")
        .replace(/-+/g, "-")
        .slice(0, 60);

      const uniqueFileName = `${Date.now()}-${safeBaseName || "image"}${safeExt}`;
      const destinationPath = path.join(targetDir, uniqueFileName);

      await fs.writeFile(destinationPath, buffer);
    } catch {
      // Ignoré en serverless / lecture seule
    }

    // On retourne toujours le format autonome dataUrl (WebP ultra-optimisé) :
    // Cela garantit qu'aucun terminal (smartphone, tablette, PC) n'ait d'erreur 404
    // et que l'image voyage directement dans la table MySQL pati_produits.
    return {
      imageUrl: data.base64Data,
    };
  });
