import { api, getAllPages } from '@/lib/api'
import type {
  BranchOrderDetail,
} from '@/types/api'

/**
 * Backend returns each item as the same shape as `BranchOrderDetailSerializer`,
 * so the list is already "detail-rich" — no separate `/api/delivery/orders/<id>/`
 * endpoint exists.
 */
export async function getDeliveryOrders(): Promise<BranchOrderDetail[]> {
  return getAllPages<BranchOrderDetail>('/api/delivery/orders/')
}

export async function startDeliveryOrder(
  id: number | string,
): Promise<BranchOrderDetail> {
  const { data } = await api.post<BranchOrderDetail>(
    `/api/delivery/orders/${id}/start/`,
  )
  return data
}

export async function completeDeliveryOrder(
  id: number | string,
): Promise<BranchOrderDetail> {
  const { data } = await api.post<BranchOrderDetail>(
    `/api/delivery/orders/${id}/complete/`,
  )
  return data
}
