import { useState } from "react";
import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { ORDER_STATUSES, colorLabel, formatMAD, statusLabel } from "@/lib/catalog";
import { getIsAdmin } from "@/lib/shop.functions";
import { Logo } from "@/components/Logo";

export const Route = createFileRoute("/admin")({
  beforeLoad: async ({ context }) => {
    if (!context.session) throw redirect({ to: "/connexion" });
    const isAdmin = await getIsAdmin().catch(() => false);
    return { isAdmin };
  },
  head: () => ({
    meta: [
      { title: "Administration | NUITÉ" },
      { name: "description", content: "Espace d'administration NUITÉ." },
      { property: "og:title", content: "Administration | NUITÉ" },
      { property: "og:description", content: "Espace d'administration NUITÉ." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Admin,
});

async function loadOrders() {
  const { data, error } = await supabase
    .from("orders")
    .select(
      "id, order_number, customer_name, phone, city, address, notes, status, total_mad, created_at, order_items(id, product_name, color, size, quantity, unit_price_mad)",
    )
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data;
}

function Admin() {
  const { isAdmin } = Route.useRouteContext();
  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <h1 className="text-3xl">Accès réservé</h1>
        <p className="mt-3 text-muted-foreground">Ce compte n'a pas les droits d'administration.</p>
        <Link to="/" className="btn-primary mt-8">
          Retour à la boutique
        </Link>
      </div>
    );
  }
  return <Orders />;
}

function Orders() {
  const queryClient = useQueryClient();
  const { data: orders, isPending, isError } = useQuery({ queryKey: ["admin-orders"], queryFn: loadOrders });
  const [term, setTerm] = useState("");
  const [status, setStatus] = useState("all");
  const update = useMutation({
    mutationFn: async (input: { id: string; status: string }) => {
      const { error } = await supabase.from("orders").update({ status: input.status }).eq("id", input.id);
      if (error) throw error;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["admin-orders"] });
      await queryClient.invalidateQueries({ queryKey: ["products"] });
      toast.success("Statut mis à jour");
    },
    onError: () => toast.error("Le statut n'a pas pu être modifié."),
  });

  const all = orders ?? [];
  const active = all.filter((o) => o.status !== "cancelled");
  const needle = term.trim().toLowerCase();
  const visible = all.filter(
    (o) =>
      (status === "all" || o.status === status) &&
      (!needle || `${o.order_number} ${o.customer_name} ${o.phone}`.toLowerCase().includes(needle)),
  );

  return (
    <div className="min-h-screen">
      <header className="flex items-center justify-between border-b border-border px-4 py-4 md:px-8">
        <Link to="/" aria-label="Retour à la boutique">
          <Logo />
        </Link>
        <p className="eyebrow">Administration</p>
      </header>
      <div className="mx-auto max-w-6xl px-4 py-10 md:px-8">
        <h1 className="text-4xl">Commandes</h1>
        <dl className="mt-8 grid gap-4 sm:grid-cols-3">
          {[
            ["Ventes totales", formatMAD(active.reduce((n, o) => n + o.total_mad, 0))],
            ["Commandes", String(all.length)],
            ["En attente", String(all.filter((o) => o.status === "pending").length)],
          ].map(([label, value]) => (
            <div key={label} className="bg-card p-5">
              <dt className="eyebrow text-muted-foreground">{label}</dt>
              <dd className="mt-2 font-serif text-3xl">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-8 grid gap-3 sm:grid-cols-[minmax(0,1fr)_14rem]">
          <input
            type="search"
            aria-label="Rechercher une commande"
            placeholder="Numéro, nom ou téléphone"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            className="field"
          />
          <select aria-label="Filtrer par statut" value={status} onChange={(e) => setStatus(e.target.value)} className="field">
            <option value="all">Tous les statuts</option>
            {ORDER_STATUSES.map((s) => (
              <option key={s} value={s}>
                {statusLabel(s)}
              </option>
            ))}
          </select>
        </div>
        {isPending && <p className="mt-10 text-muted-foreground">Chargement…</p>}
        {isError && <p className="mt-10 text-destructive">Les commandes n'ont pas pu être chargées.</p>}
        {!isPending && !isError && visible.length === 0 && (
          <p className="mt-10 text-muted-foreground">Aucune commande.</p>
        )}
        <ul className="mt-8 space-y-4">
          {visible.map((o) => (
            <li key={o.id} className="bg-card p-5">
              <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start">
                <div className="min-w-0">
                  <p className="font-serif text-2xl">{o.order_number}</p>
                  <p className="mt-1 text-sm">
                    {o.customer_name} · {o.phone}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {o.address}, {o.city} · {new Date(o.created_at).toLocaleDateString("fr-FR")}
                  </p>
                  {o.notes && <p className="mt-1 text-sm text-muted-foreground">Note : {o.notes}</p>}
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-lg">{formatMAD(o.total_mad)}</span>
                  <select
                    aria-label={`Statut de la commande ${o.order_number}`}
                    value={o.status}
                    disabled={update.isPending}
                    onChange={(e) => update.mutate({ id: o.id, status: e.target.value })}
                    className="field w-44"
                  >
                    {ORDER_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {statusLabel(s)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <ul className="mt-4 space-y-1 border-t border-border pt-4 text-sm">
                {o.order_items.map((i) => (
                  <li key={i.id} className="flex justify-between gap-4">
                    <span>
                      {i.product_name} — {colorLabel(i.color)} / {i.size} × {i.quantity}
                    </span>
                    <span>{formatMAD(i.unit_price_mad * i.quantity)}</span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
