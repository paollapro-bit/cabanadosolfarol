// Embute os arquivos do navegador (dist/client) dentro do Worker e gera uma
// configuração de deploy sem "assets". Motivo: o envio separado de assets da
// Cloudflare usa uma chave temporária própria no cabeçalho Authorization, e o
// proxy do ambiente onde o Claude publica troca essa chave pelo token da conta.
// Com tudo dentro do Worker, o deploy precisa só do token.
// Uso: depois de `vite build`, rode `node scripts/embutir-assets.mjs`.
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { join, relative, extname } from 'node:path'

const CLIENTE = 'dist/client'
const SERVIDOR = 'dist/server'
const TIPOS = {
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.json': 'application/json',
  '.txt': 'text/plain; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
}

function listar(pasta) {
  return readdirSync(pasta).flatMap((nome) => {
    const caminho = join(pasta, nome)
    return statSync(caminho).isDirectory() ? listar(caminho) : [caminho]
  })
}

const arquivos = {}
let total = 0
for (const caminho of listar(CLIENTE)) {
  const conteudo = readFileSync(caminho)
  total += conteudo.length
  arquivos['/' + relative(CLIENTE, caminho).split('\\').join('/')] = {
    t: TIPOS[extname(caminho)] ?? 'application/octet-stream',
    b: conteudo.toString('base64'),
  }
}
writeFileSync(join(SERVIDOR, 'assets-embutidos.js'), `export const ARQUIVOS = ${JSON.stringify(arquivos)}\n`)

writeFileSync(
  join(SERVIDOR, 'entrada.js'),
  `import servidor from './index.js'
import { ARQUIVOS } from './assets-embutidos.js'

const decodificados = new Map()
function bytes(caminho) {
  let b = decodificados.get(caminho)
  if (!b) {
    const bin = atob(ARQUIVOS[caminho].b)
    b = new Uint8Array(bin.length)
    for (let i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i)
    decodificados.set(caminho, b)
  }
  return b
}

export default {
  ...servidor,
  async fetch(request, env, ctx) {
    const url = new URL(request.url)
    const arquivo = ARQUIVOS[url.pathname]
    if (arquivo && (request.method === 'GET' || request.method === 'HEAD')) {
      const fixo = url.pathname.startsWith('/assets/')
      return new Response(request.method === 'HEAD' ? null : bytes(url.pathname), {
        headers: {
          'content-type': arquivo.t,
          'cache-control': fixo ? 'public, max-age=31536000, immutable' : 'public, max-age=300',
        },
      })
    }
    return servidor.fetch(request, env, ctx)
  },
}
`,
)

const config = JSON.parse(readFileSync(join(SERVIDOR, 'wrangler.json'), 'utf8'))
delete config.assets
config.main = 'entrada.js'
writeFileSync(join(SERVIDOR, 'wrangler-embutido.json'), JSON.stringify(config, null, 2))
console.log(`${Object.keys(arquivos).length} arquivos embutidos (${Math.round(total / 1024)} KB)`)
