import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { BotaoOuvir, useAcessibilidade } from '~/components/Acessibilidade'
import { ListaDeCanais } from '~/components/Canais'
import { canaisDoGrupo, type Canal } from '~/data/atendimento'
import {
  cancelarReserva,
  consultarReserva,
  ErroDeApi,
  listarSaloes,
  pedirReserva,
  urlDaFoto,
  type SalaoComOcupacao,
} from '~/lib/api'
import { ehUnidade, nomeUnidade, UNIDADES, type UnidadeId } from '~/lib/chamados'
import { guardar, lerGuardado } from '~/lib/guardado'
import { registrar } from '~/lib/registrar'
import {
  ANTECEDENCIA_MAXIMA_DIAS,
  capacidadePorExtenso,
  dataPorExtenso,
  ehData,
  fraseDaReserva,
  fraseDoSalao,
  hojeNoMaranhao,
  nomePeriodo,
  PERIODOS,
  pessoasPorExtenso,
  reservaEmAberto,
  ROTULO_RESERVA,
  somarDias,
  validarReserva,
  horarioFalado,
  TIPOS_DE_RESERVA,
  tituloDaReserva,
  validarReservaDeMesa,
  type PeriodoId,
  type Reserva,
  type TipoDeReserva,
} from '~/lib/reservas'

export const Route = createFileRoute('/reservas')({
  head: () => ({ meta: [{ title: 'Reservas · Cabana do Sol' }] }),
  validateSearch: (busca: Record<string, unknown>): { tipo?: TipoDeReserva } => ({
    tipo: busca.tipo === 'mesa' || busca.tipo === 'evento' ? busca.tipo : undefined,
  }),
  component: Reservas,
})

const CHAVE_LOCAL = 'cds-local'
const CHAVE_RESERVAS = 'cds-reservas'
const INTERVALO_MS = 20000

interface Acompanhada {
  id: string
  segredo: string
  reserva?: Reserva
}

const INTRO =
  'Reservas do Cabana do Sol. Primeiro escolha o que você quer reservar: um salão para o seu evento, ou uma mesa para almoço ou jantar. Para salão, escolha a unidade, a data e o período; a lista mostra cada salão com quantas pessoas cabem e se está disponível. Para mesa, informe a unidade, a data, o período, quantas pessoas vão e, se quiser, o horário. Em todos os casos, deixe seu nome e telefone. A reserva só vale depois que a equipe confirmar.'

