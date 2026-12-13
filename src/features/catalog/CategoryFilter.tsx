import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ChevronLeft, ChevronRight } from 'lucide-react'

import { useCategories } from '@/features/catalog/queries'
import { pickLang } from '@/lib/format'
import { cn } from '@/lib/utils'
import { Skeleton } from '@/components/ui/skeleton'

interface CategoryFilterProps {
  active: string | null
  onChange: (slug: string | null) => void
}

function Chip({
  isActive,
  label,
  onClick,
}: {
  isActive: boolean
  label: string
  onClick: () => void
}) {
  return (
    <button
      type="button"
      aria-pressed={isActive}
      onClick={onClick}
      className={cn(
        'shrink-0 whitespace-nowrap rounded-full border px-4 py-1.5 text-sm font-medium transition-[background-color,border-color,color,box-shadow]',
        isActive
          ? 'border-primary bg-primary text-primary-foreground shadow-sm'
          : 'border-border bg-background text-muted-foreground hover:border-primary/50 hover:text-foreground',
      )}
    >
      {label}
    </button>
  )
}

/** All categories on one row that scrolls sideways. */
export function CategoryFilter({ active, onChange }: CategoryFilterProps) {
  const { t, i18n } = useTranslation()
  const { data: categories, isLoading } = useCategories()
  const rowRef = useRef<HTMLDivElement>(null)
  const [hidden, setHidden] = useState({ left: false, right: false })

  // Compares positions rather than reading scrollLeft, whose sign flips in RTL.
  const measure = useCallback(() => {
    const row = rowRef.current
    if (!row?.firstElementChild || !row.lastElementChild) return
    const box = row.getBoundingClientRect()
    const first = row.firstElementChild.getBoundingClientRect()
    const last = row.lastElementChild.getBoundingClientRect()
    setHidden({
      left: Math.min(first.left, last.left) < box.left - 1,
      right: Math.max(first.right, last.right) > box.right + 1,
    })
  }, [])

  useEffect(() => {
    const row = rowRef.current
    if (!row) return
    // Fires once on observe, then whenever the row or a chip changes size.
    const observer = new ResizeObserver(measure)
    observer.observe(row)
    Array.from(row.children).forEach((chip) => observer.observe(chip))
    return () => observer.disconnect()
  }, [categories, isLoading, measure])

  // Keep the selected chip in view, e.g. when arriving from a category link.
  useEffect(() => {
    const row = rowRef.current
    const chip = row?.querySelector('[aria-pressed="true"]')
    if (!row || !chip) return
    const box = row.getBoundingClientRect()
    const target = chip.getBoundingClientRect()
    row.scrollBy({ left: target.left + target.width / 2 - (box.left + box.width / 2) })
  }, [active, categories, i18n.language])

  if (isLoading) {
    return (
      <div className="flex gap-2 overflow-hidden py-1">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-9 w-24 shrink-0 rounded-full" />
        ))}
      </div>
    )
  }

  const scroll = (direction: -1 | 1) => {
    const row = rowRef.current
    row?.scrollBy({ left: direction * row.clientWidth * 0.7 })
  }

  const arrow =
    'absolute inset-y-0 hidden w-14 items-center from-background from-55% to-transparent sm:flex'
  const arrowIcon =
    'flex size-8 items-center justify-center rounded-full border border-border bg-card text-foreground shadow-sm hover:border-primary/50'

  return (
    <div className="relative -mx-4 sm:mx-0">
      <div
        ref={rowRef}
        onScroll={measure}
        className="flex gap-2 overflow-x-auto px-4 py-1 [scrollbar-width:none] motion-safe:scroll-smooth sm:px-0.5 [&::-webkit-scrollbar]:hidden"
      >
        <Chip isActive={!active} label={t('common.all')} onClick={() => onChange(null)} />
        {categories?.map((c) => (
          <Chip
            key={c.id}
            isActive={active === c.slug}
            label={pickLang(c.name, c.name_ar, i18n.language)}
            onClick={() => onChange(c.slug)}
          />
        ))}
      </div>

      {/* Arrows for mouse users; touch screens just swipe. */}
      {hidden.left && (
        <div className={cn(arrow, 'left-0 justify-start bg-linear-to-r')}>
          <button type="button" onClick={() => scroll(-1)} aria-label={t('catalog.scrollLeft')} className={arrowIcon}>
            <ChevronLeft className="size-4" />
          </button>
        </div>
      )}
      {hidden.right && (
        <div className={cn(arrow, 'right-0 justify-end bg-linear-to-l')}>
          <button type="button" onClick={() => scroll(1)} aria-label={t('catalog.scrollRight')} className={arrowIcon}>
            <ChevronRight className="size-4" />
          </button>
        </div>
      )}
    </div>
  )
}
