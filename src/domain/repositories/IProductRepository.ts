import { Product } from '../entities/Product'

export interface IProductRepository {
  findAll(): Promise<Product[]>
  findById(id: string): Promise<Product | null>
  findTopSelling(): Promise<{ product: Product; totalSold: number }[]>
}