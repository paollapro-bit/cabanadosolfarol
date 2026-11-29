import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import {
  AVISO_SEM_VOZ,
  continuarLeitura,
  falar,
  iniciarLeitura,
  pararLeitura,
  pausarLeitura,
  VELOCIDADES,
} from '~/lib/speech'
import { guardar, lerGuardado } from '~/lib/guardado'
import { SEM_MESA } from '~/edicao'
import { Icone } from './Icone'

export const CHAVE_PREFERENCIAS = 'cds-preferencias'

export interface Preferencias {
  letraGrande: boolean
  altoContraste: boolean
  modoEscuro: boolean
  respostasFaladas: boolean
  velocidade: number
}

const PADRAO: Preferencias = {
  letraGrande: false,
  altoContraste: false,
  modoEscuro: false,
  respostasFaladas: false,
  velocidade: 1,
}

// Aplica as preferências antes da primeira pintura, para a tela não piscar.
export const SCRIPT_PREFERENCIAS = `try{var p=JSON.parse(localStorage.getItem('${CHAVE_PREFERENCIAS}')||'{}'),d=document.documentElement.dataset;if(p.letraGrande)d.letraGrande='';if(p.altoContraste)d.altoContraste='';if(p.modoEscuro)d.modoEscuro=''}catch(e){}`

interface Contexto {
  preferencias: Preferencias
  alternar: (chave: 'letraGrande' | 'altoContraste' | 'modoEscuro' | 'respostasFaladas') => void
  definirVelocidade: (velocidade: number) => void
  /** Anuncia na região aria-live; fala em voz alta se "Respostas faladas" estiver ativa. */
  anunciar: (texto: string) => void
  /** Lê em voz alta a pedido do usuário; se não houver voz, explica na tela e no leitor. */
  ouvir: (texto: string) => void
  /**
   * Botão de ouvir com pausa: se este botão já está lendo, pausa; se está
   * pausado, continua; senão começa a ler do início.
   */
  ouvirOuPausar: (id: string, texto: string, rotulo: string) => void
  /** O que está sendo lido agora (para os botões mostrarem Pausar/Continuar). */
  leitura: Leitura | null
  parar: () => void
}

export interface Leitura {
  id: string
  rotulo: string
  estado: 'lendo' | 'pausada'
}

const AcessibilidadeContexto = createContext<Contexto | null>(null)

export function useAcessibilidade() {
  const contexto = useContext(AcessibilidadeContexto)
  if (!contexto) throw new Error('AcessibilidadeProvider ausente')
  return contexto
}

