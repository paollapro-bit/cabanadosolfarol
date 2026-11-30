/**
 * Tudo o que toca a Web Speech API (síntese de voz) mora aqui:
 *  - números e preços por extenso em português do Brasil;
 *  - composição do texto falado de cada prato;
 *  - a fila de leitura sequencial (pausar, repetir, anterior, próximo, parar).
 *
 * Nada aqui depende de React, para que possa ser testado diretamente.
 */

import type { Category, Item } from '../data/catalog'

// ---------------------------------------------------------------------------
// Números e preços por extenso

const UNITS = [
  'zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove',
  'dez', 'onze', 'doze', 'treze', 'catorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove',
]
const TENS = ['', '', 'vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa']
const HUNDREDS = ['', 'cento', 'duzentos', 'trezentos', 'quatrocentos', 'quinhentos', 'seiscentos', 'setecentos', 'oitocentos', 'novecentos']

function below1000(n: number): string {
  if (n === 100) return 'cem'
  const parts: string[] = []
  const h = Math.floor(n / 100)
  const r = n % 100
  if (h) parts.push(HUNDREDS[h]!)
  if (r) {
    if (r < 20) parts.push(UNITS[r]!)
    else {
      const u = r % 10
      parts.push(TENS[Math.floor(r / 10)]! + (u ? ` e ${UNITS[u]}` : ''))
    }
  }
  return parts.join(' e ')
}

/** Inteiros de 0 a 999.999 por extenso: 1250 → "mil duzentos e cinquenta". */
export function numberToWords(n: number): string {
  if (!Number.isInteger(n) || n < 0 || n > 999_999) return String(n)
  if (n < 1000) return n === 0 ? 'zero' : below1000(n)
  const thousands = Math.floor(n / 1000)
  const rest = n % 1000
  const head = thousands === 1 ? 'mil' : `${below1000(thousands)} mil`
  if (!rest) return head
  // "mil e cinquenta", "mil e duzentos", mas "mil duzentos e cinquenta".
  const joiner = rest < 100 || rest % 100 === 0 ? ' e ' : ' '
  return head + joiner + below1000(rest)
}

/** Centavos inteiros → reais por extenso: 12750 → "cento e vinte e sete reais e cinquenta centavos". */
export function priceToWords(cents: number): string {
  if (!Number.isInteger(cents) || cents < 0) throw new Error(`Preço inválido: ${cents}`)
  const reais = Math.floor(cents / 100)
  const centavos = cents % 100
  const reaisText = reais === 1 ? 'um real' : `${numberToWords(reais)} reais`
  const centavosText = centavos === 1 ? 'um centavo' : `${numberToWords(centavos)} centavos`
  if (reais && centavos) return `${reaisText} e ${centavosText}`
  if (centavos) return centavosText
  return reaisText
}

// ---------------------------------------------------------------------------
// Texto falado

