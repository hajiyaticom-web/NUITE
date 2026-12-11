import { useState } from "react";
import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { lovable } from "@/integrations/lovable-client";
import { PageHeader } from "@/components/PageShell";

export const Route = createFileRoute("/connexion")({
  validateSearch: (s: Record<string, unknown>): { error?: string; error_description?: string } => {
    const error = s["error"];
    const description = s["error_description"];
    return {
      ...(typeof error === "string" ? { error } : {}),
      ...(typeof description === "string" ? { error_description: description } : {}),
    };
  },
  head: () => ({
    meta: [
      { title: "Connexion | NUITÉ" },
      { name: "description", content: "Connectez-vous à votre compte NUITÉ." },
      { property: "og:title", content: "Connexion | NUITÉ" },
      { property: "og:description", content: "Connectez-vous à votre compte NUITÉ." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: SignIn,
});

function SignIn() {
  const router = useRouter();
  const search = Route.useSearch();
  const { data: session } = lovable.auth.useSession();
  const [failed, setFailed] = useState(false);
  const options = { callbackURL: "/", errorCallbackURL: "/connexion", locale: "fr" };
  const done = ({ error }: { error?: unknown }) => {
    if (error) setFailed(true);
    else void router.invalidate();
  };

  return (
    <div className="pb-24 text-center">
      <PageHeader title="Mon compte" />
      <div className="mx-auto max-w-sm px-4">
        {session ? (
          <>
            <p className="text-muted-foreground">
              Vous êtes connectée{session.user.name ? ` en tant que ${session.user.name}` : ""}.
            </p>
            <Link to="/boutique" className="btn-primary mt-8">
              Continuer mes achats
            </Link>
          </>
        ) : (
          <>
            {(search.error || failed) && (
              <p role="alert" className="mb-6 text-sm text-destructive">
                La connexion n'a pas abouti.
                {search.error_description ? ` ${search.error_description}` : " Merci de réessayer."}
              </p>
            )}
            <div className="grid gap-3">
              <button type="button" className="btn-primary w-full" onClick={() => void lovable.auth.signIn(options).then(done)}>
                Se connecter
              </button>
              <button type="button" className="btn-outline w-full" onClick={() => void lovable.auth.signUp(options).then(done)}>
                Créer un compte
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
