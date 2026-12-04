export const IST_OFFSET_MS = 330 * 60 * 1000

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]

export type Quarter = 1 | 2 | 3 | 4

export type RecordPeriod = {
  fyStart: number
  quarter: Quarter | null
  month: string | null
  from: Date
  to: Date
  fp: string | null
  label: string
  slug: string
}

const istStart = (year: number, month: number) => new Date(Date.UTC(year, month, 1) - IST_OFFSET_MS)

export const fyLabel = (fyStart: number) => `${fyStart}-${String((fyStart + 1) % 100).padStart(2, "0")}`

export function currentFyStart(now: Date = new Date()): number {
  const ist = new Date(now.getTime() + IST_OFFSET_MS)
  return ist.getUTCMonth() >= 3 ? ist.getUTCFullYear() : ist.getUTCFullYear() - 1
}

export function currentQuarter(now: Date = new Date()): Quarter {
  const m = new Date(now.getTime() + IST_OFFSET_MS).getUTCMonth()
  return (m >= 3 ? Math.floor((m - 3) / 3) + 1 : 4) as Quarter
}

export function previousQuarter(now: Date = new Date()): { fyStart: number; quarter: Quarter } {
  const fy = currentFyStart(now), q = currentQuarter(now)
  return q === 1 ? { fyStart: fy - 1, quarter: 4 } : { fyStart: fy, quarter: (q - 1) as Quarter }
}

export const QUARTER_MONTHS: Record<Quarter, string> = {
  1: "April to June",
  2: "July to September",
  3: "October to December",
  4: "January to March",
}

export function recordPeriod(fyStart: number, quarter: Quarter | null): RecordPeriod {
  if (quarter === null) {
    return {
      fyStart,
      quarter,
      month: null,
      from: istStart(fyStart, 3),
      to: istStart(fyStart + 1, 3),
      fp: null,
      label: `FY ${fyLabel(fyStart)} (April ${fyStart} to March ${fyStart + 1})`,
      slug: `FY${fyLabel(fyStart)}`,
    }
  }
  const year = quarter === 4 ? fyStart + 1 : fyStart
  const first = quarter === 4 ? 0 : quarter * 3
  const last = first + 2
  return {
    fyStart,
    quarter,
    month: null,
    from: istStart(year, first),
    to: istStart(year, first + 3),
    fp: `${String(last + 1).padStart(2, "0")}${year}`,
    label: `FY ${fyLabel(fyStart)}, Q${quarter} (${MONTHS[first]} to ${MONTHS[last]} ${year})`,
    slug: `FY${fyLabel(fyStart)}-Q${quarter}`,
  }
}

export const quarterOfMonth = (month: number): Quarter => (month >= 3 ? Math.floor((month - 3) / 3) + 1 : 4) as Quarter

export const fyOfMonth = (year: number, month: number) => (month >= 3 ? year : year - 1)

export const quarterStart = (fyStart: number, quarter: Quarter) => istStart(quarter === 4 ? fyStart + 1 : fyStart, quarter === 4 ? 0 : quarter * 3)

export const quarterIsQrmp = (fyStart: number, quarter: Quarter, qrmpFrom?: Date | null) => !qrmpFrom || quarterStart(fyStart, quarter) >= qrmpFrom

export function monthPeriod(year: number, month: number): RecordPeriod {
  const fyStart = fyOfMonth(year, month)
  const mm = String(month + 1).padStart(2, "0")
  return {
    fyStart,
    quarter: quarterOfMonth(month),
    month: `${year}-${mm}`,
    from: istStart(year, month),
    to: istStart(year, month + 1),
    fp: `${mm}${year}`,
    label: `FY ${fyLabel(fyStart)}, ${MONTHS[month]} ${year}`,
    slug: `FY${fyLabel(fyStart)}-${year}-${mm}`,
  }
}

export function choicePeriod(fyStart: number, choice: string): RecordPeriod | null {
  if (choice === "all") return recordPeriod(fyStart, null)
  if (/^[1-4]$/.test(choice)) return recordPeriod(fyStart, Number(choice) as Quarter)
  const m = /^(\d{4})-(\d{2})$/.exec(choice)
  if (!m) return null
  const year = Number(m[1]), month = Number(m[2]) - 1
  if (month < 0 || month > 11 || fyOfMonth(year, month) !== fyStart) return null
  return monthPeriod(year, month)
}

export const isReturnPeriod = (p: RecordPeriod, qrmpFrom?: Date | null) =>
  p.month !== null ? p.quarter !== null && !quarterIsQrmp(p.fyStart, p.quarter, qrmpFrom) : p.quarter !== null && quarterIsQrmp(p.fyStart, p.quarter, qrmpFrom)

export type RecordChoice = { value: string; label: string }

export function recordChoices(fyStart: number, registeredOn: Date, qrmpFrom?: Date | null): RecordChoice[] {
  const out: RecordChoice[] = []
  for (const q of [1, 2, 3, 4] as Quarter[]) {
    out.push({ value: String(q), label: `Q${q} (${QUARTER_MONTHS[q]})` })
    if (quarterIsQrmp(fyStart, q, qrmpFrom)) continue
    const year = q === 4 ? fyStart + 1 : fyStart
    const first = q === 4 ? 0 : q * 3
    for (let month = first; month < first + 3; month++) {
      if (istStart(year, month + 1) <= registeredOn) continue
      out.push({ value: `${year}-${String(month + 1).padStart(2, "0")}`, label: `${MONTHS[month]} ${year} (monthly return)` })
    }
  }
  out.push({ value: "all", label: "Whole year" })
  return out
}

export function returnPeriodAt(date: Date, qrmpFrom?: Date | null): { fyStart: number; choice: string; from: Date } {
  const ist = new Date(date.getTime() + IST_OFFSET_MS)
  const year = ist.getUTCFullYear(), month = ist.getUTCMonth()
  const fyStart = fyOfMonth(year, month), quarter = quarterOfMonth(month)
  if (quarterIsQrmp(fyStart, quarter, qrmpFrom)) return { fyStart, choice: String(quarter), from: quarterStart(fyStart, quarter) }
  return { fyStart, choice: `${year}-${String(month + 1).padStart(2, "0")}`, from: istStart(year, month) }
}

export function defaultRecordChoice(now: Date, registeredOn: Date, qrmpFrom?: Date | null): { fyStart: number; choice: string } {
  const current = returnPeriodAt(now, qrmpFrom)
  const before = new Date(current.from.getTime() - 1)
  if (before < registeredOn) return { fyStart: current.fyStart, choice: current.choice }
  const previous = returnPeriodAt(before, qrmpFrom)
  return { fyStart: previous.fyStart, choice: previous.choice }
}
