// Client-safe catalogue constants, types and pure shop rules (no server imports).

export const COLORS = ["beige", "blue", "green", "pink", "black"] as const;
export type ColorKey = (typeof COLORS)[number];

export const SIZES = ["S", "M", "L", "XL", "XXL"] as const;
export type SizeKey = (typeof SIZES)[number];

const COLOR_LABELS: Record<ColorKey, string> = {
  beige: "Beige",
  blue: "Bleu",
  green: "Vert",
  pink: "Rose",
  black: "Noir",
};

const COLOR_SWATCHES: Record<ColorKey, string> = {
  beige: "bg-swatch-beige",
  blue: "bg-swatch-blue",
  green: "bg-swatch-green",
  pink: "bg-swatch-pink",
  black: "bg-swatch-black",
};

export function isColor(value: string): value is ColorKey {
  return (COLORS as readonly string[]).includes(value);
}

export function colorLabel(color: string): string {
  return isColor(color) ? COLOR_LABELS[color] : color;
}

export function colorSwatch(color: string): string {
  return isColor(color) ? COLOR_SWATCHES[color] : "bg-muted";
}

export const COLLECTIONS = [
  {
    key: "satin",
    name: "Collection Satin",
    tagline: "L'éclat discret d'une matière fluide.",
  },
  {
    key: "soft-comfort",
    name: "Collection Soft Comfort",
    tagline: "La douceur, tout simplement.",
  },
  {
    key: "signature",
    name: "Pyjamas Signature",
    tagline: "Nos lignes intemporelles.",
  },
] as const;

export function collectionName(key: string): string {
  return COLLECTIONS.find((c) => c.key === key)?.name ?? key;
}

export const CITIES = [
  "Casablanca",
  "Rabat",
  "Salé",
  "Temara",
  "Marrakech",
  "Tanger",
  "Agadir",
  "Fès",
  "Meknès",
] as const;

export const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "En attente",
  confirmed: "Confirmée",
  processing: "En préparation",
  shipped: "Expédiée",
  delivered: "Livrée",
  cancelled: "Annulée",
};

export function statusLabel(status: string): string {
  return (ORDER_STATUSES as readonly string[]).includes(status)
    ? STATUS_LABELS[status as OrderStatus]
    : status;
}

export type ProductImage = { color: string; url: string; position: number };
export type ProductVariant = { id: string; color: string; size: string; stock: number };

export type Product = {
  id: string;
  slug: string;
  reference: string;
  name: string;
  description: string;
  details: string;
  price_mad: number;
  collection: string;
  is_new: boolean;
  is_best_seller: boolean;
  images: ProductImage[];
  variants: ProductVariant[];
};

export type StoreSettings = {
  whatsapp_number: string | null;
  shipping_fee_mad: number;
  contact_email: string | null;
  instagram_url: string | null;
};

export type OrderSummary = {
  order_number: string;
  customer_name: string;
  phone: string;
  city: string;
  address: string;
  status: string;
  subtotal_mad: number;
  shipping_mad: number;
  total_mad: number;
  created_at: string;
  items: {
    product_name: string;
    color: string;
    size: string;
    quantity: number;
    unit_price_mad: number;
  }[];
};

export function formatMAD(amount: number): string {
  const whole = Math.round(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return `${whole} DH`;
}

export function imagesForColor(product: Product, color: string): ProductImage[] {
  return product.images
    .filter((i) => i.color === color)
    .sort((a, b) => a.position - b.position);
}

export function primaryImage(product: Product, color?: string): string | undefined {
  const wanted = color ?? COLORS.find((c) => product.images.some((i) => i.color === c));
  return (wanted ? imagesForColor(product, wanted)[0]?.url : undefined) ?? product.images[0]?.url;
}

export function variantFor(product: Product, color: string, size: string): ProductVariant | undefined {
  return product.variants.find((v) => v.color === color && v.size === size);
}

/** A variant can be added only if it exists and the requested quantity is in stock. */
export function canAddToCart(variant: ProductVariant | undefined, quantity: number): boolean {
  return !!variant && Number.isInteger(quantity) && quantity >= 1 && variant.stock >= quantity;
}

export type CartLine = { price: number; quantity: number };

export function cartTotals(lines: CartLine[], shippingFee: number) {
  const subtotal = lines.reduce((sum, l) => sum + l.price * l.quantity, 0);
  return { subtotal, shipping: shippingFee, total: subtotal + shippingFee };
}

/** Accepts 06/07/05 XX XX XX XX, 2126…, +2126… and returns +212XXXXXXXXX, or null when invalid. */
export function normalizeMoroccanPhone(input: string): string | null {
  const digits = input.replace(/[^\d+]/g, "");
  let national: string;
  if (digits.startsWith("+212")) national = digits.slice(4);
  else if (digits.startsWith("00212")) national = digits.slice(5);
  else if (digits.startsWith("212")) national = digits.slice(3);
  else if (digits.startsWith("0")) national = digits.slice(1);
  else return null;
  if (national.startsWith("0")) national = national.slice(1);
  return /^[5-7]\d{8}$/.test(national) ? `+212${national}` : null;
}

export function whatsappLink(number: string, text: string): string {
  return `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
}

export function whatsappOrderMessage(order: OrderSummary): string {
  const lines = order.items.map(
    (i) => `• ${i.product_name} — ${colorLabel(i.color)} / ${i.size} × ${i.quantity}`,
  );
  return [
    "Bonjour NUITÉ, je confirme ma commande.",
    `Nom : ${order.customer_name}`,
    `Commande : ${order.order_number}`,
    ...lines,
    `Total : ${formatMAD(order.total_mad)} (paiement à la livraison)`,
  ].join("\n");
}

export function seo(title: string, description: string) {
  return [
    { title },
    { name: "description", content: description },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ];
}
