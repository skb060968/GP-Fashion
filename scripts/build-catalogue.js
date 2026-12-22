

const fs = require("fs")
const path = require("path")
const sharp = require("sharp")

const ROOT = path.join(__dirname, "..")
const SOURCE_DIR = path.join(ROOT, "catalogue")
const COLLECTIONS_SRC = path.join(SOURCE_DIR, "_collections")
const TAXONOMY_FILE = path.join(SOURCE_DIR, "taxonomy.json")
const ITEMS_DIR = path.join(ROOT, "public/images/shop/items")
const THUMBS_DIR = path.join(ROOT, "public/images/shop/thumbnails")
const COLLECTIONS_DIR = path.join(ROOT, "public/images/shop/collections")
const SHOP_TS = path.join(ROOT, "lib/data/shop.ts")
const COLLECTIONS_TS = path.join(ROOT, "lib/data/collections.ts")

const ITEM_SIZE = { width: 1200, height: 1600 }
const THUMB_SIZE = { width: 300, height: 400 }
const COLLECTION_SIZE = { width: 1600, height: 900 }
const ITEM_QUALITY = 82
const THUMB_QUALITY = 80

const IMAGE_EXT = [".jpg", ".jpeg", ".png", ".webp"]
const SIZE_OPTIONS_BY_CATEGORY = {
  menswear: ["S", "M", "L", "XL", "XXL", "XXXL"],
  womenswear: ["S", "M", "L", "XL", "XXL", "XXXL"],
  kidswear: ["2-3Y", "3-4Y", "4-5Y", "5-6Y", "6-7Y", "7-8Y", "8-9Y", "9-10Y", "10-11Y", "11-12Y", "12-13Y", "13-14Y"],
  accessories: ["ONE SIZE"],
}
const CATEGORIES = Object.keys(SIZE_OPTIONS_BY_CATEGORY)
const APP_CATEGORY = { menswear: "men", womenswear: "women" }
const PATTERNS_FILE = path.join(ROOT, "measureapp/patterns.json")
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const HEX_RE = /^#[0-9a-fA-F]{6}$/
const GST_RATE = 18
const HSN_CODES = ["6203", "6204", "6205", "6206"]

const RESERVED_VIEWS = ["new-arrivals", "bestsellers"]

const force = process.argv.includes("--force")

function fail(msg) {
  console.error(`\n✖ ${msg}\n`)
  process.exit(1)
}

function readJson(file, label) {
  if (!fs.existsSync(file)) fail(`${label}: missing ${path.basename(file)}`)
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"))
  } catch (e) {
    fail(`${label}: ${path.basename(file)} is not valid JSON (${e.message})`)
  }
}

function webPath(absolute) {
  return "/" + path.relative(path.join(ROOT, "public"), absolute).split(path.sep).join("/")
}

function isFresh(src, out) {
  if (force || !fs.existsSync(out)) return false
  return fs.statSync(out).mtimeMs >= fs.statSync(src).mtimeMs
}

async function encode(src, out, size, quality) {
  if (isFresh(src, out)) return false
  fs.mkdirSync(path.dirname(out), { recursive: true })

  const img = sharp(src).rotate()
  const m = await img.metadata()
  const rotated = (m.orientation ?? 1) >= 5
  const srcW = rotated ? m.height : m.width
  const srcH = rotated ? m.width : m.height
  const scale = Math.min(1, srcW / size.width, srcH / size.height)
  const width = Math.round(size.width * scale)
  const height = Math.round(size.height * scale)
  if (scale < 1) console.log(`       ${path.relative(ROOT, src)} is ${srcW}x${srcH}; output ${width}x${height} (ideal ${size.width}x${size.height})`)

  await img
    .resize({ width, height, fit: "cover", position: sharp.strategy.attention })
    .webp({ quality, effort: 6 })
    .toFile(out)
  return true
}

function listImages(label, dir) {
  const files = fs
    .readdirSync(dir)
    .filter((f) => IMAGE_EXT.includes(path.extname(f).toLowerCase()))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
  if (files.length === 0) fail(`${label}: no images found`)

  const coverIdx = files.findIndex((f) => path.parse(f).name.toLowerCase() === "cover")
  const cover = coverIdx >= 0 ? files.splice(coverIdx, 1)[0] : files.shift()
  if (coverIdx < 0) console.log(`       ${label}: no cover.* found, using ${cover} as cover`)
  return { cover, others: files }
}

