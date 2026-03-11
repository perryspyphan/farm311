import { createClient } from '../client'
import { IOrderRepository } from '@/domain/repositories/IOrderRepository'
import { Order } from '@/domain/entities/Order'

export class SupabaseOrderRepository implements IOrderRepository {
  private client = createClient()

  async findAll(): Promise<Order[]> {
    const { data, error } = await this.client
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) throw error
    return data.map(this.toEntity)
  }

  async findTodaySummary() {
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const { data, error } = await this.client
      .from('orders')
      .select('total_amount, channel, status')
      .gte('created_at', today.toISOString())

    if (error) throw error

    const totalRevenue = data.reduce((s, o) => s + Number(o.total_amount), 0)
    const totalOrders = data.length
    const onlineRevenue = data
      .filter((o: any) => o.channel === 'online')
      .reduce((s, o) => s + Number(o.total_amount), 0)
    const offlineRevenue = data
      .filter(o => o.channel === 'offline')
      .reduce((s, o) => s + Number(o.total_amount), 0)

    return { totalRevenue, totalOrders, onlineRevenue, offlineRevenue }
  }

  async findMonthlyRevenue() {
    const { data, error } = await this.client
      .from('orders')
      .select('total_amount, created_at')
      .eq('status', 'delivered')
      .order('created_at', { ascending: true })

    if (error) throw error

    const map = new Map<string, number>()
    for (const row of data) {
      const month = new Date(row.created_at).toLocaleDateString('vi-VN', { month: 'short', year: '2-digit' })
      map.set(month, (map.get(month) ?? 0) + Number(row.total_amount))
    }

    return Array.from(map.entries()).map(([month, revenue]) => ({ month, revenue }))
  }

  async findTopSellingProducts() {
    const { data, error } = await this.client
      .from('order_items')
      .select('product_name, quantity, unit')

    if (error) throw error

    const map = new Map<string, { unit: string; total: number }>()
    for (const row of data) {
      const existing = map.get(row.product_name) ?? { unit: row.unit, total: 0 }
      map.set(row.product_name, { ...existing, total: existing.total + Number(row.quantity) })
    }

    return Array.from(map.entries())
      .map(([name, val]) => ({ name, unit: val.unit, totalSold: val.total }))
      .sort((a, b) => b.totalSold - a.totalSold)
      .slice(0, 5)
  }

  private toEntity(row: any): Order {
    return {
      id: row.id,
      userId: row.user_id,
      items: row.items ?? [],
      totalAmount: row.total_amount,
      status: row.status,
      channel: row.channel,
      shippingAddress: row.shipping_address,
      createdAt: new Date(row.created_at),
    }
  }
}