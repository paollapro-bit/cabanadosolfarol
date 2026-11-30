/**
 * Cardápio do Restaurante Veneza Gourmet.
 *
 * Fonte: cardápio "À La Carte" publicado em restaurantevenezagourmet.my.canva.site
 * (páginas 1–9, 11 e 12; a página 10 ainda não foi transcrita).
 *
 * Este é o único lugar com conteúdo de cardápio. O Marco 3 troca este módulo por
 * uma leitura do banco mantendo exatamente os mesmos tipos exportados.
 *
 * Preços são SEMPRE centavos inteiros (`priceCents`): a fala do preço por extenso
 * depende disso.
 */

export type SectionId = 'pratos' | 'lanches' | 'bebidas' | 'adega' | 'eventos'

export interface Section {
  id: SectionId
  name: string
  /** Frase curta exibida e falada na entrada da seção. */
  tagline: string
}

export interface Category {
  /** Também é o slug usado na URL. */
  id: string
  section: SectionId
  name: string
  /** Observação que vale para a categoria inteira (ex.: "Escolha 3 acompanhamentos"). */
  note?: string
}

export interface Item {
  id: string
  categoryId: string
  name: string
  code?: string
  description?: string
  priceCents: number
  /** Complemento do preço, ex.: "a cada 100 gramas". */
  priceUnit?: string
  /** Forma de servir: "Garrafa", "Taça", "Dose", "Lata"… */
  serviceType?: string
  unitCount?: number
  /** Sabores ou escolhas disponíveis, em texto corrido. */
  options?: string
  /** Quando preenchido, é lido literalmente no lugar do texto composto. */
  spokenText?: string
  tags?: Array<'vegano' | 'sem-alcool' | 'destaque' | 'leve'>
  /** Arquivos em veneza-app/fotos/, recortados das artes do restaurante no Canva. */
  photos?: string[]
}

export const restaurant = {
  name: 'Veneza Gourmet',
  fullName: 'Restaurante Veneza Gourmet',
  tagline:
    'Ingredientes selecionados, preparo cuidadoso e o sabor que faz parte da tradição Veneza.',
  selfService: { priceCents: 1590, unit: 'a cada 100 gramas' },
  delivery:
    'Peça pelo iFood: busque "Restaurante Veneza Gourmet", escolha seus pratos e finalize o pedido.',
} as const

export const sections: Section[] = [
  { id: 'pratos', name: 'Pratos', tagline: 'Entradas, especiais da casa e executivos' },
  { id: 'lanches', name: 'Lanches', tagline: 'Hambúrgueres artesanais e sanduíches' },
  { id: 'bebidas', name: 'Bebidas', tagline: 'Sucos, cafés, cervejas e doses' },
  { id: 'adega', name: 'Adega e drinks', tagline: 'Vinhos, espumantes e coquetéis' },
  { id: 'eventos', name: 'Espaço Veneza', tagline: 'Eventos, reuniões e confraternizações' },
]

