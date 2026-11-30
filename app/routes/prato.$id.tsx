import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { Icon } from '../components/Icon'
import { BackLink, ListenButton, Tag, TAG_LABELS, itemFacts } from '../components/Menu'
import { getCategory, getItem, siblingsOf, type Item } from '../data/catalog'
import { formatPrice } from '../lib/format'
import { itemSegment } from '../lib/readings'

export const Route = createFileRoute('/prato/$id')({
  loader: ({ params }) => {
    const item = getItem(params.id)
    if (!item) throw notFound()
    return { item, category: getCategory(item.categoryId)! }
  },
  head: ({ loaderData }) => ({
    meta: [{ title: `${loaderData?.item.name ?? 'Prato'} · Veneza Gourmet` }],
  }),
  component: ItemPage,
})

function ItemPage() {
  const { item, category } = Route.useLoaderData()
  const { previous, next, position, total } = siblingsOf(item)
  const tags = (item.tags ?? []).filter((t) => t !== 'vegano' || !itemFacts(item).includes('Vegano'))

  return (
    <div className="space-y-6">
      <BackLink to="/cardapio/$categoria" params={{ categoria: category.id }}>
        {category.name}
      </BackLink>

      <article className="space-y-5 rounded-[2rem] border border-line bg-surface p-6 shadow-sm" aria-labelledby="nome-prato">
        <p className="font-bold tracking-wider text-brand-text uppercase">
          {category.name} · {position} de {total}
        </p>
        <h1 id="nome-prato" className="font-display text-4xl leading-tight text-ink">
          {item.name}
        </h1>

        {(itemFacts(item).length > 0 || tags.length > 0) && (
          <ul className="flex flex-wrap gap-2" aria-label="Características">
            {itemFacts(item).map((f) => (
              <li key={f}>
                <Tag>{f}</Tag>
              </li>
            ))}
            {tags.map((t) => (
              <li key={t}>
                <Tag>{TAG_LABELS[t]}</Tag>
              </li>
            ))}
          </ul>
        )}

        <p className="text-4xl font-bold text-brand-text">
          {formatPrice(item.priceCents)}
          {item.priceUnit && <span className="text-xl font-normal text-muted"> {item.priceUnit}</span>}
        </p>

        {item.description && <p className="text-xl leading-relaxed text-ink">{item.description}</p>}
        {item.options && <p className="text-lg leading-relaxed text-muted">{item.options}</p>}
        {category.note && (
          <p className="flex gap-3 rounded-2xl bg-brand-soft p-4 leading-snug text-ink">
            <Icon name="info" className="mt-0.5 size-6 shrink-0 text-brand-text" />
            {category.note}
          </p>
        )}

        <ListenButton title={item.name} label="Ouvir este item" segments={() => [itemSegment(item)]} className="w-full" />
      </article>

      <nav aria-label={`Navegar em ${category.name}`} className="grid grid-cols-2 gap-3">
        <Neighbor item={previous} direction="previous" />
        <Neighbor item={next} direction="next" />
      </nav>
    </div>
  )
}

function Neighbor({ item, direction }: { item?: Item; direction: 'previous' | 'next' }) {
  const label = direction === 'previous' ? 'Anterior' : 'Próximo'
  if (!item) return <span aria-hidden="true" />
  return (
    <Link
      to="/prato/$id"
      params={{ id: item.id }}
      className={`flex min-h-20 flex-col justify-center gap-1 rounded-3xl border border-line bg-surface px-4 py-3 ${
        direction === 'next' ? 'items-end text-right' : ''
      }`}
    >
      <span className="inline-flex items-center gap-1 text-sm font-bold tracking-wider text-muted uppercase">
        {direction === 'previous' && <Icon name="back" className="size-4" />}
        {label}
        {direction === 'next' && <Icon name="forward" className="size-4" />}
      </span>
      <span className="leading-snug font-bold text-ink">{item.name}</span>
    </Link>
  )
}
