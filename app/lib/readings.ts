/**
 * O que cada botão "Ouvir" lê. Monta listas de trechos para a SpeechQueue a
 * partir do catálogo, usando a composição de texto de speech.ts.
 */

import {
  categories,
  categoriesOf,
  featuredItems,
  getCategory,
  itemsOf,
  restaurant,
  sections,
  type Category,
  type Item,
  type SectionId,
} from '../data/catalog'
import { composeCategoryIntro, composeItemSpeech, countWords, priceToWords, type Segment } from './speech'

export function itemSegment(item: Item): Segment {
  return { key: item.id, label: item.name, text: composeItemSpeech(item, { category: getCategory(item.categoryId) }) }
}

export function categorySegments(category: Category): Segment[] {
  const list = itemsOf(category.id)
  return [
    { key: `categoria:${category.id}`, label: category.name, text: composeCategoryIntro(category, list.length) },
    ...list.map((item, i) => ({
      key: item.id,
      label: item.name,
      text: composeItemSpeech(item, { position: i + 1, total: list.length }),
    })),
  ]
}

export function sectionSegments(section: SectionId): Segment[] {
  return categoriesOf(section).flatMap(categorySegments)
}

export function fullMenuSegments(): Segment[] {
  return categories.flatMap(categorySegments)
}

export function categoryListSegments(): Segment[] {
  return [
    {
      key: 'lista',
      label: 'Lista de categorias',
      text: `O cardápio tem ${countWords(categories.length, 'categoria', 'categorias')}, em ${countWords(sections.length, 'seção', 'seções')}.`,
    },
    ...sections.map((section) => {
      const list = categoriesOf(section.id)
      const names = list.map((c) => `${c.name}, ${countWords(itemsOf(c.id).length, 'item', 'itens')}`)
      return { key: `secao:${section.id}`, label: section.name, text: `${section.name}: ${names.join('; ')}.` }
    }),
  ]
}

export function featuredSegments(): Segment[] {
  const list = featuredItems()
  return [
    { key: 'destaques', label: 'Destaques da casa', text: `Destaques da casa. ${countWords(list.length, 'sugestão', 'sugestões')}.` },
    ...list.map(itemSegment),
  ]
}

export function houseIntroSegments(): Segment[] {
  return [
    {
      key: 'apresentacao',
      label: 'Boas-vindas',
      text: `Boas-vindas ao ${restaurant.fullName}. ${restaurant.tagline}`,
    },
    {
      key: 'self-service',
      label: 'Self service',
      text: `Temos self service por ${priceToWords(restaurant.selfService.priceCents)} ${restaurant.selfService.unit}. Também servimos à la carte: entradas, especiais da casa, pratos executivos, lanches, bebidas, vinhos e drinks.`,
    },
    {
      key: 'como-usar',
      label: 'Como usar',
      text: 'Para navegar, use a barra no fim da tela: Início, Cardápio, Buscar e Ouvir. Em cada categoria há um botão para ouvir todos os itens em sequência. Durante a leitura, você pode pausar, repetir, voltar ou avançar. Em Ajustes, você aumenta as letras, ativa o alto contraste e muda a velocidade da voz.',
    },
    { key: 'delivery', label: 'Delivery', text: restaurant.delivery },
  ]
}