export function AcessibilidadeProvider({ children }: { children: ReactNode }) {
  const [preferencias, setPreferencias] = useState<Preferencias>(PADRAO)
  const [anuncio, setAnuncio] = useState('')
  const [semVoz, setSemVoz] = useState(false)
  // Estado (e não ref): a gravação só acontece depois que a leitura foi aplicada,
  // senão os valores padrão sobrescreveriam o que estava guardado.
  const [carregado, setCarregado] = useState(false)
  const prefs = useRef(preferencias)
  prefs.current = preferencias

  useEffect(() => {
    setPreferencias({ ...PADRAO, ...lerGuardado(CHAVE_PREFERENCIAS, {}) })
    setCarregado(true)
    return pararLeitura
  }, [])

  useEffect(() => {
    if (!carregado) return
    guardar(CHAVE_PREFERENCIAS, preferencias)
    const html = document.documentElement
    html.toggleAttribute('data-letra-grande', preferencias.letraGrande)
    html.toggleAttribute('data-alto-contraste', preferencias.altoContraste)
    html.toggleAttribute('data-modo-escuro', preferencias.modoEscuro)
  }, [preferencias, carregado])

  // Esvaziar antes de escrever faz o leitor de tela repetir avisos idênticos.
  const escrever = useCallback((texto: string) => {
    setAnuncio('')
    window.setTimeout(() => setAnuncio(texto), 60)
  }, [])

  const [leitura, setLeitura] = useState<Leitura | null>(null)
  const leituraAtual = useRef(leitura)
  leituraAtual.current = leitura

  const anunciar = useCallback(
    (texto: string) => {
      escrever(texto)
      if (!SEM_MESA && prefs.current.respostasFaladas) {
        // O aviso falado interrompe uma leitura em andamento.
        setLeitura(null)
        if (!falar(texto, prefs.current.velocidade)) setSemVoz(true)
      }
    },
    [escrever],
  )

  const comecar = useCallback(
    (id: string, texto: string, rotulo: string) => {
      const ok = iniciarLeitura(texto, prefs.current.velocidade, () =>
        setLeitura((atual) => (atual?.id === id ? null : atual)),
      )
      if (ok) {
        setSemVoz(false)
        setLeitura({ id, rotulo, estado: 'lendo' })
      } else {
        setSemVoz(true)
        escrever(`${AVISO_SEM_VOZ} ${texto}`)
      }
    },
    [escrever],
  )

  const ouvir = useCallback((texto: string) => comecar('avulso', texto, 'Leitura'), [comecar])

  const pausar = useCallback(() => {
    pausarLeitura()
    setLeitura((atual) => (atual ? { ...atual, estado: 'pausada' } : atual))
    escrever('Leitura pausada.')
  }, [escrever])

  const continuar = useCallback(() => {
    continuarLeitura(prefs.current.velocidade)
    setLeitura((atual) => (atual ? { ...atual, estado: 'lendo' } : atual))
  }, [])

  const parar = useCallback(() => {
    const havia = leituraAtual.current
    pararLeitura()
    setLeitura(null)
    if (havia) escrever('Leitura encerrada.')
  }, [escrever])

  const ouvirOuPausar = useCallback(
    (id: string, texto: string, rotulo: string) => {
      const atual = leituraAtual.current
      if (atual?.id === id && atual.estado === 'lendo') pausar()
      else if (atual?.id === id && atual.estado === 'pausada') continuar()
      else comecar(id, texto, rotulo)
    },
    [pausar, continuar, comecar],
  )

  const valor = useMemo<Contexto>(
    () => ({
      preferencias,
      alternar: (chave) => {
        const ligado = !prefs.current[chave]
        setPreferencias((p) => ({ ...p, [chave]: ligado }))
        if (chave === 'respostasFaladas' && !ligado) pararLeitura()
        const nomes = {
          letraGrande: 'Letra grande',
          altoContraste: 'Alto contraste',
          modoEscuro: 'Modo escuro',
          respostasFaladas: 'Respostas faladas',
        }
        const frase = `${nomes[chave]} ${ligado ? 'ativado' : 'desativado'}.`
        if (chave === 'respostasFaladas' && ligado) {
          escrever(frase)
          if (!falar(frase, prefs.current.velocidade)) setSemVoz(true)
        } else {
          escrever(frase)
        }
      },
      definirVelocidade: (velocidade) => {
        setPreferencias((p) => ({ ...p, velocidade }))
        const rotulo = VELOCIDADES.find((v) => v.valor === velocidade)?.rotulo
        escrever(`Velocidade da voz: ${rotulo}.`)
      },
      anunciar,
      ouvir,
      ouvirOuPausar,
      leitura,
      parar,
    }),
    [preferencias, anunciar, ouvir, ouvirOuPausar, leitura, parar, escrever],
  )

  return (
    <AcessibilidadeContexto.Provider value={valor}>
      {children}
      {leitura && (
        <BarraDeLeitura
          leitura={leitura}
          aoPausarOuContinuar={leitura.estado === 'lendo' ? pausar : continuar}
          aoParar={parar}
        />
      )}
      {semVoz && (
        <div className="aviso-voz" role="note">
          <p>{AVISO_SEM_VOZ}</p>
          <button type="button" className="botao botao-linha" onClick={() => setSemVoz(false)}>
            Fechar aviso
          </button>
        </div>
      )}
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {anuncio}
      </div>
    </AcessibilidadeContexto.Provider>
  )
}

