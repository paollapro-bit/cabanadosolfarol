/**
 * Links do WhatsApp para números brasileiros.
 *
 * Desde 2016 todo celular do Brasil tem nove dígitos, começando por 9. Números
 * guardados no formato antigo (oito dígitos, como "98 8404-1002") não abrem a
 * conversa certa no wa.me: o WhatsApp responde que o número não está no app.
 * Aqui o 9 é acrescentado pela regra oficial da Anatel; telefones fixos
 * (começam de 2 a 5) ficam como estão.
 */

/** Devolve só os dígitos com 55 + DDD + número, ou null se não for um telefone válido. */
export function numeroDoWhatsApp(telefone: string): string | null {
  let d = telefone.replace(/\D/g, '')
  if (d.length >= 12 && d.startsWith('55')) d = d.slice(2)
  if (d.length === 10 && /^[6-9]$/.test(d[2])) d = `${d.slice(0, 2)}9${d.slice(2)}`
  if (d.length !== 10 && d.length !== 11) return null
  if (d.length === 11 && d[2] !== '9') return null
  return `55${d}`
}

/** Link wa.me para o telefone, com mensagem opcional; null se o número não servir. */
export function linkDoWhatsApp(telefone: string, mensagem?: string): string | null {
  const numero = numeroDoWhatsApp(telefone)
  if (!numero) return null
  return `https://wa.me/${numero}${mensagem ? `?text=${encodeURIComponent(mensagem)}` : ''}`
}
