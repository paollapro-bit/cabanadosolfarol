import { SEM_MESA } from '~/edicao'
import { Icone } from './Icone'
import type { Canal } from '~/data/atendimento'
import { registrar } from '~/lib/registrar'

/** Links para os canais externos do restaurante (WhatsApp, delivery, cardápios, formulários). */
export function ListaDeCanais({ canais }: { canais: Canal[] }) {
  return (
    <ul className="grade-acoes">
      {canais.map((canal) => (
        <li key={canal.id}>
          <a
            className="acao acao-secundaria"
            href={canal.url}
            target="_blank"
            rel="noreferrer"
            hrefLang={canal.idioma}
            onClick={() => registrar(`canal.${canal.id}`)}
          >
            <span className="acao-titulo" lang={canal.idioma}>
              {canal.titulo}
              {!SEM_MESA && <Icone nome="externo" />}
            </span>
            <span className="acao-descricao" lang={canal.idioma}>
              {canal.descricao}
            </span>
            {SEM_MESA && (
              <span className="acao-seta" aria-hidden="true">
                <Icone nome="externo" />
              </span>
            )}
            <span className="sr-only"> (abre fora da central)</span>
          </a>
        </li>
      ))}
    </ul>
  )
}