function Reservas() {
  const { anunciar } = useAcessibilidade()
  const busca = Route.useSearch()
  const [tipo, setTipo] = useState<TipoDeReserva | ''>(busca.tipo ?? '')
  const [hoje] = useState(() => hojeNoMaranhao())
  const [unidade, setUnidade] = useState<UnidadeId | ''>('')
  const [data, setData] = useState(() => somarDias(hojeNoMaranhao(), 1))
  const [periodo, setPeriodo] = useState<PeriodoId>('almoco')
  const [saloes, setSaloes] = useState<SalaoComOcupacao[] | null>(null)
  const [erroDaLista, setErroDaLista] = useState('')
  const [escolhido, setEscolhido] = useState('')
  const [minhas, setMinhas] = useState<Acompanhada[]>([])
  const [carregado, setCarregado] = useState(false)
  const tituloMinhas = useRef<HTMLHeadingElement>(null)
  const lista = useRef(minhas)
  lista.current = minhas

  useEffect(() => {
    const local = lerGuardado<{ unidade?: string }>(CHAVE_LOCAL, {})
    if (ehUnidade(local.unidade)) setUnidade(local.unidade)
    setMinhas(
      lerGuardado<Acompanhada[]>(CHAVE_RESERVAS, []).map(({ id, segredo }) => ({ id, segredo })),
    )
    setCarregado(true)
  }, [])

  useEffect(() => {
    if (!carregado) return
    guardar(
      CHAVE_RESERVAS,
      minhas.map(({ id, segredo }) => ({ id, segredo })),
    )
  }, [minhas, carregado])

  function escolherUnidade(id: UnidadeId) {
    setUnidade(id)
    guardar(CHAVE_LOCAL, { ...lerGuardado<object>(CHAVE_LOCAL, {}), unidade: id })
  }

  const carregarSaloes = useCallback(async () => {
    if (!unidade) return
    try {
      const { saloes: resposta } = await listarSaloes(unidade, ehData(data) ? data : undefined)
      setSaloes(resposta)
      setErroDaLista('')
    } catch (e) {
      const texto = e instanceof Error ? e.message : 'Não foi possível carregar os salões.'
      setErroDaLista(texto)
      anunciar(texto)
    }
  }, [unidade, data, anunciar])

  useEffect(() => {
    setSaloes(null)
    setEscolhido('')
    carregarSaloes()
  }, [carregarSaloes])

  const atualizarMinhas = useCallback(async () => {
    const resultados = await Promise.all(
      lista.current.map(async (item) => {
        if (item.reserva && !reservaEmAberto(item.reserva)) return item
        try {
          const { reserva } = await consultarReserva(item.id, item.segredo)
          return { ...item, reserva }
        } catch (e) {
          return e instanceof ErroDeApi && e.status === 404 ? { ...item, sumiu: true } : item
        }
      }),
    )
    for (const item of resultados) {
      const anterior = lista.current.find((i) => i.id === item.id)?.reserva?.status
      if (item.reserva && anterior && anterior !== item.reserva.status) {
        anunciar(fraseDaReserva(item.reserva))
      }
    }
    setMinhas((atuais) =>
      atuais.flatMap((atual) => {
        const novo = resultados.find((r) => r.id === atual.id)
        if (novo && 'sumiu' in novo) return []
        return [novo ?? atual]
      }),
    )
  }, [anunciar])

  const haAbertas = minhas.some((i) => !i.reserva || reservaEmAberto(i.reserva))
  useEffect(() => {
    if (!haAbertas) return
    atualizarMinhas()
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') atualizarMinhas()
    }, INTERVALO_MS)
    return () => window.clearInterval(timer)
  }, [haAbertas, atualizarMinhas])

  async function cancelar(item: Acompanhada) {
    try {
      const { reserva } = await cancelarReserva(item.id, item.segredo)
      setMinhas((atuais) => atuais.map((i) => (i.id === item.id ? { ...i, reserva } : i)))
      anunciar(fraseDaReserva(reserva))
      carregarSaloes()
    } catch (e) {
      anunciar(e instanceof Error ? e.message : 'Não foi possível cancelar a reserva.')
    }
  }

  function aoReservar(reserva: Reserva, segredo: string) {
    registrar('reservas.pedido-enviado')
    setMinhas((atuais) => [{ id: reserva.id, segredo, reserva }, ...atuais])
    setEscolhido('')
    anunciar(fraseDaReserva(reserva))
    window.setTimeout(() => tituloMinhas.current?.focus(), 80)
  }

  const visiveis = minhas.filter((i) => i.reserva)
  const canaisDeReserva = canaisDoGrupo('reservas')
  const dataValida = ehData(data) && data >= hoje

  return (
    <div className="tela">
      <section aria-labelledby="titulo-pagina">
        <p className="sobrancelha">Mesas e eventos</p>
        <h1 id="titulo-pagina">Reservas</h1>
        <p className="intro">
          Reserve um salão para o seu evento ou uma mesa para almoço ou jantar. A reserva só vale depois que a
          equipe confirmar.
        </p>
        <div className="acoes">
          <BotaoOuvir texto={INTRO} rotulo="Ouvir como funciona" />
        </div>
      </section>

      {visiveis.length > 0 && (
        <section aria-labelledby="titulo-minhas">
          <h2 id="titulo-minhas" ref={tituloMinhas} tabIndex={-1}>
            Suas reservas
          </h2>
          <ul className="lista">
            {visiveis.map((item) => {
              const r = item.reserva!
              return (
                <li key={item.id}>
                  <article className="cartao">
                    <div className="linha-topo">
                      <h3>{tituloDaReserva(r)}</h3>
                      <span className="situacao" data-status={r.status}>
                        {ROTULO_RESERVA[r.status]}
                      </span>
                    </div>
                    <p>
                      {dataPorExtenso(r.data)} · {nomePeriodo(r.periodo)}
                      {r.horario && ` · ${horarioFalado(r.horario)}`}
                      <br />
                      {r.tipo === 'mesa' ? nomeUnidade(r.unidade) : `${pessoasPorExtenso(r.pessoas)} · ${nomeUnidade(r.unidade)}`}
                    </p>
                    {r.status === 'pendente' && (
                      <p className="dica">A reserva só vale depois que a equipe confirmar.</p>
                    )}
                    <div className="acoes">
                      <BotaoOuvir texto={fraseDaReserva(r)} rotulo="Ouvir situação" />
                      {reservaEmAberto(r) ? (
                        <button type="button" className="botao botao-linha" onClick={() => cancelar(item)}>
                          Cancelar reserva
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="botao botao-linha"
                          onClick={() => {
                            setMinhas((atuais) => atuais.filter((i) => i.id !== item.id))
                            anunciar('Aviso fechado.')
                          }}
                        >
                          Fechar aviso
                        </button>
                      )}
                    </div>
                  </article>
                </li>
              )
            })}
          </ul>
        </section>
      )}

      <section aria-labelledby="titulo-tipo">
        <h2 id="titulo-tipo">O que você quer reservar?</h2>
        <fieldset className="campo">
          <legend className="sr-only">Tipo de reserva</legend>
          <div className="opcoes opcoes-grandes">
            {TIPOS_DE_RESERVA.map((t) => (
              <label key={t.id} className="opcao">
                <input
                  type="radio"
                  name="tipo-de-reserva"
                  checked={tipo === t.id}
                  onChange={() => {
                    setTipo(t.id)
                    registrar(`reservas.tipo.${t.id}`)
                    anunciar(`${t.nome}.`)
                  }}
                />
                <span>
                  <strong>{t.nome}</strong>
                  <small>{t.descricao}</small>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      </section>

      {tipo === 'mesa' && (
        <FormularioDeMesa
          hoje={hoje}
          unidade={unidade}
          aoEscolherUnidade={escolherUnidade}
          aoReservar={aoReservar}
          canais={canaisDeReserva}
        />
      )}

      {tipo === 'evento' && (
      <>
      <section aria-labelledby="titulo-quando" className="cartao">
        <h2 id="titulo-quando">1. Onde e quando?</h2>
        <fieldset className="campo">
          <legend className="legenda">Unidade</legend>
          <div className="opcoes">
            {UNIDADES.map((u) => (
              <label key={u.id} className="opcao">
                <input
                  type="radio"
                  name="unidade"
                  checked={unidade === u.id}
                  onChange={() => escolherUnidade(u.id)}
                />
                <span>{u.nome}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="campo">
          <label htmlFor="data">Data</label>
          <input
            id="data"
            type="date"
            min={hoje}
            max={somarDias(hoje, ANTECEDENCIA_MAXIMA_DIAS)}
            value={data}
            onChange={(e) => setData(e.target.value)}
            aria-invalid={!dataValida}
            aria-describedby="dica-data"
          />
          <p id="dica-data" className={dataValida ? 'dica' : 'erro'}>
            {dataValida ? dataPorExtenso(data) : 'Escolha uma data a partir de hoje.'}
          </p>
        </div>
        <fieldset className="campo">
          <legend className="legenda">Período</legend>
          <div className="opcoes">
            {PERIODOS.map((p) => (
              <label key={p.id} className="opcao">
                <input
                  type="radio"
                  name="periodo"
                  checked={periodo === p.id}
                  onChange={() => setPeriodo(p.id)}
                />
                <span>{p.nome}</span>
              </label>
            ))}
          </div>
        </fieldset>
      </section>

      <section aria-labelledby="titulo-saloes">
        <h2 id="titulo-saloes">2. Escolha o salão</h2>
        {!unidade && <p className="vazio">Escolha a unidade para ver os salões.</p>}
        {erroDaLista && <p className="erro">{erroDaLista}</p>}
        {unidade && saloes === null && !erroDaLista && <p className="dica">Carregando salões…</p>}
        {unidade && saloes?.length === 0 && (
          <p className="vazio">
            Os salões de {nomeUnidade(unidade)} ainda não foram cadastrados. Para reservar, fale com a
            equipe do restaurante.
          </p>
        )}
        {canaisDeReserva.length > 0 && (
          <>
            <p className="dica">Prefere falar com uma pessoa? A equipe de reservas atende por aqui:</p>
            <ListaDeCanais canais={canaisDeReserva} />
          </>
        )}
        <ul className="lista">
          {saloes?.map((salao) => {
            const ocupado = dataValida ? Boolean(salao.ocupacao?.[periodo]) : undefined
            const aberto = escolhido === salao.id
            return (
              <li key={salao.id}>
                <article className="cartao">
                  {salao.fotos.length > 0 && (
                    <ul className="galeria" tabIndex={0} aria-label={`Fotos: ${salao.nome}`}>
                      {salao.fotos.map((foto) => (
                        <li key={foto.id}>
                          <img src={urlDaFoto(foto.id)} alt={foto.descricao} loading="lazy" />
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="linha-topo">
                    <h3 className="mesa">{salao.nome}</h3>
                    {ocupado !== undefined && (
                      <span className="situacao" data-status={ocupado ? 'cancelado' : 'concluido'}>
                        {ocupado ? 'Já reservado' : 'Disponível'}
                      </span>
                    )}
                  </div>
                  <p>
                    <strong>{capacidadePorExtenso(salao.capacidade)}</strong>
                  </p>
                  {salao.descricao && <p>{salao.descricao}</p>}
                  <div className="acoes">
                    <BotaoOuvir texto={fraseDoSalao(salao, ocupado)} rotulo={`Ouvir sobre ${salao.nome}`} />
                    {ocupado === false && (
                      <button
                        type="button"
                        className="botao botao-principal"
                        aria-expanded={aberto}
                        onClick={() => {
                          if (!aberto) registrar('reservas.abrir-formulario')
                          setEscolhido(aberto ? '' : salao.id)
                        }}
                      >
                        Reservar {salao.nome}
                      </button>
                    )}
                  </div>
                  {ocupado && (
                    <p className="dica">
                      Já existe reserva confirmada neste dia e período. Tente outra data ou período.
                    </p>
                  )}
                  {aberto && (
                    <FormularioDeReserva
                      salao={salao}
                      data={data}
                      periodo={periodo}
                      hoje={hoje}
                      aoReservar={aoReservar}
                      aoConflito={carregarSaloes}
                    />
                  )}
                </article>
              </li>
            )
          })}
        </ul>
      </section>
      </>
      )}
    </div>
  )
}

/** Reserva de mesa: unidade, data, período, horário opcional, pessoas e contato. */
function FormularioDeMesa({
  hoje,
  unidade,
  aoEscolherUnidade,
  aoReservar,
  canais,
}: {
  hoje: string
  unidade: UnidadeId | ''
  aoEscolherUnidade: (u: UnidadeId) => void
  aoReservar: (reserva: Reserva, segredo: string) => void
  canais: Canal[]
}) {
  const { anunciar } = useAcessibilidade()
  const [data, setData] = useState(hoje)
  const [periodo, setPeriodo] = useState<PeriodoId>('almoco')
  const [horario, setHorario] = useState('')
  const [pessoas, setPessoas] = useState('')
  const [nome, setNome] = useState('')
  const [telefone, setTelefone] = useState('')
  const [observacao, setObservacao] = useState('')
  const [erro, setErro] = useState<{ campo?: string; texto: string } | null>(null)
  const [enviando, setEnviando] = useState(false)

  function falhar(texto: string, campo?: string) {
    setErro({ campo, texto })
    anunciar(texto)
    document.getElementById(campo === 'unidade' ? 'mesa-unidade-litoranea' : `mesa-${campo}`)?.focus()
  }

  async function enviar(e: FormEvent) {
    e.preventDefault()
    if (enviando) return
    const dados = { tipo: 'mesa', unidade, data, periodo, horario, pessoas, nome, telefone, observacao }
    const validacao = validarReservaDeMesa(dados, hoje)
    if (!validacao.ok) return falhar(validacao.erro, validacao.campo)
    setErro(null)
    setEnviando(true)
    try {
      const { reserva, segredo } = await pedirReserva(validacao.dados)
      registrar('reservas.mesa-enviada')
      aoReservar(reserva, segredo)
      setPessoas('')
      setObservacao('')
    } catch (e) {
      falhar(e instanceof Error ? e.message : 'Não foi possível enviar a reserva.', e instanceof ErroDeApi ? e.campo : undefined)
    } finally {
      setEnviando(false)
    }
  }

  const descreve = (campo: string, dica?: string) =>
    [dica, erro?.campo === campo ? 'mesa-erro' : undefined].filter(Boolean).join(' ') || undefined

  return (
    <form className="cartao" onSubmit={enviar} noValidate aria-labelledby="titulo-mesa">
      <h2 id="titulo-mesa">Reservar mesa</h2>
      <fieldset className="campo">
        <legend className="legenda">Unidade</legend>
        <div className="opcoes">
          {UNIDADES.map((u) => (
            <label key={u.id} className="opcao">
              <input
                id={`mesa-unidade-${u.id}`}
                type="radio"
                name="mesa-unidade"
                checked={unidade === u.id}
                onChange={() => aoEscolherUnidade(u.id)}
                aria-describedby={descreve('unidade')}
              />
              <span>{u.nome}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="campo">
        <label htmlFor="mesa-data">Data</label>
        <input
          id="mesa-data"
          type="date"
          min={hoje}
          max={somarDias(hoje, ANTECEDENCIA_MAXIMA_DIAS)}
          value={data}
          onChange={(e) => setData(e.target.value)}
          aria-invalid={erro?.campo === 'data'}
          aria-describedby={descreve('data', 'mesa-data-dica')}
        />
        <p id="mesa-data-dica" className="dica">
          {ehData(data) ? dataPorExtenso(data) : 'Escolha uma data a partir de hoje.'}
        </p>
      </div>
      <fieldset className="campo">
        <legend className="legenda">Período</legend>
        <div className="opcoes">
          {PERIODOS.map((p) => (
            <label key={p.id} className="opcao">
              <input type="radio" name="mesa-periodo" checked={periodo === p.id} onChange={() => setPeriodo(p.id)} />
              <span>{p.nome}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="campo">
        <label htmlFor="mesa-horario">Horário de chegada (opcional)</label>
        <input
          id="mesa-horario"
          type="time"
          min="11:00"
          max="23:30"
          step={900}
          value={horario}
          onChange={(e) => setHorario(e.target.value)}
          aria-invalid={erro?.campo === 'horario'}
          aria-describedby={descreve('horario')}
        />
      </div>
      <div className="campo">
        <label htmlFor="mesa-pessoas">Quantas pessoas?</label>
        <input
          id="mesa-pessoas"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={4}
          value={pessoas}
          onChange={(e) => setPessoas(e.target.value.replace(/\D/g, ''))}
          aria-invalid={erro?.campo === 'pessoas'}
          aria-describedby={descreve('pessoas', 'mesa-pessoas-dica')}
        />
        <p id="mesa-pessoas-dica" className="dica">
          Grupo grande ou festa? A reserva de salão para evento pode ser melhor.
        </p>
      </div>
      <div className="campo">
        <label htmlFor="mesa-nome">Seu nome</label>
        <input
          id="mesa-nome"
          autoComplete="name"
          maxLength={80}
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          aria-invalid={erro?.campo === 'nome'}
          aria-describedby={descreve('nome')}
        />
      </div>
      <div className="campo">
        <label htmlFor="mesa-telefone">Telefone com DDD</label>
        <input
          id="mesa-telefone"
          type="tel"
          autoComplete="tel-national"
          maxLength={16}
          value={telefone}
          onChange={(e) => setTelefone(e.target.value)}
          aria-invalid={erro?.campo === 'telefone'}
          aria-describedby={descreve('telefone', 'mesa-telefone-dica')}
        />
        <p id="mesa-telefone-dica" className="dica">
          A equipe usa este número para confirmar a reserva com você.
        </p>
      </div>
      <div className="campo">
        <label htmlFor="mesa-observacao">Observação (opcional)</label>
        <textarea
          id="mesa-observacao"
          rows={3}
          maxLength={300}
          value={observacao}
          onChange={(e) => setObservacao(e.target.value)}
          aria-describedby="mesa-observacao-dica"
        />
        <p id="mesa-observacao-dica" className="dica">
          Exemplo: aniversário, cadeira de bebê, mesa perto da janela.
        </p>
      </div>
      {erro && (
        <p id="mesa-erro" className="erro">
          {erro.texto}
        </p>
      )}
      <button type="submit" className="botao botao-principal" aria-disabled={enviando}>
        Pedir reserva de mesa
      </button>
      {canais.length > 0 && (
        <>
          <p className="dica">Prefere falar com uma pessoa? A equipe de reservas atende por aqui:</p>
          <ListaDeCanais canais={canais} />
        </>
      )}
    </form>
  )
}

function FormularioDeReserva({
  salao,
  data,
  periodo,
  hoje,
  aoReservar,
  aoConflito,
}: {
  salao: SalaoComOcupacao
  data: string
  periodo: PeriodoId
  hoje: string
  aoReservar: (reserva: Reserva, segredo: string) => void
  aoConflito: () => void
}) {
  const { anunciar } = useAcessibilidade()
  const [pessoas, setPessoas] = useState('')
  const [nome, setNome] = useState('')
  const [telefone, setTelefone] = useState('')
  const [observacao, setObservacao] = useState('')
  const [erro, setErro] = useState<{ campo?: string; texto: string } | null>(null)
  const [enviando, setEnviando] = useState(false)
  const primeiro = useRef<HTMLInputElement>(null)

  useEffect(() => primeiro.current?.focus(), [])

  function falhar(texto: string, campo?: string) {
    setErro({ campo, texto })
    anunciar(texto)
    document.getElementById(campo === 'data' ? 'data' : `reserva-${campo}`)?.focus()
  }

  async function enviar(e: FormEvent) {
    e.preventDefault()
    if (enviando) return
    const validacao = validarReserva(
      { salaoId: salao.id, data, periodo, pessoas, nome, telefone, observacao },
      salao,
      hoje,
    )
    if (!validacao.ok) return falhar(validacao.erro, validacao.campo)
    setErro(null)
    setEnviando(true)
    try {
      const { reserva, segredo } = await pedirReserva(validacao.dados)
      aoReservar(reserva, segredo)
    } catch (e) {
      falhar(
        e instanceof Error ? e.message : 'Não foi possível enviar a reserva.',
        e instanceof ErroDeApi ? e.campo : undefined,
      )
      if (e instanceof ErroDeApi && e.status === 409) aoConflito()
    } finally {
      setEnviando(false)
    }
  }

  const descreve = (campo: string) => (erro?.campo === campo ? 'reserva-erro' : undefined)

  return (
    <form className="cartao" onSubmit={enviar} aria-label={`Reservar ${salao.nome}`} noValidate>
      <p>
        <strong>
          {dataPorExtenso(data)} · {nomePeriodo(periodo)}
        </strong>
      </p>
      <div className="campo">
        <label htmlFor="reserva-pessoas">Quantas pessoas?</label>
        <input
          id="reserva-pessoas"
          ref={primeiro}
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={4}
          value={pessoas}
          onChange={(e) => setPessoas(e.target.value.replace(/\D/g, ''))}
          aria-invalid={erro?.campo === 'pessoas'}
          aria-describedby={`reserva-dica-pessoas ${descreve('pessoas') ?? ''}`}
        />
        <p id="reserva-dica-pessoas" className="dica">
          {salao.capacidade === null
            ? 'A capacidade deste salão ainda vai ser confirmada pela equipe.'
            : `Este salão recebe até ${pessoasPorExtenso(salao.capacidade)}.`}
        </p>
      </div>
      <div className="campo">
        <label htmlFor="reserva-nome">Seu nome</label>
        <input
          id="reserva-nome"
          autoComplete="name"
          maxLength={80}
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          aria-invalid={erro?.campo === 'nome'}
          aria-describedby={descreve('nome')}
        />
      </div>
      <div className="campo">
        <label htmlFor="reserva-telefone">Telefone com DDD</label>
        <input
          id="reserva-telefone"
          type="tel"
          autoComplete="tel-national"
          maxLength={16}
          value={telefone}
          onChange={(e) => setTelefone(e.target.value)}
          aria-invalid={erro?.campo === 'telefone'}
          aria-describedby={`reserva-dica-telefone ${descreve('telefone') ?? ''}`}
        />
        <p id="reserva-dica-telefone" className="dica">
          A equipe usa este número para confirmar a reserva com você.
        </p>
      </div>
      <div className="campo">
        <label htmlFor="reserva-observacao">Observação (opcional)</label>
        <textarea
          id="reserva-observacao"
          rows={3}
          maxLength={300}
          value={observacao}
          onChange={(e) => setObservacao(e.target.value)}
          aria-invalid={erro?.campo === 'observacao'}
          aria-describedby={descreve('observacao')}
        />
      </div>
      {erro && (
        <p id="reserva-erro" className="erro">
          {erro.texto}
        </p>
      )}
      <button type="submit" className="botao botao-principal" aria-disabled={enviando}>
        Pedir reserva
      </button>
    </form>
  )
}
