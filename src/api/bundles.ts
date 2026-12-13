import { api, getAllPages } from '@/lib/api'
import type { Bundle } from '@/types/api'

export async function getBundles(): Promise<Bundle[]> {
  return getAllPages<Bundle>('/api/products/bundles/')
}

export async function getBundle(id: number | string): Promise<Bundle> {
  const { data } = await api.get<Bundle>(`/api/products/bundles/${id}/`)
  return data
}
