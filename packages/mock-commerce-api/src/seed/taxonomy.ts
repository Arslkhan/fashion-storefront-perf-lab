import type { Brand, Category, Colour } from '../types'

type SizeKind = 'clothing' | 'shoes' | 'oneSize'

interface LeafDef {
  name: string
  slug: string
  sizeKind: SizeKind
  nouns: string[]
  price: [min: number, max: number]
  materials: string[]
  /** Relative weight when distributing products. */
  weight: number
}

interface SectionDef {
  name: string
  slug: string
  groups: { name: string; slug: string; leaves: LeafDef[] }[]
}

const CLOTHING_MATERIALS = ['Cotton', 'Organic cotton', 'Linen', 'Wool blend', 'Viscose', 'Denim']

export const SIZES: Record<SizeKind, string[]> = {
  clothing: ['XS', 'S', 'M', 'L', 'XL'],
  shoes: ['36', '37', '38', '39', '40', '41', '42', '43', '44', '45'],
  oneSize: ['One size'],
}

const sections: SectionDef[] = [
  {
    name: 'Women',
    slug: 'women',
    groups: [
      {
        name: 'Clothing',
        slug: 'clothing',
        leaves: [
          {
            name: 'Dresses',
            slug: 'dresses',
            sizeKind: 'clothing',
            nouns: ['Midi Dress', 'Wrap Dress', 'Shirt Dress', 'Slip Dress'],
            price: [3900, 16900],
            materials: CLOTHING_MATERIALS,
            weight: 3,
          },
          {
            name: 'Tops',
            slug: 'tops',
            sizeKind: 'clothing',
            nouns: ['T-Shirt', 'Blouse', 'Knit Top', 'Tank Top'],
            price: [1500, 6900],
            materials: CLOTHING_MATERIALS,
            weight: 4,
          },
          {
            name: 'Jeans',
            slug: 'jeans',
            sizeKind: 'clothing',
            nouns: ['Straight Jeans', 'Wide-Leg Jeans', 'Skinny Jeans'],
            price: [4900, 12900],
            materials: ['Denim', 'Organic cotton'],
            weight: 3,
          },
          {
            name: 'Jackets',
            slug: 'jackets',
            sizeKind: 'clothing',
            nouns: ['Bomber Jacket', 'Trench Coat', 'Puffer Jacket', 'Blazer'],
            price: [7900, 29900],
            materials: ['Polyester', 'Wool blend', 'Cotton'],
            weight: 2,
          },
        ],
      },
      {
        name: 'Shoes',
        slug: 'shoes',
        leaves: [
          {
            name: 'Sneakers',
            slug: 'sneakers',
            sizeKind: 'shoes',
            nouns: ['Low Sneaker', 'Chunky Sneaker', 'Retro Runner'],
            price: [5900, 14900],
            materials: ['Leather', 'Mesh', 'Suede'],
            weight: 3,
          },
          {
            name: 'Boots',
            slug: 'boots',
            sizeKind: 'shoes',
            nouns: ['Ankle Boot', 'Chelsea Boot', 'Combat Boot'],
            price: [7900, 21900],
            materials: ['Leather', 'Suede'],
            weight: 2,
          },
        ],
      },
      {
        name: 'Accessories',
        slug: 'accessories',
        leaves: [
          {
            name: 'Bags',
            slug: 'bags',
            sizeKind: 'oneSize',
            nouns: ['Tote Bag', 'Crossbody Bag', 'Backpack'],
            price: [2900, 18900],
            materials: ['Leather', 'Canvas', 'Recycled nylon'],
            weight: 2,
          },
        ],
      },
    ],
  },
  {
    name: 'Men',
    slug: 'men',
    groups: [
      {
        name: 'Clothing',
        slug: 'clothing',
        leaves: [
          {
            name: 'T-Shirts',
            slug: 't-shirts',
            sizeKind: 'clothing',
            nouns: ['Basic T-Shirt', 'Graphic Tee', 'Pocket Tee', 'Polo Shirt'],
            price: [1200, 4900],
            materials: CLOTHING_MATERIALS,
            weight: 4,
          },
          {
            name: 'Shirts',
            slug: 'shirts',
            sizeKind: 'clothing',
            nouns: ['Oxford Shirt', 'Linen Shirt', 'Flannel Shirt'],
            price: [2900, 8900],
            materials: CLOTHING_MATERIALS,
            weight: 3,
          },
          {
            name: 'Jeans',
            slug: 'jeans',
            sizeKind: 'clothing',
            nouns: ['Slim Jeans', 'Tapered Jeans', 'Relaxed Jeans'],
            price: [4900, 12900],
            materials: ['Denim', 'Organic cotton'],
            weight: 3,
          },
          {
            name: 'Jackets',
            slug: 'jackets',
            sizeKind: 'clothing',
            nouns: ['Bomber Jacket', 'Parka', 'Harrington Jacket', 'Overshirt'],
            price: [7900, 29900],
            materials: ['Polyester', 'Wool blend', 'Cotton'],
            weight: 2,
          },
        ],
      },
      {
        name: 'Shoes',
        slug: 'shoes',
        leaves: [
          {
            name: 'Sneakers',
            slug: 'sneakers',
            sizeKind: 'shoes',
            nouns: ['Low Sneaker', 'High-Top Sneaker', 'Retro Runner'],
            price: [5900, 14900],
            materials: ['Leather', 'Mesh', 'Suede'],
            weight: 3,
          },
          {
            name: 'Boots',
            slug: 'boots',
            sizeKind: 'shoes',
            nouns: ['Chelsea Boot', 'Work Boot', 'Hiking Boot'],
            price: [7900, 21900],
            materials: ['Leather', 'Suede'],
            weight: 2,
          },
        ],
      },
    ],
  },
]

