import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery, useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import hero from "@/assets/hero.jpg";
import { categoriesQuery, productsQuery } from "@/lib/queries";
import { ProductCard } from "@/components/ProductCard";
import { WhatsAppIcon } from "@/components/SiteChrome";
import { useWhatsApp } from "@/lib/whatsappContext";
import {
  DEFAULT_DESCRIPTION,
  DEFAULT_KEYWORDS,
  DEFAULT_OG_IMAGE,
  HOME_FAQS,
  SITE_NAME,
  buildBreadcrumbJsonLd,
  buildCanonicalUrl,
  buildFaqJsonLd,
  serializeJsonLd,
} from "@/lib/seo";
import { ArrowRight, ChevronDown, Sparkles } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => {
    const title = `${SITE_NAME} — Tricotage à la main & créations au crochet au Bénin`;
    const canonical = buildCanonicalUrl("/");
    return {
      meta: [
        { title },
        { name: "description", content: DEFAULT_DESCRIPTION },
        { name: "keywords", content: DEFAULT_KEYWORDS },
        { property: "og:url", content: canonical },
        { property: "og:title", content: title },
        { property: "og:description", content: DEFAULT_DESCRIPTION },
        { property: "og:image", content: DEFAULT_OG_IMAGE },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: DEFAULT_DESCRIPTION },
        { name: "twitter:image", content: DEFAULT_OG_IMAGE },
      ],
      links: [{ rel: "canonical", href: canonical }],
      scripts: [
        {
          type: "application/ld+json",
          children: serializeJsonLd(buildBreadcrumbJsonLd([{ name: "Accueil", path: "/" }])),
        },
        {
          type: "application/ld+json",
          children: serializeJsonLd(buildFaqJsonLd(HOME_FAQS)),
        },
      ],
    };
  },
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(categoriesQuery),
      context.queryClient.ensureQueryData(productsQuery),
    ]),
  component: Index,
});

