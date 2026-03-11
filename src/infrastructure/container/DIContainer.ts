import { SupabaseProductRepository } from '../supabase/repositories/SupabaseProductRepository'
import { SupabaseOrderRepository } from '../supabase/repositories/SupabaseOrderRepository'
import { GetDashboardSummaryUseCase } from '@/application/use-cases/order/GetDashboardSummaryUseCase'
import { GetProductsUseCase } from '@/application/use-cases/product/GetProductsUseCase'

const productRepository = new SupabaseProductRepository()
const orderRepository = new SupabaseOrderRepository()

export const container = {
  getDashboardSummary: new GetDashboardSummaryUseCase(orderRepository),
  getProducts: new GetProductsUseCase(productRepository),
}