import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { seo } from "@/lib/catalog";
import { productsQuery } from "@/lib/queries";
import { ProductGrid } from "@/components/ProductCard";
import { PageHeader } from "@/components/PageShell";
import { RouteError, RouteNotFound } from "@/components/RouteStates";

export const Route = createFileRoute("/nouveautes")({
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQuery),
  head: () => ({
    meta: seo("Nouveautés | NUITÉ", "Les derniers pyjamas arrivés chez NUITÉ, à découvrir en cinq couleurs."),
  }),
  component: NewArrivals,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function NewArrivals() {
  const { data: products } = useSuspenseQuery(productsQuery);
  const fresh = products.filter((p) => p.is_new);
  return (
    <div>
      <PageHeader eyebrow="Nouveautés" title="Les dernières arrivées" />
      <div className="mx-auto max-w-7xl px-4 pb-24 md:px-8">
        {fresh.length > 0 ? (
          <ProductGrid products={fresh} />
        ) : (
          <p className="py-16 text-center text-muted-foreground">De nouveaux modèles arrivent bientôt.</p>
        )}
      </div>
    </div>
  );
}
