import { getCategory, items, type Category, type Item } from '../data/catalog'

const TAG_WORDS: Record<string, string> = {
  vegano: 'vegano vegetariano sem carne',
  'sem-alcool': 'sem alcool',
  leve: 'leve fit saudavel',
  destaque: 'destaque especial da casa',
}

/** Minúsculas e sem acentos: "Camarão" → "camarao". */
export function normalize(text: string): string {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
}

/** Radical simples para tolerar plurais: "camaroes" → "camarao", "vinhos" → "vinho". */
function stem(word: string): string {
  return word.replace(/(oes|aes|aos)$/, 'ao').replace(/(?<=[aeiou])s$/, '').replace(/(?<=r|z)es$/, '')
}

function words(text: string): string[] {
  return normalize(text).split(/[^a-z0-9]+/).filter(Boolean).map(stem)
}

interface Indexed {
  item: Item
  category: Category
  nameWords: string[]
  allWords: string[]
}

const index: Indexed[] = items.map((item) => {
  const category = getCategory(item.categoryId)!
  const nameWords = words(item.name)
  const rest = [
    item.description,
    item.options,
    item.serviceType,
    category.name,
    ...(item.tags ?? []).map((t) => TAG_WORDS[t]),
  ].join(' ')
  return { item, category, nameWords, allWords: [...nameWords, ...words(rest)] }
})

export interface SearchResult {
  item: Item
  category: Category
}

/**
 * Busca por nome, descrição, opções e categoria. Cada palavra digitada precisa
 * aparecer (como início de palavra); resultados com a palavra no nome vêm antes.
 */
export function searchCatalog(query: string, limit = 60): SearchResult[] {
  const tokens = words(query).filter((t) => t.length > 1 || /\d/.test(t))
  if (!tokens.length) return []
  const hits: Array<SearchResult & { score: number; order: number }> = []
  index.forEach((entry, order) => {
    let score = 0
    for (const token of tokens) {
      if (entry.nameWords.some((w) => w.startsWith(token))) score += 3
      else if (entry.allWords.some((w) => w.startsWith(token))) score += 1
      else return
    }
    hits.push({ item: entry.item, category: entry.category, score, order })
  })
  return hits
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .slice(0, limit)
    .map(({ item, category }) => ({ item, category }))
}

/** Sugestões rápidas exibidas antes de digitar. */
export const quickSearches = ['Camarão', 'Filé mignon', 'Vegano', 'Cerveja', 'Vinho', 'Sem álcool', 'Hambúrguer', 'Café']
