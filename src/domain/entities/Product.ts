export interface Product {
  id: string
  name: string
  description?: string
  price: number
  unit: string
  stock: number
  category: string
  imageUrl?: string
  isOrganic: boolean
  createdAt: Date
}