import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Check, Minus, Plus } from "lucide-react";
import { toast } from "sonner";
import {
  COLORS,
  SIZES,
  canAddToCart,
  colorLabel,
  colorSwatch,
  primaryImage,
  variantFor,
  type Product,
} from "@/lib/catalog";
import { cart } from "@/lib/cart";
import { cn } from "@/lib/utils";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";

const SIZE_GUIDE = [
  { size: "S", fr: "36" },
  { size: "M", fr: "38" },
  { size: "L", fr: "40" },
  { size: "XL", fr: "42" },
  { size: "XXL", fr: "44" },
];

function SizeGuide() {
  return (
    <Dialog>
      <DialogTrigger className="text-sm underline underline-offset-4">Guide des tailles</DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="font-serif text-2xl font-normal">Guide des tailles</DialogTitle>
          <DialogDescription>
            Correspondances indicatives. Entre deux tailles, nous conseillons la plus grande pour un tombé ample.
          </DialogDescription>
        </DialogHeader>
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="eyebrow py-3">Taille</th>
              <th className="eyebrow py-3">Taille française</th>
            </tr>
          </thead>
          <tbody>
            {SIZE_GUIDE.map((row) => (
              <tr key={row.size} className="border-b border-border">
                <td className="py-3">{row.size}</td>
                <td className="py-3">{row.fr}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </DialogContent>
    </Dialog>
  );
}

export function ProductPurchase({
  product,
  color,
  onColorChange,
  onAdded,
}: {
  product: Product;
  color: string;
  onColorChange: (color: string) => void;
  onAdded?: () => void;
}) {
  const navigate = useNavigate();
  const [size, setSize] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);

  const variant = size ? variantFor(product, color, size) : undefined;
  const stock = variant?.stock ?? 0;
  const colorHasStock = SIZES.some((s) => (variantFor(product, color, s)?.stock ?? 0) > 0);
  const addable = canAddToCart(variant, quantity);

  function changeColor(next: string) {
    onColorChange(next);
    setQuantity(1);
    if (size && (variantFor(product, next, size)?.stock ?? 0) < 1) setSize(null);
  }

  function add(): boolean {
    if (!variant || !size || !canAddToCart(variant, quantity)) return false;
    cart.add({
      variantId: variant.id,
      productId: product.id,
      slug: product.slug,
      name: product.name,
      color,
      size,
      price: product.price_mad,
      image: primaryImage(product, color) ?? null,
      quantity,
      maxStock: variant.stock,
    });
    return true;
  }

  let status = "Sélectionnez une taille";
  if (!colorHasStock) status = "Épuisé dans cette couleur";
  else if (size && stock < 1) status = "Taille épuisée";
  else if (size && stock <= 3) status = `Plus que ${stock} en stock`;
  else if (size) status = "En stock";

  return (
    <div className="space-y-7">
      <fieldset>
        <legend className="eyebrow mb-3">
          Couleur : <span className="text-muted-foreground">{colorLabel(color)}</span>
        </legend>
        <div className="flex gap-3" role="radiogroup" aria-label="Couleur">
          {COLORS.map((c) => (
            <button
              key={c}
              type="button"
              role="radio"
              aria-checked={c === color}
              aria-label={colorLabel(c)}
              onClick={() => changeColor(c)}
              className={cn(
                "flex size-10 items-center justify-center rounded-full border transition-all",
                c === color ? "border-foreground" : "border-transparent hover:border-input",
              )}
            >
              <span className={cn("flex size-7 items-center justify-center rounded-full border border-border", colorSwatch(c))}>
                {c === color && (
                  <Check className={cn("size-3.5", c === "black" ? "text-primary-foreground" : "text-foreground")} />
                )}
              </span>
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <div className="mb-3 flex items-center justify-between">
          <legend className="eyebrow">Taille</legend>
          <SizeGuide />
        </div>
        <div className="grid grid-cols-5 gap-2" role="radiogroup" aria-label="Taille">
          {SIZES.map((s) => {
            const available = (variantFor(product, color, s)?.stock ?? 0) > 0;
            return (
              <button
                key={s}
                type="button"
                role="radio"
                aria-checked={s === size}
                aria-label={available ? `Taille ${s}` : `Taille ${s} épuisée`}
                disabled={!available}
                onClick={() => {
                  setSize(s);
                  setQuantity(1);
                }}
                className={cn(
                  "h-12 border text-sm transition-colors",
                  s === size
                    ? "border-foreground bg-foreground text-background"
                    : "border-input hover:border-foreground",
                  !available && "cursor-not-allowed border-border text-muted-foreground line-through opacity-50 hover:border-border",
                )}
              >
                {s}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="flex items-center justify-between gap-4">
        <div className="flex h-12 items-center border border-input">
          <button
            type="button"
            aria-label="Diminuer la quantité"
            disabled={quantity <= 1}
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="flex size-12 items-center justify-center disabled:opacity-30"
          >
            <Minus className="size-3.5" />
          </button>
          <span className="w-8 text-center text-sm" aria-live="polite" aria-label="Quantité">
            {quantity}
          </span>
          <button
            type="button"
            aria-label="Augmenter la quantité"
            disabled={!variant || quantity >= stock}
            onClick={() => setQuantity((q) => Math.min(stock, q + 1))}
            className="flex size-12 items-center justify-center disabled:opacity-30"
          >
            <Plus className="size-3.5" />
          </button>
        </div>
        <p className="text-sm text-muted-foreground" role="status" data-testid="stock-status">
          {status}
        </p>
      </div>

      <div className="grid gap-3">
        <button
          type="button"
          disabled={!addable}
          onClick={() => {
            if (add()) {
              toast.success(`${product.name} ajouté au panier`);
              onAdded?.();
            }
          }}
          className="btn-primary w-full"
        >
          Ajouter au panier
        </button>
        <button
          type="button"
          disabled={!addable}
          onClick={() => {
            if (add()) {
              onAdded?.();
              void navigate({ to: "/commande" });
            }
          }}
          className="btn-outline w-full"
        >
          Acheter maintenant
        </button>
      </div>
    </div>
  );
}
