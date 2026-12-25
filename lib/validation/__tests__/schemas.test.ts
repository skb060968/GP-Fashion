import { describe, it, expect } from "vitest";
import * as fc from "fast-check";
import {
  createOrderSchema,
  addressSchema,
  updateStatusSchema,
  formatZodErrors,
  tailorSchema,
} from "../schemas";

import { ORDER_STATUSES } from "@/lib/orders/transitions";

const ORDER_STATUS_VALUES = ORDER_STATUSES;

const VALID_SIZES = ["S", "M", "L", "XL", "XXL", "XXXL", "2-3Y", "7-8Y", "13-14Y", "ONE SIZE"] as const;
const VALID_PAYMENT_METHODS = ["UPI_MANUAL", "COD", "RAZORPAY"] as const;

const digitArb = fc.integer({ min: 0, max: 9 }).map(String);

const validPhoneArb = fc
  .tuple(
    fc.constantFrom(6, 7, 8, 9),
    fc.array(fc.integer({ min: 0, max: 9 }), { minLength: 9, maxLength: 9 })
  )
  .map(([first, rest]) => String(first) + rest.join(""));

const validPincodeArb = fc
  .array(fc.integer({ min: 0, max: 9 }), { minLength: 6, maxLength: 6 })
  .map((digits) => digits.join(""));

const nonEmptyStringArb = (minLen: number, maxLen: number) =>
  fc.string({ minLength: minLen, maxLength: maxLen }).filter((s) => s.trim().length >= minLen);

const validAddressArb = fc.record({
  fullName: nonEmptyStringArb(2, 100),
  phone: validPhoneArb,

  email: fc.constantFrom("test@example.com", "user@domain.co", "hello@shop.in"),
  addressLine1: nonEmptyStringArb(5, 200),
  addressLine2: fc.constantFrom("", "Apt 4B", "Floor 2"),
  city: nonEmptyStringArb(1, 50),
  state: nonEmptyStringArb(1, 50),
  pincode: validPincodeArb,
});

const validOrderItemArb = fc.record({
  slug: nonEmptyStringArb(1, 50),
  name: nonEmptyStringArb(1, 100),
  size: fc.constantFrom(...VALID_SIZES),
  price: fc.integer({ min: 1, max: 1000000 }),
  quantity: fc.integer({ min: 1, max: 10 }),
  coverThumbnail: nonEmptyStringArb(1, 200),
});

const validOrderPayloadArb = fc.record({
  items: fc.array(validOrderItemArb, { minLength: 1, maxLength: 5 }),
  address: validAddressArb,
  amount: fc.integer({ min: 1, max: 10000000 }),
  paymentMethod: fc.constantFrom(...VALID_PAYMENT_METHODS),
});

