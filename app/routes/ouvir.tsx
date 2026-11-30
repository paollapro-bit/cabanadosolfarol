import { createFileRoute } from '@tanstack/react-router'
import { Icon } from '../components/Icon'
import { ListenButton } from '../components/Menu'
import { items, sections } from '../data/catalog'
import { useReader } from '../lib/reader'
import {
  categoryListSegments,
  featuredSegments,
  fullMenuSegments,
  houseIntroSegments,
  sectionSegments,
} from '../lib/readings'

export const Route = createFileRoute('/ouvir')({
  head: () => ({ meta: [{ title: 'Ouvir o cardápio · Veneza Gourmet' }] }),
  component: ListenPage,
})

function ListenPage() {
  const { supported } = useReader()

  return (
    <div className="space-y-7">
      <div className="space-y-2 pt-2">
        <h1 className="font-display text-4xl text-ink">Ouvir o cardápio</h1>
        <p className="text-lg text-muted">Escolha o que quer ouvir. A leitura continua mesmo se você mudar de tela.</p>
      </div>

      <ul className="space-y-3">
        <Option title="Apresentação da casa" hint="Boas-vindas, self service, delivery e como usar este cardápio.">
          <ListenButton title="Apresentação da casa" label="Ouvir apresentação" segments={houseIntroSegments} className="w-full" />
        </Option>
        <Option title="Destaques da casa" hint="Sugestões especiais do Veneza.">
          <ListenButton title="Destaques da casa" label="Ouvir destaques" segments={featuredSegments} className="w-full" />
        </Option>
        <Option title="Lista de categorias" hint="Só os nomes das categorias, com a quantidade de itens.">
          <ListenButton title="Lista de categorias" label="Ouvir categorias" segments={categoryListSegments} className="w-full" />
        </Option>
        <Option title="Cardápio completo" hint={`Todos os ${items.length} itens, em ordem. Use “próximo” para pular.`}>
          <ListenButton title="Cardápio completo" label="Ouvir tudo" segments={fullMenuSegments} className="w-full" variant="outline" />
        </Option>
      </ul>

      <section aria-labelledby="por-secao" className="space-y-3">
        <h2 id="por-secao" className="font-display text-2xl text-ink">
          Ouvir por seção
        </h2>
        <ul className="grid gap-2 sm:grid-cols-2">
          {sections.map((s) => (
            <li key={s.id}>
              <ListenButton
                title={s.name}
                label={s.name}
                segments={() => sectionSegments(s.id)}
                variant="outline"
                className="w-full justify-start"
              />
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="controles" className="space-y-3 rounded-3xl border border-line bg-surface p-5">
        <h2 id="controles" className="text-xl font-bold text-ink">
          Durante a leitura
        </h2>
        <ul className="space-y-2 text-lg text-ink">
          <Hint icon="pause">Pausar e continuar de onde parou</Hint>
          <Hint icon="repeat">Repetir o item atual</Hint>
          <Hint icon="previous">Voltar ao item anterior</Hint>
          <Hint icon="next">Pular para o próximo item</Hint>
          <Hint icon="stop">Parar a leitura</Hint>
        </ul>
        {!supported && (
          <p className="rounded-2xl bg-brand-soft p-4 text-ink">
            A leitura em voz alta ainda não está disponível nesta tela. Se continuar assim, use o leitor de tela do seu
            celular: todo o cardápio funciona com VoiceOver e TalkBack.
          </p>
        )}
      </section>
    </div>
  )
}

function Option({ title, hint, children }: { title: string; hint: string; children: React.ReactNode }) {
  return (
    <li className="space-y-3 rounded-3xl border border-line bg-surface p-5">
      <div>
        <h2 className="text-xl font-bold text-ink">{title}</h2>
        <p className="text-muted">{hint}</p>
      </div>
      {children}
    </li>
  )
}

function Hint({ icon, children }: { icon: 'pause' | 'repeat' | 'previous' | 'next' | 'stop'; children: React.ReactNode }) {
  return (
    <li className="flex items-center gap-3">
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-surface-2 text-brand-text">
        <Icon name={icon} className="size-5" />
      </span>
      {children}
    </li>
  )
}
