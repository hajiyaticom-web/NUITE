import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { normalizeMoroccanPhone } from "./catalog";
import {
  addContactMessage,
  addSubscriber,
  createOrder,
  fetchOrderByToken,
  fetchOrderForTracking,
  fetchProductBySlug,
  fetchProducts,
  fetchSettings,
} from "./shop.server";

export const getProducts = createServerFn({ method: "GET" }).handler(() => fetchProducts());

export const getProduct = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ slug: z.string().min(1).max(120) }).parse(d))
  .handler(({ data }) => fetchProductBySlug(data.slug));

export const getSettings = createServerFn({ method: "GET" }).handler(() => fetchSettings());

const orderSchema = z.object({
  name: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(9).max(20),
  city: z.string().trim().min(2).max(80),
  address: z.string().trim().min(5).max(300),
  notes: z.string().trim().max(500),
  items: z
    .array(z.object({ variantId: z.string().uuid(), quantity: z.number().int().min(1).max(20) }))
    .min(1)
    .max(30),
});

export const placeOrder = createServerFn({ method: "POST" })
  .inputValidator((d) => orderSchema.parse(d))
  .handler(async ({ data }) => {
    const phone = normalizeMoroccanPhone(data.phone);
    if (!phone) {
      return { ok: false as const, error: "Merci d'indiquer un numéro de téléphone marocain valide." };
    }
    return createOrder({ ...data, phone });
  });

export const getOrderByToken = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ token: z.string().uuid() }).parse(d))
  .handler(({ data }) => fetchOrderByToken(data.token));

export const trackOrder = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z
      .object({ orderNumber: z.string().trim().min(4).max(30), phone: z.string().trim().min(9).max(20) })
      .parse(d),
  )
  .handler(async ({ data }) => {
    const phone = normalizeMoroccanPhone(data.phone);
    if (!phone) return null;
    return fetchOrderForTracking(data.orderNumber.toUpperCase(), phone);
  });

export const subscribeNewsletter = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ email: z.string().trim().toLowerCase().email().max(200) }).parse(d))
  .handler(async ({ data }) => ({ ok: await addSubscriber(data.email) }));

export const sendContactMessage = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z
      .object({
        name: z.string().trim().min(2).max(100),
        email: z.string().trim().email().max(200).or(z.literal("")),
        phone: z.string().trim().max(20),
        message: z.string().trim().min(5).max(2000),
      })
      .parse(d),
  )
  .handler(async ({ data }) => ({
    ok: await addContactMessage({
      name: data.name,
      email: data.email || null,
      phone: data.phone || null,
      message: data.message,
    }),
  }));

/** True when the signed-in caller holds the admin role. */
export const getIsAdmin = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (error) console.error("has_role failed", error);
    return data === true;
  });
