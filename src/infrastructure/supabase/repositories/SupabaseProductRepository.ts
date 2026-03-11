import { createClient } from '../client'
import { IProductRepository } from '@/domain/repositories/IProductRepository'
import { Product } from '@/domain/entities/Product'

export class SupabaseProductRepository implements IProductRepository {
  private client = createClient()

  async findAll(): Promise<Product[]> {
    const { data, error } = await this.client
      .from('products')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) throw error
    return data.map(this.toEntity)
  }

  async findById(id: string): Promise<Product | null> {
    const { data, error } = await this.client
      .from('products')
      .select('*')
      .eq('id', id)
      .single()

    if (error) return null
    return this.toEntity(data)
  }

  async findTopSelling(): Promise<{ product: Product; totalSold: number }[]> {
    const { data, error } = await this.client
      .from('order_items')
      .select('product_id, product_name, quantity, unit')
      .order('quantity', { ascending: false })

    if (error) throw error

    // Group by product
    const map = new Map<string, { name: string; unit: string; total: number }>()
    for (const row of data) {
      const existing = map.get(row.product_id) ?? { name: row.product_name, unit: row.unit, total: 0 }
      map.set(row.product_id, { ...existing, total: existing.total + Number(row.quantity) })
    }

    return Array.from(map.entries())
      .map(([id, val]) => ({
        product: { id, name: val.name, unit: val.unit } as Product,
        totalSold: val.total,
      }))
      .sort((a, b) => b.totalSold - a.totalSold)
      .slice(0, 5)
  }

  private toEntity(row: any): Product {
    return {
      id: row.id,
      name: row.name,
      description: row.description,
      price: row.price,
      unit: row.unit,
      stock: row.stock,
      category: row.category,
      imageUrl: row.image_url,
      isOrganic: row.is_organic,
      createdAt: new Date(row.created_at),
    }
  }
}