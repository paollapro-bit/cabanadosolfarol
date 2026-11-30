// Gera veneza-app/index.html: o app do modelo de restaurante com o cardápio real.
// Fonte única do cardápio: app/data/catalog.ts. Rodar: npm run veneza:html
import { readFileSync, writeFileSync } from 'node:fs'
import { categories, items, sections } from '../app/data/catalog.ts'

// Matiz da foto ilustrativa por seção do cardápio.
const HUE = { pratos: 8, lanches: 28, bebidas: 200, adega: 340, eventos: 40 }
const ALCOOL = new Set(['cervejas', 'chopp', 'doses', 'cachacas', 'drinks', 'vinhos-tintos', 'vinhos-brancos', 'espumantes', 'vinhos-formatos-especiais', 'vinho-taca'])
const SEM_PEDIDO = new Set(['espaco-veneza'])

const CATEGORIAS = categories.map((c) => ({
  id: c.id,
  nome: c.name,
  hue: HUE[c.section],
  ...(c.note ? { nota: c.note } : {}),
  ...(ALCOOL.has(c.id) ? { alcool: true } : {}),
  itens: items
    .filter((i) => i.categoryId === c.id)
    .map((i) => {
      const tags = []
      if (i.serviceType) tags.push(i.serviceType)
      if (i.unitCount) tags.push(`${i.unitCount} unidades`)
      if (i.tags?.includes('vegano') && !i.serviceType?.includes('vegano')) tags.push('Vegano')
      if (i.tags?.includes('leve')) tags.push('Leve')
      if (c.id === 'drinks' && i.tags?.includes('sem-alcool')) tags.push('Sem álcool')
      const desc = [i.description, i.options].filter(Boolean).join(' ')
      return {
        id: i.id,
        nome: i.name,
        ...(desc ? { desc } : {}),
        preco: i.priceCents / 100,
        tags,
        ...(i.tags?.includes('destaque') ? { destaque: true } : {}),
        ...(i.photos ? { fotos: i.photos.map((f) => `fotos/${f}`), fotos_lbl: i.photos.map((_, n) => (n ? 'Outro ângulo' : 'O prato')) } : {}),
        ...(SEM_PEDIDO.has(c.id) ? { semPedido: true } : {}),
      }
    }),
}))

if (!sections.length || CATEGORIAS.some((c) => !c.itens.length)) throw new Error('Categoria vazia no catálogo')

const logo = 'data:image/png;base64,' + readFileSync('app/assets/logo-veneza.png').toString('base64')
const script = readFileSync('veneza-app/app.js', 'utf8')
  .replace('__CATEGORIAS__', JSON.stringify(CATEGORIAS, null, 1))
  .replace(/<\/script/gi, '<\\/script')
const page = readFileSync('veneza-app/template.html', 'utf8')
  .replaceAll('__LOGO__', `"${logo}"`)
  .replace('__SCRIPT__', () => script)

writeFileSync('veneza-app/index.html', page)
const n = CATEGORIAS.reduce((a, c) => a + c.itens.length, 0)
console.log(`veneza-app/index.html: ${CATEGORIAS.length} categorias, ${n} itens, ${(page.length / 1024).toFixed(0)} KB`)
