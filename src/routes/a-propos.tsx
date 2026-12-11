import { createFileRoute } from "@tanstack/react-router";
import { seo } from "@/lib/catalog";
import { TextPage } from "@/components/PageShell";

export const Route = createFileRoute("/a-propos")({
  head: () => ({ meta: seo("À propos de NUITÉ | NUITÉ", "NUITÉ, maison marocaine de pyjamas pour femme : élégance, féminité et confort au quotidien.") }),
  component: Page,
});

function Page() {
  return <TextPage eyebrow="NUITÉ" title="À propos de NUITÉ" sections={[
  { heading: "Une maison marocaine", body: ["NUITÉ crée des pyjamas pour femme, pensés au Maroc, avec une idée simple : le luxe peut être doux, sobre et accessible."] },
  { heading: "Notre regard", body: ["Des lignes épurées, cinq couleurs choisies et des coupes proposées du S au XXL. Chaque modèle est dessiné pour accompagner les soirées lentes et les matins tranquilles."] },
  { heading: "Notre promesse", body: ["Une commande simple, un paiement à la livraison et une équipe disponible pour vous conseiller."] },
]} />;
}
