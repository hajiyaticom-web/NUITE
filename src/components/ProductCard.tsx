import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { COLORS, colorLabel, colorSwatch, formatMAD, primaryImage, type Product } from "@/lib/catalog";
import { cn } from "@/lib/utils";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "./ui/dialog";
import { ProductPurchase } from "./ProductPurchase";

export function ProductCard({ product }: { product: Product }) {
  const [color, setColor] = useState<string>(
    COLORS.find((c) => product.images.some((i) => i.color === c)) ?? "beige",
  );
  const [open, setOpen] = useState(false);
  const image = primaryImage(product, color);

  return (
    <article className="group flex flex-col">
      <div className="relative overflow-hidden bg-muted">
        <Link to="/produit/$slug" params={{ slug: product.slug }} className="block aspect-[3/4]">
          {image && (
            <img
              src={image}
              alt={`${product.name} — ${colorLabel(color)}`}
              loading="lazy"
              width={1000}
              height={1333}
              className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
            />
          )}
        </Link>
        {product.is_new && (
          <span className="eyebrow absolute left-3 top-3 bg-background px-2.5 py-1.5">Nouveau</span>
        )}
      </div>
      <div className="mt-4 flex flex-1 flex-col items-center gap-2 text-center">
        <Link to="/produit/$slug" params={{ slug: product.slug }}>
          <h3 className="text-xl leading-tight md:text-2xl">{product.name}</h3>
        </Link>
        <p className="text-sm">{formatMAD(product.price_mad)}</p>
        <div className="flex gap-1" role="group" aria-label="Couleurs disponibles">
          {COLORS.map((c) => (
            <button
              key={c}
              type="button"
              aria-label={`Voir en ${colorLabel(c)}`}
              aria-pressed={c === color}
              onClick={() => setColor(c)}
              className={cn(
                "flex size-7 items-center justify-center rounded-full border",
                c === color ? "border-foreground" : "border-transparent",
              )}
            >
              <span className={cn("size-4 rounded-full border border-border", colorSwatch(c))} />
            </button>
          ))}
        </div>
        <div className="mt-2 grid w-full grid-cols-2 gap-2">
          <button type="button" onClick={() => setOpen(true)} className="btn-outline min-h-11 px-2">
            Aperçu rapide
          </button>
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label={`Ajouter ${product.name} au panier`}
            className="btn-primary min-h-11 px-2"
          >
            Ajouter
          </button>
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[92vh] max-w-3xl overflow-y-auto p-0">
          <div className="grid md:grid-cols-2">
            <div className="aspect-[3/4] bg-muted">
              {image && <img src={image} alt={`${product.name} — ${colorLabel(color)}`} className="size-full object-cover" />}
            </div>
            <div className="p-6 md:p-8">
              <DialogTitle className="font-serif text-3xl font-normal">{product.name}</DialogTitle>
              <p className="mt-2">{formatMAD(product.price_mad)}</p>
              <DialogDescription className="mb-6 mt-4 leading-relaxed">{product.description}</DialogDescription>
              <ProductPurchase product={product} color={color} onColorChange={setColor} onAdded={() => setOpen(false)} />
              <Link
                to="/produit/$slug"
                params={{ slug: product.slug }}
                className="mt-5 block text-center text-sm underline underline-offset-4"
              >
                Voir la fiche complète
              </Link>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </article>
  );
}

export function ProductGrid({ products }: { products: Product[] }) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-12 md:gap-x-6 lg:grid-cols-3">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}
