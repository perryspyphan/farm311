import { Order } from '../entities/Order'

export interface IOrderRepository {
  findAll(): Promise<Order[]>
  findTodaySummary(): Promise<{
    totalRevenue: number
    totalOrders: number
    onlineRevenue: number
    offlineRevenue: number
  }>
  findMonthlyRevenue(): Promise<{ month: string; revenue: number }[]>
  findTopSellingProducts(): Promise<{ name: string; unit: string; totalSold: number }[]>
}