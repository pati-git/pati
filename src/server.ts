import "./lib/error-capture";

import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";
import { readCatalogFromStorage } from "./lib/catalogStorage";
import { SITE_URL, toAbsoluteSeoImageUrl } from "./lib/seo";
import { validateSafeId } from "./lib/security";

type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

let serverEntryPromise: Promise<ServerEntry> | undefined;

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => (m.default ?? m) as ServerEntry,
    );
  }
  return serverEntryPromise;
}

function getRequestOrigin(request: Request): string {
  try {
    const url = new URL(request.url);
    const forwardedHost = request.headers.get("x-forwarded-host");
    const forwardedProto = request.headers.get("x-forwarded-proto");
    if (forwardedHost) {
      const proto = forwardedProto || "https";
      return `${proto}://${forwardedHost}`.replace(/\/+$/, "");
    }
    if (url.hostname === "localhost" || url.hostname === "127.0.0.1") {
      return url.origin.replace(/\/+$/, "");
    }
    return `https://${url.host}`.replace(/\/+$/, "");
  } catch {
    return SITE_URL;
  }
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

async function handleSitemapRequest(request: Request): Promise<Response> {
  const origin = getRequestOrigin(request);
  const today = new Date().toISOString().split("T")[0] ?? "2026-01-01";
  const catalog = await readCatalogFromStorage();

  const entries: string[] = [];

  // 1. Page d'accueil
  entries.push(`  <url>
    <loc>${escapeXml(`${origin}/`)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
    <image:image>
      <image:loc>${escapeXml(`${origin}/images/og-cover.jpg`)}</image:loc>
      <image:title>${escapeXml("Crochet by Pati — Créations au crochet fait main à Calavi, Bénin")}</image:title>
    </image:image>
  </url>`);

  // 2. Boutique complète
  entries.push(`  <url>
    <loc>${escapeXml(`${origin}/boutique`)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.9</priority>
  </url>`);

  // 3. Catégories de la boutique
  for (const cat of catalog.categories) {
    if (!cat.slug) continue;
    const catLoc = `${origin}/boutique?c=${encodeURIComponent(cat.slug)}`;
    entries.push(`  <url>
    <loc>${escapeXml(catLoc)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`);
  }

  // 4. Chaque fiche produit avec son image indexable
  for (const prod of catalog.products) {
    if (!prod.id) continue;
    const prodLoc = `${origin}/produit/${encodeURIComponent(prod.id)}`;
    const imageLoc = toAbsoluteSeoImageUrl(prod.image_url, prod.id, origin);
    entries.push(`  <url>
    <loc>${escapeXml(prodLoc)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>${prod.featured ? "0.9" : "0.85"}</priority>
    <image:image>
      <image:loc>${escapeXml(imageLoc)}</image:loc>
      <image:title>${escapeXml(`${prod.name} — Crochet by Pati`)}</image:title>
    </image:image>
  </url>`);
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${entries.join("\n")}
</urlset>`;

  return new Response(xml, {
    status: 200,
    headers: {
      "content-type": "application/xml; charset=utf-8",
      "cache-control": "public, max-age=900, s-maxage=900, stale-while-revalidate=3600",
      "x-content-type-options": "nosniff",
    },
  });
}

function handleRobotsRequest(request: Request): Response {
  const origin = getRequestOrigin(request);
  const body = `User-agent: *
Allow: /
Disallow: /admin
Disallow: /_server

Sitemap: ${origin}/sitemap.xml
`;

  return new Response(body, {
    status: 200,
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "public, max-age=3600, s-maxage=3600",
      "x-content-type-options": "nosniff",
    },
  });
}

async function handleProductImageRequest(request: Request, rawId: string): Promise<Response> {
  const origin = getRequestOrigin(request);
  let safeId: string;
  try {
    safeId = validateSafeId(decodeURIComponent(rawId));
  } catch {
    return Response.redirect(`${origin}/images/og-cover.jpg`, 302);
  }

  const catalog = await readCatalogFromStorage();
  const product = catalog.products.find((p) => p.id === safeId);
  const img = product?.image_url?.trim();

  if (!img) {
    return Response.redirect(`${origin}/images/og-cover.jpg`, 302);
  }

  const dataMatch = img.match(/^data:image\/(webp|jpeg|jpg|png|gif);base64,([A-Za-z0-9+/=]+)$/);
  if (dataMatch && dataMatch[1] && dataMatch[2]) {
    const ext = dataMatch[1] === "jpg" ? "jpeg" : dataMatch[1];
    const bytes = Buffer.from(dataMatch[2], "base64");
    return new Response(bytes, {
      status: 200,
      headers: {
        "content-type": `image/${ext}`,
        "cache-control": "public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800",
        "x-content-type-options": "nosniff",
      },
    });
  }

  if (img.startsWith("/")) {
    return Response.redirect(`${origin}${img}`, 302);
  }

  if (/^https?:\/\//i.test(img)) {
    return Response.redirect(img, 302);
  }

  return Response.redirect(`${origin}/images/og-cover.jpg`, 302);
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(response: Response): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!isH3SwallowedErrorBody(body)) return response;

  console.error(consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`));
  return new Response(renderErrorPage(), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

function isH3SwallowedErrorBody(body: string): boolean {
  try {
    const payload = JSON.parse(body) as { unhandled?: unknown; message?: unknown };
    return payload.unhandled === true && payload.message === "HTTPError";
  } catch {
    return false;
  }
}

export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    try {
      const url = new URL(request.url);
      if (request.method === "GET" || request.method === "HEAD") {
        if (url.pathname === "/sitemap.xml") {
          return await handleSitemapRequest(request);
        }
        if (url.pathname === "/robots.txt") {
          return handleRobotsRequest(request);
        }
        if (url.pathname.startsWith("/product-image/")) {
          const rawId = url.pathname.slice("/product-image/".length);
          if (rawId) {
            return await handleProductImageRequest(request, rawId);
          }
        }
      }

      const handler = await getServerEntry();
      const response = await handler.fetch(request, env, ctx);
      return await normalizeCatastrophicSsrResponse(response);
    } catch (error) {
      console.error(error);
      return new Response(renderErrorPage(), {
        status: 500,
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }
  },
};
