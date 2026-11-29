import { describe, expect, it } from 'vitest'
import { canais } from '../app/data/atendimento'
import { linkDoWhatsApp, numeroDoWhatsApp } from '../app/lib/whatsapp'

describe('WhatsApp', () => {
  it('acrescenta o 9 a celulares no formato antigo', () => {
    expect(numeroDoWhatsApp('98 8404-1002')).toBe('5598984041002')
    expect(numeroDoWhatsApp('559884041002')).toBe('5598984041002')
  })
  it('mantém números já completos e fixos', () => {
    expect(numeroDoWhatsApp('(98) 99116-5457')).toBe('5598991165457')
    expect(numeroDoWhatsApp('5598984043566')).toBe('5598984043566')
    expect(numeroDoWhatsApp('98 3227-3794')).toBe('559832273794')
  })
  it('recusa o que não é telefone', () => {
    expect(numeroDoWhatsApp('fulano@email.com')).toBeNull()
    expect(numeroDoWhatsApp('123')).toBeNull()
    expect(linkDoWhatsApp('98 99116-5457', 'Olá')).toBe('https://wa.me/5598991165457?text=Ol%C3%A1')
  })
  it('todos os botões de WhatsApp da central usam celular completo (55 + DDD + 9 dígitos)', () => {
    const links = canais.filter((c) => /wa\.me|whatsapp\.com/.test(c.url))
    expect(links.length).toBeGreaterThanOrEqual(3)
    for (const c of links) {
      const numero = c.url.match(/wa\.me\/(\d+)|phone=(\d+)/)
      const digitos = numero?.[1] ?? numero?.[2] ?? ''
      expect(digitos, c.id).toMatch(/^55\d{2}9\d{8}$/)
    }
  })
})
