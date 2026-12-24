export const productCategories = ["menswear","womenswear","kidswear","accessories"] as const

export type ProductCategory = typeof productCategories[number]

export const sizeOptionsByCategory: Record<ProductCategory, readonly string[]> = {
  "menswear": [
    "S",
    "M",
    "L",
    "XL",
    "XXL",
    "XXXL"
  ],
  "womenswear": [
    "S",
    "M",
    "L",
    "XL",
    "XXL",
    "XXXL"
  ],
  "kidswear": [
    "2-3Y",
    "3-4Y",
    "4-5Y",
    "5-6Y",
    "6-7Y",
    "7-8Y",
    "8-9Y",
    "9-10Y",
    "10-11Y",
    "11-12Y",
    "12-13Y",
    "13-14Y"
  ],
  "accessories": [
    "ONE SIZE"
  ]
}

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

export const classifications: Classification[] = [
  {
    "slug": "ethnic-wear",
    "title": "Ethnic Wear"
  },
  {
    "slug": "leisurewear",
    "title": "Leisurewear"
  },
  {
    "slug": "partywear",
    "title": "Partywear"
  },
  {
    "slug": "formalwear",
    "title": "Formalwear"
  },
  {
    "slug": "occasionwear",
    "title": "Occasionwear"
  },
  {
    "slug": "outerwear",
    "title": "Outerwear"
  },
  {
    "slug": "playwear",
    "title": "Playwear"
  },
  {
    "slug": "shirts",
    "title": "Shirts"
  },
  {
    "slug": "dresses-gowns",
    "title": "Dresses & Gowns"
  },
  {
    "slug": "tops-shirts",
    "title": "Tops & Shirts"
  },
  {
    "slug": "bottoms",
    "title": "Bottoms"
  },
  {
    "slug": "co-ord-sets",
    "title": "Co-ord Sets"
  },
  {
    "slug": "bags",
    "title": "Bags"
  },
  {
    "slug": "jewellery",
    "title": "Jewellery"
  },
  {
    "slug": "belts",
    "title": "Belts"
  },
  {
    "slug": "scarves-stoles",
    "title": "Scarves & Stoles"
  },
  {
    "slug": "footwear",
    "title": "Footwear"
  },
  {
    "slug": "headwear",
    "title": "Headwear"
  },
  {
    "slug": "other-accessories",
    "title": "Other Accessories"
  }
]