export const categories: Category[] = [
  { id: 'entradas', section: 'pratos', name: 'Entradas' },
  { id: 'peixes-e-frutos-do-mar', section: 'pratos', name: 'Peixes e frutos do mar' },
  { id: 'massas', section: 'pratos', name: 'Massas' },
  { id: 'aves', section: 'pratos', name: 'Aves' },
  {
    id: 'grelhados',
    section: 'pratos',
    name: 'Grelhados de 200 gramas',
    note: 'Escolha 3 acompanhamentos: farofa de ovos, feijão tropeiro, feijão preto, arroz branco, arroz à grega, arroz com brócolis, maionese de batatas, fritas, legumes ao vapor, farofa de banana, ovo frito ou creme de milho.',
  },
  { id: 'executivos', section: 'pratos', name: 'Pratos executivos' },
  { id: 'executivos-leves', section: 'pratos', name: 'Executivos leves, saladas e caldos' },
  {
    id: 'adicionais-executivos',
    section: 'pratos',
    name: 'Adicionais dos executivos',
  },
  { id: 'hamburgueres', section: 'lanches', name: 'Hambúrgueres artesanais' },
  { id: 'adicionais-hamburguer', section: 'lanches', name: 'Adicionais do hambúrguer' },
  { id: 'sanduiches', section: 'lanches', name: 'Sanduíches' },
  { id: 'soft-drinks', section: 'bebidas', name: 'Águas, sucos e refrigerantes' },
  { id: 'cafe', section: 'bebidas', name: 'Café' },
  { id: 'cervejas', section: 'bebidas', name: 'Cervejas' },
  { id: 'chopp', section: 'bebidas', name: 'Chopp' },
  { id: 'doses', section: 'bebidas', name: 'Doses' },
  { id: 'cachacas', section: 'bebidas', name: 'Cachaças' },
  { id: 'drinks', section: 'adega', name: 'Drinks' },
  { id: 'vinhos-tintos', section: 'adega', name: 'Vinhos tintos' },
  { id: 'vinhos-brancos', section: 'adega', name: 'Vinhos brancos' },
  { id: 'espumantes', section: 'adega', name: 'Espumantes' },
  {
    id: 'vinhos-formatos-especiais',
    section: 'adega',
    name: 'Vinhos em garrafas pequenas',
  },
  { id: 'vinho-taca', section: 'adega', name: 'Vinho na taça' },
  {
    id: 'espaco-veneza',
    section: 'eventos',
    name: 'Eventos no Espaço Veneza',
    note: 'Eventos, reuniões privadas e confraternizações. Consulte a quantidade mínima de convidados. Nos jantares estão inclusos entradas, acompanhamentos, proteínas, sobremesas e bebidas.',
  },
]

/** Tupla compacta: [nome, preço em centavos, descrição?, extras?] */
type Row = [name: string, priceCents: number, description?: string, extra?: Partial<Item>]

function slugify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

function rows(categoryId: string, list: Row[], shared: Partial<Item> = {}): Item[] {
  return list.map(([name, priceCents, description, extra]) => ({
    id: `${categoryId}--${slugify(name)}`,
    categoryId,
    name,
    priceCents,
    ...(description ? { description } : {}),
    ...shared,
    ...extra,
  }))
}

