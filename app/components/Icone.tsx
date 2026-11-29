import { ArrowUpRight, BellRing, Bike, BookOpen, CalendarDays, House, MapPin, Pause, Phone, Play, Square, Volume2 } from 'lucide-react'
import { SEM_MESA } from '~/edicao'

// Cada edição tem o seu visual: a completa mantém os emojis de sempre; a sem
// mesa usa ícones de traço fino. Este componente escolhe sozinho.
const ICONES = {
  ouvir: { emoji: '🔊', Svg: Volume2 },
  pausar: { emoji: '⏸️', Svg: Pause },
  continuar: { emoji: '▶️', Svg: Play },
  parar: { emoji: '⏹️', Svg: Square },
  telefone: { emoji: '📞', Svg: Phone },
  externo: { emoji: '↗', Svg: ArrowUpRight },
  inicio: { emoji: '🏠', Svg: House },
  mesa: { emoji: '🛎️', Svg: BellRing },
  reservas: { emoji: '📅', Svg: CalendarDays },
  delivery: { emoji: '🛵', Svg: Bike },
  cardapio: { emoji: '📖', Svg: BookOpen },
  unidades: { emoji: '📍', Svg: MapPin },
} as const

export type NomeDoIcone = keyof typeof ICONES

/** Sempre decorativo (aria-hidden): o texto ao lado diz o que o botão faz. */
export function Icone({ nome, className = 'icone' }: { nome: NomeDoIcone; className?: string }) {
  const { emoji, Svg } = ICONES[nome]
  if (SEM_MESA) return <Svg className={className} strokeWidth={1.75} aria-hidden="true" />
  return <span aria-hidden="true">{nome === 'externo' ? ` ${emoji}` : `${emoji} `}</span>
}
