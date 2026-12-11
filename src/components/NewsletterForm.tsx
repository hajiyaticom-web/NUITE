import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { subscribeNewsletter } from "@/lib/shop.functions";

export function NewsletterForm() {
  const subscribe = useServerFn(subscribeNewsletter);
  const [email, setEmail] = useState("");
  const mutation = useMutation({ mutationFn: (value: string) => subscribe({ data: { email: value } }) });

  if (mutation.data?.ok) {
    return <p className="text-base">Merci. Votre inscription est bien enregistrée.</p>;
  }
  return (
    <form
      className="mx-auto flex w-full max-w-md flex-col gap-3 sm:flex-row"
      onSubmit={(e) => {
        e.preventDefault();
        mutation.mutate(email);
      }}
    >
      <label htmlFor="newsletter-email" className="sr-only">
        Adresse e-mail
      </label>
      <input
        id="newsletter-email"
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Votre adresse e-mail"
        className="field flex-1"
      />
      <button type="submit" disabled={mutation.isPending} className="btn-primary">
        S'inscrire
      </button>
      {(mutation.isError || mutation.data?.ok === false) && (
        <p role="alert" className="text-sm text-destructive sm:basis-full">
          L'inscription n'a pas abouti. Merci de vérifier votre adresse et de réessayer.
        </p>
      )}
    </form>
  );
}
