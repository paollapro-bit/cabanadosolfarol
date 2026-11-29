import { describe, expect, it } from 'vitest'
import {
  agrupar,
  filtrarItens,
  fraseDaSecao,
  fraseDoItem,
  lerArquivoDoCardapio,
  precoNaTela,
} from '../app/lib/cardapioTexto'
import { falarPrecosNoTexto, lerPrecoEmCentavos, numeroPorExtenso, precoPorExtenso } from '../app/lib/speech'

describe('por extenso', () => {
  it('números', () => {
    expect(numeroPorExtenso(0)).toBe('zero')
    expect(numeroPorExtenso(16)).toBe('dezesseis')
    expect(numeroPorExtenso(71)).toBe('setenta e um')
    expect(numeroPorExtenso(100)).toBe('cem')
    expect(numeroPorExtenso(101)).toBe('cento e um')
    expect(numeroPorExtenso(1000)).toBe('mil')
    expect(numeroPorExtenso(1100)).toBe('mil e cem')
    expect(numeroPorExtenso(1050)).toBe('mil e cinquenta')
    expect(numeroPorExtenso(1250)).toBe('mil duzentos e cinquenta')
    expect(numeroPorExtenso(2000)).toBe('dois mil')
  })
  it('preços', () => {
    expect(precoPorExtenso(12750)).toBe('cento e vinte e sete reais e cinquenta centavos')
    expect(precoPorExtenso(100)).toBe('um real')
    expect(precoPorExtenso(50)).toBe('cinquenta centavos')
    expect(precoPorExtenso(7100)).toBe('setenta e um reais')
    expect(precoPorExtenso(101)).toBe('um real e um centavo')
  })
  it('lê o preço do site', () => {
    expect(lerPrecoEmCentavos('71,00')).toBe(7100)
    expect(lerPrecoEmCentavos('1.234,50')).toBe(123450)
    expect(lerPrecoEmCentavos('')).toBeNull()
    expect(lerPrecoEmCentavos('sob consulta')).toBeNull()
    expect(lerPrecoEmCentavos('25')).toBe(2500)
    expect(lerPrecoEmCentavos('8,5')).toBe(850)
  })
  it('fala preços dentro de uma descrição', () => {
    expect(falarPrecosNoTexto('Leite Ninho R$ 151,00 · Nozes R$ 205,50')).toBe(
      'Leite Ninho cento e cinquenta e um reais; Nozes duzentos e cinco reais e cinquenta centavos',
    )
  })
})

const ARQUIVO = `// Gerado por gerar_dados.py
window.CARDAPIO_ATUALIZADO = "2026-11-23";
window.CARDAPIO = [
{"unidade": "Ponta do Farol", "grupo": "Pratos", "secao": "Mariscos", "codigo": "1", "nome": "Arroz de Cuxá", "descricao": "com camarão seco", "preco": "98,00", "pessoas": "2"},
{"unidade": "Litorânea (VIP)", "grupo": "Pratos", "secao": "Mariscos", "codigo": "2", "nome": "Arroz de Cuxá", "descricao": "", "preco": "1.010,00", "pessoas": ""},
{"unidade": "Imperatriz", "grupo": "Pratos", "secao": "Peixes", "codigo": "3", "nome": "Peixe", "descricao": "", "preco": "50,00", "pessoas": ""},
{"unidade": "Ponta do Farol", "grupo": "Sobremesas", "secao": "Tortas", "codigo": "", "nome": "Torta pequena", "descricao": "Nozes R$ 151,00", "preco": "", "pessoas": ""}
];`

describe('lerArquivoDoCardapio', () => {
  const lido = lerArquivoDoCardapio(ARQUIVO)
  it('lê data, unidades e preços, e ignora unidades fora do app', () => {
    expect(lido.atualizadoEm).toBe('2026-11-23')
    expect(lido.itens.map((i) => [i.unidade, i.precoCentavos, i.pessoas])).toEqual([
      ['ponta-do-farol', 9800, 2],
      ['litoranea', 101000, null],
      ['ponta-do-farol', null, null],
    ])
  })
  it('falha alto se o formato mudar', () => {
    expect(() => lerArquivoDoCardapio('export default []')).toThrow()
  })
  it('busca sem acento e agrupa na ordem do site', () => {
    expect(filtrarItens(lido.itens, 'ponta-do-farol', 'cuxa camarao').map((i) => i.codigo)).toEqual(['1'])
    expect(filtrarItens(lido.itens, 'ponta-do-farol', '').length).toBe(2)
    expect(agrupar(filtrarItens(lido.itens, 'ponta-do-farol', '')).map((g) => g.nome)).toEqual(['Pratos', 'Sobremesas'])
  })
  it('monta a frase falada', () => {
    expect(fraseDoItem(lido.itens[0])).toBe('Mariscos: Arroz de Cuxá. Com camarão seco. Serve 2 pessoas. Noventa e oito reais.')
    expect(fraseDaSecao({ nome: 'Tortas', itens: [lido.itens[2]] })).toBe(
      'Tortas: uma opção. Torta pequena. Nozes cento e cinquenta e um reais.',
    )
    expect(precoNaTela(9800)).toMatch(/R\$\s98,00/)
  })
})

describe('formato do Happy Café e fala natural', () => {
  const arquivo = `window.CARDAPIO_ATUALIZADO = "2026-11-25";
window.CARDAPIO = [
{"unidade": "Ponta do Farol", "grupo": "Cafés", "secao": "Cafés coados > Métodos > Koar", "codigo": "1078", "nome": "Para compartilhar", "descricao": "", "preco": "27", "pessoas": "", "lugar": "", "volume": "240ml", "nota": "Inovação brasileira de extração filtrada."},
{"unidade": "Ponta do Farol", "grupo": "Sanduíches", "secao": "", "codigo": "908", "nome": "Sanduíche de salmão", "descricao": "Lâminas de salmão defumado.", "preco": "61", "pessoas": "", "lugar": "Rua da Estrela", "volume": "", "nota": ""},
{"unidade": "Todas", "grupo": "Petiscos", "secao": "Petiscos", "codigo": "733", "nome": "Camarão Alho e Óleo c/Casca (08 und)", "descricao": "", "preco": "45,90", "pessoas": ""}
];`
  const { itens } = lerArquivoDoCardapio(arquivo)
  it('lê seções com subníveis, volume, lugar, nota e "Todas"', () => {
    expect(itens[0]).toMatchObject({ secao: 'Cafés coados · Métodos · Koar', volume: '240ml', precoCentavos: 2700 })
    expect(itens[1]).toMatchObject({ secao: 'Sanduíches', lugar: 'Rua da Estrela' })
    expect(itens.filter((i) => i.codigo === '733').map((i) => i.unidade)).toEqual(['litoranea', 'ponta-do-farol'])
    expect(agrupar(itens.filter((i) => i.unidade === 'ponta-do-farol'))[0].secoes[0].nota).toBe('Inovação brasileira de extração filtrada.')
  })
  it('fala de um jeito natural', () => {
    expect(fraseDoItem(itens[1], false)).toBe('Sanduíche de salmão, o Rua da Estrela. Lâminas de salmão defumado. Sessenta e um reais.')
    expect(fraseDoItem(itens[0], false)).toBe('Para compartilhar de 240 mililitros. Vinte e sete reais.')
    expect(fraseDoItem(itens[2], false)).toBe('Camarão Alho e Óleo com Casca (8 unidades). Quarenta e cinco reais e noventa centavos.')
  })
})
