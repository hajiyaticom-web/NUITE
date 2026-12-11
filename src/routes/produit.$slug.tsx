import { useState, type MouseEvent } from "react";
import { createFileRoute, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { COLORS, collectionName, colorLabel, formatMAD, imagesForColor, seo } from "@/lib/catalog";
import { productQuery, productsQuery } from "@/lib/queries";
import { ProductGrid } from "@/components/ProductCard";
import { ProductPurchase } from "@/components/ProductPurchase";
import { RouteError, RouteNotFound } from "@/components/RouteStates";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/produit/$slug")({
  loader: async ({ context, params }) => {
    const [product] = await Promise.all([
      context.queryClient.ensureQueryData(productQuery(params.slug)),
      context.queryClient.ensureQueryData(productsQuery),
    ]);
    if (!product) throw notFound();
    return product;
  },
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [{ title: "Pyjama | NUITÉ" }, { name: "robots", content: "noindex" }] };
    return {
      meta: seo(`${loaderData.name} — ${formatMAD(loaderData.price_mad)} | NUITÉ`, loaderData.description),
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Product",
            name: loaderData.name,
            sku: loaderData.reference,
            description: loaderData.description,
            brand: { "@type": "Brand", name: "NUITÉ" },
            offers: {
              "@type": "Offer",
              priceCurrency: "MAD",
              price: loaderData.price_mad,
              availability: loaderData.variants.some((v) => v.stock > 0)
                ? "https://schema.org/InStock"
                : "https://schema.org/OutOfStock",
            },
          }),
        },
      ],
    };
  },
  component: ProductPage,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function ProductPage() {
  const { slug } = Route.useParams();
  const { data: product } = useSuspenseQuery(productQuery(slug));
  const { data: products } = useSuspenseQuery(productsQuery);
  const [color, setColor] = useState<string>(COLORS[0]);
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);

  if (!product) return <RouteNotFound />;

  const images = imagesForColor(product, color);
  const current = images[index] ?? images[0];
  const related = [
    ...products.filter((p) => p.id !== product.id && p.collection === product.collection),
    ...products.filter((p) => p.id !== product.id && p.collection !== product.collection),
  ].slice(0, 3);

  function onMove(e: MouseEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:px-8 md:py-14">
      <div className="grid gap-10 md:grid-cols-2 md:gap-16">
        <div>
          <div
            className="aspect-[3/4] cursor-zoom-in overflow-hidden bg-muted"
            onMouseMove={onMove}
            onMouseLeave={() => setZoom(null)}
          >
            {current ? (
              <img
                src={current.url}
                alt={`${product.name} — ${colorLabel(color)}`}
                fetchPriority="high"
                width={1000}
                height={1333}
                style={zoom ? { transformOrigin: `${zoom.x}% ${zoom.y}%`, transform: "scale(1.9)" } : undefined}
                className="size-full object-cover transition-transform duration-200 ease-out"
              />
            ) : (
              <p className="flex size-full items-center justify-center text-sm text-muted-foreground">
                Photo à venir pour cette couleur
              </p>
            )}
          </div>
          {images.length > 1 && (
            <div className="mt-3 grid grid-cols-5 gap-2">
              {images.map((img, i) => (
                <button
                  key={img.url}
                  type="button"
                  aria-label={`Photo ${i + 1}`}
                  onClick={() => setIndex(i)}
                  className={cn("aspect-[3/4] overflow-hidden border", i === index ? "border-foreground" : "border-transparent")}
                >
                  <img src={img.url} alt="" loading="lazy" className="size-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="md:sticky md:top-36 md:self-start">
          <p className="eyebrow text-muted-foreground">{collectionName(product.collection)}</p>
          <h1 className="mt-3 text-4xl leading-tight md:text-5xl">{product.name}</h1>
          <p className="mt-3 text-xl">{formatMAD(product.price_mad)}</p>
          <p className="mb-8 mt-5 leading-relaxed text-muted-foreground">{product.description}</p>
          <ProductPurchase
            product={product}
            color={color}
            onColorChange={(c) => {
              setColor(c);
              setIndex(0);
            }}
          />
          <p className="mt-5 text-xs text-muted-foreground">Référence : {product.reference}</p>

          <div className="mt-8 border-t border-border">
            <details className="border-b border-border py-4" open>
              <summary className="eyebrow cursor-pointer">Détails du produit</summary>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {product.details || "Ensemble deux pièces. Disponible en cinq couleurs, du S au XXL."}
              </p>
            </details>
            <details className="border-b border-border py-4">
              <summary className="eyebrow cursor-pointer">Matière & entretien</summary>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                La composition et les conseils d'entretien figurent sur l'étiquette de chaque pièce. Pour toute
                question avant achat, écrivez-nous depuis la page Contact.
              </p>
            </details>
            <details className="border-b border-border py-4">
              <summary className="eyebrow cursor-pointer">Livraison</summary>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Livraison partout au Maroc. Vous réglez en espèces à la réception de votre commande.
              </p>
            </details>
            <details className="border-b border-border py-4">
              <summary className="eyebrow cursor-pointer">Avis clientes</summary>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Ce modèle n'a pas encore reçu d'avis.
              </p>
            </details>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-24">
          <h2 className="mb-10 text-center text-4xl">Vous aimerez aussi</h2>
          <ProductGrid products={related} />
        </section>
      )}
    </div>
  );
}
