import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import type { OrderSummary, Product, StoreSettings } from "./catalog";

// Public catalogue reads go through the publishable key and the anon RLS policies.
function publicClient() {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("Backend is not configured");
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) {
          h.delete("Authorization");
        }
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}

const PRODUCT_SELECT =
  "id, slug, reference, name, description, details, price_mad, collection, is_new, is_best_seller, product_images(color, url, position), product_variants(id, color, size, stock)" as const;

type ProductRow = {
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
  product_images: { color: string; url: string; position: number }[];
  product_variants: { id: string; color: string; size: string; stock: number }[];
};

function toProduct(row: ProductRow): Product {
  const { product_images, product_variants, ...rest } = row;
  return {
    ...rest,
    images: [...product_images].sort((a, b) => a.position - b.position),
    variants: product_variants,
  };
}

export async function fetchProducts(): Promise<Product[]> {
  const { data, error } = await publicClient()
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("is_active", true)
    .order("reference");
  if (error) {
    console.error("fetchProducts failed", error);
    throw new Error("Catalogue unavailable");
  }
  return (data as ProductRow[]).map(toProduct);
}

export async function fetchProductBySlug(slug: string): Promise<Product | null> {
  const { data, error } = await publicClient()
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("is_active", true)
    .eq("slug", slug)
    .maybeSingle();
  if (error) {
    console.error("fetchProductBySlug failed", error);
    throw new Error("Catalogue unavailable");
  }
  return data ? toProduct(data as ProductRow) : null;
}

export async function fetchSettings(): Promise<StoreSettings> {
  const { data, error } = await publicClient()
    .from("store_settings")
    .select("whatsapp_number, shipping_fee_mad, contact_email, instagram_url")
    .eq("id", 1)
    .maybeSingle();
  if (error) console.error("fetchSettings failed", error);
  return (
    data ?? { whatsapp_number: null, shipping_fee_mad: 0, contact_email: null, instagram_url: null }
  );
}

export type PlaceOrderInput = {
  name: string;
  phone: string;
  city: string;
  address: string;
  notes: string;
  items: { variantId: string; quantity: number }[];
};

export type PlaceOrderResult =
  | { ok: true; orderNumber: string; token: string }
  | { ok: false; error: string };

export async function createOrder(input: PlaceOrderInput): Promise<PlaceOrderResult> {
  const { data, error } = await supabaseAdmin.rpc("place_order", {
    _customer_name: input.name,
    _phone: input.phone,
    _city: input.city,
    _address: input.address,
    _notes: input.notes,
    _items: input.items.map((i) => ({ variant_id: i.variantId, quantity: i.quantity })),
  });
  if (error) {
    const message = error.message ?? "";
    if (message.includes("OUT_OF_STOCK")) {
      const parts = message.split("|");
      const name = parts[1] ?? "Un article";
      return {
        ok: false,
        error: `${name} n'est plus disponible dans la quantité demandée. Merci d'ajuster votre panier.`,
      };
    }
    if (message.includes("VARIANT_NOT_FOUND")) {
      return { ok: false, error: "Un article de votre panier n'est plus proposé à la vente." };
    }
    console.error("place_order failed", error);
    return { ok: false, error: "La commande n'a pas pu être enregistrée. Merci de réessayer." };
  }
  const result = data as { order_number?: string; token?: string } | null;
  if (!result?.order_number || !result.token) {
    return { ok: false, error: "La commande n'a pas pu être enregistrée. Merci de réessayer." };
  }
  return { ok: true, orderNumber: result.order_number, token: result.token };
}

const ORDER_SELECT =
  "order_number, customer_name, phone, city, address, status, subtotal_mad, shipping_mad, total_mad, created_at, order_items(product_name, color, size, quantity, unit_price_mad)" as const;

type OrderRow = Omit<OrderSummary, "items"> & { order_items: OrderSummary["items"] };

function toOrder(row: OrderRow): OrderSummary {
  const { order_items, ...rest } = row;
  return { ...rest, items: order_items };
}

export async function fetchOrderByToken(token: string): Promise<OrderSummary | null> {
  const { data, error } = await supabaseAdmin
    .from("orders")
    .select(ORDER_SELECT)
    .eq("public_token", token)
    .maybeSingle();
  if (error) console.error("fetchOrderByToken failed", error);
  return data ? toOrder(data as OrderRow) : null;
}

export async function fetchOrderForTracking(
  orderNumber: string,
  phone: string,
): Promise<OrderSummary | null> {
  const { data, error } = await supabaseAdmin
    .from("orders")
    .select(ORDER_SELECT)
    .eq("order_number", orderNumber)
    .eq("phone", phone)
    .maybeSingle();
  if (error) console.error("fetchOrderForTracking failed", error);
  return data ? toOrder(data as OrderRow) : null;
}

export async function addSubscriber(email: string): Promise<boolean> {
  const { error } = await supabaseAdmin
    .from("newsletter_subscribers")
    .upsert({ email }, { onConflict: "email", ignoreDuplicates: true });
  if (error) console.error("addSubscriber failed", error);
  return !error;
}

export async function addContactMessage(input: {
  name: string;
  email: string | null;
  phone: string | null;
  message: string;
}): Promise<boolean> {
  const { error } = await supabaseAdmin.from("contact_messages").insert(input);
  if (error) console.error("addContactMessage failed", error);
  return !error;
}
