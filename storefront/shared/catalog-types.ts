export type Category = 'strings' | 'keys' | 'audio' | 'percussion'

export type Product = {
  id: string
  sku: string
  name: { vi: string; en: string }
  description: { vi: string; en: string }
  alt: { vi: string; en: string }
  category: Category
  price: number
  stock: number
  image: string
  published: boolean
  featured: boolean
}
