import { z } from "zod";
import { OrderStatus } from "@prisma/client";
import { PERSON_KINDS } from "@/lib/measurements/fields";
import { gstinError, normaliseGstin } from "@/lib/gst/gstin";
import { stateByCode } from "@/lib/gst/states";
import { RETURN_KINDS } from "@/lib/gst/returns";
import { PAYMENT_REFERENCE_ERROR, PAYMENT_REFERENCE_RE, normalisePaymentReference } from "@/lib/payments/reference";

export const sizeLabelSchema = z.string().trim().min(1).max(32).regex(/^[A-Za-z0-9][A-Za-z0-9 .\/()+&-]*$/, "Invalid size")

export const orderItemSchema = z.object({
  slug: z.string().min(1),
  name: z.string().min(1),
  size: sizeLabelSchema,
  color: z.string().trim().max(50).optional(),
  price: z.number().int().positive(),
  quantity: z.number().int().min(1).max(10),
  coverThumbnail: z.string().min(1),
  profileId: z.string().min(1).max(40).optional(),
  profileName: z.string().max(40).optional(),
});

export const addressSchema = z.object({
  fullName: z.string().min(2, "Name must be at least 2 characters").max(100, "Name is too long"),
  phone: z.string().regex(/^[6-9]\d{9}$/, "Invalid phone number. Must be a 10-digit Indian mobile number"),
  email: z.string().email("Invalid email address"),
  addressLine1: z.string().min(5, "Address must be at least 5 characters").max(200, "Address is too long"),
  addressLine2: z.string().max(200).optional().or(z.literal("")),
  city: z.string().min(1, "City is required"),
  state: z.string().min(1, "State is required"),
  pincode: z.string().regex(/^\d{6}$/, "Invalid pincode. Must be a 6-digit number"),
});

export const billingAddressSchema = addressSchema.pick({
  fullName: true,
  addressLine1: true,
  addressLine2: true,
  city: true,
  state: true,
  pincode: true,
});

export const userAddressSchema = addressSchema.omit({ email: true }).extend({
  label: z.string().trim().max(40).optional().or(z.literal("")),
  isDefault: z.boolean().optional(),
});

export const measurementProfileSchema = z.object({
  name: z.string().trim().min(1, "Give this profile a name").max(40, "Name is too long"),
  kind: z.enum(PERSON_KINDS, { message: "Choose who the measurements are for" }),
  values: z.record(z.string(), z.number()),
  notes: z.string().trim().max(500, "Notes are too long").optional().or(z.literal("")),
  guardianConsent: z.boolean().optional(),
});

export const businessBuyerSchema = z.object({
  name: z.string().trim().min(2, "Enter the business name as registered for GST").max(100, "Business name is too long"),
  gstin: z
    .string()
    .transform(normaliseGstin)
    .superRefine((value, ctx) => {
      const error = gstinError(value);
      if (error) ctx.addIssue({ code: "custom", message: error });
    }),
});

export const createOrderSchema = z.object({
  items: z.array(orderItemSchema).min(1),
  address: addressSchema,
  billing: billingAddressSchema.optional(),
  business: businessBuyerSchema.optional(),
  amount: z.number().int().positive(),
  paymentMethod: z.enum(["UPI_MANUAL", "COD", "RAZORPAY"]),
  paymentReference: z
    .string()
    .transform(normalisePaymentReference)
    .refine((v) => v === "" || PAYMENT_REFERENCE_RE.test(v), PAYMENT_REFERENCE_ERROR)
    .optional(),
  couponCode: z.string().optional(),
  acceptMadeToMeasure: z.boolean().optional(),
});

export const returnRequestSchema = z.object({
  reason: z.enum(["WRONG_SIZE", "OTHER_PIECE", "DAMAGED", "WRONG_ITEM"]),
  resolution: z.enum(["SIZE", "PIECE", "REFUND"]),
  note: z.string().trim().max(500, "Keep the note under 500 characters").optional(),
  items: z
    .array(z.object({ orderItemId: z.string().min(1).max(40), quantity: z.number().int().min(0).max(100), exchangeSize: sizeLabelSchema.optional() }))
    .min(1)
    .max(50),
});

export const creditNoteRequestSchema = z.object({
  items: z
    .array(z.object({ orderItemId: z.string().min(1).max(40), quantity: z.number().int().min(0).max(100) }))
    .min(1)
    .max(50),
  reason: z.string().trim().min(1, "Give a reason for the credit note").max(200),
});

export const updateStatusSchema = z.object({
  status: z.nativeEnum(OrderStatus),
  note: z.string().max(500).optional(),

  notifyCustomer: z.boolean().optional(),
  creditNote: creditNoteRequestSchema.optional(),
});

export const updateNotesSchema = z.object({
  notes: z.string().max(5000),
});

export const updateItemMeasurementsSchema = z.object({
  itemId: z.string().min(1).max(40),
  values: z.record(z.string(), z.number()),
  notes: z.string().trim().max(500).optional().or(z.literal("")),
});

export const confirmItemMeasurementsSchema = z.object({
  itemId: z.string().min(1).max(40),
  note: z.string().trim().max(300).optional().or(z.literal("")),
});

export const adminOrderPatchSchema = z.union([
  updateStatusSchema.extend({ action: z.literal("status") }),
  updateNotesSchema.extend({ action: z.literal("notes") }),
  updateItemMeasurementsSchema.extend({ action: z.literal("measurements") }),
  confirmItemMeasurementsSchema.extend({ action: z.literal("confirm-measurements") }),
]);

const optionalText = (max: number, message: string) => z.string().trim().max(max, message).optional().or(z.literal(""));

