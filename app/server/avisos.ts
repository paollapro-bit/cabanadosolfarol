import { ESPACOS_HAPPY, type EspacoHappyId } from '~/data/atendimento'
import type { AvisoDelivery, Avisos } from '~/lib/avisos'
import { colecao } from './armazenamento'

const config = () => colecao('config')

export async function lerAvisos(agora: number, hoje: string): Promise<Avisos> {
  const delivery = await config().get<AvisoDelivery>('aviso-delivery')
  const fechados = await Promise.all(
    ESPACOS_HAPPY.map(async (e) => [e.id, (await config().get<string>(`fechado-hoje/${e.id}`)) === hoje] as const),
  )
  return {
    // Aviso vencido não aparece: o delivery volta ao normal sozinho.
    delivery: delivery && delivery.ate > agora ? delivery : null,
    fechadoHoje: Object.fromEntries(fechados) as Record<EspacoHappyId, boolean>,
  }
}

export async function gravarAvisoDelivery(aviso: AvisoDelivery | null) {
  if (aviso) await config().set('aviso-delivery', aviso)
  else await config().delete('aviso-delivery')
}

/** Marca (ou desmarca) que o espaço não abre hoje. Amanhã volta sozinho. */
export async function marcarFechadoHoje(espaco: EspacoHappyId, fechado: boolean, hoje: string) {
  if (fechado) await config().set(`fechado-hoje/${espaco}`, hoje)
  else await config().delete(`fechado-hoje/${espaco}`)
}
