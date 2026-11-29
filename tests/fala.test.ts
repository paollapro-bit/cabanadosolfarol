import { describe, expect, it } from 'vitest'
import { notaDaVoz, textoParaFala } from '../app/lib/speech'

describe('textoParaFala', () => {
  it('abre abreviações e medidas', () => {
    expect(textoParaFala('Pastel de Queijo c/Tomate Seco (und)')).toBe('Pastel de Queijo com Tomate Seco (unidade)')
    expect(textoParaFala('Camarão Empanado (06und)')).toBe('Camarão Empanado (6 unidades)')
    expect(textoParaFala('Batata Frita 200g, Spaten 355ml')).toBe('Batata Frita 200 gramas, Spaten 355 mililitros')
    expect(textoParaFala('Cafés coados > Métodos')).toBe('Cafés coados, Métodos')
  })
})

describe('notaDaVoz', () => {
  it('prefere vozes naturais em português do Brasil', () => {
    const vozes = [
      { name: 'Microsoft Maria - Portuguese (Brazil)', lang: 'pt-BR' },
      { name: 'Microsoft Francisca Online (Natural) - Portuguese (Brazil)', lang: 'pt-BR' },
      { name: 'Google português do Brasil', lang: 'pt-BR' },
      { name: 'Joana', lang: 'pt-PT' },
      { name: 'Samantha', lang: 'en-US' },
    ]
    const ordem = [...vozes].sort((a, b) => notaDaVoz(b) - notaDaVoz(a)).map((v) => v.name)
    expect(ordem[0]).toContain('Francisca')
    expect(ordem[1]).toContain('Google')
    expect(notaDaVoz(vozes[4])).toBe(-1)
  })
})
