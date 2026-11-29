import { describe, expect, it } from 'vitest'
import { fimDoDia, horaDoAviso, textoDoAviso, validarAvisoDelivery } from '../app/lib/avisos'

const agora = Date.parse('2026-11-29T22:00:00Z') // 19h em São Luís
const hoje = '2026-11-29'

describe('avisos do delivery', () => {
  it('normal apaga o aviso', () => {
    expect(validarAvisoDelivery({ nivel: 'normal' }, agora, hoje)).toEqual({ ok: true, aviso: null })
  })
  it('todo aviso tem hora para acabar', () => {
    const r = validarAvisoDelivery({ nivel: 'maximo', duracao: '2h', mensagem: '  Cozinha  cheia ' }, agora, hoje)
    expect(r).toEqual({ ok: true, aviso: { nivel: 'maximo', mensagem: 'Cozinha cheia', ate: agora + 2 * 3600_000 } })
    const dia = validarAvisoDelivery({ nivel: 'alta', duracao: 'dia' }, agora, hoje)
    expect(dia.ok && dia.aviso?.ate).toBe(fimDoDia(hoje))
    expect(fimDoDia(hoje)).toBe(Date.parse('2026-11-30T03:00:00Z'))
  })
  it('recusa o que não conhece', () => {
    expect(validarAvisoDelivery({ nivel: 'x' }, agora, hoje).ok).toBe(false)
    expect(validarAvisoDelivery({ nivel: 'alta', duracao: '9h' }, agora, hoje).ok).toBe(false)
  })
  it('escreve o aviso para o cliente', () => {
    expect(horaDoAviso(agora + 2 * 3600_000)).toBe('21h')
    expect(textoDoAviso({ nivel: 'maximo', ate: agora + 2 * 3600_000 }).texto).toBe(
      'No momento não estamos aceitando novos pedidos de delivery. Tente de novo a partir das 21h.',
    )
    expect(textoDoAviso({ nivel: 'alta', mensagem: 'Previsão de 1 hora', ate: agora }).texto).toBe(
      'Os pedidos podem demorar mais que o normal. Previsão de 1 hora.',
    )
  })
})

describe('hora do aviso', () => {
  it('arredonda para o próximo quarto de hora', () => {
    const quebrado = Date.parse('2026-11-29T20:02:00Z') // 17h02 em São Luís
    const r = validarAvisoDelivery({ nivel: 'maximo', duracao: '1h' }, quebrado, hoje)
    expect(r.ok && horaDoAviso(r.aviso!.ate)).toBe('18h15')
  })
})
