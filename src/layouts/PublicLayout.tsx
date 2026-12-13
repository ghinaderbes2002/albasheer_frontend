import { Navigate, Outlet, ScrollRestoration } from 'react-router-dom'
import type { Location } from 'react-router-dom'
import { useAuthStore } from '@/store/auth'
import { Header } from '@/components/shared/Header'
import { Footer } from '@/components/shared/Footer'

// On the products page, changing a filter (category/brand/search/sort) should
// not reset the scroll position, only changing the actual page number should.
// Scoping the restoration key to pathname + page (and dropping the other
// query params) keeps the same key across filter changes.
function getScrollRestorationKey(location: Location) {
  if (location.pathname === '/products') {
    const page = new URLSearchParams(location.search).get('page') ?? '1'
    return `${location.pathname}?page=${page}`
  }
  return location.key
}

export function PublicLayout() {
  const role = useAuthStore((s) => s.role)

  if (role === 'admin') {
    return <Navigate to="/admin" replace />
  }

  return (
    <div className="flex min-h-svh flex-col bg-background">
      <ScrollRestoration getKey={getScrollRestorationKey} />
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