export function normaliseIndianMobile(input: string): string {
  const digits = input.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);
  return digits;
}

export const tailorSchema = z.object({
  name: z.string().trim().min(2, "Enter the tailor's name").max(80, "Name is too long"),
  phone: z
    .string()
    .max(20, "Enter a 10-digit mobile number, for example 98765 43210")
    .optional()
    .transform((v) => normaliseIndianMobile(v ?? ""))
    .refine((v) => v === "" || /^[6-9]\d{9}$/.test(v), "Enter a 10-digit mobile number, for example 98765 43210"),
  addressLine1: z.string().trim().min(5, "Enter the workshop address (at least 5 characters)").max(200, "Address is too long"),
  addressLine2: optionalText(200, "Address is too long"),
  city: z.string().trim().min(2, "Enter the city").max(60, "City is too long"),
  stateCode: z.string().refine((code) => !!stateByCode(code), "Choose the state"),
  pincode: z
    .string()
    .transform((v) => v.replace(/\s/g, ""))
    .refine((v) => /^\d{6}$/.test(v), "Enter the 6-digit pincode"),
  gstin: z
    .string()
    .transform(normaliseGstin)
    .superRefine((value, ctx) => {
      if (!value) return;
      const error = gstinError(value);
      if (error) ctx.addIssue({ code: "custom", message: error });
    })
    .optional(),
  active: z.boolean().optional(),
}).superRefine((t, ctx) => {
  if (t.gstin && t.gstin.slice(0, 2) !== t.stateCode) {
    ctx.addIssue({ code: "custom", path: ["gstin"], message: "The GSTIN is registered in another state" });
  }
});

export const challanLineSchema = z.object({
  kind: z.string().max(10),
  description: z.string().max(200),
  hsn: z.string().max(10),
  quantity: z.number().finite(),
  unit: z.string().max(5),
  value: z.number().int(),
  gstRate: z.number().int(),
});

export const challanCreateSchema = z.object({
  tailorId: z.string().min(1, "Choose a tailor").max(40),
  pieces: z.array(z.object({ orderItemId: z.string().min(1).max(40), quantity: z.number().int().min(0).max(100) })).min(1).max(50),
  lines: z.array(challanLineSchema).min(1, "Add the fabric sent to the tailor").max(20, "A challan can have up to 20 lines"),
  fabricBill: optionalText(60, "Keep the bill reference under 60 characters"),
  ewayBill: optionalText(20, "An e-way bill number has 12 digits"),
  note: optionalText(300, "Keep the note under 300 characters"),
});

export const challanUpdateSchema = z.union([
  z.object({
    action: z.literal("received"),
    date: z.string().max(10),
    note: z.string().trim().max(300, "Keep it under 300 characters"),
    ewayBill: optionalText(20, "An e-way bill number has 12 digits"),
  }),
  z.object({ action: z.literal("cancel"), reason: z.string().trim().max(200, "Keep the reason under 200 characters") }),
]);

const taxHeadsSchema = z.object({
  igst: z.number().int().min(0).max(100_000_000_000),
  cgst: z.number().int().min(0).max(100_000_000_000),
  sgst: z.number().int().min(0).max(100_000_000_000),
});

export const gstFilingSchema = z.object({
  kind: z.enum(RETURN_KINDS),
  period: z.string().max(10),
  itc: taxHeadsSchema.optional(),
  resetItc: z.boolean().optional(),
  paid: taxHeadsSchema.optional(),
  filed: z.boolean().optional(),
  filedOn: z.string().max(10).optional(),
  reference: optionalText(30, "Keep the ARN or CIN under 30 characters"),
  note: optionalText(300, "Keep the note under 300 characters"),
});

const paiseSchema = z.number().int().min(0).max(10_000_000_000);

export const purchaseSchema = z.object({
  kind: z.string().max(20),
  category: z.string().max(20),
  date: z.string().max(10),
  supplierName: z.string().max(200),
  supplierGstin: z.string().max(20).optional(),
  billNumber: z.string().max(40).optional(),
  description: z.string().max(400),
  taxableValue: paiseSchema,
  igst: paiseSchema.optional(),
  cgst: paiseSchema.optional(),
  sgst: paiseSchema.optional(),
  claimItc: z.boolean().optional(),
  note: z.string().max(600).optional(),
  orderCode: z.string().max(20).optional(),
  challanNumber: z.string().max(20).optional(),
});

export const gstr2bUploadSchema = z.object({
  fileName: z.string().max(200).optional(),
  content: z.string().min(2).max(5_000_000, "The file is larger than 5 MB"),
});

export const couponSchema = z.object({
  code: z.string().min(1, "Code is required").regex(
    /^[A-Z0-9-]+$/,
    "Code must contain only uppercase letters, numbers, and hyphens"
  ),
  discountType: z.enum(["PERCENTAGE", "FIXED"]),
  discountValue: z.number().int().positive("Discount value must be a positive integer"),
  minOrderAmount: z.number().int().min(0).nullable().optional(),
  maxUses: z.number().int().positive().nullable().optional(),
  expiresAt: z.string().datetime({ offset: true }).nullable().optional(),
  isActive: z.boolean().optional(),
}).refine(
  (data) => data.discountType !== "PERCENTAGE" || (data.discountValue >= 1 && data.discountValue <= 100),
  { message: "Percentage discount must be between 1 and 100", path: ["discountValue"] }
);

export type CouponFormData = z.infer<typeof couponSchema>;

export function formatZodErrors(error: z.ZodError): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) {
    const path = issue.path.join(".");
    if (!errors[path]) {
      errors[path] = issue.message;
    }
  }
  return errors;
}
