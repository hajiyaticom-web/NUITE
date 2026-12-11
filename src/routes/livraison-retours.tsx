import { createFileRoute } from "@tanstack/react-router";
import { seo } from "@/lib/catalog";
import { TextPage } from "@/components/PageShell";

export const Route = createFileRoute("/livraison-retours")({
  head: () => ({ meta: seo("Livraison & retours | NUITÉ", "Livraison partout au Maroc et paiement à la livraison : les modalités de la maison NUITÉ.") }),
  component: Page,
});

function Page() {
  return <TextPage eyebrow="NUITÉ" title="Livraison & retours" sections={[
  { heading: "Livraison", body: ["Nous livrons partout au Maroc. Après votre commande, notre équipe vous appelle pour confirmer l’adresse, le délai et les frais de livraison éventuels."] },
  { heading: "Paiement", body: ["Vous réglez en espèces à la réception de votre colis."] },
  { heading: "Retours et échanges", body: ["Pour toute demande d’échange ou de retour, contactez-nous depuis la page Contact en indiquant votre numéro de commande. Nous vous préciserons les modalités applicables."] },
]} />;
}
