import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { seo } from "@/lib/catalog";
import { sendContactMessage } from "@/lib/shop.functions";
import { PageHeader } from "@/components/PageShell";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: seo("Contact | NUITÉ", "Une question sur un pyjama, une taille ou une commande ? Écrivez à la maison NUITÉ."),
  }),
  component: Contact,
});

function Contact() {
  const send = useServerFn(sendContactMessage);
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });
  const mutation = useMutation({ mutationFn: () => send({ data: form }) });
  const set = (key: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  return (
    <div>
      <PageHeader eyebrow="Contact" title="Écrivez-nous" intro="Une question sur un modèle, une taille ou une commande ?" />
      <div className="mx-auto max-w-md px-4 pb-24">
        {mutation.data?.ok ? (
          <p className="text-center text-lg">Merci, votre message nous est bien parvenu.</p>
        ) : (
          <form
            className="space-y-5"
            onSubmit={(e) => {
              e.preventDefault();
              mutation.mutate();
            }}
          >
            <div>
              <label htmlFor="c-name" className="eyebrow mb-2 block">Nom</label>
              <input id="c-name" required minLength={2} maxLength={100} value={form.name} onChange={set("name")} className="field" />
            </div>
            <div>
              <label htmlFor="c-email" className="eyebrow mb-2 block">E-mail (facultatif)</label>
              <input id="c-email" type="email" maxLength={200} value={form.email} onChange={set("email")} className="field" />
            </div>
            <div>
              <label htmlFor="c-phone" className="eyebrow mb-2 block">Téléphone (facultatif)</label>
              <input id="c-phone" type="tel" maxLength={20} value={form.phone} onChange={set("phone")} className="field" />
            </div>
            <div>
              <label htmlFor="c-message" className="eyebrow mb-2 block">Message</label>
              <textarea id="c-message" required minLength={5} maxLength={2000} rows={5} value={form.message} onChange={set("message")} className="field" />
            </div>
            {(mutation.isError || mutation.data?.ok === false) && (
              <p role="alert" className="text-sm text-destructive">
                Le message n'a pas pu être envoyé. Merci de réessayer.
              </p>
            )}
            <button type="submit" disabled={mutation.isPending} className="btn-primary w-full">
              Envoyer
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