/** Ajusta abreviações que o sintetizador leria mal ("350 ml", "9h30", "&"). */
export function normalizeForSpeech(text: string): string {
  return text
    .replace(/(\d+)\s*ml\b/gi, '$1 mililitros')
    .replace(/(\d+)\s*g\b/gi, '$1 gramas')
    .replace(/(\d+)h(\d{2})\b/g, '$1 e $2')
    .replace(/(\d+)h\b/g, '$1 horas')
    .replace(/\bunid\b\.?/gi, 'unidades')
    .replace(/\s*&\s*/g, ' e ')
    .replace(/\s*\/\s*/g, ' ou ')
    .replace(/[()]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function sentence(text: string): string {
  const clean = normalizeForSpeech(text).replace(/[.;:,\s]+$/, '')
  return clean ? clean.charAt(0).toUpperCase() + clean.slice(1) : ''
}

function joinSentences(parts: Array<string | undefined | false>): string {
  const list = parts.filter((p): p is string => Boolean(p)).map(sentence).filter(Boolean)
  return list.length ? `${list.join('. ')}.` : ''
}

export function countWords(n: number, singular: string, plural: string): string {
  return n === 1 ? `um ${singular}` : `${numberToWords(n)} ${plural}`
}

export interface ComposeOptions {
  /** Inclui o nome da categoria (leitura avulsa de um prato). */
  category?: Category
  /** Posição na leitura sequencial: "Item três de treze". */
  position?: number
  total?: number
}

/**
 * Texto falado de um prato: categoria → nome → tipo de serviço → descrição →
 * opções → preço. Se o prato tiver `spokenText`, ele é lido literalmente.
 */
export function composeItemSpeech(item: Item, options: ComposeOptions = {}): string {
  const prefix =
    options.position && options.total
      ? `Item ${numberToWords(options.position)} de ${numberToWords(options.total)}`
      : undefined

  if (item.spokenText) return joinSentences([prefix, item.spokenText])

  return joinSentences([
    prefix,
    options.category?.name,
    item.name,
    item.serviceType,
    item.description,
    item.options,
    item.unitCount ? countWords(item.unitCount, 'unidade', 'unidades') : undefined,
    `${priceToWords(item.priceCents)}${item.priceUnit ? ` ${item.priceUnit}` : ''}`,
  ])
}

export function composeCategoryIntro(category: Category, count: number): string {
  return joinSentences([category.name, countWords(count, 'item', 'itens'), category.note])
}

// ---------------------------------------------------------------------------
// Motor de fala

export interface SpeakHandlers {
  onEnd: () => void
  onError: (reason: string) => void
}

/** Abstração mínima sobre `speechSynthesis`, substituível nos testes. */
export interface SpeechEngine {
  speak(text: string, rate: number, handlers: SpeakHandlers): void
  cancel(): void
}

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window
}

function pickVoice(): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis.getVoices()
  return (
    voices.find((v) => v.lang === 'pt-BR' && v.localService) ??
    voices.find((v) => v.lang === 'pt-BR') ??
    voices.find((v) => v.lang.replace('_', '-').toLowerCase() === 'pt-br') ??
    voices.find((v) => v.lang.toLowerCase().startsWith('pt'))
  )
}

export function createBrowserEngine(): SpeechEngine | null {
  if (!isSpeechSupported()) return null
  const synth = window.speechSynthesis
  return {
    speak(text, rate, { onEnd, onError }) {
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.lang = 'pt-BR'
      utterance.rate = rate
      const voice = pickVoice()
      if (voice) utterance.voice = voice
      utterance.onend = () => onEnd()
      utterance.onerror = (event) => onError(event.error)
      synth.speak(utterance)
    },
    cancel() {
      synth.cancel()
    },
  }
}

// ---------------------------------------------------------------------------
// Fila de leitura sequencial

export interface Segment {
  /** Identifica o que está sendo lido (ex.: id do prato), para destacar na tela. */
  key: string
  /** Rótulo curto exibido no painel "Lendo agora". */
  label: string
  text: string
}

export type ReaderStatus = 'idle' | 'playing' | 'paused'

export interface ReaderState {
  status: ReaderStatus
  title: string
  segments: Segment[]
  index: number
}

const IDLE: ReaderState = { status: 'idle', title: '', segments: [], index: 0 }

/**
 * Lê uma lista de trechos em sequência. "Pausar" cancela a fala e guarda a
 * posição; "continuar" relê o trecho atual do começo — mais previsível do que
 * `speechSynthesis.pause()`, que falha em vários navegadores móveis.
 */
export class SpeechQueue {
  private state: ReaderState = IDLE
  private listeners = new Set<(state: ReaderState) => void>()
  /** Incrementa a cada fala para ignorar eventos de falas canceladas. */
  private generation = 0
  rate = 1

  constructor(
    private engine: SpeechEngine,
    private onError: (reason: string) => void = () => {},
  ) {}

  getState(): ReaderState {
    return this.state
  }

