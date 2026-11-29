import { useEffect, useState } from 'react'
import { Link, createFileRoute } from '@tanstack/react-router'
import { BotaoOuvir } from '~/components/Acessibilidade'
import { ListaDeCanais } from '~/components/Canais'
import { useAvisos } from '~/components/useAvisos'
import { AVISO_FERIADOS, CARDAPIOS_EM_TEXTO, ESPACOS_HAPPY, SITE_DO_HAPPY_CAFE, unidades } from '~/data/atendimento'
import { nomeUnidade } from '~/lib/chamados'
import { horarioDoEspaco, minutosAgoraNoMaranhao, situacaoDoEspaco } from '~/lib/happy'
import { registrar } from '~/lib/registrar'

export const Route = createFileRoute('/happy')({
  head: () => ({ meta: [{ title: 'Happy Hour e Happy Café · Cabana do Sol' }] }),
  component: Happy,
})

const nomeDoCardapio = (id: string) => CARDAPIOS_EM_TEXTO.find((c) => c.id === id)?.nome ?? id

function Happy() {
  const avisos = useAvisos()
  // A situação ("acontecendo agora") se atualiza sozinha a cada minuto.
  const [minutos, setMinutos] = useState<number | null>(null)
  useEffect(() => {
    setMinutos(minutosAgoraNoMaranhao())
    const timer = window.setInterval(() => setMinutos(minutosAgoraNoMaranhao()), 60_000)
    return () => window.clearInterval(timer)
  }, [])

  return (
    <div className="tela">
      <section aria-labelledby="titulo-pagina">
        <p className="sobrancelha">Fim de tarde no Cabana</p>
        <h1 id="titulo-pagina">Happy Hour e Happy Café</h1>
        <p className="intro">
          Happy Hour na Litorânea. Happy Café, a cafeteria com happy hour, na Ponta do Farol.
        </p>
      </section>

      <ul className="lista">
        {ESPACOS_HAPPY.map((e) => {
          const fechado = Boolean(avisos?.fechadoHoje[e.id])
          const situacao = minutos === null ? null : situacaoDoEspaco(e, minutos, fechado)
          const unidade = unidades.find((u) => u.id === e.unidade)
          const fala = [
            `${e.nome}, na unidade ${nomeUnidade(e.unidade)}.`,
            `${horarioDoEspaco(e)}. ${AVISO_FERIADOS}`,
            situacao ? `${situacao.texto}.` : '',
            e.descricao,
          ].join(' ')
          return (
            <li key={e.id}>
              <article className="cartao" aria-labelledby={`titulo-${e.id}`}>
                <div className="linha-topo">
                  <h2 id={`titulo-${e.id}`}>{e.nome}</h2>
                  {situacao && (
                    <span
                      className="situacao"
                      data-status={situacao.tipo === 'agora' ? 'concluido' : situacao.tipo === 'fechado-hoje' ? 'cancelado' : undefined}
                    >
                      {situacao.texto}
                    </span>
                  )}
                </div>
                <p className="sobrancelha">{nomeUnidade(e.unidade)}</p>
                <p>
                  <strong>{horarioDoEspaco(e)}.</strong> <span className="dica">{AVISO_FERIADOS}</span>
                </p>
                <p>{e.descricao}</p>
                <div className="acoes">
                  {e.cardapios.map((c) => (
                    <Link
                      key={c}
                      to="/cardapio"
                      search={{ cardapio: c, unidade: e.unidade }}
                      className="botao botao-principal"
                      onClick={() => registrar(`happy.cardapio.${e.id}.${c}`)}
                    >
                      Cardápio do {nomeDoCardapio(c)}
                    </Link>
                  ))}
                  <BotaoOuvir texto={fala} rotulo={`Ouvir sobre o ${e.nome}`} />
                  {unidade?.mapa && (
                    <a
                      className="botao botao-linha"
                      href={unidade.mapa}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => registrar(`happy.mapa.${e.id}`)}
                    >
                      Como chegar<span className="sr-only"> ao {e.nome} (abre fora da central)</span>
                    </a>
                  )}
                </div>
              </article>
            </li>
          )
        })}
      </ul>

      <section aria-labelledby="titulo-site-cafe">
        <h2 id="titulo-site-cafe">Mais sobre o Happy Café</h2>
        <ListaDeCanais
          canais={[
            {
              id: 'site-do-happy-cafe',
              titulo: 'Site do Happy Café',
              descricao: 'O cardápio completo da cafeteria, também em inglês.',
              url: SITE_DO_HAPPY_CAFE,
              grupo: 'site',
            },
          ]}
        />
      </section>
    </div>
  )
}
