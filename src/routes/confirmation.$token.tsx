import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { colorLabel, formatMAD, whatsappLink, whatsappOrderMessage } from "@/lib/catalog";
import { orderByTokenQuery, settingsQuery } from "@/lib/queries";
import { PageHeader } from "@/components/PageShell";
import { RouteError, RouteNotFound } from "@/components/RouteStates";

export const Route = createFileRoute("/confirmation/$token")({
  loader: async ({ context, params }) => {
    if (!/^[0-9a-f-]{36}$/i.test(params.token)) throw notFound();
    const order = await context.queryClient.ensureQueryData(orderByTokenQuery(params.token));
    if (!order) throw notFound();
    return order;
  },
  head: () => ({
    meta: [
      { title: "Commande confirmée | NUITÉ" },
      { name: "description", content: "Votre commande NUITÉ est enregistrée." },
      { property: "og:title", content: "Commande confirmée | NUITÉ" },
      { property: "og:description", content: "Votre commande NUITÉ est enregistrée." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Confirmation,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function Confirmation() {
  const { token } = Route.useParams();
  const { data: order } = useSuspenseQuery(orderByTokenQuery(token));
  const { data: settings } = useQuery(settingsQuery);
  if (!order) return <RouteNotFound />;

  return (
    <div>
      <PageHeader
        eyebrow="Merci"
        title="Votre commande est enregistrée"
        intro={`Merci ${order.customer_name}. Nous vous contacterons au ${order.phone} pour confirmer la livraison.`}
      />
      <div className="mx-auto max-w-xl px-4 pb-24">
        <div className="bg-card p-6">
          <p className="eyebrow text-muted-foreground">Numéro de commande</p>
          <p className="mt-2 font-serif text-3xl" data-testid="order-number">
            {order.order_number}
          </p>
          <ul className="mt-6 space-y-3 border-y border-border py-5 text-sm">
            {order.items.map((i) => (
              <li key={`${i.product_name}-${i.color}-${i.size}`} className="flex justify-between gap-4">
                <span>
                  {i.product_name} × {i.quantity}
                  <span className="block text-muted-foreground">
                    {colorLabel(i.color)} · {i.size}
                  </span>
                </span>
                <span>{formatMAD(i.unit_price_mad * i.quantity)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-5 flex justify-between text-lg">
            <span>Total à régler à la livraison</span>
            <span>{formatMAD(order.total_mad)}</span>
          </p>
          <p className="mt-3 text-sm text-muted-foreground">
            {order.address}, {order.city}
          </p>
        </div>
        <div className="mt-8 grid gap-3">
          {settings?.whatsapp_number && (
            <a
              href={whatsappLink(settings.whatsapp_number, whatsappOrderMessage(order))}
              target="_blank"
              rel="noreferrer"
              className="btn-primary w-full"
            >
              Confirmer sur WhatsApp
            </a>
          )}
          <Link to="/suivi-commande" className="btn-outline w-full">
            Suivre ma commande
          </Link>
        </div>
      </div>
    </div>
  );
}