function readTaxonomy() {
  const t = readJson(TAXONOMY_FILE, "taxonomy")
  if (!Array.isArray(t.classifications) || t.classifications.length === 0) fail("taxonomy: \"classifications\" must be a non-empty array")
  const seen = new Set()
  for (const c of t.classifications) {
    if (!SLUG_RE.test(c.slug || "")) fail(`taxonomy: classification slug "${c.slug}" must be lowercase letters, numbers and hyphens`)
    if (RESERVED_VIEWS.includes(c.slug)) fail(`taxonomy: "${c.slug}" is reserved and cannot be a classification`)
    if (typeof c.title !== "string" || !c.title.trim()) fail(`taxonomy: classification "${c.slug}" needs a title`)
    if (seen.has(c.slug)) fail(`taxonomy: duplicate classification "${c.slug}"`)
    seen.add(c.slug)
  }
  return t.classifications.map((c) => ({ slug: c.slug, title: c.title.trim() }))
}

async function buildCollection(slug) {
  const dir = path.join(COLLECTIONS_SRC, slug)
  const label = `collection ${slug}`
  const meta = readJson(path.join(dir, "meta.json"), label)

  if (!SLUG_RE.test(slug)) fail(`${label}: folder name must be lowercase letters, numbers and hyphens`)
  if (typeof meta.name !== "string" || !meta.name.trim()) fail(`${label}: "name" is required`)
  if (typeof meta.releaseDate !== "string" || !DATE_RE.test(meta.releaseDate) || isNaN(Date.parse(meta.releaseDate)))
    fail(`${label}: "releaseDate" must be YYYY-MM-DD`)
  if (meta.season !== undefined && typeof meta.season !== "string") fail(`${label}: "season" must be a string`)
  if (meta.description !== undefined && typeof meta.description !== "string") fail(`${label}: "description" must be a string`)
  if (meta.order !== undefined && !Number.isInteger(meta.order)) fail(`${label}: "order" must be a whole number`)

  const { cover } = listImages(label, dir)
  const out = path.join(COLLECTIONS_DIR, `${slug}.webp`)
  const encoded = await encode(path.join(dir, cover), out, COLLECTION_SIZE, ITEM_QUALITY)

  console.log(`  ok   ${slug.padEnd(28)} collection  released ${meta.releaseDate}${encoded ? "  (cover encoded)" : ""}`)

  return {
    slug,
    name: meta.name.trim(),
    season: (meta.season || "").trim(),
    releaseDate: meta.releaseDate,
    description: (meta.description || "").trim(),
    order: meta.order ?? 1000,
    coverImage: webPath(out),
  }
}

