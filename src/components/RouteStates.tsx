import { Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";

export function RouteError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      <h1 className="text-3xl">Cette page ne s'est pas chargée</h1>
      <p className="mt-3 text-muted-foreground">Merci de réessayer dans un instant.</p>
      <button
        type="button"
        className="btn-primary mt-8"
        onClick={() => {
          void router.invalidate();
          reset();
        }}
      >
        Réessayer
      </button>
    </div>
  );
}

export function RouteNotFound() {
  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      <h1 className="text-3xl">Page introuvable</h1>
      <p className="mt-3 text-muted-foreground">Ce contenu n'existe pas ou n'est plus disponible.</p>
      <Link to="/boutique" className="btn-primary mt-8">
        Voir la boutique
      </Link>
    </div>
  );
}
