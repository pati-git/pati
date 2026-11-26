import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { Header, Footer, WhatsAppFloat } from "@/components/SiteChrome";
import { WhatsAppProvider } from "@/lib/whatsappContext";
import {
  DEFAULT_DESCRIPTION,
  DEFAULT_KEYWORDS,
  DEFAULT_OG_IMAGE,
  SITE_NAME,
  SITE_TAGLINE,
  THEME_COLOR,
  buildOrganizationJsonLd,
  buildWebSiteJsonLd,
  serializeJsonLd,
} from "@/lib/seo";

function NotFoundComponent() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-background px-4 py-16">
      <div className="max-w-md text-center">
        <p className="eyebrow">Erreur 404</p>
        <h1 className="mt-2 text-6xl font-display font-bold text-foreground">Page introuvable</h1>
        <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
          La création ou la page que vous recherchez n'existe plus ou a été déplacée. Découvrez nos dernières pièces au crochet fait main dans la boutique.
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link to="/" className="btn-primary">
            Retour à l'accueil
          </Link>
          <Link to="/boutique" className="btn-outline">
            Voir la boutique
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-background px-4 py-16">
      <div className="max-w-md text-center">
        <p className="eyebrow">Oups</p>
        <h1 className="mt-2 text-2xl font-display font-semibold tracking-tight text-foreground">
          Une erreur temporaire est survenue
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">
          La page n'a pas pu se charger correctement. Vous pouvez réessayer ou revenir à l'accueil.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="btn-primary cursor-pointer"
          >
            Réessayer
          </button>
          <a href="/" className="btn-outline">
            Retour à l'accueil
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "theme-color", content: THEME_COLOR },
      { title: `${SITE_NAME} — ${SITE_TAGLINE}` },
      { name: "description", content: DEFAULT_DESCRIPTION },
      { name: "keywords", content: DEFAULT_KEYWORDS },
      { name: "author", content: "Patricia Dagan — Crochet by Pati" },
      {
        name: "robots",
        content: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
      },
      { name: "geo.region", content: "BJ-AQ" },
      { name: "geo.placename", content: "Abomey-Calavi, Bénin" },
      { name: "geo.position", content: "6.4485;2.3557" },
      { name: "ICBM", content: "6.4485, 2.3557" },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: SITE_NAME },
      { property: "og:locale", content: "fr_BJ" },
      { property: "og:locale:alternate", content: "fr_FR" },
      { property: "og:title", content: `${SITE_NAME} — ${SITE_TAGLINE}` },
      { property: "og:description", content: DEFAULT_DESCRIPTION },
      { property: "og:image", content: DEFAULT_OG_IMAGE },
      { property: "og:image:width", content: "1024" },
      { property: "og:image:height", content: "1024" },
      {
        property: "og:image:alt",
        content: "Créations artisanales au crochet fait main par Crochet by Pati'DAGAN",
      },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: `${SITE_NAME} — ${SITE_TAGLINE}` },
      { name: "twitter:description", content: DEFAULT_DESCRIPTION },
      { name: "twitter:image", content: DEFAULT_OG_IMAGE },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", type: "image/png", href: "/favicon.png" },
      { rel: "icon", type: "image/jpeg", href: "/logo.jpg" },
      { rel: "apple-touch-icon", href: "/logo.jpg" },
      { rel: "manifest", href: "/site.webmanifest" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500;600&family=Great+Vibes&family=Jost:wght@300;400;500&display=swap",
      },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: serializeJsonLd(buildOrganizationJsonLd()),
      },
      {
        type: "application/ld+json",
        children: serializeJsonLd(buildWebSiteJsonLd()),
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="fr" className="overflow-x-hidden max-w-full w-full">
      <head>
        <HeadContent />
      </head>
      <body className="overflow-x-hidden max-w-full w-full">
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <WhatsAppProvider>
        <div className="min-h-screen flex flex-col w-full max-w-full overflow-x-hidden">
          <Header />
          <main className="flex-1 w-full max-w-full overflow-x-hidden">
            <Outlet />
          </main>
          <Footer />
          <WhatsAppFloat />
        </div>
      </WhatsAppProvider>
    </QueryClientProvider>
  );
}
