import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { Icon } from '../components/Icon'
import { BackLink, ItemRow, ListenButton } from '../components/Menu'
import { categories, categoriesOf, getCategory, getSection, itemsOf } from '../data/catalog'
import { plural } from '../lib/format'
import { categorySegments } from '../lib/readings'

export const Route = createFileRoute('/cardapio/$categoria')({
  loader: ({ params }) => {
    const category = getCategory(params.categoria)
    if (!category) throw notFound()
    return { category }
  },
  head: ({ loaderData }) => ({
    meta: [{ title: `${loaderData?.category.name ?? 'Categoria'} · Veneza Gourmet` }],
  }),
  component: CategoryPage,
})

function CategoryPage() {
  const { category } = Route.useLoaderData()
  const section = getSection(category.section)
  const list = itemsOf(category.id)
  const siblings = categoriesOf(category.section)
  const nextCategory = categories[categories.findIndex((c) => c.id === category.id) + 1]

  return (
    <div className="space-y-5">
      <BackLink to="/cardapio">Cardápio</BackLink>

      <div className="space-y-1">
        <p className="font-bold tracking-wider text-brand-text uppercase">{section.name}</p>
        <h1 className="font-display text-4xl leading-tight text-ink">{category.name}</h1>
        <p className="text-lg text-muted">{plural(list.length, 'item', 'itens')}</p>
      </div>

      {category.note && (
        <p className="flex gap-3 rounded-3xl border-2 border-brand-text/40 bg-brand-soft p-4 leading-snug text-ink">
          <Icon name="info" className="mt-0.5 size-6 shrink-0 text-brand-text" />
          {category.note}
        </p>
      )}

      <ListenButton
        title={category.name}
        label={`Ouvir ${plural(list.length, 'item', 'itens')} em sequência`}
        segments={() => categorySegments(category)}
        className="w-full"
      />

      {siblings.length > 1 && (
        <nav aria-label={`Outras categorias de ${section.name}`} className="no-scrollbar -mx-4 overflow-x-auto px-4">
          <ul className="flex gap-2">
            {siblings.map((c) => (
              <li key={c.id} className="shrink-0">
                <Link
                  to="/cardapio/$categoria"
                  params={{ categoria: c.id }}
                  className="inline-flex min-h-12 items-center rounded-full border border-line bg-surface px-4 font-bold text-ink aria-[current=page]:border-brand aria-[current=page]:bg-brand aria-[current=page]:text-on-brand"
                >
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <ul className="space-y-3" aria-label={`Itens de ${category.name}`}>
        {list.map((item) => (
          <ItemRow key={item.id} item={item} />
        ))}
      </ul>

      {nextCategory && (
        <Link
          to="/cardapio/$categoria"
          params={{ categoria: nextCategory.id }}
          className="flex min-h-16 items-center gap-3 rounded-3xl border border-line bg-surface-2 px-5 py-4"
        >
          <span className="flex-1">
            <span className="block text-sm font-bold tracking-wider text-muted uppercase">Próxima categoria</span>
            <span className="block text-lg font-bold text-ink">{nextCategory.name}</span>
          </span>
          <Icon name="forward" className="size-6 text-brand-text" />
        </Link>
      )}
    </div>
  )
}