  subscribe(listener: (state: ReaderState) => void): () => void {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  private set(next: ReaderState) {
    this.state = next
    for (const listener of this.listeners) listener(next)
  }

  private speakCurrent() {
    const segment = this.state.segments[this.state.index]
    if (!segment) return this.stop()
    const generation = ++this.generation
    this.engine.cancel()
    this.engine.speak(segment.text, this.rate, {
      onEnd: () => {
        if (generation !== this.generation || this.state.status !== 'playing') return
        this.advance(1)
      },
      onError: (reason) => {
        if (generation !== this.generation) return
        // "interrupted"/"canceled" são consequência do nosso próprio cancel().
        if (reason === 'interrupted' || reason === 'canceled') return
        this.stop()
        this.onError(reason)
      },
    })
  }

  private advance(step: number) {
    const index = this.state.index + step
    if (index >= this.state.segments.length) return this.stop()
    this.set({ ...this.state, index: Math.max(0, index), status: 'playing' })
    this.speakCurrent()
  }

  play(title: string, segments: Segment[], startIndex = 0) {
    if (!segments.length) return
    this.set({ status: 'playing', title, segments, index: Math.min(startIndex, segments.length - 1) })
    this.speakCurrent()
  }

  pause() {
    if (this.state.status !== 'playing') return
    this.generation++
    this.engine.cancel()
    this.set({ ...this.state, status: 'paused' })
  }

  resume() {
    if (this.state.status !== 'paused') return
    this.set({ ...this.state, status: 'playing' })
    this.speakCurrent()
  }

  toggle() {
    if (this.state.status === 'playing') this.pause()
    else this.resume()
  }

  next() {
    if (this.state.status !== 'idle') this.advance(1)
  }

  previous() {
    if (this.state.status !== 'idle') this.advance(this.state.index === 0 ? 0 : -1)
  }

  repeat() {
    if (this.state.status !== 'idle') this.advance(0)
  }

  stop() {
    this.generation++
    this.engine.cancel()
    if (this.state.status !== 'idle') this.set(IDLE)
  }
}

// ---------------------------------------------------------------------------
// Reconhecimento de voz (busca falada)

interface RecognitionLike {
  lang: string
  interimResults: boolean
  maxAlternatives: number
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null
  onerror: ((event: { error: string }) => void) | null
  onend: (() => void) | null
  start(): void
  abort(): void
}

type RecognitionCtor = new () => RecognitionLike

function recognitionCtor(): RecognitionCtor | undefined {
  if (typeof window === 'undefined') return undefined
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition
}

export function isRecognitionSupported(): boolean {
  return recognitionCtor() !== undefined
}

/** Mensagens de recuperação, faladas e exibidas quando a busca por voz falha. */
export function recognitionErrorMessage(code: string): string {
  switch (code) {
    case 'not-allowed':
    case 'service-not-allowed':
      return 'O microfone está bloqueado. Libere o microfone para este site nas configurações do navegador, ou digite sua busca.'
    case 'no-speech':
      return 'Não ouvi nada. Toque no microfone de novo e fale perto do aparelho.'
    case 'audio-capture':
      return 'Não encontrei um microfone neste aparelho. Digite sua busca no campo de texto.'
    case 'network':
      return 'A busca por voz precisa de internet. Verifique a conexão ou digite sua busca.'
    case 'unsupported':
      return 'Este navegador não reconhece voz. Digite sua busca no campo de texto.'
    default:
      return 'Não consegui entender. Tente falar de novo ou digite sua busca.'
  }
}

/**
 * Ouve uma frase em português e devolve o texto. Retorna uma função para
 * cancelar, ou null se o navegador não tiver reconhecimento de voz.
 */
export function listenOnce(handlers: {
  onResult: (text: string) => void
  onError: (code: string) => void
  onEnd: () => void
}): (() => void) | null {
  const Ctor = recognitionCtor()
  if (!Ctor) return null
  const recognition = new Ctor()
  recognition.lang = 'pt-BR'
  recognition.interimResults = false
  recognition.maxAlternatives = 1
  recognition.onresult = (event) => {
    const text = event.results[0]?.[0]?.transcript?.trim()
    if (text) handlers.onResult(text)
  }
  recognition.onerror = (event) => {
    if (event.error !== 'aborted') handlers.onError(event.error)
  }
  recognition.onend = () => handlers.onEnd()
  try {
    recognition.start()
  } catch {
    handlers.onError('unknown')
    return null
  }
  return () => recognition.abort()
}
