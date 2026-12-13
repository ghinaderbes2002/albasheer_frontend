import { api, getAllPages } from '@/lib/api'
import type {
  Brand,
  Category,
  PaginatedResponse,
  ProductDetail,
  ProductListItem,
} from '@/types/api'

// ─── Favorites ────────────────────────────────────────────────────────
export async function getFavorites(): Promise<ProductListItem[]> {
  const { data } = await api.get<ProductListItem[]>('/api/products/favorites/')
  return Array.isArray(data) ? data : (data as any).results ?? []
}

export async function toggleFavorite(productId: number): Promise<{ is_favorited: boolean }> {
  const { data } = await api.post<{ is_favorited: boolean }>(
    `/api/products/favorites/${productId}/toggle/`,
  )
  return data
}

export type ProductOrdering = 'price_asc' | 'price_desc' | ''

export interface ProductListParams {
  category?: string
  brand?: string
  search?: string
  page?: number
  ordering?: ProductOrdering
}

/** Must match the backend's `PAGE_SIZE` — it drives the "page X / Y" count. */
export const PRODUCTS_PAGE_SIZE = 20

export async function getCategories(): Promise<Category[]> {
  // Backend returns a plain array — no pagination on categories.
  const { data } = await api.get<Category[] | PaginatedResponse<Category>>(
    '/api/products/categories/',
  )
  return Array.isArray(data) ? data : data.results
}

/** Brands with something to buy, optionally within one category. */
export async function getCatalogBrands(category: string | null): Promise<Brand[]> {
  return getAllPages<Brand>(
    '/api/products/brands/',
    category ? { category } : { in_stock: 1 },
  )
}

export async function getProducts(
  params: ProductListParams = {},
): Promise<PaginatedResponse<ProductListItem>> {
  // Filtering, sorting and paging all happen on the server.
  const { data } = await api.get<PaginatedResponse<ProductListItem>>(
    '/api/products/',
    { params: { ...params, ordering: params.ordering || undefined } },
  )
  return data
}

export async function getFeaturedProducts(): Promise<ProductListItem[]> {
  const { data } = await api.get<ProductListItem[] | PaginatedResponse<ProductListItem>>(
    '/api/products/featured/',
  )
  return Array.isArray(data) ? data : data.results
}

export async function getProduct(slug: string): Promise<ProductDetail> {
  const { data } = await api.get<ProductDetail>(`/api/products/${encodeURIComponent(slug)}/`)
  return data
}

export interface ProductMeta {
  title_ar: string
  title_en: string
  description_ar: string
  description_en: string
  image: string | null
  slug: string
  price: string
  is_available: boolean
  canonical_ar: string
  canonical_en: string
  seo_title: string
  meta_description: string
}

export async function getProductMeta(slug: string): Promise<ProductMeta> {
  const { data } = await api.get<ProductMeta>(`/api/products/${encodeURIComponent(slug)}/meta/`)
  return data
}

