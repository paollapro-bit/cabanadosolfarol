import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Pause, Play, Volume2 } from 'lucide-react'
import { useAcessibilidade, useBotaoDeLeitura } from './Acessibilidade'
import { CARDAPIOS_EM_TEXTO } from '~/data/atendimento'
import { lerCardapioEmTexto } from '~/lib/api'
import { registrar } from '~/lib/registrar'
import { nomeUnidade, UNIDADES, type UnidadeId } from '~/lib/chamados'
import {
  agrupar,
  dataDoCardapio,
  filtrarItens,
  fraseDaSecao,
  fraseDoItem,
  precoNaTela,
  semAcento,
  type CardapioEmTexto,
  type ItemDoCardapio,
  type Secao,
} from '~/lib/cardapioTexto'

const idDe = (prefixo: string, texto: string) => `${prefixo}-${semAcento(texto).replace(/[^a-z0-9]+/g, '-')}`

/** O cardápio em texto: escolher unidade, buscar, pular para um grupo e ouvir cada prato. */
export function CardapioTexto({
  unidade,
  aoEscolherUnidade,
  fonteInicial,
}: {
  unidade: UnidadeId
  aoEscolherUnidade: (u: UnidadeId) => void
  /** Cardápio aberto de início (restaurante, happy-cafe, happy-hour). */
  fonteInicial?: string
}) {
  const { anunciar } = useAcessibilidade()
  const [cardapio, setCardapio] = useState<CardapioEmTexto | null>(null)
  const [erro, setErro] = useState('')
  const [busca, setBusca] = useState('')
  const [fonte, setFonte] = useState(
    CARDAPIOS_EM_TEXTO.some((c) => c.id === fonteInicial) ? fonteInicial! : CARDAPIOS_EM_TEXTO[0].id,
  )
  const config = CARDAPIOS_EM_TEXTO.find((c) => c.id === fonte) ?? CARDAPIOS_EM_TEXTO[0]
  // Um cardápio de uma unidade só (o Happy Café) mostra sempre essa unidade.
  const unidadeEmUso: UnidadeId = config.unidades.includes(unidade) ? unidade : config.unidades[0]
  const espera = useRef<number | undefined>(undefined)

  const carregar = useCallback(async () => {
    setErro('')
    setCardapio(null)
    try {
      setCardapio(await lerCardapioEmTexto(fonte))
    } catch (e) {
      const texto = e instanceof Error ? e.message : 'Não foi possível carregar o cardápio.'
      setErro(texto)
      anunciar(texto)
    }
  }, [anunciar, fonte])

  useEffect(() => {
    carregar()
  }, [carregar])

  const itens = useMemo(
    () => (cardapio ? filtrarItens(cardapio.itens, unidadeEmUso, busca) : []),
    [cardapio, unidadeEmUso, busca],
  )
  const grupos = useMemo(() => agrupar(itens), [itens])

  // Anuncia o resultado da busca quando a pessoa para de digitar.
  useEffect(() => {
    if (!cardapio || !busca.trim()) return
    window.clearTimeout(espera.current)
    espera.current = window.setTimeout(() => {
      registrar('cardapio.busca')
      anunciar(
        itens.length === 0
          ? 'Nenhum item encontrado. Tente outra palavra.'
          : itens.length === 1
            ? '1 item encontrado.'
            : `${itens.length} itens encontrados.`,
      )
    }, 700)
    return () => window.clearTimeout(espera.current)
  }, [busca, itens.length, cardapio, anunciar])

  function irPara(id: string) {
    const alvo = document.getElementById(id)
    alvo?.scrollIntoView({ block: 'start' })
    alvo?.focus()
  }

  return (
    <section aria-labelledby="titulo-cardapio-texto" className="tela">
      <div className="cartao">
        <h2 id="titulo-cardapio-texto">Escolha o cardápio</h2>
        {CARDAPIOS_EM_TEXTO.length > 1 && (
          <fieldset className="campo">
            <legend className="legenda">Cardápio</legend>
            <div className="opcoes">
              {CARDAPIOS_EM_TEXTO.map((c) => (
                <label key={c.id} className="opcao">
                  <input
                    type="radio"
                    name="cardapio-fonte"
                    checked={fonte === c.id}
                    onChange={() => {
                      setFonte(c.id)
                      anunciar(`Cardápio ${c.nome}.`)
                    }}
                  />
                  <span>{c.nome}</span>
                </label>
              ))}
            </div>
          </fieldset>
        )}
        {config.unidades.length === 1 ? (
          <p className="dica">Só na unidade {nomeUnidade(config.unidades[0])}.</p>
        ) : (
        <fieldset className="campo">
          <legend className="legenda">Unidade</legend>
          <div className="opcoes">
            {UNIDADES.map((u) => (
              <label key={u.id} className="opcao">
                <input
                  type="radio"
                  name="cardapio-unidade"
                  checked={unidade === u.id}
                  onChange={() => {
                    aoEscolherUnidade(u.id)
                    anunciar(`Cardápio da ${u.nome}.`)
                  }}
                />
                <span>{u.nome}</span>
              </label>
            ))}
          </div>
        </fieldset>
        )}
        <div className="campo">
          <label htmlFor="cardapio-busca">Procurar prato ou bebida</label>
          <input
            id="cardapio-busca"
            type="search"
            autoComplete="off"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            aria-describedby="cardapio-busca-dica"
          />
          <p id="cardapio-busca-dica" className="dica">
            Exemplos: camarão, cuxá, sobremesa, suco.
          </p>
        </div>
        {cardapio?.atualizadoEm && (
          <p className="dica">
            Cardápio atualizado em {dataDoCardapio(cardapio.atualizadoEm)}. Ele vem direto do site do cardápio do
            Cabana: quando o site muda, esta página muda junto.
          </p>
        )}
      </div>

      {!cardapio && !erro && <p className="dica">Carregando o cardápio…</p>}
      {erro && (
        <div className="cartao">
          <p className="erro">{erro}</p>
          <div className="acoes">
            <button type="button" className="botao botao-principal" onClick={carregar}>
              Tentar de novo
            </button>
          </div>
        </div>
      )}

      {cardapio && grupos.length > 0 && (
        <nav aria-label="Partes do cardápio" className="abas">
          {grupos.map((g) => (
            <button key={g.nome} type="button" className="chip" onClick={() => irPara(idDe('grupo', g.nome))}>
              {g.nome}
            </button>
          ))}
        </nav>
      )}

      {cardapio && itens.length === 0 && (
        <p className="vazio">
          Nenhum item encontrado{busca ? ` para "${busca}"` : ''} na {nomeUnidade(unidadeEmUso)}.
        </p>
      )}

      {grupos.map((g) => (
        <section key={g.nome} aria-labelledby={idDe('grupo', g.nome)} className="grupo-do-cardapio">
          <h2 id={idDe('grupo', g.nome)} tabIndex={-1}>
            {g.nome}
          </h2>
          {g.secoes.map((s) => {
            const idSecao = idDe(`secao-${g.nome}`, s.nome)
            return (
              <section key={s.nome} aria-labelledby={idSecao} className="secao-do-cardapio">
                <div className="linha-topo">
                  {/* Quando a seção tem o mesmo nome do grupo, o título não se repete. */}
                  <h3 id={idSecao} className={s.nome === g.nome ? 'sr-only' : undefined}>
                    {s.nome}
                  </h3>
                  <BotaoOuvirSecao id={`${fonte}-${idSecao}`} secao={s} />
                </div>
                {s.nota && <p className="nota-da-secao">{s.nota}</p>}
                <ul className="itens-do-cardapio">
                  {s.itens.map((item, i) => (
                    <li key={`${item.codigo}-${item.nome}-${i}`}>
                      <div className="item-topo">
                        <span className="item-nome">
                          {item.nome}
                          {item.volume && <span className="item-volume"> {item.volume}</span>}
                        </span>
                        {item.precoCentavos !== null && (
                          <span className="item-preco">{precoNaTela(item.precoCentavos)}</span>
                        )}
                      </div>
                      {item.lugar && <p className="item-lugar">{item.lugar}</p>}
                      {item.descricao && <p className="item-descricao">{item.descricao}</p>}
                      {item.pessoas && (
                        <p className="item-descricao">
                          Serve {item.pessoas} {item.pessoas === 1 ? 'pessoa' : 'pessoas'}
                        </p>
                      )}
                      <BotaoOuvirItem id={`${fonte}-${idSecao}-${i}`} item={item} />
                    </li>
                  ))}
                </ul>
              </section>
            )
          })}
        </section>
      ))}
    </section>
  )
}