function readMeta(slug, dir, taxonomy, collections) {
  const meta = readJson(path.join(dir, "meta.json"), slug)

  if (!SLUG_RE.test(slug)) fail(`${slug}: folder name must be lowercase letters, numbers and hyphens`)
  if (typeof meta.name !== "string" || !meta.name.trim()) fail(`${slug}: "name" is required`)
  if (!CATEGORIES.includes(meta.category)) fail(`${slug}: "category" must be one of ${CATEGORIES.join(", ")}`)
  if (!taxonomy.some((c) => c.slug === meta.classification))
    fail(`${slug}: "classification" must be one of ${taxonomy.map((c) => c.slug).join(", ")} (see catalogue/taxonomy.json)`)
  if (meta.collection !== undefined && meta.collection !== null && !collections.has(meta.collection))
    fail(`${slug}: "collection" "${meta.collection}" has no folder under catalogue/_collections/`)
  if (!Number.isInteger(meta.priceInr) || meta.priceInr <= 0) fail(`${slug}: "priceInr" must be a whole number of rupees`)
  if (!HSN_CODES.includes(meta.hsn)) fail(`${slug}: "hsn" must be one of ${HSN_CODES.join(", ")}`)
  if (meta.gstRate !== undefined && meta.gstRate !== GST_RATE) fail(`${slug}: "gstRate" must be ${GST_RATE}`)
  const gstPaise = Math.round((meta.priceInr * 100 * GST_RATE) / (100 + GST_RATE))
  const basePaise = meta.priceInr * 100 - gstPaise
  const rupees = (p) => (p / 100).toFixed(2)
  if (meta.basePriceInr !== undefined && Math.round(meta.basePriceInr * 100) !== basePaise)
    fail(`${slug}: "basePriceInr" should be ${rupees(basePaise)} for a price of ${meta.priceInr} (GST ${rupees(gstPaise)}); run node scripts/fill-gst.js`)
  if (meta.gstInr !== undefined && Math.round(meta.gstInr * 100) !== gstPaise)
    fail(`${slug}: "gstInr" should be ${rupees(gstPaise)} for a price of ${meta.priceInr}; run node scripts/fill-gst.js`)
  if (!Array.isArray(meta.sizes) || meta.sizes.length === 0) fail(`${slug}: "sizes" must be a non-empty array`)
  const allowedSizes = SIZE_OPTIONS_BY_CATEGORY[meta.category]
  const sizes = meta.sizes.map((size) => typeof size === "string" ? size.normalize("NFKC").trim().replace(/\s+/g, " ").toUpperCase() : size)
  for (const size of sizes) {
    if (typeof size !== "string" || !allowedSizes.includes(size)) fail(`${slug}: size "${size}" is not allowed for ${meta.category} (use ${allowedSizes.join(", ")})`)
  }
  if (new Set(sizes).size !== sizes.length) fail(`${slug}: "sizes" contains duplicates`)
  if (meta.description !== undefined && typeof meta.description !== "string") fail(`${slug}: "description" must be a string`)
  if (meta.care !== undefined && typeof meta.care !== "string") fail(`${slug}: "care" must be a string`)
  if (meta.order !== undefined && !Number.isInteger(meta.order)) fail(`${slug}: "order" must be a whole number`)
  if (meta.bestseller !== undefined && typeof meta.bestseller !== "boolean") fail(`${slug}: "bestseller" must be true or false`)
  if (meta.releaseDate !== undefined && (!DATE_RE.test(meta.releaseDate) || isNaN(Date.parse(meta.releaseDate))))
    fail(`${slug}: "releaseDate" must be YYYY-MM-DD`)

  const colors = []
  let defaultColor = null
  if (meta.colors !== undefined && meta.colors !== null && !Array.isArray(meta.colors))
    fail(`${slug}: "colors" must be an array (use [] for a single-colour product)`)
  const rawColors = Array.isArray(meta.colors) ? meta.colors : []
  if (rawColors.length > 0) {
    const seenSlug = new Set()
    const seenFolder = new Set()
    const seenName = new Set()
    for (const c of rawColors) {
      if (!c || typeof c !== "object" || Array.isArray(c)) fail(`${slug}: each entry in "colors" must be an object`)
      if (!SLUG_RE.test(c.slug || "")) fail(`${slug}: color slug "${c.slug}" must be lowercase letters, numbers and hyphens`)
      if (typeof c.name !== "string" || !c.name.trim()) fail(`${slug}: color "${c.slug}" needs a "name"`)
      if (typeof c.hex !== "string" || !HEX_RE.test(c.hex)) fail(`${slug}: color "${c.slug}" needs a "hex" value like #1a1a1a`)
      const folder = typeof c.folder === "string" && c.folder.trim() ? c.folder.trim() : c.slug
      if (!SLUG_RE.test(folder)) fail(`${slug}: color "${c.slug}" folder "${folder}" must be lowercase letters, numbers and hyphens`)
      const folderPath = path.join(dir, folder)
      if (!fs.existsSync(folderPath) || !fs.statSync(folderPath).isDirectory())
        fail(`${slug}: color "${c.slug}" needs an image subfolder at ${path.relative(ROOT, folderPath).split(path.sep).join("/")}/`)
      const nameKey = c.name.trim().toLowerCase()
      if (seenSlug.has(c.slug)) fail(`${slug}: duplicate color slug "${c.slug}"`)
      if (seenFolder.has(folder)) fail(`${slug}: duplicate color folder "${folder}"`)
      if (seenName.has(nameKey)) fail(`${slug}: duplicate color name "${c.name.trim()}"`)
      seenSlug.add(c.slug)
      seenFolder.add(folder)
      seenName.add(nameKey)
      colors.push({ slug: c.slug, name: c.name.trim(), hex: c.hex.toLowerCase(), folder })
    }
    const wantDefault = typeof meta.defaultColor === "string" ? meta.defaultColor.trim() : ""
    if (wantDefault) {
      if (!colors.some((c) => c.slug === wantDefault)) fail(`${slug}: "defaultColor" "${wantDefault}" is not one of the color slugs`)
      defaultColor = wantDefault
    } else {
      defaultColor = colors[0].slug
    }
  }

  const collection = meta.collection || null
  const releaseDate = meta.releaseDate || (collection ? collections.get(collection).releaseDate : null)
  if (!releaseDate) fail(`${slug}: needs a "releaseDate" because it is not part of a collection`)

  const pattern = readPattern(slug, meta)

  return {
    name: meta.name.trim(),
    category: meta.category,
    classification: meta.classification,
    collection,
    releaseDate,
    description: (meta.description || "").trim(),
    care: (meta.care || "").trim() || null,
    price: meta.priceInr * 100,
    hsn: meta.hsn,
    sizes: allowedSizes.filter((size) => sizes.includes(size)),
    bestseller: meta.bestseller === true,
    order: meta.order ?? 1000,
    colors,
    defaultColor,
    pattern,
  }
}

