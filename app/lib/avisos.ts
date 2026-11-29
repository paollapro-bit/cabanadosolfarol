// Avisos que a equipe liga e desliga pelo painel: a situação do delivery e
// "hoje não tem" Happy Hour / Happy Café. Todo aviso tem hora para acabar,
// para a central não ficar mostrando um aviso velho porque alguém esqueceu.
import type { EspacoHappyId } from '~/data/atendimento'
import { somarDias } from './reservas'

export type NivelDelivery = 'normal' | 'alta' | 'maximo'

export interface AvisoDelivery {
  nivel: Exclude<NivelDelivery, 'normal'>
  mensagem?: string
  /** Até quando o aviso vale (ms). Depois disso o delivery volta ao normal sozinho. */
  ate: number
}

export interface Avisos {
  delivery: AvisoDelivery | null
  fechadoHoje: Record<EspacoHappyId, boolean>
}

export const NIVEIS: { id: NivelDelivery; nome: string; descricao: string }[] = [
  { id: 'normal', nome: 'Normal', descricao: 'Sem aviso para os clientes.' },
  { id: 'alta', nome: 'Muitos pedidos', descricao: 'Avisa que os pedidos podem demorar mais.' },
  { id: 'maximo', nome: 'Capacidade máxima', descricao: 'Avisa que não estamos aceitando novos pedidos agora.' },
]

export const DURACOES = [
  { id: '1h', nome: 'Por 1 hora', horas: 1 },
  { id: '2h', nome: 'Por 2 horas', horas: 2 },
  { id: '4h', nome: 'Por 4 horas', horas: 4 },
  { id: 'dia', nome: 'Até o fim do dia', horas: null },
] as const
export type DuracaoId = (typeof DURACOES)[number]['id']

/** Meia-noite de hoje em São Luís (UTC−3, sem horário de verão), em ms. */
export function fimDoDia(hoje: string) {
  return Date.parse(`${somarDias(hoje, 1)}T03:00:00Z`)
}

export function validarAvisoDelivery(
  corpo: unknown,
  agora: number,
  hoje: string,
): { ok: true; aviso: AvisoDelivery | null } | { ok: false; erro: string } {
  if (typeof corpo !== 'object' || corpo === null) return { ok: false, erro: 'Aviso inválido.' }
  const c = corpo as Record<string, unknown>
  if (c.nivel === 'normal') return { ok: true, aviso: null }
  if (c.nivel !== 'alta' && c.nivel !== 'maximo') return { ok: false, erro: 'Escolha a situação do delivery.' }
  const duracao = DURACOES.find((d) => d.id === c.duracao)
  if (!duracao) return { ok: false, erro: 'Escolha por quanto tempo o aviso vale.' }
  const mensagem = typeof c.mensagem === 'string' ? c.mensagem.replace(/\s+/g, ' ').trim() : ''
  if (mensagem.length > 160) return { ok: false, erro: 'A mensagem pode ter até 160 caracteres.' }
  // Arredonda para o próximo quarto de hora: "a partir das 17h15", não "17h02".
  const QUARTO = 15 * 60 * 1000
  const ate =
    duracao.horas === null ? fimDoDia(hoje) : Math.ceil((agora + duracao.horas * 60 * 60 * 1000) / QUARTO) * QUARTO
  return { ok: true, aviso: { nivel: c.nivel, mensagem: mensagem || undefined, ate } }
}

const HORA = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Fortaleza', hour: '2-digit', minute: '2-digit' })
export const horaDoAviso = (ms: number) => HORA.format(ms).replace(':00', 'h').replace(':', 'h')

/** Título e texto que o cliente vê (e ouve) na tela do delivery. */
export function textoDoAviso(aviso: AvisoDelivery): { titulo: string; texto: string } {
  const extra = aviso.mensagem ? ` ${aviso.mensagem.replace(/([^.!?])$/, '$1.')}` : ''
  if (aviso.nivel === 'alta') {
    return {
      titulo: 'Delivery com muitos pedidos agora',
      texto: `Os pedidos podem demorar mais que o normal.${extra}`,
    }
  }
  return {
    titulo: 'Delivery na capacidade máxima',
    texto: `No momento não estamos aceitando novos pedidos de delivery. Tente de novo a partir das ${horaDoAviso(aviso.ate)}.${extra}`,
  }
}
