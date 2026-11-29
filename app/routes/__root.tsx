import { useEffect, useRef, type ReactNode } from 'react'
import {
  HeadContent,
  Link,
  Outlet,
  Scripts,
  createRootRoute,
  useRouter,
  useRouterState,
} from '@tanstack/react-router'
import {
  AcessibilidadeProvider,
  BarraDeAcessibilidade,
  SCRIPT_PREFERENCIAS,
  useAcessibilidade,
} from '~/components/Acessibilidade'
// Cada edição carrega o seu visual: a sem mesa usa a identidade âmbar.
import cssAmbar from '~/styles-ambar.css?url'
import cssClassico from '~/styles-classico.css?url'
import { ArrowLeft, Sun } from 'lucide-react'
import { Icone, type NomeDoIcone } from '~/components/Icone'
import { SEM_MESA } from '~/edicao'
import { TEXTOS } from '~/lib/reclamacoes'
import { registrar } from '~/lib/registrar'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'Central de atendimento · Cabana do Sol' },
      {
        name: 'description',
        content:
          'Central de atendimento acessível do restaurante Cabana do Sol: chame um garçom, peça a conta e tire dúvidas com autonomia.',
      },
      { name: 'theme-color', content: '#a8320b' },
    ],
    links: [{ rel: 'stylesheet', href: SEM_MESA ? cssAmbar : cssClassico }],
  }),
  shellComponent: Documento,
  component: Estrutura,
  notFoundComponent: NaoEncontrada,
})

function Documento({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <HeadContent />
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_PREFERENCIAS }} />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  )
}

const NAVEGACAO = (
  SEM_MESA
    ? [
        { to: '/', rotulo: 'Início', icone: 'inicio' },
        { to: '/reservas', rotulo: 'Reservas', icone: 'reservas' },
        { to: '/delivery', rotulo: 'Delivery', icone: 'delivery' },
        { to: '/cardapio', rotulo: 'Cardápio', icone: 'cardapio' },
        { to: '/unidades', rotulo: 'Unidades', icone: 'unidades' },
      ]
    : [
        { to: '/', rotulo: 'Mesa', icone: 'mesa' },
        { to: '/cardapio', rotulo: 'Cardápio', icone: 'cardapio' },
        { to: '/delivery', rotulo: 'Delivery', icone: 'delivery' },
        { to: '/reservas', rotulo: 'Reservas', icone: 'reservas' },
        { to: '/unidades', rotulo: 'Unidades', icone: 'unidades' },
      ]
) satisfies { to: '/' | '/cardapio' | '/delivery' | '/reservas' | '/unidades'; rotulo: string; icone: NomeDoIcone }[]

function Estrutura() {
  return (
    <AcessibilidadeProvider>
      <a className="pular" href="#conteudo">
        Pular para o conteúdo
      </a>
      <header className="cabecalho">
        <Link to="/" className="marca">
          <span className="marca-sol" aria-hidden="true">
            {SEM_MESA && <Sun strokeWidth={1.75} />}
          </span>
          <span>
            <span className="marca-nome">Cabana do Sol</span>
            <span className="marca-sub">Central de atendimento</span>
          </span>
        </Link>
      </header>
      <BarraDeAcessibilidade />
      <Conteudo />
      <nav className="navegacao" aria-label="Navegação principal">
        {NAVEGACAO.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className="navegacao-item"
            activeProps={{ 'aria-current': 'page' }}
            activeOptions={{ exact: true }}
          >
            <Icone nome={item.icone} className="" />
            {item.rotulo}
          </Link>
        ))}
      </nav>
    </AcessibilidadeProvider>
  )
}

// Ao trocar de tela, o foco vai para o conteúdo e o título é anunciado —
// sem isso o leitor de tela continua parado na navegação.
const TELAS_CONTADAS: Record<string, string> = {
  '/': 'inicio',
  '/reservas': 'reservas',
  '/delivery': 'delivery',
  '/cardapio': 'cardapio',
  '/unidades': 'unidades',
  '/reclamacoes': 'reclamacoes',
  '/duvidas': 'duvidas',
  '/happy': 'happy',
}

function Conteudo() {
  // resolvedLocation só muda depois que a nova tela foi renderizada.
  const pathname = useRouterState({ select: (s) => s.resolvedLocation?.pathname })
  const { anunciar, parar } = useAcessibilidade()
  const principal = useRef<HTMLElement>(null)
  const primeira = useRef(true)

  useEffect(() => {
    if (primeira.current) {
      primeira.current = false
      return
    }
    parar()
    principal.current?.focus()
    const titulo = principal.current?.querySelector('h1')?.textContent
    if (titulo) anunciar(titulo)
  }, [pathname, anunciar, parar])

  // Conta cada visita a uma tela do cliente (a área da equipe não entra).
  useEffect(() => {
    const tela = TELAS_CONTADAS[pathname ?? '']
    if (tela) registrar(`visita.${tela}`)
  }, [pathname])

  // Voltar para a tela anterior (a edição sem mesa mostra o botão no alto).
  const router = useRouter()
  const voltar = () => {
    if (router.history.canGoBack()) router.history.back()
    else router.navigate({ to: '/' })
  }

  return (
    <main id="conteudo" ref={principal} tabIndex={-1} className="conteudo">
      {SEM_MESA && pathname && pathname !== '/' && (
        <button type="button" className="botao-voltar" onClick={voltar}>
          <ArrowLeft className="icone" strokeWidth={1.75} aria-hidden="true" />
          Voltar
        </button>
      )}
      <Outlet />
      <footer className="rodape">
        <p>Cabana do Sol · Desde 1994 · Litorânea e Ponta do Farol, São Luís</p>
        <Link to="/duvidas">Dúvidas frequentes</Link>
        <Link to="/reclamacoes">{TEXTOS.titulo}</Link>
        <a
          href="https://www.instagram.com/cabanadosol/"
          target="_blank"
          rel="noreferrer"
          onClick={() => registrar('rodape.instagram')}
        >
          Instagram @cabanadosol<span className="sr-only"> (abre fora da central)</span>
        </a>
        <Link to="/equipe">Área da equipe</Link>
      </footer>
    </main>
  )
}

function NaoEncontrada() {
  return (
    <section>
      <h1>Página não encontrada</h1>
      <p>O endereço que você abriu não existe nesta central.</p>
      <Link to="/" className="botao botao-principal">
        Ir para o atendimento
      </Link>
    </section>
  )
}
