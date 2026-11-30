// Gera preview/cardapio-veneza.html: o app inteiro (JS, CSS, fontes e logo) num só arquivo.
import { execSync } from 'node:child_process'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { preferencesBootScript } from '../app/lib/preferences-boot.ts'

execSync('npx vite build --config vite.preview.config.ts', { stdio: 'inherit' })

const dir = join('dist-preview', 'assets')
const files = readdirSync(dir)
const js = files.filter((f) => f.endsWith('.js'))
const css = files.filter((f) => f.endsWith('.css'))
if (js.length !== 1 || css.length !== 1) throw new Error(`Esperava 1 JS e 1 CSS em ${dir}, achei: ${files.join(', ')}`)

const script = readFileSync(join(dir, js[0]), 'utf8').replace(/<\/script/gi, '<\\/script')
const style = readFileSync(join(dir, css[0]), 'utf8').replace(/<\/style/gi, '<\\/style')

const page = `<title>Cardápio Veneza Gourmet</title>
<meta name="description" content="Cardápio falado e acessível do Restaurante Veneza Gourmet.">
<script>document.documentElement.lang='pt-BR';${preferencesBootScript}</script>
<style>${style}</style>
<div id="app"></div>
<script type="module">${script}</script>
`
writeFileSync('preview/cardapio-veneza.html', page)
console.log(`preview/cardapio-veneza.html: ${(page.length / 1024).toFixed(0)} KB`)