export const items: Item[] = [
  ...rows('entradas', [
    ['Filé mignon aperitivo', 9900, 'Filé mignon em tiras acebolado com fritas.'],
    ['Picanha trinchada na chapa', 12000, 'Acompanha pão francês fatiado e batatas fritas.'],
    ['Tábua de frios', 12200, 'Queijos gorgonzola, mussarela e parmesão, azeitonas, presunto e orégano.'],
    ['Isca de peixe', 9400, 'Pescada amarela em tiras empanadas, maionese temperada e limão.'],
    ['Pastéis', 6500, 'Pastéis fritos de carne e queijo.', { unitCount: 9 }],
    ['Bolinho de bacalhau', 7200, 'Bolinhos dourados e crocantes, com recheio de bacalhau e batata.', { unitCount: 8 }],
    ['Filé grelhado com queijo gorgonzola', 13000, 'Filé mignon em tiras grelhado com molho de queijo gorgonzola e pão francês fatiado.'],
    ['Chapa mista de alcatra, toscana e queijo coalho', 10500, 'Acompanha vinagrete e farofa.'],
    ['Linguiça artesanal mineira', 9400, 'Grelhada, com vinagrete e farofa.'],
    ['Linguiça calabresa fresca apimentada', 8300, 'Grelhada, com fritas e pão francês fatiado.'],
    ['Linguiça calabresa', 8000, 'Grelhada, com cebola e fritas.'],
    ['Camarão alho e óleo', 9900, 'Acompanha vinagrete e farofa.'],
    ['Fritas', 5000, 'Acompanha maionese temperada e ketchup.'],
  ]),

  ...rows('peixes-e-frutos-do-mar', [
    ['Salmão chileno', 14400, 'Salmão grelhado, tomates confitados ao azeite, alface americana, palmito e batatas ao vapor.'],
    ['Lagosta maranhense', 15400, 'Grelhada, com vegetais salteados no azeite e arroz com brócolis.', { tags: ['destaque'] }],
    ['Pescada Veneza', 12200, 'Filé de pescada amarela grelhada. Acompanha arroz de cuxá com camarão seco, salada verde, vinagrete e farofa.'],
    ['Camarão São Luís', 13200, 'Camarões grelhados no azeite com molho de tomate. Acompanha arroz de açafrão com cenoura, salada verde e vatapá.'],
    ['Peixe à delícia', 12200, 'Grelhado ao molho branco, com bananas fritas, arroz e batatas gratinadas.'],
  ]),

  ...rows('massas', [
    ['Fettuccine Veneza', 12200, 'Fettuccine ao molho branco com camarões e salmão grelhados.'],
    ['Penne com camarão', 10500, 'Penne ao molho branco com camarões grelhados e ervas finas.'],
    ['Filé mignon fettuccine', 11000, 'Filé grelhado com fettuccine ao molho branco.'],
    ['Filé à parmegiana', 12200, 'Filé mignon empanado, gratinado com queijo mussarela e molho de tomate, acompanhado de fettuccine ao azeite.'],
    ['Espaguete marguerita', 8700, 'Espaguete puxado no alho, regado ao molho bolonhesa com manjericão e queijo ralado.'],
  ]),

  ...rows('aves', [
    ['Coxa e sobrecoxa desossada', 8400, 'Grelhada ao molho de ervas. Acompanha arroz com brócolis, fritas, farofa de ovos e feijão preto.'],
    ['Galetinho assado', 8700, 'Acompanha vinagrete e farofa.'],
  ]),

  ...rows('grelhados', [
    ['Picanha argentina', 14400],
    ['Filé mignon', 13200],
    ['Bife ancho', 11000],
    ['Bife chorizo', 12000],
    ['Peito de frango', 8400],
    ['Filé de peixe', 10500],
  ], { options: 'Escolha 3 acompanhamentos.' }),

  ...rows('executivos', [
    ['Carioca da gema', 9400, 'Feijoada light, bisteca, arroz branco, couve, farofa e laranja.'],
    ['Uai Minas', 8800, 'Bisteca suína, arroz com brócolis, macarrão, salada e feijão preto.'],
    ['Trinchada gaúcha', 8800, 'Carne trinchada ao molho madeira, arroz integral com couve, salada, macarrão e feijão preto.'],
    ['Sertão do Norte', 8800, 'Carne de sol de alcatra grelhada, ovo frito, arroz temperado, legumes ao vapor e feijão preto.'],
    ['Misto Brasil', 9400, 'Bife de carne, frango e toscana grelhados, arroz temperado, salada e feijão preto.'],
    ['Bife à cavalo', 8300, 'Bife de alcatra, ovo frito, arroz branco, feijão carioca e fritas.'],
    ['Toscana', 7700, 'Toscanas grelhadas, arroz branco, ovo frito, salada, batatas fritas e feijão preto.'],
    ['Camarão Veneza', 9900, 'Camarões grelhados no azeite com molho de tomate, arroz, salada, vegetais ao vapor e farofa.', { tags: ['destaque'] }],
    ['Paulistinha', 8300, 'Filé suíno em cubos regado ao molho barbecue, arroz temperado, salada e feijão carioquinha.'],
    ['Mar do Sul', 10500, 'Filé de peixe empanado à milanesa, arroz temperado, macarrão, salada e feijão preto.'],
    ['Brasileirinho', 10500, 'Filé mignon acebolado, arroz temperado, macarrão, salada e feijão preto.'],
    ['Strogonoff de frango', 7700, 'Tiras de frango temperado, arroz branco e batata palha.'],
  ]),

  ...rows('executivos-leves', [
    ['Low Carb Chicken', 7200, 'Peito de frango grelhado, bacon, ovo frito e salada.', { tags: ['leve'] }],
    ['Low Carb Meat', 8800, 'Filé mignon, bacon, ovo frito e salada.', { tags: ['leve'] }],
    ['Italiano Fit', 7700, 'Tiras de filé de frango ao molho marguerita, salada e arroz integral.', { tags: ['leve'] }],
    ['Salada Veneza', 6000, 'Mix de folhas, legumes ao vapor e tomates.', { tags: ['leve'] }],
    ['Salada Caesar', 7200, 'Frango em tiras, alface americana, crótons de pão de forma e molho de queijo.', { tags: ['leve'] }],
    ['Frango light', 6500, 'Filé de frango grelhado, arroz branco, ovo frito, legumes ao vapor e batatas fritas.', { tags: ['leve'] }],
    ['Nature Thanks', 6000, 'Arroz integral, macarrão parafuso à primavera, salada e feijão carioca com abóbora.', { tags: ['vegano', 'leve'], serviceType: 'Prato vegano' }],
    ['Mamma Mia', 6700, 'Espaguete puxado no alho, regado com molho bolonhesa.'],
    ['Camarão internacional', 9400, 'Camarão com arroz cremoso, gratinado com queijo mussarela e batata palha.'],
    ['Omelete simples', 4900, 'Temperada com ervas finas.'],
    ['Omelete de frango', 6900, 'Temperada com ervas finas, com frango desfiado.'],
    ['Caldo de legumes', 5500, 'Legumes variados com especiarias e torradas.', { tags: ['leve'] }],
    ['Caldo de carne', 6600, 'Carne moída com ovos cozidos e torradas.'],
  ]),

  ...rows('adicionais-executivos', [
    ['Fritas', 1500],
    ['Ovo frito', 800],
    ['Arroz', 1000],
    ['Feijão', 1000],
    ['Salada', 1000],
    ['Macarrão', 1000],
    ['Farofa', 1000],
    ['Vinagrete', 1000],
    ['Legumes ao vapor', 1000],
    ['Mini omelete de vegetais', 1500],
  ]),

  ...rows('hamburgueres', [
    ['Amsterdam', 4300, 'Blend de 120 gramas, queijo mussarela, alface americana, tomate, fritas e maionese temperada.'],
    ['Buenos Aires', 4800, 'Blend de 120 gramas, queijo mussarela, ovo, alface americana, tomate, fritas e maionese temperada.'],
    ['New York', 5200, 'Blend de 120 gramas, queijo cheddar, ovo, bacon, alface americana, tomate, fritas e maionese temperada.', { tags: ['destaque'] }],
    ['Montevideo', 5700, 'Blend de 120 gramas, queijo mussarela, ovo, bacon, presunto, alface americana, tomate, fritas e maionese temperada.'],
  ]),

  ...rows('adicionais-hamburguer', [
    ['Blend', 2800],
    ['Queijo', 1700],
    ['Ovo', 800],
    ['Bacon', 1100],
    ['Presunto', 1100],
    ['Fritas', 1700],
  ]),

  ...rows('sanduiches', [
    ['Filé de frango Veneza', 4500, 'Pão italiano branco, filé de peito de frango grelhado com ervas, queijo mussarela, tomate e alface americana.'],
    ['Filé mignon Veneza', 6700, 'Pão italiano branco, filé mignon grelhado, queijo cheddar, tomate e alface americana.'],
    ['Misto quente especial', 5000, 'Baguete, presunto, queijo mussarela, ovo frito, bacon, alface e tomate.'],
  ]),

  ...rows('soft-drinks', [
    ['Água mineral 350 ml', 1200],
    ['Água tônica', 1600],
    ['Água de coco', 2000],
    ['Refrigerante lata', 1600, undefined, { serviceType: 'Lata' }],
    ['Refrigerante KS', 1400],
    ['Sprite Fresh Lemon', 2000],
    ['H2OH!', 2000, undefined, { spokenText: 'Agá dois ó. Refrigerante levemente gaseificado. Vinte reais.' }],
    ['Chá gelado', 2000],
    ['Suco de fruta da polpa', 2500, undefined, { options: 'Sabores: goiaba, cupuaçu, bacuri, caju e acerola.' }],
    ['Suco de laranja natural', 2600],
    ['Limonada suíça', 2600],
    ['Suco de uva concentrado', 3100],
    ['Suco Del Valle', 2200, undefined, { options: 'Sabores: pêssego e uva.' }],
    ['Red Bull 250 ml', 2400],
    ['Monster 473 ml', 3000],
    ['Monster 269 ml', 2200],
    ['Baly 250 ml', 2200, undefined, { options: 'Sabores: melancia, maçã verde, tropical, morango e limão.' }],
  ], { tags: ['sem-alcool'] }),

  ...rows('cafe', [
    ['Café expresso curto', 1400],
    ['Café expresso longo', 2400],
    ['Café americano longo', 2000],
    ['Capuccino grande', 2400],
    ['Café com leite pequeno', 1400],
    ['Café com leite grande', 2400],
    ['Chá quente', 2000],
    ['Americano', 2400],
    ['Mokaccino Dois Frades', 2900],
    ['Achocolatado Dois Frades', 2900],
    ['Achocolatado Alpino', 2500],
    ['Capuccino Alpino', 2500],
    ['Achocolatado Kit Kat', 2500],
  ], { tags: ['sem-alcool'] }),

  ...rows('cervejas', [
    ['Heineken lata', 1800, undefined, { serviceType: 'Lata' }],
    ['Heineken long neck', 2400, undefined, { serviceType: 'Long neck' }],
    ['Heineken Ultimate long neck', 2500, undefined, { serviceType: 'Long neck' }],
    ['Heineken 600 ml', 3400, undefined, { serviceType: 'Garrafa' }],
    ['Amstel lata', 1600, undefined, { serviceType: 'Lata' }],
    ['Amstel 600 ml', 2900, undefined, { serviceType: 'Garrafa' }],
    ['Eisenbahn lata', 1600, undefined, { serviceType: 'Lata' }],
    ['Eisenbahn long neck', 1800, undefined, { serviceType: 'Long neck' }],
    ['Corona long neck', 2200, undefined, { serviceType: 'Long neck' }],
    ['Spaten lata', 1600, undefined, { serviceType: 'Lata' }],
    ['Spaten long neck', 2000, undefined, { serviceType: 'Long neck' }],
    ['Stella Pure Gold long neck', 2400, undefined, { serviceType: 'Long neck' }],
    ['Stella long neck', 2200, undefined, { serviceType: 'Long neck' }],
    ['Budweiser long neck', 2000, undefined, { serviceType: 'Long neck' }],
    ['Brahma lata', 1600, undefined, { serviceType: 'Lata' }],
  ]),

  ...rows('chopp', [
    ['Chopp Heineken 400 ml', 2700],
    ['Chopp Amstel 400 ml', 2500],
  ], { serviceType: 'Copo' }),

  ...rows('doses', [
    ['Red Label', 3100],
    ['Black Label', 4000],
    ['Gold Label', 5200],
    ['Old Parr', 3600],
    ["Buchanan's", 4200],
    ['Chivas Regal', 4200],
    ["Jack Daniel's", 4000],
    ['Vodka nacional', 2800],
    ['Vodka importada', 3900],
    ['Gin nacional', 2800],
    ['Gin importado', 3900],
    ['Campari', 3100],
    ['Tequila', 3100],
    ['Licor 43', 3600],
    ['Frangelico', 3600],
  ], { serviceType: 'Dose' }),

  ...rows('cachacas', [
    ['Salinas ou Seleta', 2800],
    ['Tradição de Minas, 51 ou Ypióca', 2500],
    ['Germana', 3900],
  ], { serviceType: 'Dose' }),

  ...rows('drinks', [
    ['Caipirinha', 3500],
    ['Caipirosca de vodka nacional', 4500, undefined, { options: 'Sabores: morango, limão, kiwi, abacaxi e maracujá.' }],
    ['Caipirosca de vodka importada', 5500, undefined, { options: 'Sabores: morango, limão, kiwi, abacaxi e maracujá.' }],
    ['Gin nacional', 4000, undefined, { options: 'Sabores: tônica, tropical, melancia, maçã verde, morango e maracujá.' }],
    ['Gin importado', 5500, undefined, { options: 'Sabores: tônica, tropical, melancia, maçã verde, morango e maracujá.' }],
    ['Gin Pitaya', 5500],
    ['Campari com citrus', 4500],
    ['Coquetel sem álcool', 3500, undefined, { tags: ['sem-alcool'] }],
    ['Aperol spritz', 5000],
    ['Clericot', 6000],
    ['Cosmopolitan', 5000],
    ['Sex on the beach', 5000],
    ['Soda italiana', 4000, undefined, { tags: ['sem-alcool'] }],
    ['Lagoa azul', 5000],
    ['Tinto Verano Veneza', 5000],
    ['Carajillo', 5000],
  ]),

  ...rows('vinhos-tintos', [
    ['Arte Marselan & Malbec', 12000, undefined, { options: 'Origem: Brasil.' }],
    ['Naturelle Tinto Suave', 14000, undefined, { options: 'Origem: Brasil.' }],
    ['Chac Chac Malbec', 12000, undefined, { options: 'Origem: Argentina.' }],
    ['Viñas del Tango Malbec', 12000, undefined, { options: 'Origem: Argentina.' }],
    ['Becas Cabernet', 14000, undefined, { options: 'Origem: Chile.' }],
    ['Relatos de Valpa', 11500, undefined, { options: 'Origem: Chile.' }],
    ['Tarapacá Reserva Pinot Noir', 17000, undefined, { options: 'Origem: Chile.' }],
    ['Tarapacá Cosecha Carménère', 13200, undefined, { options: 'Origem: Chile.' }],
    ['Porto 6', 18000, undefined, { options: 'Origem: Portugal.' }],
    ['Alandra Esporão', 14000, undefined, { options: 'Origem: Portugal.' }],
    ['La Baronne Tempranillo', 11500, undefined, { options: 'Origem: Espanha.' }],
    ['Torre Romànica Rosso', 13000, undefined, { options: 'Origem: Itália.' }],
    ['Torre Romànica Primitivo', 14000, undefined, { options: 'Origem: Itália.' }],
    ['Lambrusco Rosso', 13000, undefined, { options: 'Origem: Itália.' }],
    ['Côtes du Rhône Terres Calcaires', 26000, undefined, { options: 'Origem: França.' }],
    ['JP. Chenet Cabernet-Syrah', 18000, undefined, { options: 'Origem: França.' }],
  ], { serviceType: 'Garrafa' }),

  ...rows('vinhos-brancos', [
    ['Arte Chardonnay Moscato', 14000],
    ['Viento del Mar Sauvignon Blanc', 12000],
    ['Gaião Branco', 15000],
  ], { serviceType: 'Garrafa' }),

  ...rows('espumantes', [
    ['Chandon Reserve Brut', 24000],
    ['Rio Sol Brut Rosé', 12000],
  ], { serviceType: 'Garrafa' }),

  ...rows('vinhos-formatos-especiais', [
    ['Alandra Esporão 375 ml', 9500],
    ['Cousiño Macul Cabernet 375 ml', 10000],
    ['Viento del Mar Cabernet 187 ml', 6000],
  ], { serviceType: 'Garrafa pequena' }),

  ...rows('vinho-taca', [
    ['Isla Negra Reserva Cabernet', 5000],
    ['Naturelle Tinto Suave', 5500],
    ['Viento del Mar Branco', 5000],
    ['Gaião Branco', 6000],
  ], { serviceType: 'Taça de 220 ml' }),

  ...rows('espaco-veneza', [
    ['Café da manhã', 7000, 'Das 7h às 9h30. Café, leite, chocolate, sucos, água, sanduíches de frango, salsicha e queijo, mini salgados fritos e assados, pães, torradas com patês, cuscuz, tapioca, caldo de carne com ovos, bolos e frutas.'],
    ['Coffee break', 6500, 'Das 19h30 às 23h30. Café, chocolate, sucos, água, refrigerantes, mini sanduíches de frango e de queijo, mini salgados fritos e assados, torradas com patês, tábuas de frios, bolos e tortas.'],
    ['Jantar Especial', 12000, 'Entradas, acompanhamentos, proteínas, sobremesas e bebidas inclusos.'],
    ['Jantar Premium', 15000, 'Entradas, acompanhamentos, proteínas, sobremesas e bebidas inclusos.'],
    ['Jantar Ouro', 17000, 'Entradas, acompanhamentos, proteínas, sobremesas e bebidas inclusos.'],
    ['Jantar Diamante', 20000, 'Entradas, acompanhamentos, proteínas, sobremesas e bebidas inclusos.'],
  ], { serviceType: 'Pacote para eventos' }),
]

