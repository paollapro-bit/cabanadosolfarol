/**
 * Prévia estática: o mesmo app, só no navegador, num único HTML.
 * Usa histórico em memória (a navegação acontece dentro da página) e desliga o
 * `shellComponent` do root, que só existe para o HTML renderizado no servidor.
 */
import { createMemoryHistory, createRouter, RouterProvider } from '@tanstack/react-router'
import { createRoot } from 'react-dom/client'
import { Route as RootRoute } from '../app/routes/__root'
import { routeTree } from '../app/routeTree.gen'
import '../app/styles.css'

RootRoute.options.shellComponent = undefined
RootRoute.options.head = undefined

const router = createRouter({
  routeTree,
  history: createMemoryHistory({ initialEntries: ['/'] }),
  scrollRestoration: false,
})

// Com histórico em memória, cada troca de tela volta ao topo.
router.subscribe('onResolved', ({ pathChanged }) => {
  if (pathChanged) window.scrollTo(0, 0)
})

createRoot(document.getElementById('app')!).render(<RouterProvider router={router} />)
