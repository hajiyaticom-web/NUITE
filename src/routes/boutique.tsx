import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { z } from "zod";
import { COLLECTIONS, collectionName, seo } from "@/lib/catalog";
import { productsQuery } from "@/lib/queries";
import { ProductGrid } from "@/components/ProductCard";
import { PageHeader } from "@/components/PageShell";
import { RouteError, RouteNotFound } from "@/components/RouteStates";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/boutique")({
  validateSearch: z.object({ collection: z.string().optional(), q: z.string().optional() }),
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQuery),
  head: () => ({
    meta: seo(
      "Boutique — Tous les pyjamas | NUITÉ",
      "Tous les pyjamas NUITÉ pour femme, en cinq couleurs et du S au XXL. Prix en dirhams, paiement à la livraison.",
    ),
  }),
  component: Shop,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function Shop() {
  const { data: products } = useSuspenseQuery(productsQuery);
  const { collection, q } = Route.useSearch();
  const navigate = Route.useNavigate();
  const term = (q ?? "").trim().toLowerCase();
  const visible = products.filter(
    (p) =>
      (!collection || p.collection === collection) &&
      (!term || `${p.name} ${p.description} ${p.reference}`.toLowerCase().includes(term)),
  );
  const chip = "eyebrow border px-4 py-2.5 transition-colors";

  return (
    <div>
      <PageHeader
        eyebrow="Boutique"
        title={collection ? collectionName(collection) : "Tous les pyjamas"}
        intro="Chaque modèle existe en cinq couleurs, du S au XXL."
      />
      <div className="mx-auto max-w-7xl px-4 pb-24 md:px-8">
        <div className="mb-10 flex flex-col items-center gap-5">
          <label htmlFor="shop-search" className="sr-only">
            Rechercher un pyjama
          </label>
          <input
            id="shop-search"
            type="search"
            value={q ?? ""}
            onChange={(e) => {
              const value = e.target.value;
              void navigate({
                to: ".",
                search: (prev) => ({ ...prev, q: value || undefined }),
                replace: true,
              });
            }}
            placeholder="Rechercher un pyjama"
            className="field max-w-md"
          />
          <div className="flex flex-wrap justify-center gap-2">
            <Link
              to="/boutique"
              className={cn(chip, !collection ? "border-foreground bg-foreground text-background" : "border-input")}
            >
              Tout
            </Link>
            {COLLECTIONS.map((c) => (
              <Link
                key={c.key}
                to="/boutique"
                search={{ collection: c.key }}
                className={cn(
                  chip,
                  collection === c.key ? "border-foreground bg-foreground text-background" : "border-input",
                )}
              >
                {c.name}
              </Link>
            ))}
          </div>
        </div>
        {visible.length > 0 ? (
          <ProductGrid products={visible} />
        ) : (
          <p className="py-16 text-center text-muted-foreground">Aucun pyjama ne correspond à votre recherche.</p>
        )}
      </div>
    </div>
  );
}
