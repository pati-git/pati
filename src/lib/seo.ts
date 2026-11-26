import { INSTAGRAM_URL, TIKTOK_URL, WHATSAPP_URL, type Category, type Product } from "./site";

const RAW_SITE_URL =
  (typeof import.meta !== "undefined" && import.meta.env?.["VITE_SITE_URL"]) ||
  (typeof process !== "undefined" && process.env?.["SITE_URL"]) ||
  "https://pati-f4yz.vercel.app";

export const SITE_URL = String(RAW_SITE_URL).replace(/\/+$/, "");
export const SITE_NAME = "Crochet by Pati";
export const SITE_TAGLINE = "Créations au crochet fait main à Calavi, Bénin";
export const DEFAULT_OG_IMAGE = `${SITE_URL}/images/og-cover.jpg`;
export const SITE_LOGO_URL = `${SITE_URL}/logo.jpg`;
export const THEME_COLOR = "#B87856";

export const DEFAULT_DESCRIPTION =
  "Découvrez Crochet by Pati (Pati'DAGAN) : robes, vêtements, sacs, accessoires et layette au crochet fait main et sur-mesure à Abomey-Calavi & Cotonou, Bénin. Commande rapide sur WhatsApp.";

export const DEFAULT_KEYWORDS =
  "crochet fait main Bénin, Crochet by Pati, Pati DAGAN, robe au crochet Calavi, sac au crochet Cotonou, cardigan crochet sur-mesure, vêtements crochet Afrique de l'Ouest, artisanat crochet Bénin, layette bébé crochet, commande personnalisée crochet";

export interface FaqItem {
  question: string;
  answer: string;
}

export const HOME_FAQS: FaqItem[] = [
  {
    question: "Puis-je commander une création au crochet sur-mesure (taille et couleurs) ?",
    answer:
      "Oui, chaque création Crochet by Pati est entièrement personnalisable. Vous pouvez choisir vos coloris, vos mensurations exactes, le type de fil ou même partager un modèle d'inspiration directement avec Pati sur WhatsApp.",
  },
  {
    question: "Quels sont les délais de confection et de livraison à Calavi et Cotonou ?",
    answer:
      "Les pièces marquées « Disponible » sont prêtes pour un retrait immédiat ou une livraison rapide à Abomey-Calavi, Cotonou et dans tout le Bénin. Pour les créations faites sur commande ou sur-mesure, comptez généralement entre 3 et 7 jours ouvrés selon la complexité de l'ouvrage.",
  },
  {
    question: "Comment passer commande sur Crochet by Pati ?",
    answer:
      "Il suffit de cliquer sur la création qui vous plaît puis sur « Commander sur WhatsApp ». Un message prérempli s'ouvre directement avec Pati pour confirmer la disponibilité, vos préférences et les modalités de livraison.",
  },
  {
    question: "Quels fils et matières sont utilisés pour les vêtements et sacs au crochet ?",
    answer:
      "Nous sélectionnons des fils de coton peigné doux, respirants et résistants, ainsi que des laines de qualité adaptées au climat tropical, garantissant confort, tenue durable et finitions soignées.",
  },
  {
    question: "Comment entretenir mes vêtements et accessoires en crochet fait main ?",
    answer:
      "Pour préserver l'éclat des couleurs et la tenue des mailles, privilégiez un lavage délicat à la main à l'eau froide avec un savon doux, sans essorage agressif, suivi d'un séchage à plat à l'ombre.",
  },
];

/**
 * Sérialise un objet JSON-LD en neutralisant les chevrons ouvrants (anti-XSS).
 */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

/**
 * Tronque proprement une méta-description sans couper de mot.
 */
export function truncateMeta(text: string, maxLen = 158): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= maxLen) return clean;
  const sliced = clean.slice(0, maxLen - 1);
  const lastSpace = sliced.lastIndexOf(" ");
  return `${(lastSpace > 80 ? sliced.slice(0, lastSpace) : sliced).trim()}…`;
}

/**
 * Retourne toujours une URL d'image absolue HTTPS exploitable par Google, WhatsApp,
 * Facebook et Twitter (jamais de data: URI qui sont ignorés par les robots sociaux).
 */
export function toAbsoluteSeoImageUrl(
  imageUrl: string | null | undefined,
  productId?: string,
  baseUrl = SITE_URL
): string {
  const cleanBase = baseUrl.replace(/\/+$/, "");
  if (!imageUrl || !imageUrl.trim()) {
    return `${cleanBase}/images/og-cover.jpg`;
  }
  const trimmed = imageUrl.trim();
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  if (trimmed.startsWith("/")) {
    return `${cleanBase}${trimmed}`;
  }
  if (trimmed.startsWith("data:image/") && productId) {
    return `${cleanBase}/product-image/${encodeURIComponent(productId)}`;
  }
  return `${cleanBase}/images/og-cover.jpg`;
}

export function buildCanonicalUrl(path: string, baseUrl = SITE_URL): string {
  const cleanBase = baseUrl.replace(/\/+$/, "");
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  return cleanPath === "/" ? `${cleanBase}/` : `${cleanBase}${cleanPath}`;
}

