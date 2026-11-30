import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react'
import { usePreferences } from './preferences'
import { createBrowserEngine, SpeechQueue, type ReaderState, type Segment } from './speech'

/** Mensagem mostrada e anunciada quando o navegador não fala. */
export const NO_SPEECH_MESSAGE =
  'Este navegador não consegue ler em voz alta. Ative o leitor de tela do celular (VoiceOver no iPhone ou TalkBack no Android) ou peça ajuda à nossa equipe.'

const SPEECH_ERROR_MESSAGE =
  'A leitura em voz alta foi interrompida pelo navegador. Toque em “Ouvir” de novo; se continuar, verifique se o som do aparelho está ligado.'

const IDLE: ReaderState = { status: 'idle', title: '', segments: [], index: 0 }

interface ReaderApi {
  state: ReaderState
  /** false até a página carregar no navegador, e false se não houver síntese de voz. */
  supported: boolean
  /** Aviso visível (ex.: navegador sem voz). Também é anunciado. */
  notice: string | null
  dismissNotice: () => void
  play: (title: string, segments: Segment[], startIndex?: number) => void
  toggle: () => void
  next: () => void
  previous: () => void
  repeat: () => void
  stop: () => void
  /** Envia uma mensagem para a única região aria-live da aplicação. */
  announce: (message: string) => void
}

const ReaderContext = createContext<ReaderApi | null>(null)

export function ReaderProvider({ children }: { children: ReactNode }) {
  const { preferences } = usePreferences()
  const [queue, setQueue] = useState<SpeechQueue | null>(null)
  const [ready, setReady] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const [liveMessage, setLiveMessage] = useState('')
  const liveTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const announce = useCallback((message: string) => {
    // Limpa e reescreve para que a mesma frase seja anunciada de novo.
    setLiveMessage('')
    clearTimeout(liveTimer.current)
    liveTimer.current = setTimeout(() => setLiveMessage(message), 60)
  }, [])

  useEffect(() => {
    const engine = createBrowserEngine()
    if (engine) {
      setQueue(
        new SpeechQueue(engine, () => {
          setNotice(SPEECH_ERROR_MESSAGE)
          announce(SPEECH_ERROR_MESSAGE)
        }),
      )
    }
    setReady(true)
    return () => engine?.cancel()
  }, [announce])

  useEffect(() => {
    if (queue) queue.rate = preferences.rate
  }, [queue, preferences.rate])

  const state = useSyncExternalStore(
    useCallback((cb: () => void) => (queue ? queue.subscribe(cb) : () => {}), [queue]),
    () => queue?.getState() ?? IDLE,
    () => IDLE,
  )

  // Anuncia mudanças de estado da leitura, não cada trecho (a voz já os lê).
  const previousStatus = useRef(state.status)
  useEffect(() => {
    const before = previousStatus.current
    previousStatus.current = state.status
    if (before === state.status) return
    if (state.status === 'paused') announce('Leitura pausada.')
    else if (state.status === 'playing' && before === 'paused') announce('Leitura retomada.')
    else if (state.status === 'idle') announce('Leitura encerrada.')
  }, [state.status, announce])

  const play = useCallback(
    (title: string, segments: Segment[], startIndex = 0) => {
      if (!queue) {
        setNotice(NO_SPEECH_MESSAGE)
        announce(NO_SPEECH_MESSAGE)
        return
      }
      setNotice(null)
      queue.play(title, segments, startIndex)
    },
    [queue, announce],
  )

  const api = useMemo<ReaderApi>(
    () => ({
      state,
      supported: ready && queue !== null,
      notice,
      dismissNotice: () => setNotice(null),
      play,
      toggle: () => queue?.toggle(),
      next: () => queue?.next(),
      previous: () => queue?.previous(),
      repeat: () => queue?.repeat(),
      stop: () => queue?.stop(),
      announce,
    }),
    [state, ready, queue, notice, play, announce],
  )

  return (
    <ReaderContext.Provider value={api}>
      {children}
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {liveMessage}
      </div>
    </ReaderContext.Provider>
  )
}

export function useReader(): ReaderApi {
  const api = useContext(ReaderContext)
  if (!api) throw new Error('useReader fora do ReaderProvider')
  return api
}

/** O trecho que está sendo lido agora, para destacar na tela. */
export function useReadingKey(): string | null {
  const { state } = useReader()
  return state.status === 'idle' ? null : (state.segments[state.index]?.key ?? null)
}
