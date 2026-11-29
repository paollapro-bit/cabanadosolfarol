// Tudo que toca a Web Speech API fica aqui, fora dos componentes.

export const AVISO_SEM_VOZ =
  'Este navegador não consegue ler em voz alta. O texto está na tela e pode ser lido pelo seu leitor de tela.'

export const VELOCIDADES = [
  { valor: 0.8, rotulo: 'Devagar' },
  { valor: 1, rotulo: 'Normal' },
  { valor: 1.25, rotulo: 'Rápida' },
] as const

export function falaDisponivel(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance === 'function'
  )
}

/**
 * Nota de uma voz: vozes "naturais" (neurais) do sistema soam muito menos
 * robóticas que as antigas. Puro, para ser testado.
 */
export function notaDaVoz(voz: { name: string; lang: string; localService?: boolean }): number {
  const lang = voz.lang.replace('_', '-').toLowerCase()
  if (!lang.startsWith('pt')) return -1
  let nota = lang === 'pt-br' ? 10 : 2
  const nome = voz.name.toLowerCase()
  if (/natural|neural|online|enhanced|premium|aprimorad/.test(nome)) nota += 20
  if (/google/.test(nome)) nota += 8
  if (/francisca|thalita|antonio|luciana|felipe|fernanda|camila|vit[oó]ria/.test(nome)) nota += 6
  if (/compact|eloquence|espeak/.test(nome)) nota -= 8
  return nota
}

function vozBrasileira(): SpeechSynthesisVoice | undefined {
  const vozes = window.speechSynthesis.getVoices()
  return [...vozes].filter((v) => notaDaVoz(v) >= 0).sort((a, b) => notaDaVoz(b) - notaDaVoz(a))[0]
}

/**
 * Prepara um texto de cardápio para a voz: abreviações por extenso, números
 * sem zero à esquerda e unidades de medida faladas, para não soar robótico.
 */
