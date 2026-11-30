import { createFileRoute } from '@tanstack/react-router'
import { useReader } from '../lib/reader'
import { usePreferences, type ThemeChoice } from '../lib/preferences'

export const Route = createFileRoute('/acessibilidade')({
  head: () => ({ meta: [{ title: 'Ajustes de acessibilidade · Veneza Gourmet' }] }),
  component: SettingsPage,
})

const THEMES: Array<{ value: ThemeChoice; label: string }> = [
  { value: 'auto', label: 'Automático' },
  { value: 'claro', label: 'Claro' },
  { value: 'escuro', label: 'Escuro' },
]

const RATES = [
  { value: 0.8, label: 'Devagar' },
  { value: 1, label: 'Normal' },
  { value: 1.25, label: 'Rápida' },
]

function SettingsPage() {
  const { preferences, update } = usePreferences()
  const reader = useReader()

  function toggle(key: 'largeText' | 'highContrast', on: string, off: string) {
    const value = !preferences[key]
    update({ [key]: value })
    reader.announce(value ? on : off)
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2 pt-2">
        <h1 className="font-display text-4xl text-ink">Ajustes</h1>
        <p className="text-lg text-muted">Deixe o cardápio do seu jeito. As escolhas ficam salvas neste aparelho.</p>
      </div>

      <div className="space-y-3">
        <Toggle
          label="Letras grandes"
          description="Aumenta todo o texto da tela."
          pressed={preferences.largeText}
          onClick={() => toggle('largeText', 'Letras grandes ativadas.', 'Letras grandes desativadas.')}
        />
        <Toggle
          label="Alto contraste"
          description="Preto, branco e amarelo, para enxergar melhor."
          pressed={preferences.highContrast}
          onClick={() => toggle('highContrast', 'Alto contraste ativado.', 'Alto contraste desativado.')}
        />
      </div>

      <Choice
        legend="Tema"
        name="tema"
        options={THEMES}
        value={preferences.theme}
        onChange={(theme) => {
          update({ theme })
          reader.announce(`Tema ${THEMES.find((t) => t.value === theme)!.label.toLowerCase()}.`)
        }}
      />

      <Choice
        legend="Velocidade da voz"
        name="velocidade"
        options={RATES}
        value={preferences.rate}
        onChange={(rate) => update({ rate })}
      />

      <button
        type="button"
        onClick={() =>
          reader.play('Teste de voz', [
            {
              key: 'teste',
              label: 'Teste de voz',
              text: 'Esta é a voz do cardápio do Veneza Gourmet. Pescada Veneza, cento e vinte e dois reais.',
            },
          ])
        }
        className="inline-flex min-h-14 w-full items-center justify-center rounded-full bg-brand px-6 text-lg font-bold text-on-brand"
      >
        Testar a voz
      </button>

      {!reader.supported && (
        <p className="rounded-2xl bg-brand-soft p-4 text-ink">
          Se o teste não fizer som, este navegador não tem leitura em voz alta. Use o leitor de tela do celular
          (VoiceOver ou TalkBack) ou abra o cardápio no Chrome ou no Safari.
        </p>
      )}
    </div>
  )
}

function Toggle({ label, description, pressed, onClick }: { label: string; description: string; pressed: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={`flex min-h-20 w-full items-center gap-4 rounded-3xl border-2 bg-surface p-5 text-left ${
        pressed ? 'border-brand-text' : 'border-line'
      }`}
    >
      <span className="flex-1">
        <span className="block text-xl font-bold text-ink">{label}</span>
        <span className="block text-muted">{description}</span>
      </span>
      <span
        aria-hidden="true"
        className={`relative h-8 w-14 shrink-0 rounded-full border-2 transition-colors ${
          pressed ? 'border-brand bg-brand' : 'border-muted bg-surface-2'
        }`}
      >
        <span
          className={`absolute top-0.5 size-6 rounded-full transition-all ${
            pressed ? 'left-[1.6rem] bg-on-brand' : 'left-0.5 bg-muted'
          }`}
        />
      </span>
      <span className="sr-only">{pressed ? 'ativado' : 'desativado'}</span>
    </button>
  )
}

function Choice<T extends string | number>({
  legend,
  name,
  options,
  value,
  onChange,
}: {
  legend: string
  name: string
  options: Array<{ value: T; label: string }>
  value: T
  onChange: (value: T) => void
}) {
  return (
    <fieldset className="space-y-3 rounded-3xl border-2 border-line bg-surface p-5">
      <legend className="px-1 text-xl font-bold text-ink">{legend}</legend>
      <div className="grid grid-cols-3 gap-2">
        {options.map((o) => (
          <label
            key={String(o.value)}
            className="relative flex min-h-14 cursor-pointer items-center justify-center rounded-2xl border-2 border-line bg-surface-2 px-2 text-center font-bold text-ink has-checked:border-brand has-checked:bg-brand has-checked:text-on-brand has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-(--focus)"
          >
            <input
              type="radio"
              name={name}
              className="sr-only"
              checked={o.value === value}
              onChange={() => onChange(o.value)}
            />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