export const BRANDS: Brand[] = [
  'Northfield',
  'Atelier Nord',
  'Kestrel',
  'Maison Verre',
  'Loom & Co',
  'Halden',
  'Pale Harbour',
  'Studio Amber',
  'Ridgeway',
  'Oakline',
  'Tidewater',
  'Verso',
  'Juniper Lane',
  'Cobalt Works',
  'Fable',
  'Mosswood',
].map((name, i) => ({ id: i + 1, name, slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-') }))

export const COLOURS: Colour[] = [
  { id: 'black', name: 'Black', hex: '#1a1a1a' },
  { id: 'white', name: 'White', hex: '#f4f4f0' },
  { id: 'grey', name: 'Grey', hex: '#8e8e93' },
  { id: 'navy', name: 'Navy', hex: '#1f2f56' },
  { id: 'blue', name: 'Blue', hex: '#3a6ea5' },
  { id: 'green', name: 'Green', hex: '#4f7a56' },
  { id: 'beige', name: 'Beige', hex: '#d6c4a4' },
  { id: 'brown', name: 'Brown', hex: '#7b5a41' },
  { id: 'red', name: 'Red', hex: '#b3382c' },
  { id: 'pink', name: 'Pink', hex: '#e3a6b8' },
  { id: 'yellow', name: 'Yellow', hex: '#e6c34b' },
]

export interface LeafMeta extends Omit<LeafDef, 'weight'> {
  categoryId: number
  path: string
  sectionName: string
  weight: number
}

/** Builds the category tree and the flat list of leaf definitions in one deterministic pass. */
export function buildTaxonomy(): { tree: Category[]; leaves: LeafMeta[] } {
  let nextId = 1
  const tree: Category[] = []
  const leaves: LeafMeta[] = []

  for (const section of sections) {
    const sectionCat: Category = {
      id: nextId++,
      name: section.name,
      slug: section.slug,
      path: `/${section.slug}`,
      parentId: null,
      children: [],
    }
    for (const group of section.groups) {
      const groupCat: Category = {
        id: nextId++,
        name: group.name,
        slug: group.slug,
        path: `${sectionCat.path}/${group.slug}`,
        parentId: sectionCat.id,
        children: [],
      }
      for (const leaf of group.leaves) {
        const leafCat: Category = {
          id: nextId++,
          name: leaf.name,
          slug: leaf.slug,
          path: `${groupCat.path}/${leaf.slug}`,
          parentId: groupCat.id,
          children: [],
        }
        groupCat.children.push(leafCat)
        leaves.push({
          ...leaf,
          categoryId: leafCat.id,
          path: leafCat.path,
          sectionName: section.name,
        })
      }
      sectionCat.children.push(groupCat)
    }
    tree.push(sectionCat)
  }
  return { tree, leaves }
}
