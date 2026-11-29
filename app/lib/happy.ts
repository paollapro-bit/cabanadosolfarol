// Situação do Happy Hour e do Happy Café agora, pela hora de São Luís. Puro:
// recebe a hora, para ser testado direto.

/** Minutos desde a meia-noite em São Luís (America/Fortaleza, sem horário de verão). */
export function minutosAgoraNoMaranhao(agora = new Date()) {
  const partes = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'America/Fortaleza',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(agora)
  const valor = (tipo: string) => Number(partes.find((p) => p.type === tipo)?.value ?? 0)
  return valor('hour') * 60 + valor('minute')
}

export const horaFalada = (minutos: number) => {
  const h = Math.floor(minutos / 60)
  const m = minutos % 60
  return m ? `${h}h${String(m).padStart(2, '0')}` : `${h}h`
}

export type Situacao =
  | { tipo: 'agora'; texto: string }
  | { tipo: 'mais-tarde'; texto: string }
  | { tipo: 'encerrado'; texto: string }
  | { tipo: 'fechado-hoje'; texto: string }

export function situacaoDoEspaco(
  espaco: { inicio: number; fim: number },
  minutosAgora: number,
  fechadoHoje = false,
): Situacao {
  if (fechadoHoje) return { tipo: 'fechado-hoje', texto: 'Hoje não acontece' }
  if (minutosAgora >= espaco.inicio && minutosAgora < espaco.fim) {
    return { tipo: 'agora', texto: `Acontecendo agora, até as ${horaFalada(espaco.fim)}` }
  }
  if (minutosAgora < espaco.inicio) return { tipo: 'mais-tarde', texto: `Hoje, a partir das ${horaFalada(espaco.inicio)}` }
  return { tipo: 'encerrado', texto: `Encerrado por hoje. Amanhã, a partir das ${horaFalada(espaco.inicio)}` }
}

export const horarioDoEspaco = (espaco: { inicio: number; fim: number }) =>
  `Todos os dias, das ${horaFalada(espaco.inicio)} às ${horaFalada(espaco.fim)}`