let patternList = null
function measureAppPatterns() {
  if (!patternList) {
    if (!fs.existsSync(PATTERNS_FILE)) fail(`${path.relative(ROOT, PATTERNS_FILE)} is missing: run node scripts/build-measureapp.js first`)
    patternList = readJson(PATTERNS_FILE, "measureapp patterns")
  }
  return patternList
}

function readPattern(slug, meta) {
  if (meta.pattern === undefined || meta.pattern === null) return null
  const p = meta.pattern
  const label = `${slug}: "pattern"`
  if (typeof p !== "object" || Array.isArray(p)) fail(`${label} must be an object like { "garment": "shirt" }`)
  if (meta.category === "accessories") fail(`${label} is not used for accessories`)
  let app = APP_CATEGORY[meta.category]
  if (meta.category === "kidswear") {
    if (!["girls", "boys"].includes(p.for)) fail(`${label} needs "for": "girls" or "boys" for kidswear`)
    app = p.for
  } else if (p.for !== undefined) {
    fail(`${label}: "for" is only used for kidswear`)
  }
  const { categories, options: allOptions } = measureAppPatterns()
  const garments = categories[app] || {}
  if (typeof p.garment !== "string" || !garments[p.garment])
    fail(`${label}: garment "${p.garment}" is not a ${app} pattern in MeasureApp (use one of ${Object.keys(garments).join(", ")})`)
  if (p.options !== undefined && (typeof p.options !== "object" || p.options === null || Array.isArray(p.options)))
    fail(`${label}: "options" must be an object like { "shirt-sleeve": "full" }`)
  const options = {}
  for (const [key, value] of Object.entries(p.options || {})) {
    const o = allOptions[key]
    if (!o) fail(`${label}: unknown option "${key}"`)
    if (o.for && !o.for.includes(p.garment)) fail(`${label}: option "${key}" does not apply to ${p.garment}`)
    if (typeof value !== "string" || !o.values.includes(value)) fail(`${label}: option "${key}" must be one of ${o.values.join(", ")}`)
    options[key] = value
  }
  for (const key of Object.keys(p)) if (!["garment", "options", "for"].includes(key)) fail(`${label}: unknown field "${key}"`)
  return { app, garment: p.garment, name: garments[p.garment], options }
}

async function encodeVariant(srcDir, label, itemDir, thumbDir, prefix) {
  const { cover, others } = listImages(label, srcDir)

  let encoded = 0
  const coverOut = path.join(itemDir, `${prefix}-cover.webp`)
  const coverThumbOut = path.join(thumbDir, `${prefix}-cover.webp`)
  encoded += (await encode(path.join(srcDir, cover), coverOut, ITEM_SIZE, ITEM_QUALITY)) ? 1 : 0
  encoded += (await encode(path.join(srcDir, cover), coverThumbOut, THUMB_SIZE, THUMB_QUALITY)) ? 1 : 0

  const images = [webPath(coverOut)]
  for (let i = 0; i < others.length; i++) {
    const out = path.join(itemDir, `${prefix}-${i + 1}.webp`)
    encoded += (await encode(path.join(srcDir, others[i]), out, ITEM_SIZE, ITEM_QUALITY)) ? 1 : 0
    images.push(webPath(out))
  }

  return { images, coverImage: webPath(coverOut), coverThumbnail: webPath(coverThumbOut), encoded }
}

