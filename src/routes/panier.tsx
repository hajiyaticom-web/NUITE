import { createFileRoute, Link } from "@tanstack/react-router";
import { Minus, Plus, X } from "lucide-react";
import { colorLabel, formatMAD, seo } from "@/lib/catalog";
import { cart, useCart } from "@/lib/cart";
import { PageHeader } from "@/components/PageShell";

export const Route = createFileRoute("/panier")({
  head: () => ({ meta: [...seo("Panier | NUITÉ", "Votre sélection de pyjamas NUITÉ."), { name: "robots", content: "noindex" }] }),
  component: CartPage,
});

function CartPage() {
  const { items, subtotal } = useCart();
  return (
    <div>
      <PageHeader title="Votre panier" />
      <div className="mx-auto max-w-3xl px-4 pb-24">
        {items.length === 0 ? (
          <div className="text-center">
            <p className="text-muted-foreground">Votre panier est vide.</p>
            <Link to="/boutique" className="btn-primary mt-8">
              Découvrir la boutique
            </Link>
          </div>
        ) : (
          <>
            <ul className="divide-y divide-border border-y border-border">
              {items.map((item) => (
                <li key={item.variantId} className="grid grid-cols-[5.5rem_minmax(0,1fr)_auto] gap-4 py-5">
                  <Link to="/produit/$slug" params={{ slug: item.slug }} className="aspect-[3/4] bg-muted">
                    {item.image && <img src={item.image} alt={item.name} className="size-full object-cover" />}
                  </Link>
                  <div className="min-w-0">
                    <h2 className="truncate text-xl">{item.name}</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {colorLabel(item.color)} · Taille {item.size}
                    </p>
                    <div className="mt-3 inline-flex h-10 items-center border border-input">
                      <button
                        type="button"
                        aria-label={`Diminuer la quantité de ${item.name}`}
                        disabled={item.quantity <= 1}
                        onClick={() => cart.setQuantity(item.variantId, item.quantity - 1)}
                        className="flex size-10 items-center justify-center disabled:opacity-30"
                      >
                        <Minus className="size-3.5" />
                      </button>
                      <span className="w-8 text-center text-sm">{item.quantity}</span>
                      <button
                        type="button"
                        aria-label={`Augmenter la quantité de ${item.name}`}
                        disabled={item.quantity >= item.maxStock}
                        onClick={() => cart.setQuantity(item.variantId, item.quantity + 1)}
                        className="flex size-10 items-center justify-center disabled:opacity-30"
                      >
                        <Plus className="size-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-col items-end justify-between">
                    <button type="button" aria-label={`Retirer ${item.name}`} onClick={() => cart.remove(item.variantId)} className="p-1">
                      <X className="size-4" />
                    </button>
                    <p className="text-sm">{formatMAD(item.price * item.quantity)}</p>
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-8 flex items-center justify-between text-lg">
              <span>Sous-total</span>
              <span data-testid="cart-subtotal">{formatMAD(subtotal)}</span>
            </div>
            <Link to="/commande" className="btn-primary mt-8 w-full">
              Passer la commande
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
