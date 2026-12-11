import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { formatMAD, seo, statusLabel } from "@/lib/catalog";
import { trackOrder } from "@/lib/shop.functions";
import { PageHeader } from "@/components/PageShell";

export const Route = createFileRoute("/suivi-commande")({
  head: () => ({
    meta: seo("Suivre ma commande | NUITÉ", "Consultez l'état de votre commande NUITÉ avec son numéro et votre téléphone."),
  }),
  component: Tracking,
});

function Tracking() {
  const track = useServerFn(trackOrder);
  const [orderNumber, setOrderNumber] = useState("");
  const [phone, setPhone] = useState("");
  const mutation = useMutation({ mutationFn: () => track({ data: { orderNumber, phone } }) });

  return (
    <div>
      <PageHeader title="Suivre ma commande" intro="Indiquez votre numéro de commande et le téléphone utilisé lors de l'achat." />
      <div className="mx-auto max-w-md px-4 pb-24">
        <form
          className="space-y-5"
          onSubmit={(e) => {
            e.preventDefault();
            mutation.mutate();
          }}
        >
          <div>
            <label htmlFor="order-number" className="eyebrow mb-2 block">Numéro de commande</label>
            <input id="order-number" required placeholder="NU-000000-XXXXXX" value={orderNumber} onChange={(e) => setOrderNumber(e.target.value)} className="field" />
          </div>
          <div>
            <label htmlFor="track-phone" className="eyebrow mb-2 block">Téléphone</label>
            <input id="track-phone" type="tel" required placeholder="06 12 34 56 78" value={phone} onChange={(e) => setPhone(e.target.value)} className="field" />
          </div>
          <button type="submit" disabled={mutation.isPending} className="btn-primary w-full">
            Rechercher
          </button>
        </form>
        {mutation.isSuccess && !mutation.data && (
          <p role="alert" className="mt-8 text-center text-muted-foreground">
            Aucune commande ne correspond à ces informations.
          </p>
        )}
        {mutation.isError && (
          <p role="alert" className="mt-8 text-center text-destructive">
            La recherche n'a pas abouti. Merci de réessayer.
          </p>
        )}
        {mutation.data && (
          <div className="mt-8 bg-card p-6">
            <p className="eyebrow text-muted-foreground">Commande {mutation.data.order_number}</p>
            <p className="mt-2 font-serif text-3xl">{statusLabel(mutation.data.status)}</p>
            <p className="mt-3 text-sm text-muted-foreground">
              Passée le {new Date(mutation.data.created_at).toLocaleDateString("fr-FR")} · Total{" "}
              {formatMAD(mutation.data.total_mad)}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
