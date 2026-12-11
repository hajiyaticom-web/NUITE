import { createFileRoute } from "@tanstack/react-router";
import { seo } from "@/lib/catalog";
import { TextPage } from "@/components/PageShell";

export const Route = createFileRoute("/faq")({
  head: () => ({ meta: seo("Questions fréquentes | NUITÉ", "Tailles, couleurs, paiement à la livraison et suivi de commande : les réponses de la maison NUITÉ.") }),
  component: Page,
});

function Page() {
  return <TextPage eyebrow="NUITÉ" title="Questions fréquentes" sections={[
  { heading: "Comment régler ma commande ?", body: ["Le paiement se fait en espèces à la livraison. Le paiement en ligne par carte sera proposé prochainement."] },
  { heading: "Quelles tailles et couleurs proposez-vous ?", body: ["Chaque pyjama existe en Beige, Bleu, Vert, Rose et Noir, du S au XXL. La disponibilité de chaque taille est indiquée sur la fiche du modèle."] },
  { heading: "Comment suivre ma commande ?", body: ["Rendez-vous sur la page Suivre ma commande avec votre numéro de commande et le téléphone utilisé lors de l’achat."] },
  { heading: "Comment vous joindre ?", body: ["Écrivez-nous depuis la page Contact : nous vous répondrons dans les meilleurs délais."] },
]} />;
}
