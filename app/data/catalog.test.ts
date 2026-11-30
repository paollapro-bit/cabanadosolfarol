import { describe, expect, it } from 'vitest'
import { categories, items, sections } from './catalog'

describe('catalog', () => {
  it('tem ids únicos', () => {
    expect(new Set(items.map((i) => i.id)).size).toBe(items.length)
    expect(new Set(categories.map((c) => c.id)).size).toBe(categories.length)
  })

  it('usa centavos inteiros e categorias existentes', () => {
    const ids = new Set(categories.map((c) => c.id))
    for (const item of items) {
      expect(Number.isInteger(item.priceCents), item.id).toBe(true)
      expect(ids.has(item.categoryId), item.id).toBe(true)
    }
  })

  it('não deixa categoria nem seção vazia', () => {
    for (const c of categories) expect(items.some((i) => i.categoryId === c.id), c.id).toBe(true)
    for (const s of sections) expect(categories.some((c) => c.section === s.id), s.id).toBe(true)
  })
})