function Index() {
  const { data: cats } = useSuspenseQuery(categoriesQuery);
  const { data: products } = useSuspenseQuery(productsQuery);
  const { refetch: refetchProducts } = useQuery(productsQuery);
  const { refetch: refetchCats } = useQuery(categoriesQuery);
  const { openForm } = useWhatsApp();

  // Forcer la synchronisation fraîche dès que le composant monte sur le client
  useEffect(() => {
    refetchProducts();
    refetchCats();
  }, [refetchProducts, refetchCats]);

  // Pièces en vedette : créations marquées en vedette
  const featuredOnly = products.filter((p) => p.featured);
  const displayFeatured = featuredOnly.length > 0 ? featuredOnly : products;
  const featuredIds = new Set(displayFeatured.map((p) => p.id));

  // Nouveautés complémentaires (toutes les autres créations sans doublons)
  const otherRecentProducts = products.filter((p) => !featuredIds.has(p.id));

  return (
    <>
      <section className="mx-auto grid max-w-6xl items-center gap-8 px-4 sm:px-5 pt-8 md:grid-cols-2 md:gap-10 md:pt-16 overflow-hidden">
        <div className="animate-fade-up">
          <h1 className="text-3xl sm:text-5xl md:text-6xl font-display leading-[1.12]">
            L'élégance <br />d'un fil, <span className="font-script text-primary text-4xl sm:text-6xl md:text-7xl block sm:inline">tissé pour vous</span>
          </h1>

          {/* Image hero pour Mobile */}
          <div className="relative my-6 block md:hidden overflow-hidden rounded-2xl shadow-soft">
            <img
              src={hero}
              alt="Robe au crochet fait main jaune et orange signée Crochet by Pati'DAGAN à Calavi, Bénin"
              width={1024}
              height={1024}
              loading="eager"
              fetchPriority="high"
              decoding="async"
              className="aspect-square w-full object-cover object-center"
            />
          </div>

          <p className="mt-5 max-w-md text-sm sm:text-base text-muted-foreground leading-relaxed">
            Tricotage à la main et crochet d'art pour bébés, enfants et adultes à Abomey-Calavi et Cotonou : robes, jupes, chemises, tenues femme et homme, sacs, bonnets, chapeaux et chaussettes confectionnés sur-mesure selon vos envies.
          </p>
          <div className="mt-6 flex flex-row items-center justify-center sm:justify-start gap-2 sm:gap-3.5 w-full max-w-md">
            <Link
              to="/boutique"
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1 sm:gap-2 rounded-full bg-cocoa py-2.5 px-2.5 sm:py-3 sm:px-6 text-[10.5px] sm:text-xs md:text-sm font-medium tracking-tight sm:tracking-wide text-primary-foreground shadow-sm transition hover:bg-primary active:scale-95 whitespace-nowrap text-center"
            >
              <span>Découvrir la boutique</span>
              <ArrowRight className="h-3 w-3 sm:h-3.5 sm:w-3.5 shrink-0" />
            </Link>
            <button
              type="button"
              onClick={() => openForm(null, "Je souhaite une commande de crochet personnalisée")}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1 sm:gap-2 rounded-full bg-cocoa py-2.5 px-2.5 sm:py-3 sm:px-6 text-[10.5px] sm:text-xs md:text-sm font-medium tracking-tight sm:tracking-wide text-primary-foreground shadow-sm transition hover:bg-primary active:scale-95 cursor-pointer whitespace-nowrap text-center"
            >
              <WhatsAppIcon className="h-3 w-3 sm:h-3.5 sm:w-3.5 shrink-0" />
              <span>Commande personnalisée</span>
            </button>
          </div>
        </div>
        {/* Image hero pour Desktop */}
        <div className="relative hidden md:block">
          <div className="absolute -inset-4 -z-10 rounded-[2rem] bg-accent/40 rotate-2 transition duration-500 hover:rotate-1" />
          <img
            src={hero}
            alt="Robe au crochet fait main jaune et orange signée Crochet by Pati'DAGAN à Calavi, Bénin"
            width={1024}
            height={1024}
            loading="eager"
            fetchPriority="high"
            decoding="async"
            className="aspect-square w-full rounded-[1.75rem] object-cover shadow-soft"
          />
        </div>
      </section>

      {/* Explorer par catégorie */}
      <section aria-labelledby="categories-heading" className="mx-auto mt-20 sm:mt-24 max-w-6xl px-5">
        <div className="text-center">
          <p className="eyebrow">Nos univers créatifs</p>
          <h2 id="categories-heading" className="mt-2 text-3xl sm:text-4xl md:text-5xl font-display">
            Explorer par catégorie
          </h2>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-3.5 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
          {cats.map((c, i) => {
            const count = products.filter((p) => p.category_id === c.id).length;
            const categoryImage =
              c.image_url ||
              products.find((p) => p.category_id === c.id && p.image_url)?.image_url ||
              ["/images/products/cardigan.webp", "/images/products/bonnet.webp", "/images/products/sac.webp", "/images/products/custom.webp"][i % 4];

            return (
              <Link
                key={c.id}
                to="/boutique"
                search={{ c: c.slug }}
                className="group relative flex flex-col justify-between overflow-hidden rounded-2xl sm:rounded-3xl border border-border bg-card shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-soft"
              >
                {/* Photo représentative de la catégorie */}
                <div className="relative aspect-4/3 sm:aspect-square w-full overflow-hidden bg-muted">
                  <img
                    src={categoryImage}
                    alt={`${c.name} au crochet fait main — Crochet by Pati`}
                    width={600}
                    height={600}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-108"
                    loading="lazy"
                    decoding="async"
                    onError={(e) => {
                      const target = e.currentTarget;
                      if (!target.src.includes("/images/products/sac.jpg")) {
                        target.src = "/images/products/sac.jpg";
                      }
                    }}
                  />
                  {/* Dégradé de contraste */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />

                  {/* Badge nombre de pièces */}
                  <div className="absolute top-2.5 right-2.5 sm:top-3 sm:right-3">
                    <span className="rounded-full bg-card/90 backdrop-blur-xs px-2 sm:px-2.5 py-0.5 sm:py-1 text-[10px] sm:text-[11px] font-semibold text-foreground shadow-xs border border-border/60">
                      {count} pièce{count > 1 ? "s" : ""}
                    </span>
                  </div>

                  {/* Numéro discret */}
                  <div className="absolute top-2.5 left-2.5 sm:top-3 sm:left-3">
                    <span className="rounded-full bg-black/40 backdrop-blur-xs px-2 py-0.5 text-[10px] font-mono text-white/90">
                      0{i + 1}
                    </span>
                  </div>

                  {/* Titre sur l'image */}
                  <div className="absolute bottom-2.5 left-2.5 right-2.5 sm:bottom-3 sm:left-3 sm:right-3 text-white">
                    <h3 className="font-display text-base sm:text-lg md:text-xl font-semibold leading-snug drop-shadow-sm">
                      {c.name}
                    </h3>
                  </div>
                </div>

                {/* Description et lien d'accès */}
                <div className="p-3 sm:p-4 bg-card flex flex-col justify-between flex-1 gap-1.5 sm:gap-2">
                  <p className="text-[11px] sm:text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                    {c.description || "Découvrez notre collection artisanale crochetée à la main."}
                  </p>
                  <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-primary group-hover:translate-x-1 transition duration-200 flex items-center gap-1 mt-auto">
                    <span>Explorer</span>
                    <span aria-hidden="true">→</span>
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Sélection coup de cœur (Pièces à l'honneur) */}
      {displayFeatured.length > 0 && (
        <section aria-labelledby="featured-heading" className="mx-auto mt-20 sm:mt-24 max-w-6xl px-5">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Sélection coup de cœur</p>
              <h2 id="featured-heading" className="mt-2 text-3xl sm:text-4xl md:text-5xl font-display">
                Pièces à l'honneur
              </h2>
            </div>
            <Link
              to="/boutique"
              className="text-xs sm:text-sm font-medium underline-offset-4 hover:underline hover:text-primary whitespace-nowrap"
            >
              Voir toute la boutique →
            </Link>
          </div>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {displayFeatured.map((p) => (
              <ProductCard key={p.id} p={p} />
            ))}
          </div>
        </section>
      )}

      {/* Dernières créations complémentaires */}
      {otherRecentProducts.length > 0 && (
        <section aria-labelledby="recent-heading" className="mx-auto mt-20 sm:mt-24 max-w-6xl px-5">
          <div className="flex items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                <p className="eyebrow">Nouveautés de l'atelier</p>
              </div>
              <h2 id="recent-heading" className="mt-2 text-3xl sm:text-4xl md:text-5xl font-display">
                Dernières créations
              </h2>
            </div>
            <Link
              to="/boutique"
              className="text-xs sm:text-sm font-medium underline-offset-4 hover:underline hover:text-primary whitespace-nowrap"
            >
              Toutes les pièces ({products.length}) →
            </Link>
          </div>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {otherRecentProducts.map((p) => (
              <ProductCard key={p.id} p={p} />
            ))}
          </div>
        </section>
      )}

      {/* Savoir-faire tricotage à la main : toutes les créations pour tous les âges */}
      <section aria-labelledby="savoir-faire-heading" className="mx-auto mt-20 sm:mt-24 max-w-6xl px-5">
        <div className="text-center max-w-2xl mx-auto">
          <p className="eyebrow">L'art du tricotage à la main</p>
          <h2 id="savoir-faire-heading" className="mt-2 text-3xl sm:text-4xl md:text-5xl font-display">
            Des créations pensées pour chaque âge et chaque style
          </h2>
          <p className="mt-3 text-xs sm:text-sm text-muted-foreground leading-relaxed">
            De la layette délicate aux tenues élégantes du quotidien, notre atelier maîtrise le tricot et le crochet fait main pour habiller toute la famille.
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-3">
          <article className="rounded-3xl border border-border/80 bg-card/70 p-6 shadow-xs">
            <p className="eyebrow">Femme & Homme</p>
            <h3 className="mt-2 font-display text-2xl text-foreground">Vêtements & habits uniques</h3>
            <p className="mt-2.5 text-xs sm:text-sm text-muted-foreground leading-relaxed">
              Robes élégantes, jupes fluides, chemises ajourées, cardigans et tenues complètes pour femme et homme, tricotés à la main dans un coton doux et respirant.
            </p>
          </article>

          <article className="rounded-3xl border border-border/80 bg-card/70 p-6 shadow-xs">
            <p className="eyebrow">Accessoires & Maroquinerie</p>
            <h3 className="mt-2 font-display text-2xl text-foreground">Chapeaux, bonnets, chaussettes & sacs</h3>
            <p className="mt-2.5 text-xs sm:text-sm text-muted-foreground leading-relaxed">
              Chapeaux de soleil, bonnets côtelés, chaussettes confortables, sacs à main et grands cabas artisanaux aux finitions soignées et durables.
            </p>
          </article>

          <article className="rounded-3xl border border-border/80 bg-card/70 p-6 shadow-xs">
            <p className="eyebrow">Bébés, Enfants & Adultes</p>
            <h3 className="mt-2 font-display text-2xl text-foreground">Layette & confections sur-mesure</h3>
            <p className="mt-2.5 text-xs sm:text-sm text-muted-foreground leading-relaxed">
              Chaussons, bonnets et ensembles tout doux pour bébés et enfants, ainsi que des créations adaptées aux mensurations exactes de chaque adulte.
            </p>
          </article>
        </div>
      </section>

      {/* Questions fréquentes (Savoir-faire, commandes & livraison) */}
      <section aria-labelledby="faq-heading" className="mx-auto mt-20 sm:mt-24 max-w-4xl px-5">
        <div className="text-center">
          <p className="eyebrow">Savoir-faire & accompagnement</p>
          <h2 id="faq-heading" className="mt-2 text-3xl sm:text-4xl md:text-5xl font-display">
            Questions fréquentes
          </h2>
        </div>
        <div className="mt-8 divide-y divide-border/80 rounded-3xl border border-border/80 bg-card/70 px-5 sm:px-8 shadow-xs">
          {HOME_FAQS.map((faq, idx) => (
            <details key={idx} className="group py-4 sm:py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left font-display text-lg sm:text-xl font-medium text-foreground transition hover:text-primary">
                <span>{faq.question}</span>
                <ChevronDown className="h-4 w-4 shrink-0 text-primary transition-transform duration-300 group-open:rotate-180" aria-hidden="true" />
              </summary>
              <p className="mt-3 pr-6 text-xs sm:text-sm leading-relaxed text-muted-foreground">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </section>

      {/* Appel à l'action commande sur-mesure */}
      <section aria-labelledby="custom-cta-heading" className="mx-auto mt-16 sm:mt-20 max-w-4xl px-5 text-center">
        <div className="rounded-3xl border border-border/70 bg-secondary/30 p-8 sm:p-12 shadow-sm">
          <p className="font-script text-3xl sm:text-4xl text-primary">Une idée particulière ?</p>
          <h2 id="custom-cta-heading" className="mt-2 text-3xl sm:text-4xl md:text-5xl font-display">
            Créons ensemble votre pièce unique
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-xs sm:text-sm text-muted-foreground leading-relaxed">
            Couleurs, mensurations, modèles inspirants : partagez vos envies directement avec Pati sur WhatsApp, nous confectionnons sur-mesure votre création idéale à Abomey-Calavi.
          </p>
          <button
            type="button"
            onClick={() => openForm(null, "Bonjour Pati, j'aimerais créer une pièce unique sur-mesure.")}
            className="btn-primary mt-7 cursor-pointer"
          >
            <WhatsAppIcon className="h-4 w-4" /> Discuter avec Pati
          </button>
        </div>
      </section>
    </>
  );
}
