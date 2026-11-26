import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery, useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { categoriesQuery, productsQuery } from "@/lib/queries";
import { ProductCard } from "@/components/ProductCard";
import {
  DEFAULT_KEYWORDS,
  DEFAULT_OG_IMAGE,
  SITE_NAME,
  buildBreadcrumbJsonLd,
  buildCanonicalUrl,
  buildCollectionJsonLd,
  serializeJsonLd,
  toAbsoluteSeoImageUrl,
  truncateMeta,
} from "@/lib/seo";
import { ArrowLeft, Sparkles } from "lucide-react";

export type BoutiqueSearch = {
  c?: string | undefined;
};

export const Route = createFileRoute("/boutique")({
  validateSearch: (s: Record<string, unknown>): BoutiqueSearch => ({
    c: typeof s["c"] === "string" ? (s["c"] as string) : undefined,
  }),
  loaderDeps: ({ search: { c } }) => ({ c }),
  loader: async ({ context, deps }) => {
    const [categories, products] = await Promise.all([
      context.queryClient.ensureQueryData(categoriesQuery),
      context.queryClient.ensureQueryData(productsQuery),
    ]);
    const activeCategory = deps.c ? categories.find((x) => x.slug === deps.c) : undefined;
    const displayedProducts = activeCategory
      ? products.filter((p) => p.category_id === activeCategory.id)
      : products;
    return { activeCategory, displayedProducts };
  },
  head: ({ loaderData }) => {
    const cat = loaderData?.activeCategory;
    const displayed = loaderData?.displayedProducts ?? [];

    const title = cat
      ? `${cat.name} tricotés et crochetés à la main — Boutique ${SITE_NAME}`
      : `Boutique — Robes, jupes, chemises, sacs, bonnets & tricot main | ${SITE_NAME}`;

    const desc = cat
      ? truncateMeta(
          `${cat.description || `Découvrez notre collection ${cat.name} tricotée et crochetée à la main.`} Confection artisanale pour bébés, enfants et adultes à Abomey-Calavi & Cotonou, Bénin.`
        )
      : "Explorez nos créations tricotées et crochetées à la main : vêtements, habits, robes, jupes, chemises, tenues femme et homme, chapeaux, bonnets, chaussettes, sacs et layette bébé.";

    const keywords = cat
      ? `${cat.name} crochet fait main, ${cat.name} tricoté à la main, ${DEFAULT_KEYWORDS}`
      : DEFAULT_KEYWORDS;

    const canonical = cat
      ? buildCanonicalUrl(`/boutique?c=${encodeURIComponent(cat.slug)}`)
      : buildCanonicalUrl("/boutique");

    const ogImage = cat?.image_url
      ? toAbsoluteSeoImageUrl(cat.image_url)
      : DEFAULT_OG_IMAGE;

    const breadcrumbs = [
      { name: "Accueil", path: "/" },
      { name: "Boutique", path: "/boutique" },
      ...(cat ? [{ name: cat.name, path: `/boutique?c=${encodeURIComponent(cat.slug)}` }] : []),
    ];

    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { name: "keywords", content: keywords },
        { property: "og:url", content: canonical },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:image", content: ogImage },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: desc },
        { name: "twitter:image", content: ogImage },
      ],
      links: [{ rel: "canonical", href: canonical }],
      scripts: [
        {
          type: "application/ld+json",
          children: serializeJsonLd(buildBreadcrumbJsonLd(breadcrumbs)),
        },
        {
          type: "application/ld+json",
          children: serializeJsonLd(buildCollectionJsonLd(displayed, cat)),
        },
      ],
    };
  },
  component: Boutique,
});

