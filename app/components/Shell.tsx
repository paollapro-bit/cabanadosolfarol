import { Link, useRouterState } from '@tanstack/react-router'
import { useReader } from '../lib/reader'
import { Icon, type IconName } from './Icon'

export function SkipLink() {
  return (
    <a
      href="#conteudo"
      className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-brand focus:px-5 focus:py-3 focus:font-bold focus:text-on-brand"
    >
      Pular para o conteúdo
    </a>
  )
}

export function Header() {
  return (
    <header className="mx-auto flex w-full max-w-2xl items-center justify-between gap-3 px-4 pt-[max(env(safe-area-inset-top),0.75rem)] pb-2">
      <Link to="/" className="group flex flex-col rounded-lg leading-none" aria-label="Veneza Gourmet, página inicial">
        <span className="font-display text-[0.7rem] tracking-[0.32em] text-muted uppercase">Restaurante</span>
        <span className="font-display text-xl tracking-[0.08em] text-brand-text uppercase">Veneza Gourmet</span>
      </Link>
      <Link
        to="/acessibilidade"
        className="inline-flex min-h-12 items-center gap-2 rounded-full border border-line bg-surface px-4 font-bold text-ink shadow-sm"
        activeProps={{ className: 'ring-2 ring-brand-text' }}
      >
        <span aria-hidden="true" className="text-lg leading-none font-bold">Aa</span>
        Ajustes
      </Link>
    </header>
  )
}

const NAV: Array<{ to: '/' | '/cardapio' | '/buscar' | '/ouvir'; label: string; icon: IconName; matches: (path: string) => boolean }> = [
  { to: '/', label: 'Início', icon: 'home', matches: (p) => p === '/' },
  // Um prato pertence ao cardápio: a aba continua marcada no detalhe.
  { to: '/cardapio', label: 'Cardápio', icon: 'book', matches: (p) => p.startsWith('/cardapio') || p.startsWith('/prato') },
  { to: '/buscar', label: 'Buscar', icon: 'search', matches: (p) => p.startsWith('/buscar') },
  { to: '/ouvir', label: 'Ouvir', icon: 'ear', matches: (p) => p.startsWith('/ouvir') },
]

export function BottomNav() {
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  return (
    <nav
      aria-label="Navegação principal"
      className="fixed inset-x-0 bottom-0 z-30 px-3 pb-[max(env(safe-area-inset-bottom),0.75rem)]"
    >
      <ul className="nav-pill mx-auto grid max-w-md grid-cols-4 gap-1 rounded-[2rem] p-1.5 shadow-[0_12px_32px_-8px_rgb(77_0_8/0.55)]">
        {NAV.map((item) => (
          <li key={item.to}>
            <Link
              to={item.to}
              activeOptions={{ exact: true }}
              aria-current={item.matches(pathname) ? 'page' : undefined}
              className="nav-link flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-[1.6rem] px-1 text-sm font-bold"
            >
              <Icon name={item.icon} className="size-6" />
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

function DockButton({ label, icon, onClick, primary }: { label: string; icon: IconName; onClick: () => void; primary?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={
        primary
          ? 'grid size-14 place-items-center rounded-full bg-brand text-on-brand'
          : 'grid size-12 place-items-center rounded-full border border-line bg-surface-2 text-ink'
      }
    >
      <Icon name={icon} className={primary ? 'size-7' : 'size-5'} />
    </button>
  )
}

/** Painel fixo "Lendo agora", acima da navegação, enquanto há leitura ou aviso. */
export function ReaderDock() {
  const reader = useReader()
  const { state, notice } = reader

  if (notice && state.status === 'idle') {
    return (
      <div className="fixed inset-x-0 bottom-[calc(max(env(safe-area-inset-bottom),0.75rem)+5.25rem)] z-30 px-3">
        <div role="alert" className="mx-auto flex max-w-md items-start gap-3 rounded-3xl border-2 border-brand-text bg-surface p-4 text-ink shadow-xl">
          <Icon name="info" className="mt-0.5 size-6 shrink-0 text-brand-text" />
          <p className="flex-1 leading-snug">{notice}</p>
          <button
            type="button"
            onClick={reader.dismissNotice}
            aria-label="Fechar aviso"
            className="grid size-11 shrink-0 place-items-center rounded-full bg-surface-2"
          >
            <Icon name="close" className="size-5" />
          </button>
        </div>
      </div>
    )
  }

  if (state.status === 'idle') return null
  const segment = state.segments[state.index]
  const playing = state.status === 'playing'

  return (
    <section
      aria-label="Leitura em voz alta"
      className="fixed inset-x-0 bottom-[calc(max(env(safe-area-inset-bottom),0.75rem)+5.25rem)] z-30 px-3"
    >
      <div className="mx-auto max-w-md rounded-3xl border border-line bg-surface/95 p-3 text-ink shadow-xl backdrop-blur">
        <div className="flex items-center gap-3 px-1 pb-2">
          <span className={`reading-bars ${playing ? '' : 'is-paused'}`} aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <p className="min-w-0 flex-1 leading-tight">
            <span className="block text-xs font-bold tracking-wider text-muted uppercase">
              {playing ? 'Lendo agora' : 'Pausado'} · {state.index + 1} de {state.segments.length}
            </span>
            <span className="block truncate font-bold">{segment?.label}</span>
          </p>
        </div>
        <div className="flex items-center justify-between gap-1">
          <DockButton label="Parar leitura" icon="stop" onClick={reader.stop} />
          <DockButton label="Item anterior" icon="previous" onClick={reader.previous} />
          <DockButton label={playing ? 'Pausar' : 'Continuar'} icon={playing ? 'pause' : 'play'} onClick={reader.toggle} primary />
          <DockButton label="Próximo item" icon="next" onClick={reader.next} />
          <DockButton label="Repetir item" icon="repeat" onClick={reader.repeat} />
        </div>
      </div>
    </section>
  )
}
