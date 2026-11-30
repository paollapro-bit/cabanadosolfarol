/// <reference types="vite/client" />
import { HeadContent, Link, Outlet, Scripts, createRootRoute, useRouterState } from '@tanstack/react-router'
import { useEffect, useRef, type ReactNode } from 'react'
import { BottomNav, Header, ReaderDock, SkipLink } from '../components/Shell'
import { PreferencesProvider, preferencesBootScript } from '../lib/preferences'
import { ReaderProvider } from '../lib/reader'
import appCss from '../styles.css?url'

const FAVICON =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="32" fill="#830010"/><text x="32" y="44" text-anchor="middle" font-family="Georgia,serif" font-size="34" fill="#fff8f0">V</text></svg>',
  )

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
      { title: 'Cardápio · Restaurante Veneza Gourmet' },
      {
        name: 'description',
        content: 'Cardápio falado e acessível do Restaurante Veneza Gourmet: ouça cada prato, com preço, em voz alta.',
      },
      { name: 'theme-color', content: '#830010' },
    ],
    links: [
      { rel: 'stylesheet', href: appCss },
      { rel: 'icon', href: FAVICON },
    ],
  }),
  shellComponent: RootDocument,
  component: App,
  notFoundComponent: NotFound,
})

function RootDocument({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: preferencesBootScript }} />
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  )
}

/** Ao trocar de página, leva o foco ao título para o leitor de tela anunciá-lo. */
function useFocusTitleOnNavigate() {
  // resolvedLocation só muda depois que a nova página terminou de carregar.
  const pathname = useRouterState({ select: (s) => s.resolvedLocation?.pathname })
  const previous = useRef(pathname)
  useEffect(() => {
    const before = previous.current
    previous.current = pathname
    // Primeira carga (undefined → página atual) não rouba o foco.
    if (before === pathname || before === undefined) return
    const frame = requestAnimationFrame(() => {
      const h1 = document.querySelector<HTMLElement>('#conteudo h1')
      if (!h1) return
      h1.setAttribute('tabindex', '-1')
      h1.focus({ preventScroll: true })
    })
    return () => cancelAnimationFrame(frame)
  }, [pathname])
}

function App() {
  useFocusTitleOnNavigate()
  return (
    <PreferencesProvider>
      <ReaderProvider>
        <SkipLink />
        <Header />
        <main id="conteudo" tabIndex={-1} className="mx-auto w-full max-w-2xl px-4 pt-2 pb-[calc(env(safe-area-inset-bottom)+15rem)] outline-none">
          <Outlet />
        </main>
        <ReaderDock />
        <BottomNav />
      </ReaderProvider>
    </PreferencesProvider>
  )
}

function NotFound() {
  return (
    <div className="space-y-4 pt-8">
      <h1 className="font-display text-3xl text-ink">Página não encontrada</h1>
      <p className="text-muted">Este endereço não existe no cardápio. Talvez o prato tenha saído do menu.</p>
      <Link to="/cardapio" className="inline-flex min-h-14 items-center rounded-full bg-brand px-6 text-lg font-bold text-on-brand">
        Ver o cardápio
      </Link>
    </div>
  )
}
