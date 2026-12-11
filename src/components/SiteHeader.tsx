import { useState } from "react";
import { Link, useRouter } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Menu, Search, ShoppingBag, User } from "lucide-react";
import { toast } from "sonner";
import { lovable } from "@/integrations/lovable-client";
import { getIsAdmin } from "@/lib/shop.functions";
import { useCart } from "@/lib/cart";
import { Logo } from "./Logo";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "./ui/sheet";

const NAV = [
  { to: "/", label: "Accueil" },
  { to: "/boutique", label: "Boutique" },
  { to: "/nouveautes", label: "Nouveautés" },
  { to: "/collections", label: "Collections" },
  { to: "/a-propos", label: "À propos" },
] as const;

export function useIsAdmin() {
  const { data: session } = lovable.auth.useSession();
  const check = useServerFn(getIsAdmin);
  const userId = session?.user.id;
  const { data } = useQuery({
    queryKey: ["is-admin", userId],
    queryFn: () => check(),
    enabled: !!userId,
    staleTime: 60_000,
  });
  return data === true;
}

function AccountControl() {
  const router = useRouter();
  const { data: session } = lovable.auth.useSession();
  const isAdmin = useIsAdmin();

  if (!session) {
    return (
      <Link to="/connexion" aria-label="Se connecter" className="p-2 transition-opacity hover:opacity-60">
        <User className="size-5" strokeWidth={1.25} />
      </Link>
    );
  }
  const user = session.user;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger aria-label="Mon compte" className="p-2 transition-opacity hover:opacity-60">
        {user.image ? (
          <img src={user.image} alt="" className="size-6 rounded-full object-cover" />
        ) : (
          <User className="size-5" strokeWidth={1.75} />
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel className="truncate font-normal">
          {user.name ?? user.email ?? "Mon compte"}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {isAdmin && (
          <DropdownMenuItem asChild>
            <Link to="/admin">Administration</Link>
          </DropdownMenuItem>
        )}
        <DropdownMenuItem
          onSelect={() => {
            const { error } = lovable.auth.openAccount({ locale: "fr" });
            if (error) toast.error("La page du compte n'a pas pu s'ouvrir.");
          }}
        >
          Gérer mon compte
        </DropdownMenuItem>
        <DropdownMenuItem
          onSelect={() => {
            void lovable.auth.signOut({ callbackURL: "/" }).then(({ error }) => {
              if (error) toast.error("La déconnexion n'a pas abouti.");
              else void router.invalidate();
            });
          }}
        >
          Se déconnecter
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function SiteHeader() {
  const { count } = useCart();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-sm">
      <p className="eyebrow bg-primary px-4 py-2.5 text-center text-primary-foreground">
        Découvrez l'élégance du confort au quotidien.
      </p>
      <div className="mx-auto grid h-16 max-w-7xl grid-cols-[1fr_auto_1fr] items-center px-4 md:h-20 md:px-8">
        <div className="flex items-center">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger aria-label="Ouvrir le menu" className="-ml-2 p-2 lg:hidden">
              <Menu className="size-5" strokeWidth={1.25} />
            </SheetTrigger>
            <SheetContent side="left" className="w-[82vw] max-w-sm bg-background">
              <SheetTitle className="sr-only">Menu</SheetTitle>
              <nav className="mt-12 flex flex-col gap-6 px-2" aria-label="Navigation principale">
                {NAV.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setOpen(false)}
                    className="font-serif text-3xl"
                  >
                    {item.label}
                  </Link>
                ))}
                <Link to="/suivi-commande" onClick={() => setOpen(false)} className="eyebrow mt-6">
                  Suivre ma commande
                </Link>
                <Link to="/contact" onClick={() => setOpen(false)} className="eyebrow">
                  Contact
                </Link>
              </nav>
            </SheetContent>
          </Sheet>
          <nav className="hidden items-center gap-8 lg:flex" aria-label="Navigation principale">
            {NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                activeOptions={{ exact: item.to === "/" }}
                className="eyebrow border-b border-transparent pb-1 transition-colors hover:border-foreground data-[status=active]:border-foreground"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
        <Link to="/" aria-label="NUITÉ — Accueil" className="justify-self-center">
          <Logo className="text-2xl md:text-3xl" />
        </Link>
        <div className="flex items-center justify-end gap-1">
          <Link to="/boutique" aria-label="Rechercher" className="p-2 transition-opacity hover:opacity-60">
            <Search className="size-5" strokeWidth={1.25} />
          </Link>
          <AccountControl />
          <Link
            to="/panier"
            aria-label={`Panier (${count})`}
            className="relative p-2 transition-opacity hover:opacity-60"
          >
            <ShoppingBag className="size-5" strokeWidth={1.25} />
            {count > 0 && (
              <span className="absolute right-0 top-0 flex size-4 items-center justify-center rounded-full bg-primary text-[10px] font-normal text-primary-foreground">
                {count}
              </span>
            )}
          </Link>
        </div>
      </div>
    </header>
  );
}
