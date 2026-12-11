import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { settingsQuery } from "@/lib/queries";
import { Logo } from "./Logo";

export function SiteFooter() {
  const { data: settings } = useQuery(settingsQuery);
  return (
    <footer className="border-t border-border bg-secondary">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 md:grid-cols-4 md:px-8">
        <div>
          <Logo />
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-muted-foreground">
            Pyjamas pour femme, pensés au Maroc pour les soirées lentes et les matins doux.
          </p>
        </div>
        <nav aria-label="Service client" className="flex flex-col gap-3 text-sm">
          <p className="eyebrow mb-2">Service client</p>
          <Link to="/contact" className="hover:underline">Contact</Link>
          <Link to="/faq" className="hover:underline">Questions fréquentes</Link>
          <Link to="/suivi-commande" className="hover:underline">Suivre ma commande</Link>
          <Link to="/livraison-retours" className="hover:underline">Livraison & retours</Link>
        </nav>
        <nav aria-label="La maison" className="flex flex-col gap-3 text-sm">
          <p className="eyebrow mb-2">La maison</p>
          <Link to="/a-propos" className="hover:underline">À propos de NUITÉ</Link>
          <Link to="/collections" className="hover:underline">Collections</Link>
          <Link to="/confidentialite" className="hover:underline">Politique de confidentialité</Link>
          <Link to="/conditions" className="hover:underline">Conditions générales</Link>
        </nav>
        <div className="flex flex-col gap-3 text-sm">
          <p className="eyebrow mb-2">Nous écrire</p>
          {settings?.contact_email && (
            <a href={`mailto:${settings.contact_email}`} className="hover:underline">
              {settings.contact_email}
            </a>
          )}
          {settings?.whatsapp_number && <p>WhatsApp : {settings.whatsapp_number}</p>}
          {settings?.instagram_url && (
            <a href={settings.instagram_url} target="_blank" rel="noreferrer" className="hover:underline">
              Instagram
            </a>
          )}
          <Link to="/contact" className="hover:underline">Formulaire de contact</Link>
          <p className="text-muted-foreground">Livraison partout au Maroc · Paiement à la livraison</p>
        </div>
      </div>
      <p className="border-t border-border px-4 py-6 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} NUITÉ. Tous droits réservés.
      </p>
    </footer>
  );
}
