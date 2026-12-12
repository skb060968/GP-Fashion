import pricing from "@/lib/data/pricing.json"
import { GST_RATE, taxInclusive } from "@/lib/gst/tax"

export const PROFIT_PERCENT: number = pricing.profitPercent

export type PriceBreakdown = { taxable: number; gst: number; costLimit: number; profit: number }

export function costLimit(taxable: number, profitPercent = PROFIT_PERCENT): number {
  return Math.round((taxable * 100) / (100 + profitPercent))
}

export function priceBreakdown(paise: number, rate = GST_RATE, profitPercent = PROFIT_PERCENT): PriceBreakdown {
  const { taxable, tax } = taxInclusive(paise, rate)
  const limit = costLimit(taxable, profitPercent)
  return { taxable, gst: tax, costLimit: limit, profit: taxable - limit }
}
