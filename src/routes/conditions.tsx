import { createFileRoute } from "@tanstack/react-router";
import { seo } from "@/lib/catalog";
import { TextPage } from "@/components/PageShell";

export const Route = createFileRoute("/conditions")({
  head: () => ({ meta: seo("Conditions générales | NUITÉ", "Les conditions générales de vente de la boutique en ligne NUITÉ.") }),
  component: Page,
});

function Page() {
  return <TextPage eyebrow="NUITÉ" title="Conditions générales" sections={[
  { heading: "Commandes", body: ["Toute commande passée sur le site est enregistrée avec un numéro unique, puis confirmée par téléphone par notre équipe avant expédition."] },
  { heading: "Prix", body: ["Les prix sont indiqués en dirhams marocains (DH). Les frais de livraison éventuels vous sont communiqués avant l’expédition."] },
  { heading: "Paiement", body: ["Le règlement s’effectue en espèces à la livraison."] },
  { heading: "Disponibilité", body: ["Les articles sont proposés dans la limite des stocks disponibles, par couleur et par taille."] },
]} />;
}
