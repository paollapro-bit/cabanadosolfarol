import { createFileRoute } from '@tanstack/react-router'
import { hojeNoMaranhao } from '~/lib/reservas'
import { json } from '~/server/armazenamento'
import { lerAvisos } from '~/server/avisos'

// Avisos públicos: situação do delivery e espaços que não abrem hoje.
export const Route = createFileRoute('/api/avisos')({
  server: {
    handlers: {
      GET: async () => json(await lerAvisos(Date.now(), hojeNoMaranhao())),
    },
  },
})
