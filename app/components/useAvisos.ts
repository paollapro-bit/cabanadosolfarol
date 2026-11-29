import { useEffect, useState } from 'react'
import { lerAvisos } from '~/lib/api'
import type { Avisos } from '~/lib/avisos'

/** Avisos atuais, renovados a cada minuto. Sem rede, fica sem aviso (nunca quebra a tela). */
export function useAvisos() {
  const [avisos, setAvisos] = useState<Avisos | null>(null)
  useEffect(() => {
    let ativo = true
    const buscar = () =>
      lerAvisos()
        .then((a) => ativo && setAvisos(a))
        .catch(() => {})
    buscar()
    const timer = window.setInterval(buscar, 60_000)
    return () => {
      ativo = false
      window.clearInterval(timer)
    }
  }, [])
  return avisos
}
