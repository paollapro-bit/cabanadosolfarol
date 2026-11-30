# Cardápio Falado — Restaurante Veneza Gourmet

Um cardápio digital acessível e falado para o Restaurante Veneza Gourmet. Qualquer
cliente — inclusive pessoas cegas ou com baixa visão — navega pelo cardápio,
ouve cada prato em português com o preço por extenso e escolhe com autonomia.

## O que já funciona

- **Início**: boas-vindas, botão "Ouvir apresentação", busca, cinco seções
  (Pratos, Lanches, Bebidas, Adega e drinks, Espaço Veneza), destaques da casa,
  self service, delivery pelo iFood.
- **Cardápio → categoria → prato**, com "anterior / próximo" dentro da categoria.
- **Leitura em voz alta** de um prato, de uma categoria inteira em sequência, de
  uma seção ou do cardápio completo, com painel "Lendo agora" (pausar, repetir,
  anterior, próximo, parar) que continua ao trocar de tela.
- **Busca** por texto (sem acento, tolera plural) e **por voz**, com respostas faladas.
- **Ajustes**: letras grandes, alto contraste, tema claro/escuro e velocidade da voz.

O conteúdo vem de `app/data/catalog.ts`, transcrito do cardápio publicado em
`restaurantevenezagourmet.my.canva.site` (páginas 1–9, 11 e 12; **a página 10 ainda
falta**).

## Tecnologias

- **TanStack Start** na Netlify (`@netlify/vite-plugin-tanstack-start`)
- **Tailwind CSS 4**, fonte Atkinson Hyperlegible (Marcellus só na marca)
- **Web Speech API** — `SpeechSynthesis` para ler, `SpeechRecognition` para a busca por voz
- Próximos marcos: Netlify DB + Drizzle para o cardápio editável, Netlify Identity para a área da equipe

## Rodando localmente

```bash
npm install
npm run dev        # http://localhost:3000, com emulação da Netlify
npm test           # testes do motor de fala, da busca e do catálogo
npm run build      # gera dist/client para a Netlify
npm run preview:html  # gera preview/cardapio-veneza.html, o app inteiro num único HTML
```

## Roteiro

Veja `PLAN.md`.