// Fotos das artes "Postagem - VENEZA (Story)" no Canva, ligadas ao item que mostram.
// Os pratos com foto também são os destaques do carrossel.
const PHOTOS: Record<string, string[]> = {
  'executivos--carioca-da-gema': ['carioca-da-gema.jpg'],
  'peixes-e-frutos-do-mar--lagosta-maranhense': ['lagosta.jpg'],
  'peixes-e-frutos-do-mar--salmao-chileno': ['salmao.jpg'],
  'grelhados--picanha-argentina': ['picanha.jpg'],
  'executivos--camarao-veneza': ['camarao-grelhado.jpg'],
  'executivos-leves--camarao-internacional': ['camarao-internacional.jpg'],
  'executivos--brasileirinho': ['brasileirinho.jpg'],
  'executivos-leves--mamma-mia': ['mamma-mia.jpg'],
  'hamburgueres--new-york': ['hamburguer.jpg'],
  'peixes-e-frutos-do-mar--peixe-a-delicia': ['peixe-a-delicia.jpg'],
  'executivos-leves--nature-thanks': ['vegano.jpg'],
  'sanduiches--file-de-frango-veneza': ['sanduiche-frango.jpg', 'sanduiche-frango-2.jpg'],
  'executivos-leves--omelete-simples': ['omelete.jpg'],
  'vinho-taca--isla-negra-reserva-cabernet': ['vinhos.jpg'],
  'drinks--gin-nacional': ['gin.jpg'],
  'cafe--cafe-expresso-curto': ['cafe.jpg'],
}
const FEATURED_WITH_PHOTO = new Set(Object.keys(PHOTOS).slice(0, 12))
for (const item of items) {
  const photos = PHOTOS[item.id]
  if (!photos) continue
  item.photos = photos
  if (FEATURED_WITH_PHOTO.has(item.id) && !item.tags?.includes('destaque')) item.tags = [...(item.tags ?? []), 'destaque']
}
for (const id of Object.keys(PHOTOS)) if (!items.some((i) => i.id === id)) throw new Error(`Foto para item inexistente: ${id}`)

// ---------------------------------------------------------------------------
// Consultas. Componentes usam apenas estas funções, nunca filtram `items` direto.

const categoryById = new Map(categories.map((c) => [c.id, c]))
const itemById = new Map(items.map((i) => [i.id, i]))

export function getSection(id: SectionId): Section {
  return sections.find((s) => s.id === id)!
}

export function getCategory(id: string): Category | undefined {
  return categoryById.get(id)
}

export function getItem(id: string): Item | undefined {
  return itemById.get(id)
}

export function categoriesOf(section: SectionId): Category[] {
  return categories.filter((c) => c.section === section)
}

export function itemsOf(categoryId: string): Item[] {
  return items.filter((i) => i.categoryId === categoryId)
}

export function featuredItems(): Item[] {
  return items.filter((i) => i.tags?.includes('destaque'))
}

/** Vizinhos dentro da mesma categoria, para "anterior" e "próximo". */
export function siblingsOf(item: Item): { previous?: Item; next?: Item; position: number; total: number } {
  const list = itemsOf(item.categoryId)
  const index = list.findIndex((i) => i.id === item.id)
  return { previous: list[index - 1], next: list[index + 1], position: index + 1, total: list.length }
}
