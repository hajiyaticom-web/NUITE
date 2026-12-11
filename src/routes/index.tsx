import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import heroAsset from "@/assets/hero.jpg.asset.json";
import storyAsset from "@/assets/story.jpg.asset.json";
import lifestyleAsset from "@/assets/lifestyle.jpg.asset.json";
import { COLLECTIONS, primaryImage, seo } from "@/lib/catalog";
import { productsQuery } from "@/lib/queries";
import { ProductGrid } from "@/components/ProductCard";
import { NewsletterForm } from "@/components/NewsletterForm";
import { RouteError, RouteNotFound } from "@/components/RouteStates";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQuery),
  head: () => ({
    meta: seo(
      "NUITÉ — Pyjamas de luxe pour femme au Maroc",
      "Pyjamas élégants pour femme : satin, douceur et lignes intemporelles. Livraison partout au Maroc, paiement à la livraison.",
    ),
  }),
  component: Index,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function Index() {
  const { data: products } = useSuspenseQuery(productsQuery);
  const bestSellers = products.filter((p) => p.is_best_seller).slice(0, 3);

  return (
    <div>
      <section className="relative isolate flex min-h-[78vh] items-end md:items-center">
        <img
          src={heroAsset.url}
          alt="Femme en pyjama de satin beige assise au bord d'un lit"
          fetchPriority="high"
          width={1536}
          height={1024}
          className="absolute inset-0 -z-10 size-full object-cover object-[70%_center]"
        />
        <div className="w-full bg-background/80 px-6 py-10 md:mx-auto md:max-w-7xl md:bg-transparent md:px-8 md:py-0">
          <div className="animate-fade-up max-w-md">
            <p className="eyebrow mb-5">Nouvelle collection</p>
            <h1 className="text-5xl uppercase leading-[1.05] tracking-wide md:text-7xl">L'art du slow living</h1>
            <p className="mt-5 text-lg">Là où le confort rencontre l'élégance intemporelle.</p>
            <Link to="/boutique" className="btn-primary mt-8">
              Découvrir la collection
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 md:px-8 md:py-28">
        <div className="mb-12 text-center">
          <p className="eyebrow mb-4 text-muted-foreground">Nos univers</p>
          <h2 className="text-4xl md:text-5xl">Les collections</h2>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {COLLECTIONS.map((c) => {
            const cover = products.find((p) => p.collection === c.key);
            const image = cover ? primaryImage(cover) : undefined;
            return (
              <Link key={c.key} to="/boutique" search={{ collection: c.key }} className="group relative block overflow-hidden bg-muted">
                <div className="aspect-[3/4]">
                  {image && (
                    <img
                      src={image}
                      alt={c.name}
                      loading="lazy"
                      width={1000}
                      height={1333}
                      className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    />
                  )}
                </div>
                <div className="absolute inset-x-4 bottom-4 bg-background/90 px-5 py-4 text-center">
                  <h3 className="text-2xl">{c.name}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{c.tagline}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="bg-card py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-4 md:px-8">
          <div className="mb-12 text-center">
            <p className="eyebrow mb-4 text-muted-foreground">Les préférés</p>
            <h2 className="text-4xl md:text-5xl">Meilleures ventes</h2>
          </div>
          <ProductGrid products={bestSellers} />
          <div className="mt-14 text-center">
            <Link to="/boutique" className="btn-outline">
              Voir toute la boutique
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-20 md:grid-cols-2 md:gap-20 md:px-8 md:py-28">
        <img
          src={storyAsset.url}
          alt="Femme en pyjama vert sauge lisant dans un fauteuil"
          loading="lazy"
          width={1152}
          height={1440}
          className="aspect-[4/5] w-full object-cover"
        />
        <div>
          <p className="eyebrow mb-5 text-muted-foreground">Notre histoire</p>
          <h2 className="text-4xl leading-tight md:text-5xl">Plus qu'un pyjama. Un sentiment d'élégance.</h2>
          <p className="mt-6 leading-relaxed text-muted-foreground">
            NUITÉ est née au Maroc d'une idée simple : les moments que l'on s'accorde à soi méritent autant de soin
            que ceux que l'on offre aux autres. Des lignes sobres, cinq couleurs choisies, et le plaisir de ralentir.
          </p>
          <Link to="/a-propos" className="btn-outline mt-8">
            Découvrir la maison
          </Link>
        </div>
      </section>

      <section className="relative isolate">
        <img
          src={lifestyleAsset.url}
          alt="Femme en pyjama rose près d'une fenêtre, une tasse à la main"
          loading="lazy"
          width={1536}
          height={1024}
          className="aspect-[4/5] w-full object-cover md:aspect-[21/9]"
        />
      </section>

      <section className="bg-secondary px-4 py-20 text-center md:py-24">
        <p className="eyebrow mb-4 text-muted-foreground">La lettre NUITÉ</p>
        <h2 className="mx-auto mb-8 max-w-xl text-4xl leading-tight md:text-5xl">
          Soyez la première à découvrir de belles choses.
        </h2>
        <NewsletterForm />
      </section>
    </div>
  );
}
