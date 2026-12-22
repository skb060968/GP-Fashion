

const fs = require("fs")
const path = require("path")

const ROOT = path.join(__dirname, "..")
const SOURCE_DIR = path.join(ROOT, "catalogue")
const COLLECTIONS_SRC = path.join(SOURCE_DIR, "_collections")
const IMAGE_EXT = [".jpg", ".jpeg", ".png", ".webp"]
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const DEFAULT_SIZES = ["S", "M", "L", "XL"]

const visible = (e) => e.isDirectory() && !e.name.startsWith(".") && !e.name.startsWith("_")
const isImage = (f) => IMAGE_EXT.includes(path.extname(f).toLowerCase())
const byName = (a, b) => a.name.localeCompare(b.name)
const slugify = (s) => s.toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")
const title = (s) => slugify(s).split("-").filter(Boolean).map((w) => w[0].toUpperCase() + w.slice(1)).join(" ")
const q = (v) => JSON.stringify(v)

function collectionMeta(slug) {
  return ["{", `  "name": ${q(title(slug))},`, `  "season": "",`, `  "releaseDate": "",`, `  "description": "",`, `  "order": 10`, "}", ""].join("\n")
}

function productMeta(folder, collection, colors) {
  const colorText = colors.length
    ? `[${colors.map((c, i) => `${i ? "             " : ""}{ "slug": ${q(c)}, "name": ${q(title(c))}, "hex": "" }`).join(",\n")}]`
    : "[]"
  return [
    "{",
    `  "name": ${q(title(folder))},`,
    `  "category": "",`,
    `  "classification": "",`,
    `  "collection": ${q(collection)},`,
    `  "priceInr": 0,`,
    `  "hsn": "",`,
    `  "sizes": [${DEFAULT_SIZES.map(q).join(", ")}],`,
    `  "description": "",`,
    `  "bestseller": false,`,
    `  "order": 10,`,
    `  "colors": ${colorText},`,
    `  "defaultColor": ${q(colors[0] ?? "")},`,
    `  "pattern": { }`,
    "}",
    "",
  ].join("\n")
}

function writeNew(file, text) {
  try {
    fs.writeFileSync(file, text, { flag: "wx" })
    return true
  } catch (e) {
    if (e.code === "EEXIST") return false
    throw e
  }
}

const created = []
const todo = []
const problems = []

function addProduct(dir, rel, collection) {
  const entries = fs.readdirSync(dir, { withFileTypes: true })
  const loose = entries.filter((e) => e.isFile() && isImage(e.name)).length
  const colorDirs = entries.filter((e) => visible(e) && fs.readdirSync(path.join(dir, e.name)).some(isImage)).sort(byName).map((e) => e.name)
  const colors = colorDirs.map(slugify)
  if (!writeNew(path.join(dir, "meta.json"), productMeta(path.basename(dir), collection, colors))) return
  created.push(`${rel}/meta.json${colors.length ? `  (colours: ${colors.join(", ")})` : ""}`)
  const name = path.basename(dir)
  if (!SLUG_RE.test(name)) problems.push(`${rel}/: rename the folder to ${slugify(name)} (lowercase letters, numbers and hyphens); the meta.json moves with it`)
  for (const c of colorDirs) if (c !== slugify(c)) problems.push(`${rel}/${c}/: rename the colour folder to ${slugify(c)}`)
  if (colors.length && loose) problems.push(`${rel}/: ${loose} loose photo(s) next to the colour folders are not used; move them into a colour folder`)
  if (!colors.length && !loose) problems.push(`${rel}/: no photos yet`)
}

function main() {
  if (!fs.existsSync(SOURCE_DIR)) {
    console.error(`Folder not found: ${path.relative(ROOT, SOURCE_DIR)}`)
    process.exit(1)
  }

  for (const top of fs.readdirSync(SOURCE_DIR, { withFileTypes: true }).filter(visible).sort(byName)) {
    const topDir = path.join(SOURCE_DIR, top.name)
    if (fs.existsSync(path.join(topDir, "meta.json"))) continue

    if (fs.readdirSync(topDir).some(isImage)) {
      addProduct(topDir, `catalogue/${top.name}`, null)
      continue
    }

    const slug = top.name
    if (!SLUG_RE.test(slug)) {
      problems.push(`catalogue/${slug}/: rename the collection folder to ${slugify(slug)} (lowercase letters, numbers and hyphens), then run this again`)
      continue
    }

    const collectionDir = path.join(COLLECTIONS_SRC, slug)
    fs.mkdirSync(collectionDir, { recursive: true })
    if (writeNew(path.join(collectionDir, "meta.json"), collectionMeta(slug))) {
      created.push(`catalogue/_collections/${slug}/meta.json  (new collection)`)
      todo.push(`catalogue/_collections/${slug}/meta.json: check the name, fill in season, releaseDate (YYYY-MM-DD) and description`)
    }
    if (!fs.readdirSync(collectionDir).some((f) => isImage(f) && path.parse(f).name.toLowerCase() === "cover"))
      todo.push(`catalogue/_collections/${slug}/: add the collection's landscape cover photo as cover.jpg or cover.png`)

    for (const p of fs.readdirSync(topDir, { withFileTypes: true }).filter(visible).sort(byName)) {
      const dir = path.join(topDir, p.name)
      if (!fs.existsSync(path.join(dir, "meta.json"))) addProduct(dir, `catalogue/${slug}/${p.name}`, slug)
    }
  }

  if (created.length === 0) console.log("Nothing to create: every dress folder already has a meta.json.")
  else {
    console.log("Created:")
    for (const c of created) console.log(`  ${c}`)
    console.log("")
    console.log("In each new product meta.json, fill in name (if needed), category, classification, priceInr and description,")
    console.log("each colour's hex and the defaultColor. Then run npm run catalogue:gst, which fills GST, the cost limit and,")
    console.log("where the category and type settle it, hsn; it lists the dresses that still need a pattern.")
  }
  if (todo.length) {
    console.log("")
    console.log("Collection:")
    for (const t of todo) console.log(`  ${t}`)
  }
  if (problems.length) {
    console.log("")
    console.log("Check:")
    for (const p of problems) console.log(`  ${p}`)
  }
}

main()
