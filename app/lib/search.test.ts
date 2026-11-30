import { describe, expect, it } from 'vitest'
import { normalize, searchCatalog } from './search'

const names = (q: string) => searchCatalog(q).map((r) => r.item.name)

describe('searchCatalog', () => {
  it('ignora acentos e maiúsculas', () => {
    expect(normalize('Camarão São Luís')).toBe('camarao sao luis')
    expect(names('camarao sao luis')).toEqual(['Camarão São Luís'])
  })

  it('tolera plural e prioriza o nome', () => {
    const results = names('camarões')
    expect(results[0]).toMatch(/camarão/i)
    expect(results).toContain('Fettuccine Veneza') // só na descrição
  })

  it('encontra pela categoria e pelas etiquetas', () => {
    expect(names('vegetariano')).toEqual(['Nature Thanks'])
    expect(names('vinho tinto').length).toBeGreaterThan(10)
  })

  it('aceita digitação parcial', () => {
    expect(names('heinek').length).toBe(5)
  })

  it('retorna vazio para busca em branco', () => {
    expect(searchCatalog('  ')).toEqual([])
  })
})