function Boutique() {
  const { c } = Route.useSearch();
  const { data: cats } = useSuspenseQuery(categoriesQuery);
  const { data: products } = useSuspenseQuery(productsQuery);
  const { refetch: refetchProducts } = useQuery(productsQuery);
  const { refetch: refetchCats } = useQuery(categoriesQuery);

  useEffect(() => {
    refetchProducts();
    refetchCats();
  }, [refetchProducts, refetchCats]);

  const activeCategory = c ? cats.find((x) => x.slug === c) : undefined;
  const shown = c ? cats.filter((x) => x.slug === c) : cats;
  const uncategorized = products.filter((p) => !p.category_id || !cats.some((x) => x.id === p.category_id));

  return (
    <div className="mx-auto max-w-6xl px-4 pt-10 sm:px-6 sm:pt-14">
      {/* Bouton retour vers l'accueil et Fil d'Ariane */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-full border border-border bg-card/80 px-4 py-2 text-xs font-medium tracking-wide text-foreground backdrop-blur-sm transition-all hover:bg-cocoa hover:text-primary-foreground hover:border-cocoa shadow-sm group"
        >
          <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-1 text-primary group-hover:text-primary-foreground" />
          <span>Retour à l'accueil</span>
        </Link>

        <nav aria-label="Fil d'Ariane" className="hidden sm:block text-xs text-muted-foreground">
          <ol className="flex items-center gap-1.5">
            <li>
              <Link to="/" className="hover:text-foreground">Accueil</Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              {activeCategory ? (
                <Link to="/boutique" search={() => ({} as BoutiqueSearch)} className="hover:text-foreground">
                  Boutique
                </Link>
              ) : (
                <span className="text-foreground font-medium" aria-current="page">Boutique</span>
              )}
            </li>
            {activeCategory && (
              <>
                <li aria-hidden="true">/</li>
                <li className="text-foreground font-medium" aria-current="page">
                  {activeCategory.name}
                </li>
              </>
            )}
          </ol>
        </nav>
      </div>

      <div className="flex flex-col gap-2">
        <p className="eyebrow">La boutique officielle</p>
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-display">
          {activeCategory ? activeCategory.name : "Nos créations artisanales"}
        </h1>
        <p className="text-sm text-muted-foreground max-w-2xl mt-1">
          {activeCategory?.description ||
            "Vêtements, habits, robes, jupes, chemises, tenues femme et homme, chapeaux, bonnets, chaussettes et sacs tricotés et crochetés à la main pour bébés, enfants et adultes. Cliquez sur une pièce pour voir ses détails ou commander sur WhatsApp."}
        </p>
      </div>

      {/* Filtres par catégories */}
      <nav aria-label="Filtrer par catégorie" className="mt-8 flex flex-wrap gap-2">
        <Link
          to="/boutique"
          search={() => ({} as BoutiqueSearch)}
          aria-current={!c ? "page" : undefined}
          className={`rounded-full border px-4 py-2 text-xs sm:text-sm font-medium transition ${
            !c ? "bg-cocoa text-primary-foreground border-cocoa shadow-sm" : "border-border bg-card hover:bg-secondary/70 text-foreground"
          }`}
        >
          Toutes les pièces ({products.length})
        </Link>
        {cats.map((x) => {
          const count = products.filter((p) => p.category_id === x.id).length;
          return (
            <Link
              key={x.id}
              to="/boutique"
              search={{ c: x.slug }}
              aria-current={c === x.slug ? "page" : undefined}
              className={`rounded-full border px-4 py-2 text-xs sm:text-sm font-medium transition ${
                c === x.slug
                  ? "bg-cocoa text-primary-foreground border-cocoa shadow-sm"
                  : "border-border bg-card hover:bg-secondary/70 text-foreground"
              }`}
            >
              {x.name} <span className="opacity-70 text-[11px]">({count})</span>
            </Link>
          );
        })}
      </nav>

      {/* Liste des sections de catégories */}
      {shown.map((cat) => {
        const items = products.filter((p) => p.category_id === cat.id);
        const catImage = cat.image_url || items.find((p) => p.image_url)?.image_url;

        return (
          <section key={cat.id} aria-labelledby={`cat-heading-${cat.id}`} className="mt-14 sm:mt-16">
            <div className="flex items-center justify-between border-b border-border pb-3.5 gap-3">
              <div className="flex items-center gap-3 min-w-0">
                {catImage && (
                  <div className="h-11 w-11 sm:h-13 sm:w-13 shrink-0 rounded-xl overflow-hidden border border-border/80 shadow-xs bg-muted">
                    <img
                      src={catImage}
                      alt={`${cat.name} au crochet fait main — Crochet by Pati`}
                      width={52}
                      height={52}
                      className="h-full w-full object-cover"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                )}
                <div className="min-w-0">
                  <h2 id={`cat-heading-${cat.id}`} className="text-2xl sm:text-3xl font-display truncate">
                    {cat.name}
                  </h2>
                  {cat.description && (
                    <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{cat.description}</p>
                  )}
                </div>
              </div>
              <span className="text-xs font-semibold text-primary bg-primary/10 px-2.5 py-1 rounded-full border border-primary/20 shrink-0">
                {items.length} pièce{items.length > 1 ? "s" : ""}
              </span>
            </div>
            {items.length === 0 ? (
              <div className="py-12 text-center text-sm text-muted-foreground bg-secondary/20 rounded-2xl mt-6">
                <Sparkles className="h-6 w-6 text-primary mx-auto mb-2 opacity-60" aria-hidden="true" />
                <p>Bientôt de nouvelles créations disponibles dans cette catégorie.</p>
              </div>
            ) : (
              <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((p) => (
                  <ProductCard key={p.id} p={p} />
                ))}
              </div>
            )}
          </section>
        );
      })}

      {!c && uncategorized.length > 0 && (
        <section aria-labelledby="cat-heading-other" className="mt-16">
          <h2 id="cat-heading-other" className="border-b border-border pb-3 text-2xl sm:text-3xl font-display">
            Autres créations
          </h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {uncategorized.map((p) => (
              <ProductCard key={p.id} p={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
