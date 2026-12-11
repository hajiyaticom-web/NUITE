import { createFileRoute } from "@tanstack/react-router";
import { seo } from "@/lib/catalog";
import { TextPage } from "@/components/PageShell";

export const Route = createFileRoute("/confidentialite")({
  head: () => ({ meta: seo("Politique de confidentialité | NUITÉ", "Les données collectées par NUITÉ lors d’une commande et l’usage qui en est fait.") }),
  component: Page,
});

function Page() {
  return <TextPage eyebrow="NUITÉ" title="Politique de confidentialité" sections={[
  { heading: "Données collectées", body: ["Lors d’une commande, nous recueillons votre nom, votre numéro de téléphone, votre ville, votre adresse de livraison et vos éventuelles instructions. L’inscription à la lettre NUITÉ enregistre votre adresse e-mail."] },
  { heading: "Utilisation", body: ["Ces informations servent uniquement à préparer, confirmer et livrer votre commande, à répondre à vos messages et, si vous l’avez demandé, à vous envoyer nos nouveautés."] },
  { heading: "Vos droits", body: ["Vous pouvez demander l’accès, la rectification ou la suppression de vos données en nous écrivant depuis la page Contact."] },
]} />;
}