function findProducts(collectionSlugs) {
  const found = []
  const visible = (e) => e.isDirectory() && !e.name.startsWith(".") && !e.name.startsWith("_")
  for (const e of fs.readdirSync(SOURCE_DIR, { withFileTypes: true }).filter(visible)) {
    const dir = path.join(SOURCE_DIR, e.name)
    if (fs.existsSync(path.join(dir, "meta.json"))) {
      found.push({ slug: e.name, dir, folder: null })
      continue
    }
    if (!collectionSlugs.includes(e.name))
      fail(`catalogue/${e.name}/ has no meta.json and is not named after a collection in catalogue/_collections/`)
    for (const c of fs.readdirSync(dir, { withFileTypes: true }).filter(visible)) {
      found.push({ slug: c.name, dir: path.join(dir, c.name), folder: e.name })
    }
  }
  const seen = new Map()
  for (const p of found) {
    if (seen.has(p.slug)) fail(`Product folder "${p.slug}" appears twice: ${path.relative(ROOT, seen.get(p.slug))} and ${path.relative(ROOT, p.dir)}`)
    seen.set(p.slug, p.dir)
  }
  return found.sort((a, b) => a.slug.localeCompare(b.slug))
}

async function buildProduct({ slug, dir, folder }, taxonomy, collections) {
  const meta = readMeta(slug, dir, taxonomy, collections)
  if (folder !== meta.collection)
    fail(
      folder
        ? `${slug}: the folder is in catalogue/${folder}/, so "collection" must be "${folder}" (it is ${meta.collection ? `"${meta.collection}"` : "empty"})`
        : `${slug}: "collection" is "${meta.collection}", so move the folder into catalogue/${meta.collection}/`
    )

  const itemRoot = path.join(ITEMS_DIR, slug)
  const thumbRoot = path.join(THUMBS_DIR, slug)
  for (const d of [itemRoot, thumbRoot]) if (fs.existsSync(d)) fs.rmSync(d, { recursive: true, force: true })

  const base = {
    slug,
    name: meta.name,
    category: meta.category,
    classification: meta.classification,
    collection: meta.collection,
    releaseDate: meta.releaseDate,
    description: meta.description,
    care: meta.care,
    price: meta.price,
    hsn: meta.hsn,
    sizes: meta.sizes,
    bestseller: meta.bestseller,
    order: meta.order,
    pattern: meta.pattern,
  }

  if (meta.colors.length > 0) {
    let encoded = 0
    const colors = []
    for (const c of meta.colors) {
      const variant = await encodeVariant(
        path.join(dir, c.folder),
        `${slug}/${c.folder}`,
        path.join(itemRoot, c.slug),
        path.join(thumbRoot, c.slug),
        `${slug}-${c.slug}`
      )
      encoded += variant.encoded
      colors.push({ slug: c.slug, name: c.name, hex: c.hex, images: variant.images, coverImage: variant.coverImage, coverThumbnail: variant.coverThumbnail })
    }

    const def = colors.find((c) => c.slug === meta.defaultColor) ?? colors[0]
    const totalImages = colors.reduce((n, c) => n + c.images.length, 0)
    console.log(
      `  ok   ${slug.padEnd(28)} ${meta.category.padEnd(10)} ${meta.classification.padEnd(20)} ₹${(meta.price / 100).toLocaleString("en-IN").padStart(8)}   ${colors.length} colour(s), ${totalImages} image(s), ${encoded} encoded`
    )

    return {
      ...base,
      images: def.images,
      coverImage: def.coverImage,
      coverThumbnail: def.coverThumbnail,
      colors,
      defaultColor: def.slug,
    }
  }

  const variant = await encodeVariant(dir, slug, itemRoot, thumbRoot, slug)
  console.log(
    `  ok   ${slug.padEnd(28)} ${meta.category.padEnd(10)} ${meta.classification.padEnd(20)} ₹${(meta.price / 100).toLocaleString("en-IN").padStart(8)}   ${variant.images.length} image(s), ${variant.encoded} encoded`
  )

  return {
    ...base,
    images: variant.images,
    coverImage: variant.coverImage,
    coverThumbnail: variant.coverThumbnail,
    colors: [],
    defaultColor: null,
  }
}

