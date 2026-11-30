const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

/** Exibição do preço: 12750 → "R$ 127,50". A versão falada fica em speech.ts. */
export function formatPrice(cents: number): string {
  return brl.format(cents / 100).replace(/ /g, ' ')
}

export function plural(n: number, singular: string, pluralForm: string): string {
  return `${n} ${n === 1 ? singular : pluralForm}`
}
