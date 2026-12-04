import { placeOfSupplyLabel } from "./states"
import type { Heads } from "./taxHeads"

export type Gstr3bInput = {
  taxableValue: number
  tax: Heads
  interState: { pos: string; taxableValue: number; igst: number }[]
  itc: Heads
}

const rupees = (paise: number) => Math.round(paise) / 100
const amounts = (h: Heads) => ({ iamt: rupees(h.igst), camt: rupees(h.cgst), samt: rupees(h.sgst), csamt: 0 })
const NIL = { iamt: 0, camt: 0, samt: 0, csamt: 0 }

export function buildGstr3b(input: Gstr3bInput, gstin: string, fp: string) {
  const warnings: string[] = []
  const unreg = input.interState.filter((s) => {
    if (s.taxableValue >= 0 && s.igst >= 0) return true
    warnings.push(`Credit notes to ${placeOfSupplyLabel(s.pos)} come to more than the sales there in this period, so table 3.2 of the GSTR-3B file leaves that state out. The portal fills table 3.2 from GSTR-1; check it there.`)
    return false
  })
  const json = {
    gstin,
    ret_period: fp,
    sup_details: {
      osup_det: { txval: rupees(input.taxableValue), ...amounts(input.tax) },
      osup_zero: { txval: 0, iamt: 0, csamt: 0 },
      osup_nil_exmp: { txval: 0 },
      isup_rev: { txval: 0, ...NIL },
      osup_nongst: { txval: 0 },
    },
    inter_sup: {
      unreg_details: unreg.map((s) => ({ pos: s.pos, txval: rupees(s.taxableValue), iamt: rupees(s.igst) })),
      comp_details: [],
      uin_details: [],
    },
    itc_elg: {
      itc_avl: [
        { ty: "IMPG", ...NIL },
        { ty: "IMPS", ...NIL },
        { ty: "ISRC", ...NIL },
        { ty: "ISD", ...NIL },
        { ty: "OTH", ...amounts(input.itc) },
      ],
      itc_rev: [
        { ty: "RUL", ...NIL },
        { ty: "OTH", ...NIL },
      ],
      itc_net: amounts(input.itc),
      itc_inelg: [
        { ty: "RUL", ...NIL },
        { ty: "OTH", ...NIL },
      ],
    },
    inward_sup: {
      isup_details: [
        { ty: "GST", inter: 0, intra: 0 },
        { ty: "NONGST", inter: 0, intra: 0 },
      ],
    },
    intr_ltfee: { intr_details: { ...NIL } },
  }
  return { json, warnings }
}
