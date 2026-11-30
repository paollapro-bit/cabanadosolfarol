import { Link } from '@tanstack/react-router'
import { useEffect, useRef, type ReactNode } from 'react'
import { getCategory, itemsOf, type Category, type Item } from '../data/catalog'
import { formatPrice, plural } from '../lib/format'
import { itemSegment } from '../lib/readings'
import { useReader, useReadingKey } from '../lib/reader'
import type { Segment } from '../lib/speech'
import { Icon } from './Icon'

/**
 * Botão grande de leitura. Se esta mesma leitura já está em andamento, vira
 * "Pausar"/"Continuar" em vez de recomeçar.
 */
export function ListenButton({
  title,
  label,
  segments,
  variant = 'primary',
  className = '',
}: {
  title: string
  label: string
  segments: () => Segment[]
  variant?: 'primary' | 'light' | 'outline'
  className?: string
}) {
  const reader = useReader()
  const active = reader.state.status !== 'idle' && reader.state.title === title
  const playing = active && reader.state.status === 'playing'
  const styles = {
    primary: 'bg-brand text-on-brand',
    light: 'bg-[#FFF8F0] text-[#4D0008] hc-invert',
    outline: 'border-2 border-brand-text text-brand-text bg-transparent',
  }[variant]

  return (
    <button
      type="button"
      onClick={() => (active ? reader.toggle() : reader.play(title, segments()))}
      className={`inline-flex min-h-14 items-center justify-center gap-3 rounded-full px-6 text-lg font-bold ${styles} ${className}`}
    >
      <Icon name={playing ? 'pause' : active ? 'play' : 'speaker'} className="size-6 shrink-0" />
      {playing ? 'Pausar leitura' : active ? 'Continuar leitura' : label}
    </button>
  )
}

export function BackLink({ to, params, children }: { to: string; params?: Record<string, string>; children: ReactNode }) {
  return (
    <Link
      to={to}
      params={params}
      className="-ml-2 inline-flex min-h-12 items-center gap-1 rounded-full px-2 font-bold text-brand-text"
    >
      <Icon name="back" className="size-5" />
      {children}
    </Link>
  )
}

export function Tag({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full border border-line bg-surface-2 px-3 py-1 text-sm font-bold text-ink">
      {children}
    </span>
  )
}

export const TAG_LABELS: Record<NonNullable<Item['tags']>[number], string> = {
  vegano: 'Vegano',
  'sem-alcool': 'Sem álcool',
  leve: 'Leve',
  destaque: 'Destaque da casa',
}

/** Detalhes curtos que aparecem abaixo do nome (tipo de serviço, unidades…). */
export function itemFacts(item: Item): string[] {
  const facts: string[] = []
  if (item.serviceType) facts.push(item.serviceType)
  if (item.unitCount) facts.push(plural(item.unitCount, 'unidade', 'unidades'))
  if (item.tags?.includes('vegano') && !item.serviceType?.includes('vegano')) facts.push('Vegano')
  return facts
}

/**
 * Linha de um prato. O cartão inteiro leva ao detalhe; o botão de alto-falante
 * é separado (não fica dentro do link) para ser alcançável por teclado.
 */
export function ItemRow({ item, showCategory = false }: { item: Item; showCategory?: boolean }) {
  const reader = useReader()
  const readingKey = useReadingKey()
  const isReading = readingKey === item.id
  const ref = useRef<HTMLLIElement>(null)
  const category = showCategory ? getCategory(item.categoryId) : undefined
  const facts = itemFacts(item)

  useEffect(() => {
    if (isReading) ref.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [isReading])

  return (
    <li ref={ref} className="scroll-my-48">
      <article
        className={`relative flex items-stretch gap-2 rounded-3xl border bg-surface p-2 transition-shadow ${
          isReading ? 'border-brand-text shadow-[0_0_0_3px_var(--brand-text)]' : 'border-line'
        }`}
      >
        <Link
          to="/prato/$id"
          params={{ id: item.id }}
          className="flex min-h-16 min-w-0 flex-1 flex-col justify-center gap-1 rounded-2xl px-3 py-2"
        >
          {category && <span className="text-xs font-bold tracking-wider text-muted uppercase">{category.name}</span>}
          <span className="flex items-baseline justify-between gap-3">
            <span className="text-lg leading-snug font-bold text-ink">{item.name}</span>
            <span className="shrink-0 text-lg font-bold whitespace-nowrap text-brand-text">
              {formatPrice(item.priceCents)}
              {item.priceUnit && <span className="text-sm font-normal text-muted"> {item.priceUnit}</span>}
            </span>
          </span>
          {facts.length > 0 && <span className="text-sm font-bold text-muted">{facts.join(' · ')}</span>}
          {item.description && <span className="line-clamp-2 leading-snug text-muted">{item.description}</span>}
          {item.options && <span className="line-clamp-2 text-sm leading-snug text-muted">{item.options}</span>}
          {isReading && <span className="sr-only">(lendo agora)</span>}
        </Link>
        <button
          type="button"
          onClick={() => reader.play(item.name, [itemSegment(item)])}
          aria-label={`Ouvir ${item.name}`}
          className={`grid w-12 shrink-0 place-items-center self-center rounded-2xl py-3 ${
            isReading ? 'bg-brand text-on-brand' : 'bg-brand-soft text-brand-text'
          }`}
          style={{ minHeight: '3rem' }}
        >
          <Icon name="speaker" className="size-6" />
        </button>
      </article>
    </li>
  )
}

export function CategoryLink({ category }: { category: Category }) {
  const count = itemsOf(category.id).length
  return (
    <li>
      <Link
        to="/cardapio/$categoria"
        params={{ categoria: category.id }}
        className="flex min-h-16 items-center gap-3 rounded-2xl border border-line bg-surface px-4 py-3"
      >
        <span className="flex-1">
          <span className="block text-lg leading-snug font-bold text-ink">{category.name}</span>
          <span className="block text-muted">{plural(count, 'item', 'itens')}</span>
        </span>
        <Icon name="forward" className="size-5 shrink-0 text-brand-text" />
      </Link>
    </li>
  )
}
