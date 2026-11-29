import { Link, createFileRoute } from '@tanstack/react-router'
import { BotaoOuvir } from '~/components/Acessibilidade'
import { ListaDeCanais } from '~/components/Canais'
import { canaisDoGrupo, cardapios, delivery } from '~/data/atendimento'
import { useEffect, useRef } from 'react'
import { useAcessibilidade } from '~/components/Acessibilidade'
import { Icone } from '~/components/Icone'
import { useAvisos } from '~/components/useAvisos'
import { textoDoAviso } from '~/lib/avisos'
import { registrar } from '~/lib/registrar'

export const Route = createFileRoute('/delivery')({
  head: () => ({ meta: [{ title: 'Central de delivery · Cabana do Sol' }] }),
  component: Delivery,
})

function formatar(numero: string) {
  return numero.length === 9
    ? `${numero.slice(0, 5)}-${numero.slice(5)}`
    : `${numero.slice(0, 4)}-${numero.slice(4)}`
}

// Agrupado como se fala um telefone: "3 2 3 5, 2 5 8 6".
function falado(numero: string) {
  const f = formatar(numero)
  return f
    .split('-')
    .map((parte) => parte.split('').join(' '))
    .join(', ')
}

const pedidos = [...cardapios.filter((c) => c.id === 'cardapio-delivery'), ...canaisDoGrupo('pedidos')]
const fixos = delivery.telefones.filter((t) => t.length === 8)
const celulares = delivery.telefones.filter((t) => t.length === 9)

const FRASE = [
  `Central de delivery do Cabana do Sol em São Luís, DDD ${delivery.ddd.split('').join(' ')}.`,
  `${delivery.telefones.length} telefones.`,
  ...delivery.telefones.map((t, i) => `Telefone ${i + 1}: ${falado(t)}.`),
  'Você também pode pedir pelo aplicativo de delivery ou pelo WhatsApp do delivery, no celular 9 9 1 1 6, 5 4 5 7.',
].join(' ')

function ListaDeTelefones({ titulo, numeros }: { titulo: string; numeros: string[] }) {
  return (
    <section aria-labelledby={`titulo-${titulo}`}>
      <h2 id={`titulo-${titulo}`}>{titulo}</h2>
      <ul className="grade-telefones">
        {numeros.map((numero) => (
          <li key={numero}>
            <a
              className="botao botao-principal telefone"
              href={`tel:+55${delivery.ddd}${numero}`}
              onClick={() => registrar(`delivery.ligar.${numero}`)}
            >
              <Icone nome="telefone" />
              <span className="sr-only">Ligar para </span>({delivery.ddd}) {formatar(numero)}
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Delivery() {
  const avisos = useAvisos()
  const { anunciar } = useAcessibilidade()
  const aviso = avisos?.delivery ? textoDoAviso(avisos.delivery) : null
  // O aviso é dito uma vez, ao chegar, para quem usa leitor de tela.
  const jaDito = useRef('')
  useEffect(() => {
    if (aviso && jaDito.current !== aviso.texto) {
      jaDito.current = aviso.texto
      anunciar(`${aviso.titulo}. ${aviso.texto}`)
    }
  }, [aviso, anunciar])

  return (
    <div className="tela">
      {aviso && (
        <div className="aviso-delivery" data-nivel={avisos!.delivery!.nivel}>
          <p className="aviso-titulo">{aviso.titulo}</p>
          <p>{aviso.texto}</p>
        </div>
      )}
      <section aria-labelledby="titulo-pagina">
        <p className="sobrancelha">São Luís · Peça de casa</p>
        <h1 id="titulo-pagina">Central de delivery</h1>
        <p className="intro">
          Ligue para qualquer um dos {delivery.telefones.length} números e faça o seu pedido. Toque no
          número para ligar.
        </p>
        <div className="acoes">
          <BotaoOuvir texto={FRASE} rotulo="Ouvir os telefones" />
          <Link to="/cardapio" className="botao botao-linha">
            Ver o cardápio
          </Link>
        </div>
      </section>
      <ListaDeTelefones titulo="Telefones fixos" numeros={fixos} />
      <ListaDeTelefones titulo="Celulares" numeros={celulares} />
      <section aria-labelledby="titulo-app">
        <h2 id="titulo-app">Pedir pela internet, cardápio e retirada</h2>
        <ListaDeCanais canais={pedidos} />
      </section>
    </div>
  )
}
