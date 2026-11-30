import { createFileRoute, Link } from '@tanstack/react-router'
import { CategoryLink, ListenButton } from '../components/Menu'
import { categories, categoriesOf, items, sections } from '../data/catalog'
import { categoryListSegments } from '../lib/readings'

export const Route = createFileRoute('/cardapio/')({ component: MenuIndex })

function MenuIndex() {
  return (
    <div className="space-y-6">
      <div className="space-y-2 pt-2">
        <h1 className="font-display text-4xl text-ink">Cardápio</h1>
        <p className="text-lg text-muted">
          {categories.length} categorias, {items.length} itens. Toque em uma categoria para ver os pratos.
        </p>
      </div>

      <ListenButton title="Lista de categorias" label="Ouvir as categorias" segments={categoryListSegments} className="w-full" />

      <nav aria-label="Seções do cardápio" className="no-scrollbar -mx-4 overflow-x-auto px-4">
        <ul className="flex gap-2">
          {sections.map((s) => (
            <li key={s.id} className="shrink-0">
              <Link
                to="/cardapio"
                hash={s.id}
                className="inline-flex min-h-12 items-center rounded-full border border-line bg-surface px-5 font-bold text-ink"
              >
                {s.name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {sections.map((section) => (
        <section key={section.id} id={section.id} aria-labelledby={`h-${section.id}`} className="scroll-mt-6 space-y-3">
          <div>
            <h2 id={`h-${section.id}`} className="font-display text-2xl text-brand-text">
              {section.name}
            </h2>
            <p className="text-muted">{section.tagline}</p>
          </div>
          <ul className="space-y-2">
            {categoriesOf(section.id).map((c) => (
              <CategoryLink key={c.id} category={c} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
