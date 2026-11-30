/**
 * Logo oficial do Veneza Gourmet (exportada do Canva da casa, página 1 do
 * "Postagem - VENEZA (Story)"). O PNG é só a forma das letras, em branco com
 * transparência; aqui ele vira máscara pintada com `currentColor`, então a logo
 * acompanha o tema: vinho no claro, rosa no escuro, amarelo no alto contraste.
 *
 * Sempre decorativa: quem usa a logo fornece o texto acessível ao lado.
 */
export function Logo({ className = '' }: { className?: string }) {
  return <span aria-hidden="true" className={`logo-mark ${className}`} />
}