export function BarraDeAcessibilidade() {
  const { preferencias, alternar, definirVelocidade } = useAcessibilidade()
  const opcoes = [
    ['letraGrande', 'Letra grande'],
    ['altoContraste', 'Alto contraste'],
    ['modoEscuro', 'Modo escuro'],
    ...(SEM_MESA ? [] : ([['respostasFaladas', 'Respostas faladas']] as const)),
  ] as const
  return (
    <section className="barra-acess" aria-label="Opções de acessibilidade">
      <div className="barra-acess-itens">
        {opcoes.map(([chave, rotulo]) => (
          <button
            key={chave}
            type="button"
            className="chip"
            aria-pressed={preferencias[chave]}
            onClick={() => alternar(chave)}
          >
            {rotulo}
          </button>
        ))}
        <label className="chip chip-select">
          <span>Velocidade da voz</span>
          <select
            value={preferencias.velocidade}
            onChange={(e) => definirVelocidade(Number(e.target.value))}
          >
            {VELOCIDADES.map((v) => (
              <option key={v.valor} value={v.valor}>
                {v.rotulo}
              </option>
            ))}
          </select>
        </label>
      </div>
    </section>
  )
}

/** Rola a tela de volta até o botão que começou a leitura e põe o foco nele. */
function voltarAoTrecho(id: string) {
  const alvo = document.getElementById(`leitura-${id.replace(/[^\w-]/g, '')}`)
  if (!alvo) return
  const calmo = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  alvo.scrollIntoView({ block: 'center', behavior: calmo ? 'auto' : 'smooth' })
  alvo.focus({ preventScroll: true })
}

/** Barra fixa enquanto algo é lido: pausar ou continuar, parar e voltar ao trecho. */
function BarraDeLeitura({
  leitura,
  aoPausarOuContinuar,
  aoParar,
}: {
  leitura: Leitura
  aoPausarOuContinuar: () => void
  aoParar: () => void
}) {
  const lendo = leitura.estado === 'lendo'
  return (
    <section className="barra-leitura" aria-label="Leitura em voz alta">
      <p className="barra-leitura-texto">
        <span className="barra-leitura-estado">{lendo ? 'Lendo agora' : 'Pausado'}</span>
        <span className="barra-leitura-rotulo">{leitura.rotulo}</span>
      </p>
      <button type="button" className="botao botao-principal botao-pequeno" onClick={aoPausarOuContinuar}>
        <Icone nome={lendo ? 'pausar' : 'continuar'} />
        {lendo ? 'Pausar' : 'Continuar'}
      </button>
      <button type="button" className="botao botao-linha botao-pequeno" onClick={aoParar}>
        <Icone nome="parar" />
        Parar
      </button>
      <button type="button" className="botao botao-linha botao-pequeno" onClick={() => voltarAoTrecho(leitura.id)}>
        Voltar ao trecho
      </button>
    </section>
  )
}

/**
 * Estado de um botão de ouvir: rótulo e ícone mudam para Pausar/Continuar
 * enquanto é ele que está lendo.
 */
export function useBotaoDeLeitura(id: string, texto: string, rotulo: string) {
  const { leitura, ouvirOuPausar } = useAcessibilidade()
  const estado = leitura?.id === id ? leitura.estado : null
  return {
    estado,
    icone: (estado === 'lendo' ? 'pausar' : estado === 'pausada' ? 'continuar' : 'ouvir') as
      | 'pausar'
      | 'continuar'
      | 'ouvir',
    acao: estado === 'lendo' ? 'Pausar' : estado === 'pausada' ? 'Continuar' : null,
    aoClicar: () => ouvirOuPausar(id, texto, rotulo),
  }
}

export function BotaoOuvir({ texto, rotulo = 'Ouvir' }: { texto: string; rotulo?: string }) {
  const id = useId()
  const nome = rotulo.replace(/^Ouvir\s*/i, '') || 'esta página'
  const botao = useBotaoDeLeitura(id, texto, nome.charAt(0).toUpperCase() + nome.slice(1))
  return (
    <button id={`leitura-${id.replace(/[^\w-]/g, '')}`} type="button" className="botao botao-linha" onClick={botao.aoClicar}>
      <Icone nome={botao.icone} />
      {botao.acao ?? rotulo}
      {botao.acao && <span className="sr-only"> a leitura</span>}
    </button>
  )
}
