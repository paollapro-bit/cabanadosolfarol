import { createFileRoute } from '@tanstack/react-router'
import { ESPACOS_HAPPY } from '~/data/atendimento'
import { validarAvisoDelivery } from '~/lib/avisos'
import { hojeNoMaranhao } from '~/lib/reservas'
import { erro, json, recusaDaEquipe } from '~/server/armazenamento'
import { gravarAvisoDelivery, lerAvisos, marcarFechadoHoje } from '~/server/avisos'

// A equipe liga e desliga os avisos.
export const Route = createFileRoute('/api/equipe/avisos')({
  server: {
    handlers: {
      PUT: async ({ request }) => {
        const recusa = await recusaDaEquipe(request)
        if (recusa) return recusa
        const corpo = (await request.json().catch(() => null)) as Record<string, unknown> | null
        const agora = Date.now()
        const hoje = hojeNoMaranhao()
        if (corpo?.delivery !== undefined) {
          const validacao = validarAvisoDelivery(corpo.delivery, agora, hoje)
          if (!validacao.ok) return erro(validacao.erro, 400)
          await gravarAvisoDelivery(validacao.aviso)
        }
        if (corpo?.espaco !== undefined) {
          const espaco = ESPACOS_HAPPY.find((e) => e.id === corpo.espaco)
          if (!espaco || typeof corpo.fechadoHoje !== 'boolean') return erro('Aviso inválido.', 400)
          await marcarFechadoHoje(espaco.id, corpo.fechadoHoje, hoje)
        }
        return json(await lerAvisos(agora, hoje))
      },
    },
  },
})
