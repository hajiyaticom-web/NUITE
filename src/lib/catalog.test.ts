import { describe, expect, it } from "vitest";
import { canAddToCart, cartTotals, normalizeMoroccanPhone } from "@/lib/catalog";

describe("shop rules", () => {
  it("prevents adding unavailable variants to the cart", () => {
    expect(canAddToCart(undefined, 1)).toBe(false);
    expect(canAddToCart({ id: "v", color: "beige", size: "M", stock: 0 }, 1)).toBe(false);
    expect(canAddToCart({ id: "v", color: "beige", size: "M", stock: 2 }, 3)).toBe(false);
    expect(canAddToCart({ id: "v", color: "beige", size: "M", stock: 2 }, 2)).toBe(true);
  });

  it("calculates subtotal and total in MAD", () => {
    const totals = cartTotals(
      [
        { price: 449, quantity: 2 },
        { price: 379, quantity: 1 },
      ],
      30,
    );
    expect(totals).toEqual({ subtotal: 1277, shipping: 30, total: 1307 });
  });

  it("accepts Moroccan phone numbers and normalises them to +212", () => {
    expect(normalizeMoroccanPhone("06 12 34 56 78")).toBe("+212612345678");
    expect(normalizeMoroccanPhone("+212 712-345-678")).toBe("+212712345678");
    expect(normalizeMoroccanPhone("212612345678")).toBe("+212612345678");
    expect(normalizeMoroccanPhone("0612")).toBeNull();
    expect(normalizeMoroccanPhone("+33612345678")).toBeNull();
  });
});
