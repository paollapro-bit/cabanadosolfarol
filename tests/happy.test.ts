import { describe, expect, it } from 'vitest'
import { horarioDoEspaco, minutosAgoraNoMaranhao, situacaoDoEspaco } from '../app/lib/happy'

const happyHour = { inicio: 18 * 60, fim: 21 * 60 }

describe('happy', () => {
  it('usa a hora de São Luís', () => {
    expect(minutosAgoraNoMaranhao(new Date('2026-11-29T21:30:00Z'))).toBe(18 * 60 + 30)
  })
  it('diz a situação conforme a hora', () => {
    expect(situacaoDoEspaco(happyHour, 17 * 60)).toEqual({ tipo: 'mais-tarde', texto: 'Hoje, a partir das 18h' })
    expect(situacaoDoEspaco(happyHour, 18 * 60)).toEqual({ tipo: 'agora', texto: 'Acontecendo agora, até as 21h' })
    expect(situacaoDoEspaco(happyHour, 21 * 60).tipo).toBe('encerrado')
    expect(situacaoDoEspaco(happyHour, 19 * 60, true)).toEqual({ tipo: 'fechado-hoje', texto: 'Hoje não acontece' })
  })
  it('escreve o horário', () => {
    expect(horarioDoEspaco({ inicio: 16 * 60, fim: 21 * 60 })).toBe('Todos os dias, das 16h às 21h')
  })
})
