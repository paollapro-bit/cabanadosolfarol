import { createFileRoute } from '@tanstack/react-router'
import { ehUnidade } from '~/lib/chamados'
import { DIAS_DE_HISTORICO, hojeNoMaranhao, podeMudarReserva, somarDias, type StatusReserva } from '~/lib/reservas'
import { erro, json, recusaDaEquipe } from '~/server/armazenamento'
import {
  apagarReserva,
  gravarReserva,
  lerReserva,
  liberarVaga,
  listarReservas,
  ocuparVaga,
  reservaPublica,
} from '~/server/reservas'

// Painel da equipe: ver os pedidos de reserva e confirmar, recusar ou cancelar.
export const Route = createFileRoute('/api/equipe/reservas')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const recusa = await recusaDaEquipe(request)
        if (recusa) return recusa
        const unidade = new URL(request.url).searchParams.get('unidade')
        if (!ehUnidade(unidade)) return erro('Unidade inválida.', 400)
        const hoje = hojeNoMaranhao()
        const limite = somarDias(hoje, -DIAS_DE_HISTORICO)
        const todas = await listarReservas()
        // Reservas de datas antigas são apagadas: não guardamos nome e telefone
        // de clientes além do necessário.
        await Promise.all(
          todas
            .filter((r) => r.data < limite)
            .map(async (r) => {
              if (r.status === 'confirmada' && r.tipo !== 'mesa') await liberarVaga(r)
              await apagarReserva(r.id)
            }),
        )
        const reservas = todas
          .filter((r) => r.unidade === unidade && r.data >= hoje)
          .map(reservaPublica)
          .sort(
            (a, b) => a.data.localeCompare(b.data) || a.periodo.localeCompare(b.periodo) || a.criadoEm - b.criadoEm,
          )
        return json({ reservas })
      },

      PATCH: async ({ request }) => {
        const recusa = await recusaDaEquipe(request)
        if (recusa) return recusa
        const corpo = (await request.json().catch(() => null)) as { id?: unknown; status?: unknown } | null
        const registro = typeof corpo?.id === 'string' ? await lerReserva(corpo.id) : null
        if (!registro) return erro('Reserva não encontrada.', 404)
        if (!podeMudarReserva(registro.status, corpo!.status)) {
          return erro('Esta reserva já foi atualizada. Confira a lista.', 409)
        }
        const novo = corpo!.status as StatusReserva
        // Só salão tem trava de data; mesas não disputam vaga entre si.
        if (novo === 'confirmada' && registro.tipo !== 'mesa' && !(await ocuparVaga(registro))) {
          return erro('Já existe uma reserva confirmada para este salão nesta data e período.', 409)
        }
        if (novo === 'cancelada' && registro.tipo !== 'mesa') await liberarVaga(registro)
        registro.status = novo
        registro.atualizadoEm = Date.now()
        await gravarReserva(registro)
        return json({ reserva: reservaPublica(registro) })
      },
    },
  },
})
