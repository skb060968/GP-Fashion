import { describe, expect, it } from "vitest"
import { buildGstr3b } from "../gstr3b"
import { choicePeriod, defaultRecordChoice, isReturnPeriod, monthPeriod, recordChoices } from "../period"
import { registrationDate } from "../returns"

const reg = registrationDate("2026-11-19")
const qrmp = registrationDate("2027-01-01")

describe("monthly return periods", () => {
  it("gives a month its IST bounds, quarter and return period", () => {
    const nov = monthPeriod(2026, 10)
    expect(nov.from.toISOString()).toBe("2026-10-31T18:30:00.000Z")
    expect(nov.to.toISOString()).toBe("2026-11-30T18:30:00.000Z")
    expect(nov.fp).toBe("112026")
    expect(nov.quarter).toBe(3)
    expect(nov.month).toBe("2026-11")
    expect(monthPeriod(2027, 1).fyStart).toBe(2026)
  })
  it("lists the months of the monthly quarters from registration, and only quarters under QRMP", () => {
    expect(recordChoices(2026, reg, qrmp).map((c) => c.value)).toEqual(["1", "2", "3", "2026-11", "2026-12", "4", "all"])
    expect(recordChoices(2026, reg, null).map((c) => c.value)).toEqual(["1", "2", "3", "4", "all"])
  })
  it("knows which periods have a return", () => {
    expect(isReturnPeriod(choicePeriod(2026, "2026-11")!, qrmp)).toBe(true)
    expect(isReturnPeriod(choicePeriod(2026, "3")!, qrmp)).toBe(false)
    expect(isReturnPeriod(choicePeriod(2026, "4")!, qrmp)).toBe(true)
    expect(isReturnPeriod(choicePeriod(2026, "all")!, qrmp)).toBe(false)
    expect(choicePeriod(2026, "2027-04")).toBeNull()
    expect(choicePeriod(2026, "5")).toBeNull()
  })
  it("opens Records on the last return period that has ended, or the first one", () => {
    expect(defaultRecordChoice(new Date("2026-11-26T06:00:00Z"), reg, qrmp)).toEqual({ fyStart: 2026, choice: "2026-11" })
    expect(defaultRecordChoice(new Date("2026-12-05T06:00:00Z"), reg, qrmp)).toEqual({ fyStart: 2026, choice: "2026-11" })
    expect(defaultRecordChoice(new Date("2027-01-05T06:00:00Z"), reg, qrmp)).toEqual({ fyStart: 2026, choice: "2026-12" })
    expect(defaultRecordChoice(new Date("2027-02-05T06:00:00Z"), reg, qrmp)).toEqual({ fyStart: 2026, choice: "2026-12" })
    expect(defaultRecordChoice(new Date("2027-04-05T06:00:00Z"), reg, qrmp)).toEqual({ fyStart: 2026, choice: "4" })
  })
})

describe("GSTR-3B file", () => {
  const { json, warnings } = buildGstr3b(
    {
      taxableValue: 2500000,
      tax: { igst: 270000, cgst: 90000, sgst: 90000 },
      interState: [
        { pos: "29", taxableValue: 1000000, igst: 180000 },
        { pos: "06", taxableValue: 500000, igst: 90000 },
        { pos: "27", taxableValue: -50000, igst: -9000 },
      ],
      itc: { igst: 0, cgst: 7125, sgst: 7125 },
    },
    "07FSKPB8774F1ZD",
    "112026"
  )
  it("fills 3.1 (a) and 3.2 from the sales, in rupees", () => {
    expect(json.gstin).toBe("07FSKPB8774F1ZD")
    expect(json.ret_period).toBe("112026")
    expect(json.sup_details.osup_det).toEqual({ txval: 25000, iamt: 2700, camt: 900, samt: 900, csamt: 0 })
    expect(json.inter_sup.unreg_details).toEqual([
      { pos: "29", txval: 10000, iamt: 1800 },
      { pos: "06", txval: 5000, iamt: 900 },
    ])
  })
  it("leaves out a state that comes out below zero and says so", () => {
    expect(warnings).toHaveLength(1)
    expect(warnings[0]).toContain("table 3.2")
  })
  it("puts the input tax credit in 4 (A)(5) and 4 (C)", () => {
    expect(json.itc_elg.itc_avl.map((r) => r.ty)).toEqual(["IMPG", "IMPS", "ISRC", "ISD", "OTH"])
    expect(json.itc_elg.itc_avl[4]).toEqual({ ty: "OTH", iamt: 0, camt: 71.25, samt: 71.25, csamt: 0 })
    expect(json.itc_elg.itc_net).toEqual({ iamt: 0, camt: 71.25, samt: 71.25, csamt: 0 })
  })
})
