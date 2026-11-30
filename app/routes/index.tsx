import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { Icon, type IconName } from '../components/Icon'
import { Logo } from '../components/Logo'
import { ItemRow, ListenButton } from '../components/Menu'
import { categoriesOf, featuredItems, itemsOf, restaurant, sections, type SectionId } from '../data/catalog'
import { formatPrice } from '../lib/format'
import { houseIntroSegments } from '../lib/readings'

export const Route = createFileRoute('/')({ component: Home })

const SECTION_ICONS: Record<SectionId, IconName> = {
  pratos: 'sparkle',
  lanches: 'bag',
  bebidas: 'glass',
  adega: 'glass',
  eventos: 'calendar',
}

function greeting(hour: number): string {
  if (hour < 5) return 'Boa noite'
  if (hour < 12) return 'Bom dia'
  if (hour < 18) return 'Boa tarde'
  return 'Boa noite'
}

function Home() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  // Calculada no navegador para usar o relógio do cliente, não o do servidor.
  const [hello, setHello] = useState('Olá')
  useEffect(() => setHello(greeting(new Date().getHours())), [])

  return (
    <div className="space-y-8">
      <section aria-labelledby="titulo" className="hero relative overflow-hidden rounded-[2rem] px-6 pt-7 pb-6 shadow-[0_20px_40px_-18px_rgb(77_0_8/0.7)]">
        <div aria-hidden="true" className="pointer-events-none absolute -top-16 -right-16 size-56 rounded-full border border-white/15" />
        <div aria-hidden="true" className="pointer-events-none absolute -top-6 -right-6 size-36 rounded-full border border-white/10" />
        <p className="text-lg font-bold opacity-90">{hello}!</p>
        <h1 id="titulo" className="mt-4 mb-1 text-[#FFF8F0]">
          <span className="sr-only">Restaurante Veneza Gourmet</span>
          <Logo className="w-full max-w-xs" />
        </h1>
        <p className="mt-3 max-w-sm text-lg leading-snug opacity-90">
          Um cardápio que lê para você. Escolha com calma e com autonomia.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <ListenButton title="Apresentação da casa" label="Ouvir apresentação" segments={houseIntroSegments} variant="light" />
          <Link
            to="/cardapio"
            className="inline-flex min-h-14 items-center justify-center gap-2 rounded-full border-2 border-white/70 px-6 text-lg font-bold text-white"
          >
            Ver o cardápio
            <Icon name="forward" className="size-5" />
          </Link>
        </div>
      </section>

      <form
        role="search"
        aria-label="Buscar no cardápio"
        onSubmit={(e) => {
          e.preventDefault()
          navigate({ to: '/buscar', search: { q: query.trim() || undefined } })
        }}
        className="flex items-center gap-2 rounded-full border border-line bg-surface p-1.5 pl-5 shadow-sm"
      >
        <Icon name="search" className="size-6 shrink-0 text-muted" />
        <label htmlFor="busca-inicio" className="sr-only">
          O que você quer comer ou beber?
        </label>
        <input
          id="busca-inicio"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Camarão, picanha, vinho…"
          enterKeyHint="search"
          className="min-h-12 min-w-0 flex-1 bg-transparent text-lg text-ink placeholder:text-muted focus:outline-none"
        />
        <button type="submit" className="min-h-12 rounded-full bg-brand px-5 font-bold text-on-brand">
          Buscar
        </button>
      </form>

      <section aria-labelledby="secoes">
        <h2 id="secoes" className="mb-3 font-display text-2xl text-ink">
          O que você procura?
        </h2>
        <ul className="grid grid-cols-2 gap-3">
          {sections.map((section, i) => {
            const count = categoriesOf(section.id).reduce((n, c) => n + itemsOf(c.id).length, 0)
            const wide = i === 0
            return (
              <li key={section.id} className={wide ? 'col-span-2' : ''}>
                <Link
                  to="/cardapio"
                  hash={section.id}
                  className={`flex h-full min-h-32 flex-col justify-between gap-3 rounded-3xl border p-4 ${
                    wide ? 'hero border-transparent' : 'border-line bg-surface'
                  }`}
                >
                  <span
                    className={`grid size-11 place-items-center rounded-2xl ${wide ? 'bg-white/15 text-white' : 'bg-brand-soft text-brand-text'}`}
                  >
                    <Icon name={SECTION_ICONS[section.id]} className="size-6" />
                  </span>
                  <span>
                    <span className={`block text-xl font-bold ${wide ? '' : 'text-ink'}`}>{section.name}</span>
                    <span className={`block leading-snug ${wide ? 'opacity-90' : 'text-muted'}`}>
                      {section.tagline} · {count} itens
                    </span>
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      </section>

      <section aria-labelledby="destaques">
        <div className="mb-3 flex items-end justify-between gap-3">
          <h2 id="destaques" className="font-display text-2xl text-ink">
            Destaques da casa
          </h2>
        </div>
        <ul className="space-y-3">
          {featuredItems()
            .slice(0, 5)
            .map((item) => (
              <ItemRow key={item.id} item={item} showCategory />
            ))}
        </ul>
      </section>

      <section aria-labelledby="informacoes" className="space-y-3">
        <h2 id="informacoes" className="font-display text-2xl text-ink">
          Bom saber
        </h2>
        <InfoCard icon="scale" title="Self service">
          {formatPrice(restaurant.selfService.priceCents)} {restaurant.selfService.unit}.
        </InfoCard>
        <InfoCard icon="bag" title="Delivery pelo iFood">
          Busque “Restaurante Veneza Gourmet” no iFood, escolha seus pratos e finalize o pedido.
        </InfoCard>
        <Link to="/cardapio/$categoria" params={{ categoria: 'espaco-veneza' }} className="block rounded-3xl">
          <InfoCard icon="calendar" title="Espaço Veneza" more>
            Café da manhã, coffee break e jantares para eventos e confraternizações.
          </InfoCard>
        </Link>
      </section>
    </div>
  )
}

function InfoCard({ icon, title, children, more }: { icon: IconName; title: string; children: React.ReactNode; more?: boolean }) {
  return (
    <div className="flex items-center gap-4 rounded-3xl border border-line bg-surface p-4">
      <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-brand-soft text-brand-text">
        <Icon name={icon} className="size-6" />
      </span>
      <span className="flex-1">
        <span className="block text-lg font-bold text-ink">{title}</span>
        <span className="block leading-snug text-muted">{children}</span>
      </span>
      {more && <Icon name="forward" className="size-5 shrink-0 text-brand-text" />}
    </div>
  )
}