export function buildOrganizationJsonLd(baseUrl = SITE_URL) {
  const cleanBase = baseUrl.replace(/\/+$/, "");
  return {
    "@context": "https://schema.org",
    "@type": ["ClothingStore", "LocalBusiness"],
    "@id": `${cleanBase}/#organization`,
    name: SITE_NAME,
    alternateName: ["Crochet by Pati'DAGAN", "Pati'DAGAN Crochet"],
    url: `${cleanBase}/`,
    logo: {
      "@type": "ImageObject",
      url: `${cleanBase}/logo.jpg`,
      width: 512,
      height: 512,
    },
    image: `${cleanBase}/images/og-cover.jpg`,
    description: DEFAULT_DESCRIPTION,
    telephone: "+2290193552294",
    priceRange: "6 000 FCFA - 50 000 FCFA",
    currenciesAccepted: "XOF",
    paymentAccepted: "Mobile Money (MTN MoMo, Moov Money), Espèces",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Abomey-Calavi",
      addressRegion: "Atlantique",
      addressCountry: "BJ",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: 6.4485,
      longitude: 2.3557,
    },
    areaServed: [
      { "@type": "City", name: "Abomey-Calavi" },
      { "@type": "City", name: "Cotonou" },
      { "@type": "Country", name: "Bénin" },
    ],
    founder: {
      "@type": "Person",
      name: "Patricia Dagan",
      alternateName: "Pati",
    },
    contactPoint: {
      "@type": "ContactPoint",
      telephone: "+2290193552294",
      contactType: "customer service",
      availableLanguage: ["French"],
      areaServed: "BJ",
    },
    sameAs: [INSTAGRAM_URL, TIKTOK_URL, WHATSAPP_URL],
  };
}

export function buildWebSiteJsonLd(baseUrl = SITE_URL) {
  const cleanBase = baseUrl.replace(/\/+$/, "");
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${cleanBase}/#website`,
    url: `${cleanBase}/`,
    name: SITE_NAME,
    alternateName: "Crochet by Pati'DAGAN",
    description: DEFAULT_DESCRIPTION,
    inLanguage: "fr-BJ",
    publisher: {
      "@id": `${cleanBase}/#organization`,
    },
  };
}

export function buildBreadcrumbJsonLd(
  items: Array<{ name: string; path: string }>,
  baseUrl = SITE_URL
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: buildCanonicalUrl(item.path, baseUrl),
    })),
  };
}

export function buildProductJsonLd(
  product: Product,
  category?: Category,
  baseUrl = SITE_URL
) {
  const cleanBase = baseUrl.replace(/\/+$/, "");
  const productUrl = buildCanonicalUrl(`/produit/${encodeURIComponent(product.id)}`, cleanBase);
  const imageUrl = toAbsoluteSeoImageUrl(product.image_url, product.id, cleanBase);
  const desc =
    product.description?.trim() ||
    `${product.name} — création artisanale au crochet fait main en coton doux par Crochet by Pati à Abomey-Calavi, Bénin.`;

  const offer: Record<string, unknown> = {
    "@type": "Offer",
    url: productUrl,
    priceCurrency: "XOF",
    availability:
      product.price == null
        ? "https://schema.org/MadeToOrder"
        : product.available
          ? "https://schema.org/InStock"
          : "https://schema.org/PreOrder",
    itemCondition: "https://schema.org/NewCondition",
    seller: {
      "@id": `${cleanBase}/#organization`,
      "@type": "Organization",
      name: SITE_NAME,
    },
  };

  if (product.price != null) {
    offer["price"] = product.price;
  }

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${productUrl}#product`,
    name: product.name,
    sku: product.id,
    description: desc,
    image: [imageUrl],
    category: category?.name || "Créations au crochet fait main",
    material: "Coton peigné doux et laine artisanale",
    brand: {
      "@type": "Brand",
      name: SITE_NAME,
    },
    countryOfOrigin: {
      "@type": "Country",
      name: "Bénin",
    },
    offers: offer,
  };
}

export function buildCollectionJsonLd(
  products: Product[],
  category?: Category,
  baseUrl = SITE_URL
) {
  const cleanBase = baseUrl.replace(/\/+$/, "");
  const pageUrl = category
    ? buildCanonicalUrl(`/boutique?c=${encodeURIComponent(category.slug)}`, cleanBase)
    : buildCanonicalUrl("/boutique", cleanBase);

  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${pageUrl}#collection`,
    url: pageUrl,
    name: category
      ? `${category.name} au crochet fait main — ${SITE_NAME}`
      : `Boutique — Toutes nos créations au crochet fait main | ${SITE_NAME}`,
    description:
      category?.description ||
      "Découvrez toutes les créations artisanales au crochet fait main de Crochet by Pati : vêtements, sacs, accessoires, layette et sur-mesure.",
    inLanguage: "fr-BJ",
    isPartOf: { "@id": `${cleanBase}/#website` },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: products.length,
      itemListElement: products.slice(0, 30).map((p, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        url: buildCanonicalUrl(`/produit/${encodeURIComponent(p.id)}`, cleanBase),
        name: p.name,
        image: toAbsoluteSeoImageUrl(p.image_url, p.id, cleanBase),
      })),
    },
  };
}

export function buildFaqJsonLd(faqs: FaqItem[] = HOME_FAQS) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}
