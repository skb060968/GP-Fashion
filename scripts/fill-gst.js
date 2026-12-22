

const fs = require("fs")
const path = require("path")

const ROOT = path.join(__dirname, "..")
const SOURCE_DIR = path.join(ROOT, "catalogue")
const GST_RATE = 18
const PROFIT_PERCENT = require("../lib/data/pricing.json").profitPercent
const FIELDS = ["basePriceInr", "gstRate", "gstInr", "costPriceInr"]
const VALUE = String.raw`-?[0-9][0-9.eE+-]*|null|"[^"]*"`
const HSN_BY_TYPE = {
  menswear: { shirts: "6205", "tops-shirts": "6205", outerwear: "6203", bottoms: "6203" },
  womenswear: { "dresses-gowns": "6204", bottoms: "6204", shirts: "6206", "tops-shirts": "6206" },
}

const checkOnly = process.argv.includes("--check")

function split(priceInr) {
  const gstPaise = Math.round((priceInr * 100 * GST_RATE) / (100 + GST_RATE))
  const basePaise = priceInr * 100 - gstPaise
  const costPaise = Math.round((basePaise * 100) / (100 + PROFIT_PERCENT))
  return {
    basePriceInr: (basePaise / 100).toFixed(2),
    gstRate: String(GST_RATE),
    gstInr: (gstPaise / 100).toFixed(2),
    costPriceInr: (costPaise / 100).toFixed(2),
  }
}

function insertAfter(text, anchor, key, value, eol) {
  const line = new RegExp(String.raw`^([ \t]*)"${anchor}"\s*:\s*(?:${VALUE})(\s*,)?[ \t]*$`, "m")
  const m = text.match(line)
  if (!m) return null
  const hadComma = Boolean(m[2])
  const anchorText = hadComma ? m[0] : `${m[0]},`
  return text.replace(line, `${anchorText}${eol}${m[1]}"${key}": ${value}${hadComma ? "," : ""}`)
}

function fill(slug, original) {
  const text = original.replace(new RegExp(String.raw`("(?:${FIELDS.join("|")})"[ \t]*:[ \t]*)(?=,|\r?\n|\})`, "g"), "$1null")
  let meta
  try {
    meta = JSON.parse(text)
  } catch (e) {
    return { error: `meta.json is not valid JSON (${e.message})` }
  }
  if (!Number.isInteger(meta.priceInr) || meta.priceInr <= 0) return { error: `"priceInr" must be a whole number of rupees` }

  const want = split(meta.priceInr)
  const eol = text.includes("\r\n") ? "\r\n" : "\n"
  let out = text
  const missing = []
  for (const [i, key] of FIELDS.entries()) {
    const re = new RegExp(String.raw`("${key}"\s*:\s*)(${VALUE})`)
    if (re.test(out)) {
      out = out.replace(re, `$1${want[key]}`)
      continue
    }
    missing.push(key)
    const anchors = ["priceInr", ...FIELDS.slice(0, i)].reverse()
    let next = null
    for (const anchor of anchors) {
      next = insertAfter(out, anchor, key, want[key], eol)
      if (next) break
    }
    if (!next) return { error: `could not find the "priceInr" line to add "${key}" after` }
    out = next
  }

  let hsnSet = null
  const hsnBlank = meta.hsn === undefined || meta.hsn === null || meta.hsn === ""
  const hsnWanted = HSN_BY_TYPE[meta.category]?.[meta.classification]
  if (hsnBlank && hsnWanted) {
    const re = /("hsn"\s*:\s*)(null|"[^"]*")/
    if (re.test(out)) out = out.replace(re, `$1"${hsnWanted}"`)
    else {
      const next = insertAfter(out, "costPriceInr", "hsn", `"${hsnWanted}"`, eol)
      if (!next) return { error: `could not add "hsn"` }
      out = next
    }
    hsnSet = hsnWanted
  }

  const check = JSON.parse(out)
  for (const key of FIELDS) {
    if (Math.round(check[key] * 100) !== Math.round(Number(want[key]) * 100)) return { error: `could not set "${key}"` }
  }
  if (hsnSet && check.hsn !== hsnSet) return { error: `could not set "hsn"` }

  const corrected = FIELDS.some((k) => meta[k] !== undefined && Math.round(Number(meta[k]) * 100) !== Math.round(Number(want[k]) * 100))
  return { out, meta, want, missing, corrected, hsnSet, needsHsn: hsnBlank && !hsnWanted }
}

function main() {
  const visible = (e) => e.isDirectory() && !e.name.startsWith("_") && !e.name.startsWith(".")
  const folders = []
  for (const e of fs.readdirSync(SOURCE_DIR, { withFileTypes: true }).filter(visible)) {
    const dir = path.join(SOURCE_DIR, e.name)
    if (fs.existsSync(path.join(dir, "meta.json"))) folders.push({ slug: e.name, dir })
    else for (const c of fs.readdirSync(dir, { withFileTypes: true }).filter(visible)) folders.push({ slug: c.name, dir: path.join(dir, c.name) })
  }
  folders.sort((a, b) => a.slug.localeCompare(b.slug))
  const slugs = folders.map((f) => f.slug)

  let changed = 0
  let errors = 0
  const noPattern = []
  const noHsn = []

  for (const { slug, dir } of folders) {
    const file = path.join(dir, "meta.json")
    if (!fs.existsSync(file)) {
      console.log(`skip   ${slug}  (no meta.json)`)
      continue
    }
    const text = fs.readFileSync(file, "utf8")
    const r = fill(slug, text)
    if (r.error) {
      console.error(`error  ${slug}: ${r.error}`)
      errors++
      continue
    }
    if (r.meta.category !== "accessories" && !(r.meta.pattern && r.meta.pattern.garment)) noPattern.push(slug)
    if (r.needsHsn) noHsn.push(slug)

    const label = `${slug.padEnd(36)} ₹${r.meta.priceInr.toLocaleString("en-IN")} = ${r.want.basePriceInr} + ${r.want.gstInr} GST, cost ${r.want.costPriceInr}`
    if (r.out === text) {
      console.log(`ok     ${label}`)
      continue
    }
    changed++
    const parts = []
    if (r.missing.length > 0) parts.push(`added ${r.missing.join(", ")}`)
    if (r.hsnSet) parts.push(`hsn ${r.hsnSet}`)
    if (r.corrected) parts.push("corrected")
    const note = parts.join("; ")
    if (checkOnly) {
      console.log(`needs  ${label}  (${note})`)
    } else {
      fs.writeFileSync(file, r.out)
      console.log(`fill   ${label}  (${note})`)
    }
  }

  console.log("")
  console.log(`${slugs.length} product folder(s), ${changed} ${checkOnly ? "need updating" : "updated"}${errors ? `, ${errors} error(s)` : ""}`)
  console.log(`costPriceInr = basePriceInr / ${(1 + PROFIT_PERCENT / 100).toFixed(2)} (${PROFIT_PERCENT}% profit on cost)`)
  if (noPattern.length > 0) {
    console.log(`No pattern yet (choose the nearest MeasureApp draft): ${noPattern.join(", ")}`)
  }
  if (noHsn.length > 0) {
    console.log(`No hsn yet (the type does not settle it; 6203 men's suits, jackets, trousers, 6204 women's dresses, skirts, trousers, 6205 men's shirts, 6206 women's shirts and blouses): ${noHsn.join(", ")}`)
  }
  if (errors > 0 || (checkOnly && changed > 0)) process.exit(1)
}

main()