const IconeDeLeitura = ({ icone }: { icone: 'ouvir' | 'pausar' | 'continuar' }) => {
  const Svg = icone === 'pausar' ? Pause : icone === 'continuar' ? Play : Volume2
  return <Svg className="icone" strokeWidth={1.75} aria-hidden="true" />
}

/** O id no DOM deixa a barra "Lendo agora" voltar até este botão. */
export const idNoDom = (id: string) => `leitura-${id.replace(/[^\w-]/g, '')}`

function BotaoOuvirSecao({ id, secao }: { id: string; secao: Secao }) {
  const botao = useBotaoDeLeitura(id, fraseDaSecao(secao), secao.nome)
  return (
    <button
      id={idNoDom(id)}
      type="button"
      className="botao botao-linha botao-pequeno"
      onClick={() => {
        if (!botao.estado) registrar('cardapio.ouvir-secao')
        botao.aoClicar()
      }}
    >
      <IconeDeLeitura icone={botao.icone} />
      {botao.acao ?? 'Ouvir'}
      <span className="sr-only"> {botao.acao ? 'a leitura da' : 'a'} seção {secao.nome}</span>
    </button>
  )
}

function BotaoOuvirItem({ id, item }: { id: string; item: ItemDoCardapio }) {
  const botao = useBotaoDeLeitura(id, fraseDoItem(item), item.nome)
  return (
    <button
      id={idNoDom(id)}
      type="button"
      className="botao-ouvir-item"
      data-estado={botao.estado ?? undefined}
      onClick={() => {
        if (!botao.estado) registrar('cardapio.ouvir-item')
        botao.aoClicar()
      }}
    >
      <IconeDeLeitura icone={botao.icone} />
      <span className="sr-only">
        {botao.acao ?? 'Ouvir'} {item.nome}
      </span>
    </button>
  )
}
