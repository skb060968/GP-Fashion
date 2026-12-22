import fs from "fs"
import path from "path"
import { describe, expect, it } from "vitest"
import { PROFIT_PERCENT, costLimit, priceBreakdown } from "@/lib/gst/pricing"
import { getAllProducts } from "@/lib/data/categories"

describe("priceBreakdown", () => {
  it("splits a GST-inclusive price and finds the cost limit", () => {
    expect(priceBreakdown(499000, 18, 25)).toEqual({ taxable: 422881, gst: 76119, costLimit: 338305, profit: 84576 })
    expect(priceBreakdown(1199000, 18, 25)).toEqual({ taxable: 1016102, gst: 182898, costLimit: 812882, profit: 203220 })
  })

  it("gives the cost limit of an order's sale value before GST", () => {
    expect(costLimit(422881, 25)).toBe(338305)
    expect(costLimit(0, 25)).toBe(0)
    expect(costLimit(1000000, 25)).toBe(800000)
  })

  it("uses the profit percent from lib/data/pricing.json", () => {
    expect(PROFIT_PERCENT).toBe(JSON.parse(fs.readFileSync(path.join(__dirname, "../../data/pricing.json"), "utf8")).profitPercent)
  })

  it("matches the costPriceInr written by fill-gst into every product meta.json", () => {
    for (const product of getAllProducts()) {
      const file = path.join(__dirname, "../../../catalogue", ...(product.collection ? [product.collection] : []), product.slug, "meta.json")
      expect(fs.existsSync(file), file).toBe(true)
      const meta = JSON.parse(fs.readFileSync(file, "utf8"))
      const b = priceBreakdown(product.price)
      expect({ slug: product.slug, base: Math.round(meta.basePriceInr * 100), gst: Math.round(meta.gstInr * 100), cost: Math.round(meta.costPriceInr * 100) })
        .toEqual({ slug: product.slug, base: b.taxable, gst: b.gst, cost: b.costLimit })
    }
  })
})
