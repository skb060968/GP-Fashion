

const fs = require("fs")
const path = require("path")

const ROOT = path.join(__dirname, "..")
const SOURCE_DIR = path.join(ROOT, "catalogue")
const GST_RATE = 18

const checkOnly = process.argv.includes("--check")

function split(priceInr) {
  const gstPaise = Math.round((priceInr * 100 * GST_RATE) / (100 + GST_RATE))
  const basePaise = priceInr * 100 - gstPaise
  return { basePriceInr: (basePaise / 100).toFixed(2), gstRate: String(GST_RATE), gstInr: (gstPaise / 100).toFixed(2) }
}

function fill(slug, original) {
  const text = original.replace(/("(?:basePriceInr|gstRate|gstInr)"[ \t]*:[ \t]*)(?=,|\r?\n|\})/g, "$1null")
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
  for (const [key, value] of Object.entries(want)) {
    const re = new RegExp(`("${key}"\\s*:\\s*)(-?[0-9][0-9.eE+-]*|null|"[^"]*")`)
    if (re.test(out)) out = out.replace(re, `$1${value}`)
    else missing.push(key)
  }

  if (missing.length > 0) {
    const priceLine = /^([ \t]*)"priceInr"\s*:\s*[0-9]+(\s*,)?[ \t]*$/m
    const m = out.match(priceLine)
    if (!m) return { error: `could not find the "priceInr" line to add ${missing.join(", ")} after` }
    const indent = m[1]
    const hadComma = Boolean(m[2])
    const added = missing.map((key, i) => `${indent}"${key}": ${want[key]}${i < missing.length - 1 || hadComma ? "," : ""}`)
    const priceText = hadComma ? m[0] : `${m[0]},`
    out = out.replace(priceLine, [priceText, ...added].join(eol))
  }

  const check = JSON.parse(out)
  for (const [key, value] of Object.entries(want)) {
    if (Math.round(check[key] * 100) !== Math.round(Number(value) * 100)) return { error: `could not set "${key}"` }
  }

  return { out, meta, want, missing }
}

function main() {
  const slugs = fs
    .readdirSync(SOURCE_DIR, { withFileTypes: true })
    .filter((e) => e.isDirectory() && !e.name.startsWith("_") && !e.name.startsWith("."))
    .map((e) => e.name)
    .sort()

  let changed = 0
  let errors = 0
  const noPattern = []

  for (const slug of slugs) {
    const file = path.join(SOURCE_DIR, slug, "meta.json")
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

    const label = `${slug.padEnd(36)} ₹${r.meta.priceInr.toLocaleString("en-IN")} = ${r.want.basePriceInr} + ${r.want.gstInr} GST`
    if (r.out === text) {
      console.log(`ok     ${label}`)
      continue
    }
    changed++
    const note = r.missing.length > 0 ? `added ${r.missing.join(", ")}` : "corrected"
    if (checkOnly) {
      console.log(`needs  ${label}  (${note})`)
    } else {
      fs.writeFileSync(file, r.out)
      console.log(`fill   ${label}  (${note})`)
    }
  }

  console.log("")
  console.log(`${slugs.length} product folder(s), ${changed} ${checkOnly ? "need updating" : "updated"}${errors ? `, ${errors} error(s)` : ""}`)
  if (noPattern.length > 0) {
    console.log(`No pattern yet (choose the nearest MeasureApp draft): ${noPattern.join(", ")}`)
  }
  if (errors > 0 || (checkOnly && changed > 0)) process.exit(1)
}

main()