export function textoParaFala(texto: string): string {
  return texto
    .replace(/\bc\/\s*/gi, 'com ')
    .replace(/\bs\/\s*/gi, 'sem ')
    .replace(/\(\s*und\s*\)/gi, '(unidade)')
    .replace(/\b0*(\d+)\s*und\b\.?/gi, (_, n: string) => (n === '1' ? '1 unidade' : `${Number(n)} unidades`))
    .replace(/\b0*(\d+)\s*ml\b/gi, (_, n: string) => `${Number(n)} mililitros`)
    .replace(/\b0*(\d+)\s*kg\b/gi, (_, n: string) => `${Number(n)} ${n === '1' ? 'quilo' : 'quilos'}`)
    .replace(/\b0*(\d+)\s*g\b/gi, (_, n: string) => `${Number(n)} gramas`)
    .replace(/\b0*(\d+)\s*cl\b/gi, (_, n: string) => `${Number(n)} centilitros`)
    .replace(/\s*>\s*/g, ', ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function montarFala(texto: string, velocidade = 1) {
  const fala = new SpeechSynthesisUtterance(texto)
  fala.lang = 'pt-BR'
  fala.rate = velocidade
  const voz = vozBrasileira()
  if (voz) fala.voice = voz
  return fala
}

/**
 * Lê o texto em voz alta, interrompendo o que estiver sendo lido.
 * Devolve false quando o navegador não tem síntese de voz — quem chama
 * precisa mostrar e anunciar a alternativa (AVISO_SEM_VOZ).
 */
export function falar(texto: string, velocidade = 1): boolean {
  if (!falaDisponivel()) return false
  geracao += 1
  fila = []
  aoTerminarFila = null
  try {
    window.speechSynthesis.cancel()
    window.speechSynthesis.speak(montarFala(texto, velocidade))
    return true
  } catch {
    return false
  }
}

export function pararFala() {
  if (falaDisponivel()) window.speechSynthesis.cancel()
}

// ---------------------------------------------------------------------------
// Números e preços por extenso (puro, sem Web Speech: testado direto).

const UNIDADES_EXTENSO = [
  'zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove',
  'dez', 'onze', 'doze', 'treze', 'quatorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove',
]
const DEZENAS = ['', '', 'vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa']
const CENTENAS = [
  '', 'cento', 'duzentos', 'trezentos', 'quatrocentos', 'quinhentos',
  'seiscentos', 'setecentos', 'oitocentos', 'novecentos',
]

function ate999(n: number): string {
  if (n < 20) return UNIDADES_EXTENSO[n]
  if (n < 100) {
    const resto = n % 10
    return resto ? `${DEZENAS[Math.floor(n / 10)]} e ${UNIDADES_EXTENSO[resto]}` : DEZENAS[n / 10]
  }
  if (n === 100) return 'cem'
  const resto = n % 100
  const centena = CENTENAS[Math.floor(n / 100)]
  return resto ? `${centena} e ${ate999(resto)}` : centena
}

/** 0 a 999.999, por extenso: 1250 → "mil duzentos e cinquenta". */
export function numeroPorExtenso(n: number): string {
  if (!Number.isInteger(n) || n < 0 || n > 999_999) return String(n)
  if (n < 1000) return ate999(n)
  const milhares = Math.floor(n / 1000)
  const resto = n % 1000
  const mil = milhares === 1 ? 'mil' : `${ate999(milhares)} mil`
  if (!resto) return mil
  // "mil e cem", "mil e cinquenta", mas "mil duzentos e cinquenta".
  const junta = resto < 100 || resto % 100 === 0 ? ' e ' : ' '
  return `${mil}${junta}${ate999(resto)}`
}

/** Preço em centavos por extenso: 12750 → "cento e vinte e sete reais e cinquenta centavos". */
export function precoPorExtenso(centavos: number): string {
  const reais = Math.floor(centavos / 100)
  const cents = centavos % 100
  const parteReais = reais === 1 ? 'um real' : `${numeroPorExtenso(reais)} reais`
  const parteCentavos = cents === 1 ? 'um centavo' : `${numeroPorExtenso(cents)} centavos`
  if (!cents) return parteReais
  if (!reais) return parteCentavos
  return `${parteReais} e ${parteCentavos}`
}

/** "1.234,50", "71,00", "25" ou "8,5" → centavos. Texto sem preço → null. */
export function lerPrecoEmCentavos(texto: string): number | null {
  const achado = texto.trim().match(/^(\d{1,3}(?:\.\d{3})*|\d+)(?:,(\d{1,2}))?$/)
  if (!achado) return null
  const centavos = achado[2] ? Number(achado[2].padEnd(2, '0')) : 0
  return Number(achado[1].replace(/\./g, '')) * 100 + centavos
}

/** Troca "R$ 151,00" dentro de um texto pelo valor por extenso, para a voz. */
export function falarPrecosNoTexto(texto: string): string {
  return texto
    .replace(/R\$\s?(\d{1,3}(?:\.\d{3})*,\d{2}|\d+,\d{2})/g, (_, valor: string) => {
      const centavos = lerPrecoEmCentavos(valor)
      return centavos === null ? valor : precoPorExtenso(centavos)
    })
    .replace(/\s*·\s*/g, '; ')
}

// ---------------------------------------------------------------------------
// Leitura em fila, frase por frase. Pausar guarda a frase atual; continuar
// recomeça dela. Funciona igual em todo navegador (o pause() nativo falha no
// Android) e evita o corte de falas longas do Chrome.

/** Quebra um texto em frases curtas, para ler uma de cada vez. Puro. */
export function dividirEmFrases(texto: string, maximo = 220): string[] {
  const frases = texto
    .replace(/\s+/g, ' ')
    .split(/(?<=[.!?;:])\s+/)
    .map((f) => f.trim())
    .filter(Boolean)
  // Frase longa demais é quebrada nas vírgulas.
  return frases.flatMap((frase) => {
    if (frase.length <= maximo) return [frase]
    const partes: string[] = []
    let atual = ''
    for (const pedaco of frase.split(/(?<=,)\s+/)) {
      if (atual && (atual + ' ' + pedaco).length > maximo) {
        partes.push(atual)
        atual = pedaco
      } else {
        atual = atual ? `${atual} ${pedaco}` : pedaco
      }
    }
    if (atual) partes.push(atual)
    return partes
  })
}

let fila: string[] = []
let posicao = 0
let geracao = 0
let velocidadeDaFila = 1
let aoTerminarFila: (() => void) | null = null

function lerFraseAtual(minhaGeracao: number) {
  if (minhaGeracao !== geracao) return
  if (posicao >= fila.length) {
    const terminou = aoTerminarFila
    fila = []
    aoTerminarFila = null
    terminou?.()
    return
  }
  const fala = montarFala(fila[posicao], velocidadeDaFila)
  fala.onend = () => {
    if (minhaGeracao !== geracao) return
    posicao += 1
    lerFraseAtual(minhaGeracao)
  }
  fala.onerror = (evento) => {
    // "interrupted"/"canceled" vêm de pausar ou parar: a fila já sabe o que fazer.
    if (minhaGeracao !== geracao || evento.error === 'interrupted' || evento.error === 'canceled') return
    posicao += 1
    lerFraseAtual(minhaGeracao)
  }
  window.speechSynthesis.speak(fala)
}

/** Começa a ler um texto do início. Devolve false se o navegador não tem voz. */
export function iniciarLeitura(texto: string, velocidade: number, aoTerminar: () => void): boolean {
  if (!falaDisponivel()) return false
  try {
    geracao += 1
    window.speechSynthesis.cancel()
    fila = dividirEmFrases(texto)
    posicao = 0
    velocidadeDaFila = velocidade
    aoTerminarFila = aoTerminar
    lerFraseAtual(geracao)
    return true
  } catch {
    return false
  }
}

/** Pausa: interrompe a frase atual e guarda onde parou. */
export function pausarLeitura() {
  if (!falaDisponivel()) return
  geracao += 1
  window.speechSynthesis.cancel()
}

/** Continua da frase em que pausou. */
export function continuarLeitura(velocidade: number) {
  if (!falaDisponivel() || !fila.length) return
  geracao += 1
  velocidadeDaFila = velocidade
  lerFraseAtual(geracao)
}

/** Para de vez e esquece a fila. */
export function pararLeitura() {
  geracao += 1
  fila = []
  posicao = 0
  aoTerminarFila = null
  if (falaDisponivel()) window.speechSynthesis.cancel()
}
