import { createFileRoute, Link } from '@tanstack/react-router'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Icon } from '../components/Icon'
import { ItemRow } from '../components/Menu'
import { categories } from '../data/catalog'
import { useReader } from '../lib/reader'
import { quickSearches, searchCatalog } from '../lib/search'
import { isRecognitionSupported, listenOnce, recognitionErrorMessage } from '../lib/speech'

export const Route = createFileRoute('/buscar')({
  validateSearch: (search: Record<string, unknown>): { q?: string } => ({
    q: typeof search.q === 'string' && search.q ? search.q : undefined,
  }),
  head: () => ({ meta: [{ title: 'Buscar · Veneza Gourmet' }] }),
  component: SearchPage,
})

function resultsSentence(count: number, query: string, names: string[]): string {
  if (!count) return `Não encontrei nada para ${query}. Tente outra palavra, como camarão, frango ou vinho.`
  const head = count === 1 ? `Encontrei um resultado para ${query}` : `Encontrei ${count} resultados para ${query}`
  const more = count > names.length ? `, entre outros` : ''
  return `${head}: ${names.join(', ')}${more}.`
}

function SearchPage() {
  const { q } = Route.useSearch()
  const navigate = Route.useNavigate()
  const reader = useReader()
  const [text, setText] = useState(q ?? '')
  const [listening, setListening] = useState(false)
  const [micMessage, setMicMessage] = useState<string | null>(null)
  const [micSupported, setMicSupported] = useState(false)
  const stopListening = useRef<(() => void) | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setMicSupported(isRecognitionSupported())
    if (!q) inputRef.current?.focus()
    return () => stopListening.current?.()
  }, [])

  const query = (q ?? '').trim()
  const results = useMemo(() => searchCatalog(query), [query])

  // Anuncia a quantidade de resultados quando a pessoa para de digitar.
  const { announce } = reader
  useEffect(() => {
    if (!query) return
    const t = setTimeout(
      () => announce(results.length ? `${results.length} ${results.length === 1 ? 'resultado' : 'resultados'}.` : 'Nenhum resultado.'),
      900,
    )
    return () => clearTimeout(t)
  }, [query, results.length, announce])

  function setQuery(value: string) {
    setText(value)
    navigate({ search: { q: value.trim() || undefined }, replace: true })
  }

  function say(message: string) {
    reader.play('Busca por voz', [{ key: 'busca', label: 'Busca por voz', text: message }])
  }

  function startVoice() {
    if (listening) {
      stopListening.current?.()
      return
    }
    setMicMessage(null)
    reader.stop()
    const stop = listenOnce({
      onResult: (heard) => {
        setQuery(heard)
        const found = searchCatalog(heard)
        say(resultsSentence(found.length, heard, found.slice(0, 5).map((r) => r.item.name)))
      },
      onError: (code) => {
        const message = recognitionErrorMessage(code)
        setMicMessage(message)
        reader.announce(message)
        say(message)
      },
      onEnd: () => {
        setListening(false)
        stopListening.current = null
      },
    })
    if (!stop) {
      const message = recognitionErrorMessage('unsupported')
      setMicMessage(message)
      reader.announce(message)
      say(message)
      return
    }
    stopListening.current = stop
    setListening(true)
    reader.announce('Pode falar.')
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2 pt-2">
        <h1 className="font-display text-4xl text-ink">Buscar</h1>
        <p className="text-lg text-muted">Digite ou fale o nome de um prato, ingrediente ou bebida.</p>
      </div>

      <form
        role="search"
        aria-label="Buscar no cardápio"
        onSubmit={(e) => {
          e.preventDefault()
          inputRef.current?.blur()
          if (query) say(resultsSentence(results.length, query, results.slice(0, 5).map((r) => r.item.name)))
        }}
        className="flex items-center gap-2 rounded-full border-2 border-line bg-surface p-1.5 pl-5 focus-within:border-brand-text"
      >
        <Icon name="search" className="size-6 shrink-0 text-muted" />
        <label htmlFor="busca" className="sr-only">
          Buscar prato ou bebida
        </label>
        <input
          ref={inputRef}
          id="busca"
          type="search"
          value={text}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Ex.: camarão, salada, cerveja"
          enterKeyHint="search"
          autoComplete="off"
          className="min-h-12 min-w-0 flex-1 bg-transparent text-lg text-ink placeholder:text-muted focus:outline-none"
        />
        {text && (
          <button
            type="button"
            onClick={() => {
              setQuery('')
              inputRef.current?.focus()
            }}
            aria-label="Limpar busca"
            className="grid size-12 shrink-0 place-items-center rounded-full text-muted"
          >
            <Icon name="close" className="size-5" />
          </button>
        )}
        <button
          type="button"
          onClick={startVoice}
          aria-pressed={listening}
          aria-label={listening ? 'Parar de ouvir' : 'Buscar falando'}
          className={`grid size-12 shrink-0 place-items-center rounded-full ${
            listening ? 'animate-pulse bg-brand text-on-brand' : 'bg-brand-soft text-brand-text'
          }`}
        >
          <Icon name="mic" className="size-6" />
        </button>
      </form>

      {listening && (
        <p className="rounded-2xl bg-brand-soft p-4 text-lg font-bold text-ink">Ouvindo… fale agora.</p>
      )}
      {micMessage && !listening && (
        <p className="flex gap-3 rounded-2xl border-2 border-brand-text/40 bg-surface p-4 leading-snug text-ink">
          <Icon name="info" className="mt-0.5 size-6 shrink-0 text-brand-text" />
          {micMessage}
        </p>
      )}
      {!micSupported && !micMessage && (
        <p className="text-sm text-muted">A busca por voz não está disponível neste navegador; a busca por texto funciona normalmente.</p>
      )}

      {!query ? (
        <div className="space-y-6">
          <section aria-labelledby="sugestoes">
            <h2 id="sugestoes" className="mb-3 text-xl font-bold text-ink">
              Sugestões
            </h2>
            <ul className="flex flex-wrap gap-2">
              {quickSearches.map((s) => (
                <li key={s}>
                  <button
                    type="button"
                    onClick={() => setQuery(s)}
                    className="min-h-12 rounded-full border border-line bg-surface px-5 font-bold text-ink"
                  >
                    {s}
                  </button>
                </li>
              ))}
            </ul>
          </section>
          <p className="text-muted">
            Prefere navegar? Veja as{' '}
            <Link to="/cardapio" className="font-bold text-brand-text underline underline-offset-4">
              {categories.length} categorias do cardápio
            </Link>
            .
          </p>
        </div>
      ) : (
        <section aria-labelledby="resultados" className="space-y-3">
          <h2 id="resultados" className="text-xl font-bold text-ink">
            {results.length === 0
              ? `Nada encontrado para “${query}”`
              : `${results.length} ${results.length === 1 ? 'resultado' : 'resultados'} para “${query}”`}
          </h2>
          {results.length === 0 ? (
            <p className="text-lg text-muted">Confira a escrita ou tente uma palavra mais simples, como “frango”, “peixe” ou “suco”.</p>
          ) : (
            <ul className="space-y-3">
              {results.map(({ item }) => (
                <ItemRow key={item.id} item={item} showCategory />
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  )
}