export const products: Product[] = [
  {
    "slug": "alter-ego-top",
    "name": "Alter Ego Top",
    "category": "menswear",
    "classification": "shirts",
    "collection": "the-lovers-game",
    "releaseDate": "2026-12-15",
    "description": "Turtle neck top featuring a smooth finish\nComponents: Shirt\nSurface: Plain\nFabric: Silk Satin",
    "care": null,
    "price": 499000,
    "hsn": "6205",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "bestseller": false,
    "order": 10,
    "pattern": {
      "app": "men",
      "garment": "shirt",
      "name": "Shirt (dress shirt)",
      "options": {
        "shirt-sleeve": "full"
      }
    },
    "images": [
      "/images/shop/items/alter-ego-top/violet/alter-ego-top-violet-cover.webp",
      "/images/shop/items/alter-ego-top/violet/alter-ego-top-violet-1.webp",
      "/images/shop/items/alter-ego-top/violet/alter-ego-top-violet-2.webp",
      "/images/shop/items/alter-ego-top/violet/alter-ego-top-violet-3.webp"
    ],
    "coverImage": "/images/shop/items/alter-ego-top/violet/alter-ego-top-violet-cover.webp",
    "coverThumbnail": "/images/shop/thumbnails/alter-ego-top/violet/alter-ego-top-violet-cover.webp",
    "colors": [
      {
        "slug": "red",
        "name": "Red",
        "hex": "#6d0000",
        "images": [
          "/images/shop/items/alter-ego-top/red/alter-ego-top-red-cover.webp",
          "/images/shop/items/alter-ego-top/red/alter-ego-top-red-1.webp",
          "/images/shop/items/alter-ego-top/red/alter-ego-top-red-2.webp",
          "/images/shop/items/alter-ego-top/red/alter-ego-top-red-3.webp"
        ],
        "coverImage": "/images/shop/items/alter-ego-top/red/alter-ego-top-red-cover.webp",
        "coverThumbnail": "/images/shop/thumbnails/alter-ego-top/red/alter-ego-top-red-cover.webp"
      },
      {
        "slug": "violet",
        "name": "Violet",
        "hex": "#582063",
        "images": [
          "/images/shop/items/alter-ego-top/violet/alter-ego-top-violet-cover.webp",
          "/images/shop/items/alter-ego-top/violet/alter-ego-top-violet-1.webp",
          "/images/shop/items/alter-ego-top/violet/alter-ego-top-violet-2.webp",
          "/images/shop/items/alter-ego-top/violet/alter-ego-top-violet-3.webp"
        ],
        "coverImage": "/images/shop/items/alter-ego-top/violet/alter-ego-top-violet-cover.webp",
        "coverThumbnail": "/images/shop/thumbnails/alter-ego-top/violet/alter-ego-top-violet-cover.webp"
      },
      {
        "slug": "dusty-rose",
        "name": "Dusty Rose",
        "hex": "#be9c9a",
        "images": [
          "/images/shop/items/alter-ego-top/dusty-rose/alter-ego-top-dusty-rose-cover.webp",
          "/images/shop/items/alter-ego-top/dusty-rose/alter-ego-top-dusty-rose-1.webp",
          "/images/shop/items/alter-ego-top/dusty-rose/alter-ego-top-dusty-rose-2.webp",
          "/images/shop/items/alter-ego-top/dusty-rose/alter-ego-top-dusty-rose-3.webp"
        ],
        "coverImage": "/images/shop/items/alter-ego-top/dusty-rose/alter-ego-top-dusty-rose-cover.webp",
        "coverThumbnail": "/images/shop/thumbnails/alter-ego-top/dusty-rose/alter-ego-top-dusty-rose-cover.webp"
      },
      {
        "slug": "black",
        "name": "Black",
        "hex": "#131311",
        "images": [
          "/images/shop/items/alter-ego-top/black/alter-ego-top-black-cover.webp",
          "/images/shop/items/alter-ego-top/black/alter-ego-top-black-1.webp",
          "/images/shop/items/alter-ego-top/black/alter-ego-top-black-2.webp",
          "/images/shop/items/alter-ego-top/black/alter-ego-top-black-3.webp"
        ],
        "coverImage": "/images/shop/items/alter-ego-top/black/alter-ego-top-black-cover.webp",
        "coverThumbnail": "/images/shop/thumbnails/alter-ego-top/black/alter-ego-top-black-cover.webp"
      },
      {
        "slug": "white",
        "name": "White",
        "hex": "#f6f5f0",
        "images": [
          "/images/shop/items/alter-ego-top/white/alter-ego-top-white-cover.webp",
          "/images/shop/items/alter-ego-top/white/alter-ego-top-white-1.webp",
          "/images/shop/items/alter-ego-top/white/alter-ego-top-white-2.webp",
          "/images/shop/items/alter-ego-top/white/alter-ego-top-white-3.webp"
        ],
        "coverImage": "/images/shop/items/alter-ego-top/white/alter-ego-top-white-cover.webp",
        "coverThumbnail": "/images/shop/thumbnails/alter-ego-top/white/alter-ego-top-white-cover.webp"
      }
    ],
    "defaultColor": "violet"
  },
  {
    "slug": "born-after-dark-shirt",
    "name": "Born After Dark Shirt",
    "category": "menswear",
    "classification": "shirts",
    "collection": "into-the-night",
    "releaseDate": "2026-11-25",
    "description": "Classic Dagger Collar Shirt in Solid Satin Crepe, Featuring a Sleek Minimalist Silhouette\nComponents: Shirt\nSurface: Plain / No Embellishment\nFabric: Satin Crepe",
    "care": null,
    "price": 499000,
    "hsn": "6205",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "bestseller": false,
    "order": 10,
    "pattern": {
      "app": "men",
      "garment": "shirt",
      "name": "Shirt (dress shirt)",
      "options": {
        "shirt-sleeve": "full"
      }
    },
    "images": [
      "/images/shop/items/born-after-dark-shirt/black/born-after-dark-shirt-black-cover.webp",
      "/images/shop/items/born-after-dark-shirt/black/born-after-dark-shirt-black-1.webp",
      "/images/shop/items/born-after-dark-shirt/black/born-after-dark-shirt-black-2.webp",
      "/images/shop/items/born-after-dark-shirt/black/born-after-dark-shirt-black-3.webp"
    ],
    "coverImage": "/images/shop/items/born-after-dark-shirt/black/born-after-dark-shirt-black-cover.webp",
    "coverThumbnail": "/images/shop/thumbnails/born-after-dark-shirt/black/born-after-dark-shirt-black-cover.webp",
    "colors": [
      {
        "slug": "white",
        "name": "White",
        "hex": "#ffffff",
        "images": [
          "/images/shop/items/born-after-dark-shirt/white/born-after-dark-shirt-white-cover.webp",
          "/images/shop/items/born-after-dark-shirt/white/born-after-dark-shirt-white-1.webp",
          "/images/shop/items/born-after-dark-shirt/white/born-after-dark-shirt-white-2.webp"
        ],
        "coverImage": "/images/shop/items/born-after-dark-shirt/white/born-after-dark-shirt-white-cover.webp",
        "coverThumbnail": "/images/shop/thumbnails/born-after-dark-shirt/white/born-after-dark-shirt-white-cover.webp"
      },
      {
        "slug": "black",
        "name": "Black",
        "hex": "#000000",
        "images": [
          "/images/shop/items/born-after-dark-shirt/black/born-after-dark-shirt-black-cover.webp",
          "/images/shop/items/born-after-dark-shirt/black/born-after-dark-shirt-black-1.webp",
          "/images/shop/items/born-after-dark-shirt/black/born-after-dark-shirt-black-2.webp",
          "/images/shop/items/born-after-dark-shirt/black/born-after-dark-shirt-black-3.webp"
        ],
        "coverImage": "/images/shop/items/born-after-dark-shirt/black/born-after-dark-shirt-black-cover.webp",
        "coverThumbnail": "/images/shop/thumbnails/born-after-dark-shirt/black/born-after-dark-shirt-black-cover.webp"
      },
      {
        "slug": "wine",
        "name": "Wine",
        "hex": "#722f37",
        "images": [
          "/images/shop/items/born-after-dark-shirt/wine/born-after-dark-shirt-wine-cover.webp",
          "/images/shop/items/born-after-dark-shirt/wine/born-after-dark-shirt-wine-1.webp",
          "/images/shop/items/born-after-dark-shirt/wine/born-after-dark-shirt-wine-2.webp",
          "/images/shop/items/born-after-dark-shirt/wine/born-after-dark-shirt-wine-3.webp"
        ],
        "coverImage": "/images/shop/items/born-after-dark-shirt/wine/born-after-dark-shirt-wine-cover.webp",
        "coverThumbnail": "/images/shop/thumbnails/born-after-dark-shirt/wine/born-after-dark-shirt-wine-cover.webp"
      },
      {
        "slug": "beige",
        "name": "Beige",
        "hex": "#f5f5dc",
        "images": [
          "/images/shop/items/born-after-dark-shirt/beige/born-after-dark-shirt-beige-cover.webp",
          "/images/shop/items/born-after-dark-shirt/beige/born-after-dark-shirt-beige-1.webp",
          "/images/shop/items/born-after-dark-shirt/beige/born-after-dark-shirt-beige-2.webp",
          "/images/shop/items/born-after-dark-shirt/beige/born-after-dark-shirt-beige-3.webp"
        ],
        "coverImage": "/images/shop/items/born-after-dark-shirt/beige/born-after-dark-shirt-beige-cover.webp",
        "coverThumbnail": "/images/shop/thumbnails/born-after-dark-shirt/beige/born-after-dark-shirt-beige-cover.webp"
      }
    ],
    "defaultColor": "black"
  },
  {
    "slug": "coastline-jacket",
    "name": "Coastline Jacket",
    "category": "menswear",
    "classification": "outerwear",
    "collection": "into-the-night",
    "releaseDate": "2026-11-25",
    "description": "Contemporary Statement Blazer in Ivory and Midnight Blue, Featuring Bold Abstract Patterns with Dual Sequin Embellishments\nComponents: Blazer\nSurface: Dual Sequin Embellishment\nFabric: Sequin Net Lycra",
    "care": null,
    "price": 1499000,
    "hsn": "6203",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "bestseller": false,
    "order": 10,
    "pattern": {
      "app": "men",
      "garment": "jacket",
      "name": "Jacket (single-breasted)",
      "options": {
        "jacket-length": "classic"
      }
    },
    "images": [
      "/images/shop/items/coastline-jacket/coastline-jacket-cover.webp",
      "/images/shop/items/coastline-jacket/coastline-jacket-1.webp",
      "/images/shop/items/coastline-jacket/coastline-jacket-2.webp",
      "/images/shop/items/coastline-jacket/coastline-jacket-3.webp",
      "/images/shop/items/coastline-jacket/coastline-jacket-4.webp"
    ],
    "coverImage": "/images/shop/items/coastline-jacket/coastline-jacket-cover.webp",
    "coverThumbnail": "/images/shop/thumbnails/coastline-jacket/coastline-jacket-cover.webp",
    "colors": [],
    "defaultColor": null
  },
  {
    "slug": "dark-romance-shirt",
    "name": "Dark Romance Shirt",
    "category": "menswear",
    "classification": "shirts",
    "collection": "into-the-night",
    "releaseDate": "2026-11-25",
    "description": "Ornate Statement Shirt in Champagne and Black, Intricately Embellished with Baroque-Inspired Motifs\nComponents: Shirt\nSurface: Intricate Thread Embroidery, Sequin and Bead Embellishments\nFabric: imported organza and satin crepe",
    "care": null,
    "price": 1099000,
    "hsn": "6205",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "bestseller": false,
    "order": 10,
    "pattern": {
      "app": "men",
      "garment": "casual",
      "name": "Casual shirt",
      "options": {
        "shirt-sleeve": "full"
      }
    },
    "images": [
      "/images/shop/items/dark-romance-shirt/dark-romance-shirt-cover.webp",
      "/images/shop/items/dark-romance-shirt/dark-romance-shirt-1.webp",
      "/images/shop/items/dark-romance-shirt/dark-romance-shirt-2.webp",
      "/images/shop/items/dark-romance-shirt/dark-romance-shirt-3.webp"
    ],
    "coverImage": "/images/shop/items/dark-romance-shirt/dark-romance-shirt-cover.webp",
    "coverThumbnail": "/images/shop/thumbnails/dark-romance-shirt/dark-romance-shirt-cover.webp",
    "colors": [],
    "defaultColor": null
  },
  {
    "slug": "dotted-swiss-shirt",
    "name": "Dotted Swiss Shirt",
    "category": "menswear",
    "classification": "shirts",
    "collection": "the-lovers-game",
    "releaseDate": "2026-12-15",
    "description": "A classic polka dot print shirt featuring a smooth finish and a hidden button placket\nComponents: Shirt\nSurface: Print\nFabric: Satin",
    "care": null,
    "price": 499000,
    "hsn": "6205",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "bestseller": false,
    "order": 10,
    "pattern": {
      "app": "men",
      "garment": "shirt",
      "name": "Shirt (dress shirt)",
      "options": {
        "shirt-sleeve": "full"
      }
    },
    "images": [
      "/images/shop/items/dotted-swiss-shirt/dotted-swiss-shirt-cover.webp",
      "/images/shop/items/dotted-swiss-shirt/dotted-swiss-shirt-1.webp",
      "/images/shop/items/dotted-swiss-shirt/dotted-swiss-shirt-2.webp",
      "/images/shop/items/dotted-swiss-shirt/dotted-swiss-shirt-3.webp"
    ],
    "coverImage": "/images/shop/items/dotted-swiss-shirt/dotted-swiss-shirt-cover.webp",
    "coverThumbnail": "/images/shop/thumbnails/dotted-swiss-shirt/dotted-swiss-shirt-cover.webp",
    "colors": [],
    "defaultColor": null
  },
  {
    "slug": "golden-haze-shirt",
    "name": "Golden Haze Shirt",
    "category": "menswear",
    "classification": "shirts",
    "collection": "into-the-night",
    "releaseDate": "2026-11-25",
    "description": "Elegant Lace Sequin Shirt Featuring Intricate Lace Detailing and All-Over Sequin Embellishments\nComponents: Shirt\nSurface: Lace Detailing with Sequin Embellishment\nFabric: Lace and Sequin Fabric",
    "care": null,
    "price": 1099000,
    "hsn": "6205",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "bestseller": false,
    "order": 10,
    "pattern": {
      "app": "men",
      "garment": "shirt",
      "name": "Shirt (dress shirt)",
      "options": {
        "shirt-sleeve": "full"
      }
    },
    "images": [
      "/images/shop/items/golden-haze-shirt/golden-haze-shirt-cover.webp",
      "/images/shop/items/golden-haze-shirt/golden-haze-shirt-1.webp",
      "/images/shop/items/golden-haze-shirt/golden-haze-shirt-2.webp",
      "/images/shop/items/golden-haze-shirt/golden-haze-shirt-3.webp",
      "/images/shop/items/golden-haze-shirt/golden-haze-shirt-4.webp"
    ],
    "coverImage": "/images/shop/items/golden-haze-shirt/golden-haze-shirt-cover.webp",
    "coverThumbnail": "/images/shop/thumbnails/golden-haze-shirt/golden-haze-shirt-cover.webp",
    "colors": [],
    "defaultColor": null
  },
  {
    "slug": "lamour-jacket",
    "name": "L'Amour Jacket",
    "category": "menswear",
    "classification": "outerwear",
    "collection": "the-lovers-game",
    "releaseDate": "2026-12-15",
    "description": "Velvet jacket with statement heart-shaped buttons\nComponents: Jacket\nSurface: Plain\nFabric: Velvet",
    "care": null,
    "price": 599000,
    "hsn": "6203",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "bestseller": false,
    "order": 10,
    "pattern": {
      "app": "men",
      "garment": "casual",
      "name": "Casual shirt",
      "options": {
        "shirt-sleeve": "full"
      }
    },
    "images": [
      "/images/shop/items/lamour-jacket/lamour-jacket-cover.webp",
      "/images/shop/items/lamour-jacket/lamour-jacket-1.webp",
      "/images/shop/items/lamour-jacket/lamour-jacket-2.webp",
      "/images/shop/items/lamour-jacket/lamour-jacket-3.webp",
      "/images/shop/items/lamour-jacket/lamour-jacket-4.webp"
    ],
    "coverImage": "/images/shop/items/lamour-jacket/lamour-jacket-cover.webp",
    "coverThumbnail": "/images/shop/thumbnails/lamour-jacket/lamour-jacket-cover.webp",
    "colors": [],
    "defaultColor": null
  },
  {
    "slug": "laurent-jacket",
    "name": "Laurent Jacket",
    "category": "menswear",
    "classification": "outerwear",
    "collection": "into-the-night",
    "releaseDate": "2026-11-25",
    "description": "Ornate Statement Tweed Jacket , Intricately Embellished with sequins\nComponents: Tweed Jacket\nSurface: Sequins and thread work\nFabric: Imported Premium tweed",
    "care": null,
    "price": 999000,
    "hsn": "6203",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "bestseller": false,
    "order": 10,
    "pattern": {
      "app": "men",
      "garment": "bomber",
      "name": "Bomber jacket (rib bands, zip front)",
      "options": {}
    },
    "images": [
      "/images/shop/items/laurent-jacket/caramel/laurent-jacket-caramel-cover.webp",
      "/images/shop/items/laurent-jacket/caramel/laurent-jacket-caramel-1.webp",
      "/images/shop/items/laurent-jacket/caramel/laurent-jacket-caramel-2.webp",
      "/images/shop/items/laurent-jacket/caramel/laurent-jacket-caramel-3.webp"
    ],
    "coverImage": "/images/shop/items/laurent-jacket/caramel/laurent-jacket-caramel-cover.webp",
    "coverThumbnail": "/images/shop/thumbnails/laurent-jacket/caramel/laurent-jacket-caramel-cover.webp",
    "colors": [
      {
        "slug": "caramel",
        "name": "Caramel",
        "hex": "#b57e3f",
        "images": [
          "/images/shop/items/laurent-jacket/caramel/laurent-jacket-caramel-cover.webp",
          "/images/shop/items/laurent-jacket/caramel/laurent-jacket-caramel-1.webp",
          "/images/shop/items/laurent-jacket/caramel/laurent-jacket-caramel-2.webp",
          "/images/shop/items/laurent-jacket/caramel/laurent-jacket-caramel-3.webp"
        ],
        "coverImage": "/images/shop/items/laurent-jacket/caramel/laurent-jacket-caramel-cover.webp",
        "coverThumbnail": "/images/shop/thumbnails/laurent-jacket/caramel/laurent-jacket-caramel-cover.webp"
      },
      {
        "slug": "black",
        "name": "Black",
        "hex": "#000000",
        "images": [
          "/images/shop/items/laurent-jacket/black/laurent-jacket-black-cover.webp",
          "/images/shop/items/laurent-jacket/black/laurent-jacket-black-1.webp",
          "/images/shop/items/laurent-jacket/black/laurent-jacket-black-2.webp",
          "/images/shop/items/laurent-jacket/black/laurent-jacket-black-3.webp"
        ],
        "coverImage": "/images/shop/items/laurent-jacket/black/laurent-jacket-black-cover.webp",
        "coverThumbnail": "/images/shop/thumbnails/laurent-jacket/black/laurent-jacket-black-cover.webp"
      },
      {
        "slug": "black-metallic",
        "name": "Black Metallic",
        "hex": "#000000",
        "images": [
          "/images/shop/items/laurent-jacket/black-metallic/laurent-jacket-black-metallic-cover.webp",
          "/images/shop/items/laurent-jacket/black-metallic/laurent-jacket-black-metallic-1.webp",
          "/images/shop/items/laurent-jacket/black-metallic/laurent-jacket-black-metallic-2.webp",
          "/images/shop/items/laurent-jacket/black-metallic/laurent-jacket-black-metallic-3.webp"
        ],
        "coverImage": "/images/shop/items/laurent-jacket/black-metallic/laurent-jacket-black-metallic-cover.webp",
        "coverThumbnail": "/images/shop/thumbnails/laurent-jacket/black-metallic/laurent-jacket-black-metallic-cover.webp"
      }
    ],
    "defaultColor": "caramel"
  },
  {
    "slug": "lovers-code-shirt",
    "name": "Lover's Code Shirt",
    "category": "menswear",
    "classification": "shirts",
    "collection": "the-lovers-game",
    "releaseDate": "2026-12-15",
    "description": "Classic dagger collar signature crush satin foil shirt\nComponents: Shirt\nSurface: Foil Print\nFabric: Crush Satin",
    "care": null,
    "price": 499000,
    "hsn": "6205",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "bestseller": false,
    "order": 10,
    "pattern": {
      "app": "men",
      "garment": "shirt",
      "name": "Shirt (dress shirt)",
      "options": {
        "shirt-sleeve": "full"
      }
    },
    "images": [
      "/images/shop/items/lovers-code-shirt/champagne/lovers-code-shirt-champagne-cover.webp",
      "/images/shop/items/lovers-code-shirt/champagne/lovers-code-shirt-champagne-1.webp",
      "/images/shop/items/lovers-code-shirt/champagne/lovers-code-shirt-champagne-2.webp",
      "/images/shop/items/lovers-code-shirt/champagne/lovers-code-shirt-champagne-3.webp"
    ],
    "coverImage": "/images/shop/items/lovers-code-shirt/champagne/lovers-code-shirt-champagne-cover.webp",
    "coverThumbnail": "/images/shop/thumbnails/lovers-code-shirt/champagne/lovers-code-shirt-champagne-cover.webp",
    "colors": [
      {
        "slug": "black",
        "name": "Black",
        "hex": "#131311",
        "images": [
          "/images/shop/items/lovers-code-shirt/black/lovers-code-shirt-black-cover.webp",
          "/images/shop/items/lovers-code-shirt/black/lovers-code-shirt-black-1.webp",
          "/images/shop/items/lovers-code-shirt/black/lovers-code-shirt-black-2.webp",
          "/images/shop/items/lovers-code-shirt/black/lovers-code-shirt-black-3.webp"
        ],
        "coverImage": "/images/shop/items/lovers-code-shirt/black/lovers-code-shirt-black-cover.webp",
        "coverThumbnail": "/images/shop/thumbnails/lovers-code-shirt/black/lovers-code-shirt-black-cover.webp"
      },
      {
        "slug": "champagne",
        "name": "Champagne",
        "hex": "#f7e7ce",
        "images": [
          "/images/shop/items/lovers-code-shirt/champagne/lovers-code-shirt-champagne-cover.webp",
          "/images/shop/items/lovers-code-shirt/champagne/lovers-code-shirt-champagne-1.webp",
          "/images/shop/items/lovers-code-shirt/champagne/lovers-code-shirt-champagne-2.webp",
          "/images/shop/items/lovers-code-shirt/champagne/lovers-code-shirt-champagne-3.webp"
        ],
        "coverImage": "/images/shop/items/lovers-code-shirt/champagne/lovers-code-shirt-champagne-cover.webp",
        "coverThumbnail": "/images/shop/thumbnails/lovers-code-shirt/champagne/lovers-code-shirt-champagne-cover.webp"
      }
    ],
    "defaultColor": "champagne"
  },
  {
    "slug": "midnight-affair-dual-pocket-shirt",
    "name": "Midnight Affair Dual Pocket Shirt",
    "category": "menswear",
    "classification": "shirts",
    "collection": "the-lovers-game",
    "releaseDate": "2026-12-15",
    "description": "Shirt featuring a smooth finish, button-down front and dual flap pockets\nComponents: Shirt\nSurface: Plain\nFabric: Heavy Satin",
    "care": null,
    "price": 499000,
    "hsn": "6205",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "bestseller": false,
    "order": 10,
    "pattern": {
      "app": "men",
      "garment": "casual",
      "name": "Casual shirt",
      "options": {
        "shirt-sleeve": "full"
      }
    },
    "images": [
      "/images/shop/items/midnight-affair-dual-pocket-shirt/red/midnight-affair-dual-pocket-shirt-red-cover.webp",
      "/images/shop/items/midnight-affair-dual-pocket-shirt/red/midnight-affair-dual-pocket-shirt-red-1.webp",
      "/images/shop/items/midnight-affair-dual-pocket-shirt/red/midnight-affair-dual-pocket-shirt-red-2.webp"
    ],
    "coverImage": "/images/shop/items/midnight-affair-dual-pocket-shirt/red/midnight-affair-dual-pocket-shirt-red-cover.webp",
    "coverThumbnail": "/images/shop/thumbnails/midnight-affair-dual-pocket-shirt/red/midnight-affair-dual-pocket-shirt-red-cover.webp",
    "colors": [
      {
        "slug": "red",
        "name": "Red",
        "hex": "#6d0000",
        "images": [
          "/images/shop/items/midnight-affair-dual-pocket-shirt/red/midnight-affair-dual-pocket-shirt-red-cover.webp",
          "/images/shop/items/midnight-affair-dual-pocket-shirt/red/midnight-affair-dual-pocket-shirt-red-1.webp",
          "/images/shop/items/midnight-affair-dual-pocket-shirt/red/midnight-affair-dual-pocket-shirt-red-2.webp"
        ],
        "coverImage": "/images/shop/items/midnight-affair-dual-pocket-shirt/red/midnight-affair-dual-pocket-shirt-red-cover.webp",
        "coverThumbnail": "/images/shop/thumbnails/midnight-affair-dual-pocket-shirt/red/midnight-affair-dual-pocket-shirt-red-cover.webp"
      },
      {
        "slug": "white",
        "name": "White",
        "hex": "#f6f5f0",
        "images": [
          "/images/shop/items/midnight-affair-dual-pocket-shirt/white/midnight-affair-dual-pocket-shirt-white-cover.webp",
          "/images/shop/items/midnight-affair-dual-pocket-shirt/white/midnight-affair-dual-pocket-shirt-white-1.webp",
          "/images/shop/items/midnight-affair-dual-pocket-shirt/white/midnight-affair-dual-pocket-shirt-white-2.webp"
        ],
        "coverImage": "/images/shop/items/midnight-affair-dual-pocket-shirt/white/midnight-affair-dual-pocket-shirt-white-cover.webp",
        "coverThumbnail": "/images/shop/thumbnails/midnight-affair-dual-pocket-shirt/white/midnight-affair-dual-pocket-shirt-white-cover.webp"
      }
    ],
    "defaultColor": "red"
  },
  {
    "slug": "petal-prince-jacket",
    "name": "Petal Prince Jacket",
    "category": "menswear",
    "classification": "outerwear",
    "collection": "the-lovers-game",
    "releaseDate": "2026-12-15",
    "description": "Exquisitely crafted net jacket featuring sculptural 3D rose detailing\nComponents: Jacket\nSurface: 3D rosette embroidery\nFabric: Floral Net",
    "care": null,
    "price": 799000,
    "hsn": "6203",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "bestseller": false,
    "order": 10,
    "pattern": {
      "app": "men",
      "garment": "bomber",
      "name": "Bomber jacket (rib bands, zip front)",
      "options": {}
    },
    "images": [
      "/images/shop/items/petal-prince-jacket/petal-prince-jacket-cover.webp",
      "/images/shop/items/petal-prince-jacket/petal-prince-jacket-1.webp",
      "/images/shop/items/petal-prince-jacket/petal-prince-jacket-2.webp",
      "/images/shop/items/petal-prince-jacket/petal-prince-jacket-3.webp"
    ],
    "coverImage": "/images/shop/items/petal-prince-jacket/petal-prince-jacket-cover.webp",
    "coverThumbnail": "/images/shop/thumbnails/petal-prince-jacket/petal-prince-jacket-cover.webp",
    "colors": [],
    "defaultColor": null
  },
  {
    "slug": "rib-knit-henley",
    "name": "Rib Knit Henley",
    "category": "menswear",
    "classification": "shirts",
    "collection": "into-the-night",
    "releaseDate": "2026-11-25",
    "description": "Ribbed Velvet Henley Top Featuring a Contemporary Zip-Front Neckline\nComponents: Henley Top\nSurface: Ribbed Texture\nFabric: Rib Knit Velvet",
    "care": null,
    "price": 599000,
    "hsn": "6205",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "bestseller": false,
    "order": 10,
    "pattern": {
      "app": "men",
      "garment": "henley",
      "name": "Knit henley (zip placket, knit collar)",
      "options": {}
    },
    "images": [
      "/images/shop/items/rib-knit-henley/rib-knit-henley-cover.webp",
      "/images/shop/items/rib-knit-henley/rib-knit-henley-1.webp",
      "/images/shop/items/rib-knit-henley/rib-knit-henley-2.webp",
      "/images/shop/items/rib-knit-henley/rib-knit-henley-3.webp",
      "/images/shop/items/rib-knit-henley/rib-knit-henley-4.webp"
    ],
    "coverImage": "/images/shop/items/rib-knit-henley/rib-knit-henley-cover.webp",
    "coverThumbnail": "/images/shop/thumbnails/rib-knit-henley/rib-knit-henley-cover.webp",
    "colors": [],
    "defaultColor": null
  },
  {
    "slug": "signature-heart-shawl-collar-shirt",
    "name": "Signature Heart Shawl Collar Shirt",
    "category": "menswear",
    "classification": "shirts",
    "collection": "the-lovers-game",
    "releaseDate": "2026-12-15",
    "description": "A refined velvet shirt featuring an elegant shawl collar, bringing understated luxury and sophisticated allure to evening dressing\nComponents: Shirt\nSurface: Plain\nFabric: Silk Velvet",
    "care": null,
    "price": 499000,
    "hsn": "6205",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "bestseller": false,
    "order": 10,
    "pattern": {
      "app": "men",
      "garment": "jacketdb",
      "name": "Jacket (double-breasted)",
      "options": {
        "jacket-length": "classic"
      }
    },
    "images": [
      "/images/shop/items/signature-heart-shawl-collar-shirt/green/signature-heart-shawl-collar-shirt-green-cover.webp",
      "/images/shop/items/signature-heart-shawl-collar-shirt/green/signature-heart-shawl-collar-shirt-green-1.webp",
      "/images/shop/items/signature-heart-shawl-collar-shirt/green/signature-heart-shawl-collar-shirt-green-2.webp",
      "/images/shop/items/signature-heart-shawl-collar-shirt/green/signature-heart-shawl-collar-shirt-green-3.webp"
    ],
    "coverImage": "/images/shop/items/signature-heart-shawl-collar-shirt/green/signature-heart-shawl-collar-shirt-green-cover.webp",
    "coverThumbnail": "/images/shop/thumbnails/signature-heart-shawl-collar-shirt/green/signature-heart-shawl-collar-shirt-green-cover.webp",
    "colors": [
      {
        "slug": "red",
        "name": "Red",
        "hex": "#6d0000",
        "images": [
          "/images/shop/items/signature-heart-shawl-collar-shirt/red/signature-heart-shawl-collar-shirt-red-cover.webp",
          "/images/shop/items/signature-heart-shawl-collar-shirt/red/signature-heart-shawl-collar-shirt-red-1.webp",
          "/images/shop/items/signature-heart-shawl-collar-shirt/red/signature-heart-shawl-collar-shirt-red-2.webp",
          "/images/shop/items/signature-heart-shawl-collar-shirt/red/signature-heart-shawl-collar-shirt-red-3.webp"
        ],
        "coverImage": "/images/shop/items/signature-heart-shawl-collar-shirt/red/signature-heart-shawl-collar-shirt-red-cover.webp",
        "coverThumbnail": "/images/shop/thumbnails/signature-heart-shawl-collar-shirt/red/signature-heart-shawl-collar-shirt-red-cover.webp"
      },
      {
        "slug": "green",
        "name": "Green",
        "hex": "#15472a",
        "images": [
          "/images/shop/items/signature-heart-shawl-collar-shirt/green/signature-heart-shawl-collar-shirt-green-cover.webp",
          "/images/shop/items/signature-heart-shawl-collar-shirt/green/signature-heart-shawl-collar-shirt-green-1.webp",
          "/images/shop/items/signature-heart-shawl-collar-shirt/green/signature-heart-shawl-collar-shirt-green-2.webp",
          "/images/shop/items/signature-heart-shawl-collar-shirt/green/signature-heart-shawl-collar-shirt-green-3.webp"
        ],
        "coverImage": "/images/shop/items/signature-heart-shawl-collar-shirt/green/signature-heart-shawl-collar-shirt-green-cover.webp",
        "coverThumbnail": "/images/shop/thumbnails/signature-heart-shawl-collar-shirt/green/signature-heart-shawl-collar-shirt-green-cover.webp"
      }
    ],
    "defaultColor": "green"
  },
  {
    "slug": "the-godfather-blazer",
    "name": "The Godfather Blazer",
    "category": "menswear",
    "classification": "partywear",
    "collection": "the-lovers-game",
    "releaseDate": "2026-12-15",
    "description": "Sculpted black satin blazer featuring an intricate croc leather notch lapel\nComponents: Blazer\nSurface: Plain\nFabric: Silk Satin, Croc Leather",
    "care": null,
    "price": 999000,
    "hsn": "6203",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "bestseller": false,
    "order": 10,
    "pattern": {
      "app": "men",
      "garment": "jacketdb",
      "name": "Jacket (double-breasted)",
      "options": {
        "jacket-length": "classic"
      }
    },
    "images": [
      "/images/shop/items/the-godfather-blazer/the-godfather-blazer-cover.webp",
      "/images/shop/items/the-godfather-blazer/the-godfather-blazer-1.webp",
      "/images/shop/items/the-godfather-blazer/the-godfather-blazer-2.webp",
      "/images/shop/items/the-godfather-blazer/the-godfather-blazer-3.webp",
      "/images/shop/items/the-godfather-blazer/the-godfather-blazer-4.webp"
    ],
    "coverImage": "/images/shop/items/the-godfather-blazer/the-godfather-blazer-cover.webp",
    "coverThumbnail": "/images/shop/thumbnails/the-godfather-blazer/the-godfather-blazer-cover.webp",
    "colors": [],
    "defaultColor": null
  },
  {
    "slug": "thousand-stars-jacket",
    "name": "Thousand Stars Jacket",
    "category": "menswear",
    "classification": "outerwear",
    "collection": "into-the-night",
    "releaseDate": "2026-11-25",
    "description": "Statement Sequin Bomber Jacket Featuring a Luxurious Fur Collar and All-Over Sequin Embellishments\nComponents: Bomber Jacket\nSurface: All-Over Sequin Embellishment\nFabric: Sequin Fabric with Fur Collar",
    "care": null,
    "price": 999000,
    "hsn": "6203",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "bestseller": false,
    "order": 10,
    "pattern": {
      "app": "men",
      "garment": "bomber",
      "name": "Bomber jacket (rib bands, zip front)",
      "options": {}
    },
    "images": [
      "/images/shop/items/thousand-stars-jacket/thousand-stars-jacket-cover.webp",
      "/images/shop/items/thousand-stars-jacket/thousand-stars-jacket-1.webp",
      "/images/shop/items/thousand-stars-jacket/thousand-stars-jacket-2.webp"
    ],
    "coverImage": "/images/shop/items/thousand-stars-jacket/thousand-stars-jacket-cover.webp",
    "coverThumbnail": "/images/shop/thumbnails/thousand-stars-jacket/thousand-stars-jacket-cover.webp",
    "colors": [],
    "defaultColor": null
  },
  {
    "slug": "twinkle-drop-shirt",
    "name": "Twinkle Drop Shirt",
    "category": "menswear",
    "classification": "shirts",
    "collection": "the-lovers-game",
    "releaseDate": "2026-12-15",
    "description": "A statement party shirt featuring a subtle twinkle finish\nComponents: Shirt\nSurface: Foil print\nFabric: Lycra",
    "care": null,
    "price": 499000,
    "hsn": "6205",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "bestseller": false,
    "order": 10,
    "pattern": {
      "app": "men",
      "garment": "shirt",
      "name": "Shirt (dress shirt)",
      "options": {
        "shirt-sleeve": "full"
      }
    },
    "images": [
      "/images/shop/items/twinkle-drop-shirt/plum/twinkle-drop-shirt-plum-cover.webp",
      "/images/shop/items/twinkle-drop-shirt/plum/twinkle-drop-shirt-plum-1.webp",
      "/images/shop/items/twinkle-drop-shirt/plum/twinkle-drop-shirt-plum-2.webp",
      "/images/shop/items/twinkle-drop-shirt/plum/twinkle-drop-shirt-plum-3.webp",
      "/images/shop/items/twinkle-drop-shirt/plum/twinkle-drop-shirt-plum-4.webp"
    ],
    "coverImage": "/images/shop/items/twinkle-drop-shirt/plum/twinkle-drop-shirt-plum-cover.webp",
    "coverThumbnail": "/images/shop/thumbnails/twinkle-drop-shirt/plum/twinkle-drop-shirt-plum-cover.webp",
    "colors": [
      {
        "slug": "black",
        "name": "Black",
        "hex": "#000000",
        "images": [
          "/images/shop/items/twinkle-drop-shirt/black/twinkle-drop-shirt-black-cover.webp",
          "/images/shop/items/twinkle-drop-shirt/black/twinkle-drop-shirt-black-1.webp",
          "/images/shop/items/twinkle-drop-shirt/black/twinkle-drop-shirt-black-2.webp",
          "/images/shop/items/twinkle-drop-shirt/black/twinkle-drop-shirt-black-3.webp"
        ],
        "coverImage": "/images/shop/items/twinkle-drop-shirt/black/twinkle-drop-shirt-black-cover.webp",
        "coverThumbnail": "/images/shop/thumbnails/twinkle-drop-shirt/black/twinkle-drop-shirt-black-cover.webp"
      },
      {
        "slug": "sky-blue",
        "name": "Sky Blue",
        "hex": "#c2e6f5",
        "images": [
          "/images/shop/items/twinkle-drop-shirt/sky-blue/twinkle-drop-shirt-sky-blue-cover.webp",
          "/images/shop/items/twinkle-drop-shirt/sky-blue/twinkle-drop-shirt-sky-blue-1.webp",
          "/images/shop/items/twinkle-drop-shirt/sky-blue/twinkle-drop-shirt-sky-blue-2.webp"
        ],
        "coverImage": "/images/shop/items/twinkle-drop-shirt/sky-blue/twinkle-drop-shirt-sky-blue-cover.webp",
        "coverThumbnail": "/images/shop/thumbnails/twinkle-drop-shirt/sky-blue/twinkle-drop-shirt-sky-blue-cover.webp"
      },
      {
        "slug": "plum",
        "name": "Plum",
        "hex": "#7e3860",
        "images": [
          "/images/shop/items/twinkle-drop-shirt/plum/twinkle-drop-shirt-plum-cover.webp",
          "/images/shop/items/twinkle-drop-shirt/plum/twinkle-drop-shirt-plum-1.webp",
          "/images/shop/items/twinkle-drop-shirt/plum/twinkle-drop-shirt-plum-2.webp",
          "/images/shop/items/twinkle-drop-shirt/plum/twinkle-drop-shirt-plum-3.webp",
          "/images/shop/items/twinkle-drop-shirt/plum/twinkle-drop-shirt-plum-4.webp"
        ],
        "coverImage": "/images/shop/items/twinkle-drop-shirt/plum/twinkle-drop-shirt-plum-cover.webp",
        "coverThumbnail": "/images/shop/thumbnails/twinkle-drop-shirt/plum/twinkle-drop-shirt-plum-cover.webp"
      }
    ],
    "defaultColor": "plum"
  },
  {
    "slug": "vivienne-suit",
    "name": "Vivienne Suit",
    "category": "menswear",
    "classification": "occasionwear",
    "collection": "the-lovers-game",
    "releaseDate": "2026-12-15",
    "description": "Classic double breasted suit featuring a smooth finish and our statement heart buttons\nComponents: Blazer and Pants\nSurface: Plain\nFabric: Heavy Satin",
    "care": null,
    "price": 1199000,
    "hsn": "6203",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "bestseller": false,
    "order": 10,
    "pattern": {
      "app": "men",
      "garment": "suit3",
      "name": "Three-piece suit (jacket, vest, trouser)",
      "options": {
        "suit-jacket": "db",
        "suit-trouser": "trouser",
        "jacket-length": "classic"
      }
    },
    "images": [
      "/images/shop/items/vivienne-suit/vivienne-suit-cover.webp",
      "/images/shop/items/vivienne-suit/vivienne-suit-1.webp",
      "/images/shop/items/vivienne-suit/vivienne-suit-2.webp",
      "/images/shop/items/vivienne-suit/vivienne-suit-3.webp"
    ],
    "coverImage": "/images/shop/items/vivienne-suit/vivienne-suit-cover.webp",
    "coverThumbnail": "/images/shop/thumbnails/vivienne-suit/vivienne-suit-cover.webp",
    "colors": [],
    "defaultColor": null
  },
  {
    "slug": "coastline-dress",
    "name": "Coastline Dress",
    "category": "womenswear",
    "classification": "dresses-gowns",
    "collection": "into-the-night",
    "releaseDate": "2026-11-25",
    "description": "Glamorous Dual Sequin Net Lycra Dress Featuring All-Over Shimmering Embellishments and a Contemporary Statement Silhouette\nComponents: Dress\nSurface: Dual Sequin Embellishment\nFabric: Sequin Net Lycra",
    "care": null,
    "price": 1599000,
    "hsn": "6204",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "bestseller": false,
    "order": 10,
    "pattern": {
      "app": "women",
      "garment": "straplessgown",
      "name": "Strapless gown (gored skirt)",
      "options": {
        "gw-skirt": "column",
        "sp-front": "bridged"
      }
    },
    "images": [
      "/images/shop/items/coastline-dress/coastline-dress-cover.webp",
      "/images/shop/items/coastline-dress/coastline-dress-1.webp",
      "/images/shop/items/coastline-dress/coastline-dress-2.webp",
      "/images/shop/items/coastline-dress/coastline-dress-3.webp"
    ],
    "coverImage": "/images/shop/items/coastline-dress/coastline-dress-cover.webp",
    "coverThumbnail": "/images/shop/thumbnails/coastline-dress/coastline-dress-cover.webp",
    "colors": [],
    "defaultColor": null
  },
  {
    "slug": "dark-romance-dress",
    "name": "Dark Romance Dress",
    "category": "womenswear",
    "classification": "dresses-gowns",
    "collection": "into-the-night",
    "releaseDate": "2026-11-25",
    "description": "Ornate Statement dress in Champagne and Black, Intricately Embellished with Baroque-Inspired Motifs\nComponents: Dress\nSurface:  Intricate Thread Embroidery, Sequin and Bead Embellishments\nFabric:  Imported Organza and Satin Crepe",
    "care": null,
    "price": 999000,
    "hsn": "6204",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "bestseller": false,
    "order": 10,
    "pattern": {
      "app": "women",
      "garment": "princess",
      "name": "Princess-line dress",
      "options": {
        "d-length": "knee",
        "d-neck": "scoop",
        "d-sleeve": "none"
      }
    },
    "images": [
      "/images/shop/items/dark-romance-dress/dark-romance-dress-cover.webp",
      "/images/shop/items/dark-romance-dress/dark-romance-dress-1.webp",
      "/images/shop/items/dark-romance-dress/dark-romance-dress-2.webp",
      "/images/shop/items/dark-romance-dress/dark-romance-dress-3.webp"
    ],
    "coverImage": "/images/shop/items/dark-romance-dress/dark-romance-dress-cover.webp",
    "coverThumbnail": "/images/shop/thumbnails/dark-romance-dress/dark-romance-dress-cover.webp",
    "colors": [],
    "defaultColor": null
  },
  {
    "slug": "dotted-swiss-dress",
    "name": "Dotted Swiss Dress",
    "category": "womenswear",
    "classification": "dresses-gowns",
    "collection": "the-lovers-game",
    "releaseDate": "2026-12-15",
    "description": "A classic halter polka dot print dress featuring a smooth finish\nComponents: Dress\nSurface: Print\nFabric: Satin",
    "care": null,
    "price": 599000,
    "hsn": "6204",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "bestseller": false,
    "order": 10,
    "pattern": {
      "app": "women",
      "garment": "haltergown",
      "name": "Halter gown (V-neck halter, gored skirt)",
      "options": {}
    },
    "images": [
      "/images/shop/items/dotted-swiss-dress/dotted-swiss-dress-cover.webp",
      "/images/shop/items/dotted-swiss-dress/dotted-swiss-dress-1.webp",
      "/images/shop/items/dotted-swiss-dress/dotted-swiss-dress-2.webp",
      "/images/shop/items/dotted-swiss-dress/dotted-swiss-dress-3.webp"
    ],
    "coverImage": "/images/shop/items/dotted-swiss-dress/dotted-swiss-dress-cover.webp",
    "coverThumbnail": "/images/shop/thumbnails/dotted-swiss-dress/dotted-swiss-dress-cover.webp",
    "colors": [],
    "defaultColor": null
  },
  {
    "slug": "midnight-halter-gown",
    "name": "Midnight Halter Gown",
    "category": "womenswear",
    "classification": "dresses-gowns",
    "collection": "into-the-night",
    "releaseDate": "2026-11-25",
    "description": "Elegant Velvet Gown in a Rich Luxurious Finish, Featuring a Sophisticated Silhouette and Timeless Eveningwear Appeal\nComponents: Gown\nSurface: Plain Velvet\nFabric: Velvet",
    "care": null,
    "price": 1199000,
    "hsn": "6204",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "bestseller": false,
    "order": 10,
    "pattern": {
      "app": "women",
      "garment": "haltergown",
      "name": "Halter gown (V-neck halter, gored skirt)",
      "options": {
        "gw-skirt": "trumpet"
      }
    },
    "images": [
      "/images/shop/items/midnight-halter-gown/midnight-halter-gown-cover.webp",
      "/images/shop/items/midnight-halter-gown/midnight-halter-gown-1.webp",
      "/images/shop/items/midnight-halter-gown/midnight-halter-gown-2.webp"
    ],
    "coverImage": "/images/shop/items/midnight-halter-gown/midnight-halter-gown-cover.webp",
    "coverThumbnail": "/images/shop/thumbnails/midnight-halter-gown/midnight-halter-gown-cover.webp",
    "colors": [],
    "defaultColor": null
  },
  {
    "slug": "petal-princess-dress",
    "name": "Petal Princess Dress",
    "category": "womenswear",
    "classification": "dresses-gowns",
    "collection": "the-lovers-game",
    "releaseDate": "2026-12-15",
    "description": "Sculpted red satin mini dress featuring an intricately embellished 3D rose bodice and a voluminous flared skirt\nComponents: Dress\nSurface: 3D rosette embroidery\nFabric: Liquid Silk Satin, Net",
    "care": null,
    "price": 699000,
    "hsn": "6204",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "bestseller": false,
    "order": 10,
    "pattern": {
      "app": "women",
      "garment": "strapless",
      "name": "Strapless princess bodice",
      "options": {
        "sp-front": "seamed"
      }
    },
    "images": [
      "/images/shop/items/petal-princess-dress/petal-princess-dress-cover.webp",
      "/images/shop/items/petal-princess-dress/petal-princess-dress-1.webp",
      "/images/shop/items/petal-princess-dress/petal-princess-dress-2.webp",
      "/images/shop/items/petal-princess-dress/petal-princess-dress-3.webp",
      "/images/shop/items/petal-princess-dress/petal-princess-dress-4.webp"
    ],
    "coverImage": "/images/shop/items/petal-princess-dress/petal-princess-dress-cover.webp",
    "coverThumbnail": "/images/shop/thumbnails/petal-princess-dress/petal-princess-dress-cover.webp",
    "colors": [],
    "defaultColor": null
  },
  {
    "slug": "pink-petal-gown",
    "name": "Pink Petal Gown",
    "category": "womenswear",
    "classification": "dresses-gowns",
    "collection": "into-the-night",
    "releaseDate": "2026-11-25",
    "description": "Elegant Printed Crepe Dress Featuring Intricate Embroidery and Delicate Surface Detailing\nComponents: Dress\nSurface: Printed with Intricate Thread Embroidery\nFabric: Crepe",
    "care": null,
    "price": 1499000,
    "hsn": "6204",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "bestseller": false,
    "order": 10,
    "pattern": {
      "app": "women",
      "garment": "sheath",
      "name": "Sheath dress (fitted)",
      "options": {
        "d-length": "ankle",
        "d-neck": "round",
        "d-sleeve": "none"
      }
    },
    "images": [
      "/images/shop/items/pink-petal-gown/pink-petal-gown-cover.webp",
      "/images/shop/items/pink-petal-gown/pink-petal-gown-1.webp",
      "/images/shop/items/pink-petal-gown/pink-petal-gown-2.webp"
    ],
    "coverImage": "/images/shop/items/pink-petal-gown/pink-petal-gown-cover.webp",
    "coverThumbnail": "/images/shop/thumbnails/pink-petal-gown/pink-petal-gown-cover.webp",
    "colors": [],
    "defaultColor": null
  },
  {
    "slug": "soft-obsession-dress",
    "name": "Soft Obsession Dress",
    "category": "womenswear",
    "classification": "dresses-gowns",
    "collection": "the-lovers-game",
    "releaseDate": "2026-12-15",
    "description": "A backless floor-length princess satin dress with a sculpted bodice and flowing silhouette\nComponents: Dress\nSurface: Plain\nFabric: Silk Satin",
    "care": null,
    "price": 699000,
    "hsn": "6204",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "bestseller": false,
    "order": 10,
    "pattern": {
      "app": "women",
      "garment": "straplessgown",
      "name": "Strapless gown (gored skirt)",
      "options": {
        "gw-skirt": "trumpet",
        "sp-front": "seamed"
      }
    },
    "images": [
      "/images/shop/items/soft-obsession-dress/soft-obsession-dress-cover.webp",
      "/images/shop/items/soft-obsession-dress/soft-obsession-dress-1.webp",
      "/images/shop/items/soft-obsession-dress/soft-obsession-dress-2.webp",
      "/images/shop/items/soft-obsession-dress/soft-obsession-dress-3.webp"
    ],
    "coverImage": "/images/shop/items/soft-obsession-dress/soft-obsession-dress-cover.webp",
    "coverThumbnail": "/images/shop/thumbnails/soft-obsession-dress/soft-obsession-dress-cover.webp",
    "colors": [],
    "defaultColor": null
  },
  {
    "slug": "twinkle-drop-dress",
    "name": "Twinkle Drop Dress",
    "category": "womenswear",
    "classification": "dresses-gowns",
    "collection": "the-lovers-game",
    "releaseDate": "2026-12-15",
    "description": "A statement party dress featuring a subtle twinkle finish\nComponents: Dress\nSurface: Foil print\nFabric: Lycra",
    "care": null,
    "price": 599000,
    "hsn": "6204",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "bestseller": false,
    "order": 10,
    "pattern": {
      "app": "women",
      "garment": "dress",
      "name": "Basic dress (bodice + skirt + sleeve)",
      "options": {}
    },
    "images": [
      "/images/shop/items/twinkle-drop-dress/twinkle-drop-dress-cover.webp",
      "/images/shop/items/twinkle-drop-dress/twinkle-drop-dress-1.webp",
      "/images/shop/items/twinkle-drop-dress/twinkle-drop-dress-2.webp",
      "/images/shop/items/twinkle-drop-dress/twinkle-drop-dress-3.webp"
    ],
    "coverImage": "/images/shop/items/twinkle-drop-dress/twinkle-drop-dress-cover.webp",
    "coverThumbnail": "/images/shop/thumbnails/twinkle-drop-dress/twinkle-drop-dress-cover.webp",
    "colors": [],
    "defaultColor": null
  },
  {
    "slug": "vivienne-dress",
    "name": "Vivienne Dress",
    "category": "womenswear",
    "classification": "dresses-gowns",
    "collection": "the-lovers-game",
    "releaseDate": "2026-12-15",
    "description": "A sleeveless princess-cut dress detailed with statement heart-shaped buttons\nComponents: Dress\nSurface: Plain\nFabric: Silk Satin",
    "care": null,
    "price": 499000,
    "hsn": "6204",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "bestseller": false,
    "order": 10,
    "pattern": {
      "app": "women",
      "garment": "princess",
      "name": "Princess-line dress",
      "options": {
        "d-length": "knee",
        "d-neck": "round",
        "d-sleeve": "none"
      }
    },
    "images": [
      "/images/shop/items/vivienne-dress/red/vivienne-dress-red-cover.webp",
      "/images/shop/items/vivienne-dress/red/vivienne-dress-red-1.webp",
      "/images/shop/items/vivienne-dress/red/vivienne-dress-red-2.webp",
      "/images/shop/items/vivienne-dress/red/vivienne-dress-red-3.webp"
    ],
    "coverImage": "/images/shop/items/vivienne-dress/red/vivienne-dress-red-cover.webp",
    "coverThumbnail": "/images/shop/thumbnails/vivienne-dress/red/vivienne-dress-red-cover.webp",
    "colors": [
      {
        "slug": "red",
        "name": "Red",
        "hex": "#6d0000",
        "images": [
          "/images/shop/items/vivienne-dress/red/vivienne-dress-red-cover.webp",
          "/images/shop/items/vivienne-dress/red/vivienne-dress-red-1.webp",
          "/images/shop/items/vivienne-dress/red/vivienne-dress-red-2.webp",
          "/images/shop/items/vivienne-dress/red/vivienne-dress-red-3.webp"
        ],
        "coverImage": "/images/shop/items/vivienne-dress/red/vivienne-dress-red-cover.webp",
        "coverThumbnail": "/images/shop/thumbnails/vivienne-dress/red/vivienne-dress-red-cover.webp"
      },
      {
        "slug": "black",
        "name": "Black",
        "hex": "#131311",
        "images": [
          "/images/shop/items/vivienne-dress/black/vivienne-dress-black-cover.webp",
          "/images/shop/items/vivienne-dress/black/vivienne-dress-black-1.webp",
          "/images/shop/items/vivienne-dress/black/vivienne-dress-black-2.webp",
          "/images/shop/items/vivienne-dress/black/vivienne-dress-black-3.webp"
        ],
        "coverImage": "/images/shop/items/vivienne-dress/black/vivienne-dress-black-cover.webp",
        "coverThumbnail": "/images/shop/thumbnails/vivienne-dress/black/vivienne-dress-black-cover.webp"
      }
    ],
    "defaultColor": "red"
  }
]