describe("Validation Schemas - Property Tests", () => {

  describe("Property 1: Order payload validation accepts valid and rejects invalid", () => {

    it("accepts any valid order payload", () => {
      fc.assert(
        fc.property(validOrderPayloadArb, (payload) => {
          const result = createOrderSchema.safeParse(payload);
          expect(result.success).toBe(true);
        }),
        { numRuns: 100 }
      );
    });

    it("rejects payloads with empty items array", () => {
      fc.assert(
        fc.property(validAddressArb, fc.constantFrom(...VALID_PAYMENT_METHODS), (address, pm) => {
          const payload = {
            items: [],
            address,
            amount: 100,
            paymentMethod: pm,
          };
          const result = createOrderSchema.safeParse(payload);
          expect(result.success).toBe(false);
          if (!result.success) {
            const errors = formatZodErrors(result.error);
            expect(Object.keys(errors).length).toBeGreaterThan(0);
          }
        }),
        { numRuns: 100 }
      );
    });

    it("rejects payloads with non-positive amount", () => {
      fc.assert(
        fc.property(
          fc.array(validOrderItemArb, { minLength: 1, maxLength: 3 }),
          validAddressArb,
          fc.constantFrom(...VALID_PAYMENT_METHODS),
          fc.integer({ min: -1000000, max: 0 }),
          (items, address, pm, amount) => {
            const payload = { items, address, amount, paymentMethod: pm };
            const result = createOrderSchema.safeParse(payload);
            expect(result.success).toBe(false);
          }
        ),
        { numRuns: 100 }
      );
    });

    it("rejects payloads with invalid paymentMethod", () => {
      fc.assert(
        fc.property(
          fc.array(validOrderItemArb, { minLength: 1, maxLength: 3 }),
          validAddressArb,
          fc.string().filter((s) => !VALID_PAYMENT_METHODS.includes(s as any)),
          fc.integer({ min: 1, max: 10000000 }),
          (items, address, pm, amount) => {
            const payload = { items, address, amount, paymentMethod: pm };
            const result = createOrderSchema.safeParse(payload);
            expect(result.success).toBe(false);
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  describe("Property 2: Phone number validation matches Indian mobile pattern", () => {

    const phoneRegex = /^[6-9]\d{9}$/;

    it("accepts valid 10-digit Indian mobile numbers starting with 6-9", () => {
      fc.assert(
        fc.property(validPhoneArb, (phone) => {
          expect(phoneRegex.test(phone)).toBe(true);
          const result = addressSchema.shape.phone.safeParse(phone);
          expect(result.success).toBe(true);
        }),
        { numRuns: 100 }
      );
    });

    it("rejects strings that don't match the Indian mobile pattern", () => {
      const invalidPhoneArb = fc.oneof(

        fc
          .array(fc.integer({ min: 0, max: 9 }), { minLength: 1, maxLength: 9 })
          .map((d) => d.join("")),

        fc
          .array(fc.integer({ min: 0, max: 9 }), { minLength: 11, maxLength: 15 })
          .map((d) => d.join("")),

        fc
          .tuple(
            fc.constantFrom(0, 1, 2, 3, 4, 5),
            fc.array(fc.integer({ min: 0, max: 9 }), { minLength: 9, maxLength: 9 })
          )
          .map(([f, r]) => String(f) + r.join("")),

        fc.string({ minLength: 1, maxLength: 15 }).filter((s) => /[^0-9]/.test(s))
      );

      fc.assert(
        fc.property(invalidPhoneArb, (phone) => {
          const result = addressSchema.shape.phone.safeParse(phone);
          expect(result.success).toBe(false);
        }),
        { numRuns: 100 }
      );
    });
  });

  describe("Property 3: Pincode validation matches 6-digit pattern", () => {

    const pincodeRegex = /^\d{6}$/;

    it("accepts valid 6-digit pincodes", () => {
      fc.assert(
        fc.property(validPincodeArb, (pincode) => {
          expect(pincodeRegex.test(pincode)).toBe(true);
          const result = addressSchema.shape.pincode.safeParse(pincode);
          expect(result.success).toBe(true);
        }),
        { numRuns: 100 }
      );
    });

    it("rejects strings that don't match the 6-digit pattern", () => {
      const invalidPincodeArb = fc.oneof(

        fc
          .array(fc.integer({ min: 0, max: 9 }), { minLength: 1, maxLength: 5 })
          .map((d) => d.join("")),

        fc
          .array(fc.integer({ min: 0, max: 9 }), { minLength: 7, maxLength: 12 })
          .map((d) => d.join("")),

        fc.string({ minLength: 6, maxLength: 6 }).filter((s) => /[^0-9]/.test(s))
      );

      fc.assert(
        fc.property(invalidPincodeArb, (pincode) => {
          const result = addressSchema.shape.pincode.safeParse(pincode);
          expect(result.success).toBe(false);
        }),
        { numRuns: 100 }
      );
    });
  });

  describe("Property 4: Status update validation accepts only valid enum members", () => {

    it("accepts all valid OrderStatus enum values", () => {
      fc.assert(
        fc.property(fc.constantFrom(...ORDER_STATUS_VALUES), (status) => {
          const result = updateStatusSchema.safeParse({ status });
          expect(result.success).toBe(true);
        }),
        { numRuns: 100 }
      );
    });

    it("rejects strings that are not valid OrderStatus enum members", () => {
      const invalidStatusArb = fc
        .string({ minLength: 1, maxLength: 50 })
        .filter((s) => !(ORDER_STATUS_VALUES as readonly string[]).includes(s));

      fc.assert(
        fc.property(invalidStatusArb, (status) => {
          const result = updateStatusSchema.safeParse({ status });
          expect(result.success).toBe(false);
        }),
        { numRuns: 100 }
      );
    });
  });
});

describe("tailorSchema", () => {
  const base = { name: "Ravi Tailors", phone: "", addressLine1: "12 Shahpur Jat", addressLine2: "", city: "New Delhi", stateCode: "07", pincode: "110049", gstin: "" }

  it("accepts a mobile number typed with spaces, +91, 91 or a leading 0, and stores 10 digits", () => {
    for (const phone of ["98765 43210", "+91 98765-43210", "919876543210", "09876543210", "(98765) 43210"]) {
      const r = tailorSchema.safeParse({ ...base, phone })
      expect(r.success, phone).toBe(true)
      if (r.success) expect(r.data.phone).toBe("9876543210")
    }
    const empty = tailorSchema.safeParse(base)
    expect(empty.success && empty.data.phone).toBe("")
  })

  it("rejects numbers that are not Indian mobiles", () => {
    for (const phone of ["12345 67890", "98765", "011 2345 6789"]) {
      const r = tailorSchema.safeParse({ ...base, phone })
      expect(r.success, phone).toBe(false)
      if (!r.success) expect(formatZodErrors(r.error).phone).toMatch(/10-digit mobile/)
    }
  })

  it("accepts a pincode with a space and reports every wrong field", () => {
    const ok = tailorSchema.safeParse({ ...base, pincode: "110 049" })
    expect(ok.success && ok.data.pincode).toBe("110049")
    const bad = tailorSchema.safeParse({ ...base, addressLine1: "abc", pincode: "1100", phone: "123" })
    expect(bad.success).toBe(false)
    if (!bad.success) expect(Object.keys(formatZodErrors(bad.error)).sort()).toEqual(["addressLine1", "phone", "pincode"])
  })
})
