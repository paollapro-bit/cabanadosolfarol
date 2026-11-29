import { useEffect, useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { useAcessibilidade } from '~/components/Acessibilidade'
import { PainelDaEquipe, useEquipe } from '~/components/Equipe'
import { ESPACOS_HAPPY } from '~/data/atendimento'
import { lerAvisos, mudarAvisos } from '~/lib/api'
import { DURACOES, horaDoAviso, NIVEIS, textoDoAviso, type Avisos, type DuracaoId, type NivelDelivery } from '~/lib/avisos'
import { nomeUnidade } from '~/lib/chamados'

export const Route = createFileRoute('/equipe/avisos')({
  head: () => ({
    meta: [{ title: 'Avisos · Painel da equipe' }, { name: 'robots', content: 'noindex' }],
  }),
  component: () => (
    <PainelDaEquipe titulo="Avisos para os clientes" semUnidade>
      <AvisosDaEquipe />
    </PainelDaEquipe>
  ),
})

function AvisosDaEquipe() {
  const { anunciar } = useAcessibilidade()
  const { pin, falha } = useEquipe()
  const [avisos, setAvisos] = useState<Avisos | null>(null)
  const [nivel, setNivel] = useState<NivelDelivery>('maximo')
  const [duracao, setDuracao] = useState<DuracaoId>('1h')
  const [mensagem, setMensagem] = useState('')

  useEffect(() => {
    lerAvisos().then(setAvisos).catch(falha)
  }, [falha])

  async function mudar(mudanca: Record<string, unknown>, confirmacao: string) {
    try {
      setAvisos(await mudarAvisos(mudanca, pin))
      anunciar(confirmacao)
    } catch (e) {
      falha(e)
    }
  }

  const atual = avisos?.delivery
  return (
    <>
      <section aria-labelledby="titulo-delivery" className="cartao">
        <h2 id="titulo-delivery">Delivery</h2>
        {avisos === null ? (
          <p className="dica">Carregando…</p>
        ) : atual ? (
          <div className="aviso-delivery" data-nivel={atual.nivel}>
            <p className="aviso-titulo">No ar: {textoDoAviso(atual).titulo}</p>
            <p>{textoDoAviso(atual).texto}</p>
            <p className="dica">Volta ao normal sozinho às {horaDoAviso(atual.ate)}.</p>
          </div>
        ) : (
          <p>
            <span className="situacao" data-status="concluido">
              Normal
            </span>{' '}
            Nenhum aviso no ar.
          </p>
        )}

        <fieldset className="campo">
          <legend className="legenda">Situação do delivery</legend>
          <div className="lista">
            {NIVEIS.map((n) => (
              <label key={n.id} className="marcar">
                <input type="radio" name="nivel" checked={nivel === n.id} onChange={() => setNivel(n.id)} />
                <span>
                  {n.nome} <span className="dica">· {n.descricao}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        {nivel !== 'normal' && (
          <>
            <div className="campo">
              <label htmlFor="aviso-duracao">Por quanto tempo</label>
              <select id="aviso-duracao" value={duracao} onChange={(e) => setDuracao(e.target.value as DuracaoId)}>
                {DURACOES.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.nome}
                  </option>
                ))}
              </select>
            </div>
            <div className="campo">
              <label htmlFor="aviso-mensagem">Recado para o cliente (opcional)</label>
              <input
                id="aviso-mensagem"
                maxLength={160}
                value={mensagem}
                onChange={(e) => setMensagem(e.target.value)}
                aria-describedby="aviso-mensagem-dica"
              />
              <p id="aviso-mensagem-dica" className="dica">
                Exemplo: retirada no balcão continua funcionando.
              </p>
            </div>
          </>
        )}
        <div className="acoes">
          <button
            type="button"
            className="botao botao-principal"
            onClick={() =>
              mudar(
                { delivery: { nivel, duracao, mensagem } },
                nivel === 'normal' ? 'Delivery de volta ao normal.' : 'Aviso do delivery publicado.',
              )
            }
          >
            {nivel === 'normal' ? 'Voltar ao normal' : 'Publicar aviso'}
          </button>
          {atual && nivel !== 'normal' && (
            <button
              type="button"
              className="botao botao-linha"
              onClick={() => mudar({ delivery: { nivel: 'normal' } }, 'Delivery de volta ao normal.')}
            >
              Tirar o aviso agora
            </button>
          )}
        </div>
      </section>

      <section aria-labelledby="titulo-happy" className="cartao">
        <h2 id="titulo-happy">Happy Hour e Happy Café</h2>
        <p className="dica">
          Em feriados e datas comemorativas, marque que hoje não acontece. Amanhã volta ao normal sozinho.
        </p>
        <div className="acoes">
          {ESPACOS_HAPPY.map((e) => {
            const fechado = Boolean(avisos?.fechadoHoje[e.id])
            return (
              <button
                key={e.id}
                type="button"
                className="chip"
                aria-pressed={fechado}
                onClick={() =>
                  mudar(
                    { espaco: e.id, fechadoHoje: !fechado },
                    fechado ? `${e.nome} reaberto para hoje.` : `${e.nome}: hoje não acontece.`,
                  )
                }
              >
                Hoje não tem {e.nome}
                <span className="sr-only"> ({nomeUnidade(e.unidade)})</span>
              </button>
            )
          })}
        </div>
      </section>
    </>
  )
}
