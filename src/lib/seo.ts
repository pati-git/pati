import { INSTAGRAM_URL, TIKTOK_URL, WHATSAPP_URL, type Category, type Product } from "./site";

const RAW_SITE_URL =
  (typeof import.meta !== "undefined" && import.meta.env?.["VITE_SITE_URL"]) ||
  (typeof process !== "undefined" && process.env?.["SITE_URL"]) ||
  "https://pati-f4yz.vercel.app";

export const SITE_URL = String(RAW_SITE_URL).replace(/\/+$/, "");
export const SITE_NAME = "Crochet by Pati";
export const SITE_TAGLINE = "Tricotage à la main & créations au crochet à Calavi, Bénin";
export const DEFAULT_OG_IMAGE = `${SITE_URL}/images/og-cover.jpg`;
export const SITE_LOGO_URL = `${SITE_URL}/logo.jpg`;
export const THEME_COLOR = "#B87856";

export const DEFAULT_DESCRIPTION =
  "Crochet by Pati : tricotage à la main et crochet artisanal au Bénin. Robes, jupes, chemises, tenues femme et homme, chapeaux, bonnets, chaussettes, sacs et habits pour bébés, enfants et adultes.";

export const DEFAULT_KEYWORDS = [
  // Marque & savoir-faire
  "Crochet by Pati",
  "Pati DAGAN",
  "tricotage à la main",
  "tricot fait main",
  "crochet fait main",
  "créations tricotées à la main",
  "artisanat tricot et crochet",
  "atelier tricotage Bénin",
  // Vêtements & tenues femme et homme
  "vêtements tricotés à la main",
  "habits fait main crochet",
  "robe au crochet",
  "robe tricotée main",
  "jupe au crochet",
  "jupe tricotée à la main",
  "chemise au crochet",
  "chemise tricotée homme",
  "tenue de femme au crochet",
  "tenue d'homme au crochet",
  "cardigan tricoté main",
  "ensemble crochet femme et homme",
  // Accessoires, couvre-chefs, chaussettes & sacs
  "chapeau au crochet",
  "chapeau de soleil tricoté",
  "bonnet tricoté à la main",
  "bonnet crochet",
  "chaussettes tricotées à la main",
  "chaussettes laine et coton fait main",
  "sac au crochet",
  "sac cabas artisanal",
  "sac à main tricoté",
  // Tous âges : bébés, enfants & adultes
  "tricot pour bébé",
  "layette bébé crochet fait main",
  "chaussons et bonnets bébé",
  "vêtements crochet pour enfants",
  "habits tricotés enfants",
  "vêtements crochet pour adultes",
  "mode tricot femme homme enfant bébé",
  // Sur-mesure & ancrage local
  "commande sur-mesure crochet",
  "tricotage sur mesure Abomey-Calavi",
  "boutique crochet Cotonou",
  "vêtements faits main Bénin",
  "mode artisanale Afrique de l'Ouest",
].join(", ");

export interface FaqItem {
  question: string;
  answer: string;
}

export const HOME_FAQS: FaqItem[] = [
  {
    question: "Quels types de vêtements et créations tricotées à la main proposez-vous ?",
    answer:
      "Notre atelier réalise tout type de création au crochet et au tricotage à la main : robes, jupes, chemises, cardigans, ensembles et tenues de femme et d'homme, mais aussi chapeaux, bonnets, chaussettes douces, sacs à main, cabas et layette. Nous confectionnons des habits sur-mesure aussi bien pour les bébés et les enfants que pour les adultes.",
  },
  {
    question: "Puis-je commander un habit tricoté ou une création sur-mesure (taille et couleurs) ?",
    answer:
      "Oui, chaque pièce Crochet by Pati est entièrement personnalisable. Qu'il s'agisse d'une robe, d'une chemise, d'une jupe, d'un bonnet, de chaussettes ou d'un sac, vous choisissez vos coloris, vos mensurations (bébé, enfant ou adulte) et le modèle souhaité directement avec Pati sur WhatsApp.",
  },
  {
    question: "Quels sont les délais de confection et de livraison à Calavi et Cotonou ?",
    answer:
      "Les pièces marquées « Disponible » sont prêtes pour un retrait immédiat ou une livraison rapide à Abomey-Calavi, Cotonou et dans tout le Bénin. Pour les vêtements et accessoires tricotés sur commande ou sur-mesure, comptez généralement entre 3 et 7 jours ouvrés selon la complexité de l'ouvrage.",
  },
  {
    question: "Quels fils et matières utilisez-vous pour les bébés, enfants et adultes ?",
    answer:
      "Nous sélectionnons des fils de coton peigné respirants, des laines douces et des matières hypoallergéniques idéales pour la peau sensible des bébés et des enfants comme pour le confort quotidien des tenues d'adultes (femmes et hommes).",
  },
  {
    question: "Comment entretenir mes vêtements, chaussettes et sacs tricotés à la main ?",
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
    alternateName: ["Crochet by Pati'DAGAN", "Pati'DAGAN Crochet", "Atelier Tricotage Pati"],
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
    knowsAbout: [
      "Tricotage à la main",
      "Crochet artisanal fait main",
      "Robes, jupes et chemises au crochet",
      "Tenues de femme et d'homme tricotées à la main",
      "Chapeaux, bonnets et chaussettes faits main",
      "Sacs et cabas au crochet",
      "Vêtements et layette pour bébés, enfants et adultes",
      "Confection artisanale sur-mesure",
    ],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Catalogue de créations tricotées et crochetées à la main",
      itemListElement: [
        {
          "@type": "OfferCatalog",
          name: "Vêtements & Tenues Femme et Homme",
          description:
            "Robes, jupes, chemises, cardigans, tops et habits élégants tricotés et crochetés à la main pour femme et homme.",
        },
        {
          "@type": "OfferCatalog",
          name: "Chapeaux, Bonnets & Chaussettes",
          description:
            "Chapeaux de soleil, bonnets côtelés, bandeaux et chaussettes confortables tricotés à la main.",
        },
        {
          "@type": "OfferCatalog",
          name: "Sacs & Cabas Artisanaux",
          description:
            "Sacs à main, cabas, pochettes et sacs bandoulière crochetés à la main avec des fils durables.",
        },
        {
          "@type": "OfferCatalog",
          name: "Bébés, Enfants & Adultes sur-mesure",
          description:
            "Layette, chaussons, bonnets, habits et tenues personnalisées au crochet pour bébés, enfants et adultes.",
        },
      ],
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
    `${product.name} — création artisanale tricotée et crochetée à la main en coton doux par Crochet by Pati à Abomey-Calavi, Bénin.`;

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
    category: category?.name || "Tricotage à la main & créations au crochet",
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
      ? `${category.name} tricotés et crochetés à la main — ${SITE_NAME}`
      : `Boutique — Vêtements, robes, jupes, chemises, sacs & accessoires tricotés main | ${SITE_NAME}`,
    description:
      category?.description ||
      "Découvrez toutes les créations tricotées et crochetées à la main de Crochet by Pati : robes, jupes, chemises, tenues femme et homme, chapeaux, bonnets, chaussettes, sacs et layette pour bébés, enfants et adultes.",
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
