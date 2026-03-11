'use client'
import { useEffect, useState } from 'react'
import { container } from '@/infrastructure/container/DIContainer'

export function useDashboard() {
  const [data, setData] = useState<{
    todaySummary: { totalRevenue: number; totalOrders: number; onlineRevenue: number; offlineRevenue: number }
    monthlyRevenue: { month: string; revenue: number }[]
    topProducts: { name: string; unit: string; totalSold: number }[]
  } | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    container.getDashboardSummary.execute()
      .then(setData)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  return { data, loading, error }
}