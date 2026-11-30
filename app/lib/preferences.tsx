import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'

export type ThemeChoice = 'auto' | 'claro' | 'escuro'

export interface Preferences {
  theme: ThemeChoice
  highContrast: boolean
  largeText: boolean
  /** Velocidade da voz (SpeechSynthesisUtterance.rate). */
  rate: number
}

const STORAGE_KEY = 'veneza:preferencias'
const DEFAULTS: Preferences = { theme: 'auto', highContrast: false, largeText: false, rate: 1 }

/**
 * Roda no <head> antes da pintura para aplicar tema, contraste e tamanho do
 * texto sem "piscar" o tema padrão.
 */
export const preferencesBootScript = `try{var p=JSON.parse(localStorage.getItem('${STORAGE_KEY}')||'{}'),d=document.documentElement;if(p.theme==='claro')d.dataset.theme='light';if(p.theme==='escuro')d.dataset.theme='dark';if(p.highContrast)d.dataset.contrast='high';if(p.largeText)d.dataset.text='large'}catch(e){}`

function read(): Preferences {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') }
  } catch {
    return DEFAULTS
  }
}

function apply(p: Preferences) {
  const d = document.documentElement
  if (p.theme === 'auto') delete d.dataset.theme
  else d.dataset.theme = p.theme === 'claro' ? 'light' : 'dark'
  if (p.highContrast) d.dataset.contrast = 'high'
  else delete d.dataset.contrast
  if (p.largeText) d.dataset.text = 'large'
  else delete d.dataset.text
}

interface PreferencesApi {
  preferences: Preferences
  update: (change: Partial<Preferences>) => void
}

const PreferencesContext = createContext<PreferencesApi | null>(null)

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState<Preferences>(DEFAULTS)

  useEffect(() => setPreferences(read()), [])

  const update = useCallback((change: Partial<Preferences>) => {
    setPreferences((current) => {
      const next = { ...current, ...change }
      apply(next)
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      } catch {
        // Sem armazenamento (aba anônima): a preferência vale só nesta visita.
      }
      return next
    })
  }, [])

  return <PreferencesContext.Provider value={{ preferences, update }}>{children}</PreferencesContext.Provider>
}

export function usePreferences(): PreferencesApi {
  const api = useContext(PreferencesContext)
  if (!api) throw new Error('usePreferences fora do PreferencesProvider')
  return api
}
