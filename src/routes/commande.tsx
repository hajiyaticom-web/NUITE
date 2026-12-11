import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CITIES, cartTotals, colorLabel, formatMAD, normalizeMoroccanPhone, seo } from "@/lib/catalog";
import { cart, useCart } from "@/lib/cart";
import { settingsQuery } from "@/lib/queries";
import { placeOrder } from "@/lib/shop.functions";
import { PageHeader } from "@/components/PageShell";

export const Route = createFileRoute("/commande")({
  head: () => ({ meta: [...seo("Commande | NUITÉ", "Finalisez votre commande NUITÉ, paiement à la livraison."), { name: "robots", content: "noindex" }] }),
  component: Checkout,
});

function Checkout() {
  const { items } = useCart();
  const { data: settings } = useQuery(settingsQuery);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const submit = useServerFn(placeOrder);
  const [form, setForm] = useState({ name: "", phone: "", city: "", address: "", notes: "" });
  const [error, setError] = useState<string | null>(null);
  const shippingFee = settings?.shipping_fee_mad ?? 0;
  const totals = cartTotals(items, shippingFee);

  const mutation = useMutation({
    mutationFn: () =>
      submit({
        data: { ...form, items: items.map((i) => ({ variantId: i.variantId, quantity: i.quantity })) },
      }),
    onSuccess: async (result) => {
      await queryClient.invalidateQueries({ queryKey: ["products"] });
      await queryClient.invalidateQueries({ queryKey: ["product"] });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      cart.clear();
      void navigate({ to: "/confirmation/$token", params: { token: result.token } });
    },
    onError: () => setError("La commande n'a pas pu être envoyée. Merci de vérifier vos informations."),
  });

  if (items.length === 0 && !mutation.isPending && !mutation.isSuccess) {
    return (
      <div className="pb-24 text-center">
        <PageHeader title="Commande" intro="Votre panier est vide." />
        <Link to="/boutique" className="btn-primary">
          Découvrir la boutique
        </Link>
      </div>
    );
  }

  const set = (key: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  return (
    <div>
      <PageHeader title="Finaliser ma commande" />
      <form
        className="mx-auto grid max-w-5xl gap-12 px-4 pb-24 md:grid-cols-[minmax(0,1fr)_22rem]"
        onSubmit={(e) => {
          e.preventDefault();
          setError(null);
          if (!normalizeMoroccanPhone(form.phone)) {
            setError("Merci d'indiquer un numéro de téléphone marocain valide (ex. 06 12 34 56 78).");
            return;
          }
          mutation.mutate();
        }}
      >
        <div className="space-y-5">
          <h2 className="text-2xl">Livraison</h2>
          <div>
            <label htmlFor="name" className="eyebrow mb-2 block">Nom complet</label>
            <input id="name" required minLength={2} maxLength={100} autoComplete="name" value={form.name} onChange={set("name")} className="field" />
          </div>
          <div>
            <label htmlFor="phone" className="eyebrow mb-2 block">Téléphone</label>
            <input id="phone" type="tel" inputMode="tel" required autoComplete="tel" placeholder="+212 6 12 34 56 78" value={form.phone} onChange={set("phone")} className="field" />
          </div>
          <div>
            <label htmlFor="city" className="eyebrow mb-2 block">Ville</label>
            <input id="city" list="cities" required minLength={2} maxLength={80} placeholder="Choisissez ou saisissez votre ville" value={form.city} onChange={set("city")} className="field" />
            <datalist id="cities">
              {CITIES.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </div>
          <div>
            <label htmlFor="address" className="eyebrow mb-2 block">Adresse de livraison complète</label>
            <textarea id="address" required minLength={5} maxLength={300} rows={3} autoComplete="street-address" value={form.address} onChange={set("address")} className="field" />
          </div>
          <div>
            <label htmlFor="notes" className="eyebrow mb-2 block">Instructions de livraison (facultatif)</label>
            <textarea id="notes" maxLength={500} rows={2} value={form.notes} onChange={set("notes")} className="field" />
          </div>

          <h2 className="pt-4 text-2xl">Paiement</h2>
          <label className="flex items-start gap-3 border border-foreground bg-card p-4">
            <input type="radio" name="payment" defaultChecked className="mt-1 accent-foreground" />
            <span>
              <span className="block">Paiement à la livraison</span>
              <span className="text-sm text-muted-foreground">Vous réglez en espèces à la réception.</span>
            </span>
          </label>
          <label className="flex items-start gap-3 border border-border p-4 opacity-60">
            <input type="radio" name="payment" disabled className="mt-1" />
            <span>
              <span className="block">Paiement en ligne par carte</span>
              <span className="text-sm text-muted-foreground">Bientôt disponible.</span>
            </span>
          </label>
        </div>

        <aside className="h-fit bg-card p-6">
          <h2 className="text-2xl">Récapitulatif</h2>
          <ul className="mt-5 space-y-4 border-b border-border pb-5">
            {items.map((i) => (
              <li key={i.variantId} className="flex justify-between gap-4 text-sm">
                <span className="min-w-0">
                  {i.name} × {i.quantity}
                  <span className="block text-muted-foreground">
                    {colorLabel(i.color)} · {i.size}
                  </span>
                </span>
                <span className="shrink-0">{formatMAD(i.price * i.quantity)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-5 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt>Sous-total</dt>
              <dd>{formatMAD(totals.subtotal)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt>Livraison</dt>
              <dd className="text-right">
                {shippingFee > 0 ? formatMAD(shippingFee) : "Confirmée par téléphone"}
              </dd>
            </div>
            <div className="flex justify-between border-t border-border pt-3 text-lg">
              <dt>Total</dt>
              <dd data-testid="checkout-total">{formatMAD(totals.total)}</dd>
            </div>
          </dl>
          {error && (
            <p role="alert" className="mt-4 text-sm text-destructive">
              {error}
            </p>
          )}
          <button type="submit" disabled={mutation.isPending} className="btn-primary mt-6 w-full">
            {mutation.isPending ? "Envoi en cours…" : "Confirmer la commande"}
          </button>
        </aside>
      </form>
    </div>
  );
}
