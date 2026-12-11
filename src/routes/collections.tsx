import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { COLLECTIONS, primaryImage, seo } from "@/lib/catalog";
import { productsQuery } from "@/lib/queries";
import { PageHeader } from "@/components/PageShell";
import { RouteError, RouteNotFound } from "@/components/RouteStates";

export const Route = createFileRoute("/collections")({
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQuery),
  head: () => ({
    meta: seo(
      "Collections | NUITÉ",
      "Satin, Soft Comfort et Pyjamas Signature : les trois collections de la maison NUITÉ.",
    ),
  }),
  component: Collections,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function Collections() {
  const { data: products } = useSuspenseQuery(productsQuery);
  return (
    <div>
      <PageHeader eyebrow="Collections" title="Trois univers, une même douceur" />
      <div className="mx-auto grid max-w-7xl gap-8 px-4 pb-24 md:grid-cols-3 md:px-8">
        {COLLECTIONS.map((c) => {
          const cover = products.filter((p) => p.collection === c.key).at(-1);
          const image = cover ? primaryImage(cover, "pink") : undefined;
          return (
            <Link key={c.key} to="/boutique" search={{ collection: c.key }} className="group block text-center">
              <div className="aspect-[3/4] overflow-hidden bg-muted">
                {image && (
                  <img
                    src={image}
                    alt={c.name}
                    width={1000}
                    height={1333}
                    className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                )}
              </div>
              <h2 className="mt-5 text-3xl">{c.name}</h2>
              <p className="mt-2 text-muted-foreground">{c.tagline}</p>
              <span className="eyebrow mt-4 inline-block border-b border-foreground pb-1">Découvrir</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
