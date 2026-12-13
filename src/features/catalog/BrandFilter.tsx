import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Check, ChevronDown, X } from 'lucide-react'

import { useCatalogBrands } from '@/features/catalog/queries'
import { pickLang } from '@/lib/format'
import { cn } from '@/lib/utils'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import type { Brand } from '@/types/api'

interface BrandFilterProps {
  /** Selected category slug — the list only offers brands sold in it. */
  category: string | null
  active: string | null
  onChange: (slug: string | null) => void
  className?: string
}

/** Tailwind's `sm`: below it the list is a bottom sheet, above it a dropdown. */
const isWideScreen = () => window.matchMedia('(min-width: 640px)').matches

export function BrandFilter({ category, active, onChange, className }: BrandFilterProps) {
  const { t, i18n } = useTranslation()
  const { data: brands, isLoading, isError } = useCatalogBrands(category)
  // Names the selected brand even when the current category doesn't carry it.
  const { data: allBrands } = useCatalogBrands(null)

  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)

  const label = (b: Brand) => pickLang(b.name, b.name_ar, i18n.language) || b.name
  const selected = allBrands?.find((b) => b.slug === active)
  const needle = query.trim().toLowerCase()
  const matches = (brands ?? []).filter((b) =>
    `${b.name} ${b.name_ar}`.toLowerCase().includes(needle),
  )

  const close = useCallback(() => {
    setOpen(false)
    setQuery('')
  }, [])

  const closeAndRefocus = useCallback(() => {
    close()
    triggerRef.current?.focus({ preventScroll: true })
  }, [close])

  const select = (slug: string | null) => {
    onChange(slug)
    closeAndRefocus()
  }

  useEffect(() => {
    if (!open) return

    const wide = isWideScreen()
    // On phones, focusing the input would pop the keyboard over the sheet.
    if (wide) searchRef.current?.focus({ preventScroll: true })
    else panelRef.current?.focus({ preventScroll: true })

    const previousOverflow = document.body.style.overflow
    if (!wide) document.body.style.overflow = 'hidden'

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeAndRefocus()
    }
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) close()
    }
    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('pointerdown', onPointerDown)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('pointerdown', onPointerDown)
    }
  }, [open, close, closeAndRefocus])

  const option = (key: string, slug: string | null, text: string, logo?: string | null) => (
    <li key={key}>
      <button
        type="button"
        aria-pressed={active === slug}
        onClick={() => select(slug)}
        className={cn(
          'flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-start text-sm transition-colors sm:py-2',
          active === slug
            ? 'bg-primary/15 font-semibold text-foreground'
            : 'text-muted-foreground hover:bg-muted hover:text-foreground',
        )}
      >
        {logo && (
          <img src={logo} alt="" loading="lazy" decoding="async" width={16} height={16} className="size-4 rounded-full object-contain" />
        )}
        <span className="min-w-0 flex-1 truncate">{text}</span>
        {active === slug && <Check className="size-4 shrink-0 text-primary" />}
      </button>
    </li>
  )

  return (
    <div
      ref={rootRef}
      className={cn('relative min-w-0', className)}
      onBlur={(e) => {
        // Tabbing out closes the list.
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) close()
      }}
    >
      <div
        className={cn(
          'flex h-10 items-center rounded-full border bg-card text-sm shadow-sm',
          active ? 'border-primary' : 'border-border',
        )}
      >
        <button
          ref={triggerRef}
          type="button"
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={() => (open ? close() : setOpen(true))}
          className={cn(
            'flex h-full min-w-0 flex-1 items-center justify-between gap-2 rounded-full ps-4 text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40',
            active ? 'pe-1 font-semibold' : 'pe-3',
          )}
        >
          <span className="truncate">
            {active ? (selected ? label(selected) : active) : t('catalog.allBrands')}
          </span>
          <ChevronDown className="size-4 shrink-0" />
        </button>
        {active && (
          <button
            type="button"
            onClick={() => select(null)}
            aria-label={t('catalog.clearBrand')}
            className="me-1.5 shrink-0 rounded-full p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        )}
      </div>

      {open && (
        <>
          <div aria-hidden className="fixed inset-0 z-50 bg-black/40 sm:hidden" onClick={close} />
          <div
            ref={panelRef}
            role="dialog"
            aria-label={t('catalog.brand')}
            tabIndex={-1}
            className="fixed inset-x-0 bottom-0 z-50 flex max-h-[75svh] flex-col gap-3 rounded-t-3xl border border-border bg-card p-4 shadow-warm-lg focus:outline-none sm:absolute sm:inset-x-auto sm:inset-e-0 sm:top-full sm:bottom-auto sm:mt-2 sm:max-h-96 sm:w-72 sm:rounded-2xl sm:p-3"
          >
            <div className="flex items-center justify-between sm:hidden">
              <h2 className="text-base font-bold">{t('catalog.brand')}</h2>
              <button
                type="button"
                onClick={closeAndRefocus}
                aria-label={t('common.cancel')}
                className="rounded-full p-1.5 text-muted-foreground hover:bg-muted"
              >
                <X className="size-5" />
              </button>
            </div>

            <Input
              ref={searchRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key !== 'Enter' || !needle || !matches[0]) return
                // Otherwise the same key press "clicks" the refocused trigger.
                e.preventDefault()
                select(matches[0].slug)
              }}
              placeholder={t('catalog.searchBrand')}
              aria-label={t('catalog.searchBrand')}
              // 16px on phones so iOS doesn't zoom in on focus.
              className="shrink-0 text-base sm:text-sm"
            />

            <ul className="min-h-0 overflow-y-auto overscroll-contain">
              {!needle && option('all', null, t('catalog.allBrands'))}
              {matches.map((b) => option(String(b.id), b.slug, label(b), b.logo))}
              {isLoading &&
                Array.from({ length: 4 }).map((_, i) => (
                  <li key={i} className="py-1">
                    <Skeleton className="h-8 w-full" />
                  </li>
                ))}
              {!isLoading && !matches.length && (needle || isError) && (
                <li className="px-3 py-4 text-center text-sm text-muted-foreground">
                  {t(isError ? 'errors.generic' : 'catalog.noBrands')}
                </li>
              )}
            </ul>
          </div>
        </>
      )}
    </div>
  )
}