function removeOrphans(productSlugs, collectionSlugs) {
  for (const base of [ITEMS_DIR, THUMBS_DIR]) {
    if (!fs.existsSync(base)) continue
    for (const entry of fs.readdirSync(base, { withFileTypes: true })) {
      if (entry.isDirectory() && !productSlugs.includes(entry.name)) {
        fs.rmSync(path.join(base, entry.name), { recursive: true, force: true })
        console.log(`  rm   ${path.relative(ROOT, path.join(base, entry.name))}`)
      }
    }
  }
  if (fs.existsSync(COLLECTIONS_DIR)) {
    for (const f of fs.readdirSync(COLLECTIONS_DIR)) {
      if (!collectionSlugs.includes(path.parse(f).name)) {
        fs.rmSync(path.join(COLLECTIONS_DIR, f), { force: true })
        console.log(`  rm   ${path.relative(ROOT, path.join(COLLECTIONS_DIR, f))}`)
      }
    }
  }
}

function writeShopTs(products, taxonomy) {
  const src = `export const productCategories = ${JSON.stringify(CATEGORIES)} as const

export type ProductCategory = typeof productCategories[number]

export const sizeOptionsByCategory: Record<ProductCategory, readonly string[]> = ${JSON.stringify(SIZE_OPTIONS_BY_CATEGORY, null, 2)}

export interface Classification {
  slug: string
  title: string
}

export interface ProductColor {
  slug: string
  name: string
  hex: string
  images: string[]
  coverImage: string
  coverThumbnail: string
}

export interface Product {
  slug: string
  name: string
  category: ProductCategory
  classification: string
  collection: string | null
  releaseDate: string
  description: string
  care: string | null
  price: number
  hsn: string
  sizes: string[]
  bestseller: boolean
  order: number
  images: string[]
  coverImage: string
  coverThumbnail: string
  colors: ProductColor[]
  defaultColor: string | null
  pattern: ProductPattern | null
}

export interface ProductPattern {
  app: "men" | "women" | "girls" | "boys"
  garment: string
  name: string
  options: Record<string, string>
}

export const classifications: Classification[] = ${JSON.stringify(taxonomy, null, 2)}

export const products: Product[] = ${JSON.stringify(products, null, 2)}
`
  fs.writeFileSync(SHOP_TS, src)
}

function writeCollectionsTs(collections) {
  const src = `export interface Collection {
  slug: string
  name: string
  season: string
  releaseDate: string
  description: string
  order: number
  coverImage: string
}

export const collections: Collection[] = ${JSON.stringify(collections, null, 2)}
`
  fs.writeFileSync(COLLECTIONS_TS, src)
}

async function main() {
  if (!fs.existsSync(SOURCE_DIR)) fail(`Source folder not found: ${path.relative(ROOT, SOURCE_DIR)}`)

  const taxonomy = readTaxonomy()

  const collectionSlugs = fs.existsSync(COLLECTIONS_SRC)
    ? fs.readdirSync(COLLECTIONS_SRC, { withFileTypes: true }).filter((e) => e.isDirectory() && !e.name.startsWith(".")).map((e) => e.name).sort()
    : []

  const productDirs = findProducts(collectionSlugs)
  const productSlugs = productDirs.map((p) => p.slug)

  console.log(`\nBuilding catalogue: ${collectionSlugs.length} collection(s), ${productSlugs.length} product(s)${force ? " (force)" : ""}\n`)

  const collections = []
  for (const slug of collectionSlugs) collections.push(await buildCollection(slug))
  const collectionMap = new Map(collections.map((c) => [c.slug, c]))
  collections.sort((a, b) => a.order - b.order || b.releaseDate.localeCompare(a.releaseDate))

  const products = []
  for (const p of productDirs) products.push(await buildProduct(p, taxonomy, collectionMap))

  const names = new Map()
  for (const p of products) {
    const key = p.name.toLowerCase()
    if (names.has(key)) fail(`Duplicate product name "${p.name}" in ${names.get(key)} and ${p.slug} (names must be unique)`)
    names.set(key, p.slug)
  }
  for (const c of collections) {
    if (!products.some((p) => p.collection === c.slug)) console.log(`       warning: collection ${c.slug} has no products`)
  }

  products.sort((a, b) => a.category.localeCompare(b.category) || a.order - b.order || a.name.localeCompare(b.name))

  removeOrphans(productSlugs, collectionSlugs)
  writeShopTs(products, taxonomy)
  writeCollectionsTs(collections)

  const byCat = CATEGORIES.map((c) => `${c}: ${products.filter((p) => p.category === c).length}`).join(", ")
  console.log(`\nWrote ${path.relative(ROOT, SHOP_TS)} with ${products.length} product(s) (${byCat})`)
  console.log(`Wrote ${path.relative(ROOT, COLLECTIONS_TS)} with ${collections.length} collection(s)\n`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
