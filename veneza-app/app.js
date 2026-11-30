/* =====================================================================
   1. DADOS DO RESTAURANTE VENEZA GOURMET
   Campo vazio ('') esconde o botão ou a tela que depende dele.
   ===================================================================== */
const CONFIG = {
  nome: 'Veneza Gourmet',
  subtitulo: 'Restaurante',
  slogan: 'O sabor que faz parte da <em>tradição Veneza</em>', // <em> deixa em dourado
  bio: 'Sabor, cuidado e qualidade em cada prato. Uma pausa entre destinos.', // bio do Linktree
  local: 'Dentro do aeroporto',       // da arte "Postagem - VENEZA" no Canva
  cidade: 'São Luís – MA',            // da página do restaurante no iFood
  endereco: '',                       // endereço completo (terminal, piso), se quiser mostrar
  mapaLink: 'https://share.google/fFygHT4OStNsABDZq', // "Localização" no Linktree
  telefone: '', telLink: '',          // ex.: '(98) 3000-0000', '+559830000000'
  // WhatsApp: `waLink` é o link de mensagem do WhatsApp Business (Linktree, "Faça já sua reserva!").
  // Ele abre a conversa, mas não aceita texto pronto; com `waNumero` (55 + DDD + número) o app
  // passa a enviar pedido e reserva já escritos.
  whatsapp: '', waNumero: '',
  waLink: 'https://wa.me/message/O5RG5UGG6PGZD1',
  deliveryProprio: '',                // link do delivery próprio, se houver além do iFood
  ifoodLink: 'https://www.ifood.com.br/delivery/sao-luis-ma/restaurante-veneza-gourmet-tirirical/f3728610-c496-4ba7-975f-8c6750c2628d',
  ifood: 'Peça pelo iFood: pratos, acompanhamentos, sobremesas e bebidas do Veneza na sua casa.',
  selfService: 'R$ 15,90 a cada 100 g',
  instagram: 'https://www.instagram.com/restaurantevenezagourmet',
  site: 'https://restaurantevenezagourmet.my.canva.site/menu-veneza-atualizado', // "Cardápio Veneza" no Linktree
  email: '',
  taxaServico: 0,                     // % (0 para não mostrar)
  aviso: 'Preços e disponibilidade podem mudar sem aviso. Confirme com a equipe.',
  avisoAlcool: 'Proibida a venda de bebidas alcoólicas para menores de 18 anos.',
};

// Horário de funcionamento, de domingo (0) a sábado (6); null = fechado.
// Vazio esconde horários e o aviso "Hoje".
const HORARIOS = [];

// Cardápio completo: gerado de app/data/catalog.ts por scripts/build-veneza-app.mjs.
// `preco` em reais; `destaque: true` entra no carrossel; `fotos`: URLs das fotos reais.
const CATEGORIAS = __CATEGORIAS__;

const SERVICOS = [
  {id:'self-service', titulo:'Self service', sub:CONFIG.selfService, foto:'fotos/self-service.jpg',
   corpo:'Refeição rápida e personalizada, com opções saudáveis e saborosas.', regra:'Preço por peso.'},
  {id:'delivery', titulo:'Delivery', sub:'O Veneza na sua casa',
   corpo:'Peça e receba nossas opções de pratos, acompanhamentos, sobremesas e bebidas.',
   regra:CONFIG.deliveryProprio?'Também entregamos pelo nosso delivery próprio.':'Pedidos de delivery pelo iFood.',
   link:CONFIG.deliveryProprio?{href:CONFIG.deliveryProprio,label:'Pedir no delivery Veneza'}:CONFIG.ifoodLink?{href:CONFIG.ifoodLink,label:'Pedir no iFood'}:null},
  {id:'espaco', titulo:'Espaço Veneza', sub:'Eventos e confraternizações',
   corpo:'Eventos, reuniões privadas e confraternizações: café da manhã, coffee break e jantares.',
   regra:'Consulte a quantidade mínima de convidados.', link:{href:'#/reservar',label:'Ver pacotes'}},
];

/* =====================================================================
   2. CÓDIGO DO APP
   ===================================================================== */
const ITENS = CATEGORIAS.flatMap(c=>c.itens.map(it=>({...it,cat:c.id,catNome:c.nome,hue:[c.hue,(c.hue+25)%360],fotos:it.fotos||[],fotos_lbl:it.fotos_lbl||['O prato'],tags:it.tags||[]})));
// temWa: há algum WhatsApp; waTexto: dá para abrir a conversa com a mensagem já escrita.
const temWa=!!(CONFIG.waNumero||CONFIG.waLink), waTexto=!!CONFIG.waNumero, temTel=!!CONFIG.telLink, temHorario=HORARIOS.length===7;
const $=(s,el=document)=>el.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const brl=v=>v==null?'Consulte':new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(v);
const wa=msg=>waTexto?`https://wa.me/${CONFIG.waNumero}?text=${encodeURIComponent(msg||'Olá! Vim pelo app do '+CONFIG.nome+'.')}`:CONFIG.waLink;
const mapa=()=>CONFIG.mapaLink||`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONFIG.endereco||'Restaurante Veneza Gourmet '+CONFIG.cidade)}`;
const deliveryHref=()=>CONFIG.deliveryProprio||CONFIG.ifoodLink;
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove('show'),2400)}

const ICON={
 food:'<path d="M7 3v8a2 2 0 0 0 2 2v8M11 3v8M7 7h4M17 21V3c-2 0-3 3-3 7h3"/>',
 tag:'<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/>',
 cal:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
 bag:'<path d="M5 8h14l-1.5 12h-11z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
 pin:'<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
 chat:'<path d="M3 21l1.7-5A8.5 8.5 0 1 1 8 19.4z"/>',
 phone:'<path d="M5 4h3l2 5-2.5 1.5a11 11 0 0 0 6 6L15 14l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v5h1"/>',
 left:'<path d="M15 5l-7 7 7 7"/>',right:'<path d="M9 5l7 7-7 7"/>',close:'<path d="M6 6l12 12M18 6 6 18"/>',
 search:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
 ig:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/>',
 globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
 mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
 scale:'<path d="M12 3v18M5 7h14M5 7l-3 6a3 3 0 0 0 6 0zM19 7l-3 6a3 3 0 0 0 6 0z"/>',
 wine:'<path d="M7 3h10l-1 7a4 4 0 0 1-8 0zM12 14v6M8 21h8"/>',
 moto:'<circle cx="6" cy="17" r="3"/><circle cx="18" cy="17" r="3"/><path d="M9 17h6l-3-7h-3M15 7h3l2 7"/>',
 copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
};
const ic=(n,x='')=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${x}>${ICON[n]}</svg>`;

// Ações do topo só aparecem quando o contato existe.
$('#topActions').innerHTML=
  (temTel?`<a class="icon-btn" href="tel:${esc(CONFIG.telLink)}" aria-label="Ligar">${ic('phone')}</a>`:'')+
  (temWa?`<a class="icon-btn" href="${wa()}" target="_blank" rel="noopener" aria-label="Conversar no WhatsApp">${ic('chat')}</a>`:'');

function art(it,i=0,label=true){
  if(it.fotos[i]) return `<div class="art"><img src="${esc(it.fotos[i])}" alt="${esc(it.nome)} — ${esc(it.fotos_lbl[i]||'foto')}" loading="lazy"></div>`;
  const [a,b]=it.hue, px=[20,75,40,85,10][i%5], py=[25,30,70,15,60][i%5];
  const bg=`radial-gradient(60% 50% at ${px}% ${py}%,hsla(${b},70%,55%,.55),transparent 70%),radial-gradient(70% 60% at ${100-px}% ${100-py}%,hsla(${a},80%,40%,.6),transparent 70%),linear-gradient(${[160,200,120][i%3]}deg,hsl(${a},65%,${16+i*3}%),hsl(${b},55%,${9+i*2}%))`;
  return `<div class="art" style="background:${bg}" role="img" aria-label="Foto ilustrativa: ${esc(it.nome)}"><span class="mono" aria-hidden="true">${esc(it.nome[0])}</span>${label?`<span class="lbl">Foto ilustrativa · ${esc(it.fotos_lbl[i]||'')}</span>`:''}</div>`;
}
function hojeIdx(){return new Date().getDay()}
function statusHoje(){if(!temHorario)return '';const h=HORARIOS[hojeIdx()];return h[1]?`Hoje: ${h[1]}`:'Hoje: fechado'}
const catDe=id=>CATEGORIAS.find(c=>c.id===id);

/* ---------- Carrinho / pedido ---------- */
let cart=store.get('veneza_cart',{});
for(const id of Object.keys(cart)) if(!ITENS.some(i=>i.id===id&&!i.semPedido)) delete cart[id];
const qtd=()=>Object.values(cart).reduce((a,b)=>a+b,0);
const subtotal=()=>ITENS.reduce((a,it)=>a+(it.preco||0)*(cart[it.id]||0),0);
function setQty(id,d){cart[id]=Math.max(0,(cart[id]||0)+d);if(!cart[id]){delete cart[id];if(notes[id]){delete notes[id];store.set('veneza_obs',notes)}}store.set('veneza_cart',cart);
  document.querySelectorAll(`[data-q="${id}"]`).forEach(e=>e.textContent=cart[id]||0);renderCartbar();if(d>0)toast('Adicionado ao pedido')}
function qtyCtl(it){
  if(it.semPedido) return `<span class="consult">Sob consulta</span>`;
  return `<div class="qty"><button type="button" data-minus="${it.id}" aria-label="Remover ${esc(it.nome)}">−</button><span data-q="${it.id}" aria-live="polite">${cart[it.id]||0}</span><button type="button" data-plus="${it.id}" aria-label="Adicionar ${esc(it.nome)}">+</button></div>`}
function renderCartbar(){const bar=$('#cartbar'),n=qtd(),show=n>0&&!location.hash.startsWith('#/pedido');
  bar.classList.toggle('show',show);bar.innerHTML=show?`<a class="btn btn-light btn-block" href="#/pedido" style="justify-content:space-between;box-shadow:0 14px 30px rgba(0,0,0,.4)"><span>${n} ${n>1?'itens':'item'} · ver pedido</span><span class="price">${brl(subtotal())}</span></a>`:''}
document.addEventListener('click',e=>{const p=e.target.closest('[data-plus]'),m=e.target.closest('[data-minus]');if(p)setQty(p.dataset.plus,1);if(m)setQty(m.dataset.minus,-1)});

/* ---------- Início com carrossel ---------- */
let carFilter='Destaques';
function quickLinks(){
  const links=[
    temWa&&[wa(),'chat','WhatsApp',1],
    ['#/cardapio','food','Cardápio'],
    ['#/pedido','bag','Meu pedido'],
    [deliveryHref()||'#/servicos#delivery','moto',CONFIG.deliveryProprio?'Delivery':'iFood',!!deliveryHref()],
    ['#/reservar','cal','Reservar'],
    ['#/servicos#self-service','scale','Self service'],
    ['#/cardapio#cat-vinhos-tintos','wine','Vinhos'],
    temTel&&['tel:'+CONFIG.telLink,'phone','Ligar'],
    ['#/chegar','pin','Como chegar'],
    ['#/cardapio#cat-drinks','tag','Drinks'],
  ].filter(Boolean).slice(0,8);
  return links.map(([h,i,t,ext])=>`<a href="${esc(h)}" ${ext?'target="_blank" rel="noopener"':''}><span class="qi">${ic(i)}</span>${esc(t)}</a>`).join('');
}
function viewHome(){
  const st=statusHoje();
  return `<div class="wrap view">
  <section class="hero"><span class="eyebrow">${esc(st||CONFIG.local+' · '+CONFIG.cidade)}</span><h1>${CONFIG.slogan}</h1>
    <p>${esc(CONFIG.bio)}</p></section>
  <section aria-labelledby="carTitle"><h2 id="carTitle" class="sr-only">Pratos</h2>
    <div class="chips" role="group" aria-label="Filtrar" style="margin-top:14px">
      ${['Destaques',...CATEGORIAS.map(c=>c.nome)].map(f=>`<button class="chip" data-cfilter="${esc(f)}" aria-pressed="${f===carFilter}">${esc(f)}</button>`).join('')}</div>
    <div class="carousel-shell"><div class="rail" id="rail" tabindex="0" role="listbox" aria-label="Pratos — use as setas para navegar"></div>
      <div class="rail-arrows"><button type="button" data-step="-1" aria-label="Anterior">${ic('left','width="22" height="22"')}</button><button type="button" data-step="1" aria-label="Próximo">${ic('right','width="22" height="22"')}</button></div></div>
    <div class="rail-hint" style="margin-top:10px"><span id="railCount"></span><span class="rail-progress"><i id="railBar"></i></span><span>deslize</span></div>
    <div class="drawer" id="drawer" aria-live="polite"><div><div id="drawerBody"></div></div></div>
  </section>
  <section class="section" aria-labelledby="qa"><div class="section-head"><h2 id="qa">O que você procura?</h2></div>
    <div class="now-strip" style="margin:0 0 14px"><span class="dot-live ${!temHorario||HORARIOS[hojeIdx()][1]?'':'off'}" aria-hidden="true"></span><span>${esc(st||'Self service: '+CONFIG.selfService)}</span></div>
    <nav class="quick" aria-label="Acesso rápido">${quickLinks()}</nav></section>
  <section class="section"><div class="promo-hero${SERVICOS[0].foto?' promo-photo':''}" ${SERVICOS[0].foto?`style="--foto:url('${SERVICOS[0].foto}')"`:''}><span class="eyebrow" style="color:#ffd9b0">${esc(SERVICOS[0].sub)}</span><h3>${esc(SERVICOS[0].titulo)}</h3><p>${esc(SERVICOS[0].corpo)}</p><a class="btn btn-light" href="#/servicos">Ver serviços</a></div></section>
  </div>`;
}
let railList=[],activeIdx=-1;
function mountCarousel(){
  const rail=$('#rail');if(!rail)return;
  railList=carFilter==='Destaques'?ITENS.filter(i=>i.destaque):ITENS.filter(i=>i.catNome===carFilter);activeIdx=-1;
  rail.innerHTML=railList.map((it,i)=>`<button type="button" class="slide" role="option" aria-selected="false" data-i="${i}" aria-label="${esc(it.nome)}, ${brl(it.preco)}">
    <div class="slide-photo">${art(it,0,false)}<div class="shade"></div>${it.destaque&&carFilter!=='Destaques'?'<span class="slide-badge">Destaque</span>':''}
    <div class="slide-meta"><div class="kicker">${esc(it.catNome)}</div><h3>${esc(it.nome)}</h3><div class="slide-price"><strong class="price">${brl(it.preco)}</strong></div></div></div></button>`).join('');
  rail.scrollLeft=0;let t;rail.onscroll=()=>{clearTimeout(t);t=setTimeout(pickCenter,110)};
  rail.onclick=e=>{const b=e.target.closest('.slide');if(!b)return;const i=+b.dataset.i;if(i===activeIdx)$('#drawer').scrollIntoView({behavior:'smooth',block:'start'});else scrollToIdx(i)};
  rail.onkeydown=e=>{if(e.key==='ArrowRight'){e.preventDefault();scrollToIdx(Math.min(activeIdx+1,railList.length-1))}if(e.key==='ArrowLeft'){e.preventDefault();scrollToIdx(Math.max(activeIdx-1,0))}};
  document.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>scrollToIdx(Math.max(0,Math.min(railList.length-1,activeIdx+ +b.dataset.step))));
  requestAnimationFrame(pickCenter);
}
function scrollToIdx(i){const el=$(`#rail .slide[data-i="${i}"]`);if(el)el.scrollIntoView({behavior:'smooth',inline:'center',block:'nearest'});setTimeout(pickCenter,450)}
function pickCenter(){
  const rail=$('#rail');if(!rail||!railList.length)return;
  const mid=rail.getBoundingClientRect().left+rail.clientWidth/2;let best=0,bd=1e9;
  rail.querySelectorAll('.slide').forEach((el,i)=>{const r=el.getBoundingClientRect(),d=Math.abs(r.left+r.width/2-mid);if(d<bd){bd=d;best=i}});
  if(best===activeIdx)return;activeIdx=best;
  rail.querySelectorAll('.slide').forEach((el,i)=>{el.classList.toggle('is-active',i===best);el.setAttribute('aria-selected',i===best)});
  $('#railCount').textContent=`${best+1} / ${railList.length}`;$('#railBar').style.width=((best+1)/railList.length*100)+'%';
  openDrawer(railList[best]);
}
function openDrawer(it){
  const d=$('#drawer');d.classList.remove('open');
  setTimeout(()=>{const body=$('#drawerBody');body.innerHTML=`<div class="drawer-inner">${fichaHTML(it,'drawer')}</div>`;mountFicha(body,it,'drawer');d.classList.add('open')},140);
}

/* ---------- Ficha do prato: painel do carrossel e folha do cardápio ---------- */
// Sugestões de harmonização: sempre itens reais do cardápio.
const PARES={
  brancos:['vinhos-brancos--viento-del-mar-sauvignon-blanc','vinho-taca--viento-del-mar-branco','espumantes--chandon-reserve-brut'],
  tintos:['vinhos-tintos--chac-chac-malbec','vinhos-tintos--tarapaca-cosecha-carmenere','vinho-taca--isla-negra-reserva-cabernet'],
  italianos:['vinhos-tintos--torre-romanica-rosso','vinhos-tintos--lambrusco-rosso','vinho-taca--naturelle-tinto-suave'],
  aves:['vinho-taca--viento-del-mar-branco','vinho-taca--isla-negra-reserva-cabernet','soft-drinks--limonada-suica'],
  geladas:['chopp--chopp-heineken-400-ml','cervejas--heineken-long-neck','soft-drinks--suco-de-laranja-natural'],
  almoco:['soft-drinks--suco-de-laranja-natural','soft-drinks--limonada-suica','vinho-taca--isla-negra-reserva-cabernet'],
  leves:['soft-drinks--limonada-suica','soft-drinks--suco-de-laranja-natural','vinho-taca--viento-del-mar-branco'],
  petiscos:['entradas--pasteis','entradas--bolinho-de-bacalhau','entradas--fritas'],
  frios:['entradas--tabua-de-frios','entradas--bolinho-de-bacalhau','entradas--isca-de-peixe'],
  entradas:['chopp--chopp-heineken-400-ml','drinks--caipirinha','cervejas--heineken-long-neck'],
};
const MAR=/camar|salm|peix|pescad|lagost|bacalhau/i;
const BEBIDA=new Set(['cervejas','chopp','doses','cachacas','drinks','vinhos-tintos','vinhos-brancos','espumantes','vinhos-formatos-especiais','vinho-taca']);
function combina(it){
  const c=it.cat,mar=MAR.test(it.nome+' '+(it.desc||''));
  const k=['adicionais-executivos','adicionais-hamburguer','espaco-veneza','soft-drinks','cafe'].includes(c)?null
    :c.startsWith('vinho')||c==='espumantes'?'frios'
    :BEBIDA.has(c)?'petiscos'
    :['hamburgueres','sanduiches'].includes(c)?'geladas'
    :c==='executivos-leves'?'leves'
    :c==='entradas'&&!mar?'entradas'
    :mar?'brancos'
    :c==='massas'?'italianos'
    :c==='aves'?'aves'
    :c==='executivos'?'almoco'
    :'tintos';
  return k?PARES[k].map(id=>ITENS.find(i=>i.id===id)).filter(x=>x&&x.id!==it.id):[];
}
let notes=store.get('veneza_obs',{});
// "Escolha 3 acompanhamentos: a, b ou c." vira título + etiquetas; outras notas ficam em texto.
function notaHTML(n){
  const m=n.match(/^([^:.]+):\s*(.+?)\.?$/);
  if(!m)return `<p class="cat-note">${esc(n)}</p>`;
  const lista=m[2].split(/,\s*|\s+ou\s+/).filter(Boolean);
  return `<div class="ficha-opcoes"><p class="ficha-opcoes-t">${esc(m[1])}</p><ul>${lista.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`;
}
function fichaHTML(it,ctx){
  const cat=catDe(it.cat),pares=combina(it),noPedido=cart[it.id]||0;
  const badges=[...(it.destaque?['<span class="badge star">Destaque da casa</span>']:[]),...it.tags.map(t=>`<span class="badge">${esc(t)}</span>`)];
  return `<div class="ficha">
    ${ctx==='sheet'&&it.fotos[0]?`<div class="ficha-foto">${art(it,0)}</div>`:''}
    <span class="eyebrow">${esc(it.catNome)}</span>
    <h3 class="ficha-nome" id="${ctx}-nome">${esc(it.nome)}</h3>
    ${badges.length?`<div class="ficha-badges">${badges.join('')}</div>`:''}
    ${it.fotos.length>1?`<div class="gallery" aria-label="Mais fotos de ${esc(it.nome)}">${it.fotos.slice(1).map((_,n)=>`<figure><div class="ph">${art(it,n+1)}</div><figcaption>${esc(it.fotos_lbl[n+1]||'')}</figcaption></figure>`).join('')}</div>`:''}
    ${it.desc&&!(cat&&cat.nota&&cat.nota.startsWith(it.desc.replace(/\.$/,'')))?`<p class="ficha-desc">${esc(it.desc)}</p>`:''}
    ${cat&&cat.nota?notaHTML(cat.nota):''}
    <p class="ficha-preco price">${brl(it.preco)}</p>
    ${pares.length?`<div class="rule" aria-hidden="true"><span>${BEBIDA.has(it.cat)?'Para acompanhar':'Combina com'}</span></div>
      <h4 class="sr-only">${BEBIDA.has(it.cat)?'Para acompanhar':'Combina com'}</h4>
      <div class="pair">${pares.map(p=>`<div class="pair-card"><small>${esc(p.tags[0]||p.catNome)}</small><b>${esc(p.nome)}</b>
        <div class="row"><span class="price">${brl(p.preco)}</span><button type="button" data-plus="${p.id}" aria-label="Adicionar ${esc(p.nome)} ao pedido">+</button></div></div>`).join('')}</div>`:''}
    ${it.semPedido?`<div class="notice" style="margin-top:18px">${ic('info')}<span>Pacote sob consulta. Fale com a equipe para reservar.</span></div>
      <a class="btn btn-primary btn-block" style="margin-top:12px" href="#/reservar">${ic('cal')}Reservar</a>`
    :`<div class="ficha-obs"><label for="${ctx}-obs">Alguma observação?</label>
      <textarea class="input" id="${ctx}-obs" rows="2" placeholder="Ex.: sem cebola, ponto da carne">${esc(notes[it.id]||'')}</textarea></div>
    <div class="ficha-acao">
      <div class="qty" role="group" aria-label="Quantidade"><button type="button" data-fq="-1" aria-label="Diminuir quantidade">−</button><span data-fqv>1</span><button type="button" data-fq="1" aria-label="Aumentar quantidade">+</button></div>
      <button type="button" class="btn btn-primary" data-fadd><span>Adicionar</span><span class="price" data-ftotal>${brl(it.preco)}</span></button></div>
    <p class="ficha-status" data-fstatus aria-live="polite">${noPedido?`Você já tem ${noPedido} no pedido.`:''}</p>`}
    ${temWa?`<a class="ficha-help" href="${wa('Olá! Tenho uma dúvida sobre '+it.nome+'.')}" target="_blank" rel="noopener">${ic('chat','width="18" height="18"')}Dúvida sobre este item? Fale no WhatsApp</a>`:''}
  </div>`;
}
function mountFicha(root,it,ctx){
  const add=root.querySelector('[data-fadd]');if(!add)return;
  let q=1;const val=root.querySelector('[data-fqv]'),tot=root.querySelector('[data-ftotal]'),st=root.querySelector('[data-fstatus]');
  const upd=()=>{val.textContent=q;tot.textContent=brl(it.preco*q);add.firstElementChild.textContent=q>1?`Adicionar ${q}`:'Adicionar'};
  root.querySelectorAll('[data-fq]').forEach(b=>b.onclick=()=>{q=Math.max(1,Math.min(20,q+ +b.dataset.fq));upd()});
  add.onclick=()=>{
    const obs=root.querySelector(`#${ctx}-obs`).value.trim();
    cart[it.id]=(cart[it.id]||0)+q;store.set('veneza_cart',cart);
    if(obs)notes[it.id]=obs;else delete notes[it.id];store.set('veneza_obs',notes);
    document.querySelectorAll(`[data-q="${it.id}"]`).forEach(e=>e.textContent=cart[it.id]);
    st.textContent=`Adicionado. Você tem ${cart[it.id]} no pedido.`;toast(`${q}× ${it.nome} no pedido`);
    q=1;upd();renderCartbar();
  };
}
let sheetOpener=null;
function openSheet(it,opener){
  closeSheet();sheetOpener=opener||null;
  const bd=document.createElement('div');bd.className='sheet-bd';bd.id='sheetBd';
  bd.innerHTML=`<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-nome"><button type="button" class="sheet-close" aria-label="Fechar">${ic('close','width="20" height="20"')}</button>${fichaHTML(it,'sheet')}</div>`;
  document.body.appendChild(bd);document.body.style.overflow='hidden';
  mountFicha(bd,it,'sheet');
  bd.onclick=e=>{if(e.target===bd)closeSheet()};
  bd.querySelector('.sheet-close').onclick=closeSheet;
  bd.querySelector('.sheet-close').focus();
}
function closeSheet(){const bd=$('#sheetBd');if(!bd)return;bd.remove();document.body.style.overflow='';const o=sheetOpener;sheetOpener=null;if(o&&document.contains(o))o.focus()}
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeSheet()});
document.addEventListener('click',e=>{const f=e.target.closest('[data-ficha]');if(f){const it=ITENS.find(i=>i.id===f.dataset.ficha);it&&openSheet(it,f)}});

/* ---------- Cardápio ---------- */
function viewCardapio(){
  return `<div class="wrap view"><div style="padding-top:22px"><span class="eyebrow">${esc(statusHoje()||ITENS.length+' itens')}</span><h1 style="font-size:34px;margin-top:4px">Cardápio</h1></div>
    <label class="search">${ic('search')}<span class="sr-only">Buscar prato</span><input id="q" type="search" placeholder="Buscar prato, ingrediente ou bebida" autocomplete="off"></label>
    <div class="chips" style="margin-top:12px">${CATEGORIAS.map(c=>`<a class="chip" style="display:inline-flex;align-items:center;text-decoration:none" href="#cat-${c.id}" data-jump>${esc(c.nome)}</a>`).join('')}</div>
    <div id="menuList"></div><p class="note" id="mEmpty" hidden style="margin-top:20px">Nada encontrado. Tente outra palavra, como camarão, frango ou vinho.</p>
    <p class="note" style="margin-top:20px">${esc(CONFIG.aviso)}</p></div>`;
}
function mountCardapio(){
  const norm=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
  const render=()=>{const q=norm($('#q').value||'');let any=false;
    $('#menuList').innerHTML=CATEGORIAS.map(c=>{const its=ITENS.filter(i=>i.cat===c.id&&(!q||norm(i.nome+' '+(i.desc||'')+' '+i.tags.join(' ')+' '+c.nome).includes(q)));if(!its.length)return '';any=true;
      return `<section class="section" id="cat-${c.id}" style="margin-top:24px"><h2 style="font-size:22px">${esc(c.nome)}</h2>
        ${c.nota?`<p class="cat-note">${esc(c.nota)}</p>`:''}${c.alcool?`<p class="note" style="margin:4px 0 0">${esc(CONFIG.avisoAlcool)}</p>`:''}
        ${its.map(it=>`<div class="menu-item"><button type="button" class="mi mi-btn${it.fotos[0]?' has-thumb':''}" data-ficha="${it.id}">${it.fotos[0]?`<img class="mi-thumb" src="${esc(it.fotos[0])}" alt="" loading="lazy">`:''}<span class="mi-txt"><b>${esc(it.nome)}</b><span class="note">${brl(it.preco)}${it.tags.length?' · '+esc(it.tags.join(' · ')):''}${it.desc?' · '+esc(it.desc):''}</span></span></button>${qtyCtl(it)}</div>`).join('')}</section>`}).join('');
    $('#mEmpty').hidden=any};
  $('#q').oninput=render;render();
  document.querySelectorAll('[data-jump]').forEach(a=>a.onclick=e=>{e.preventDefault();const el=document.getElementById(a.getAttribute('href').slice(1));el&&el.scrollIntoView({behavior:'smooth'})});
}

/* ---------- Pedido ---------- */
let tipo=store.get('veneza_tipo','Mesa');
function deliveryInfo(){
  return `<div class="notice" style="margin-top:14px">${ic('info')}<span>${esc(CONFIG.ifood)}</span></div>
    ${CONFIG.deliveryProprio?`<a class="btn btn-primary btn-block" style="margin-top:12px" href="${esc(CONFIG.deliveryProprio)}" target="_blank" rel="noopener">${ic('moto')}Pedir no delivery Veneza</a>`:''}
    ${CONFIG.ifoodLink?`<a class="btn ${CONFIG.deliveryProprio?'btn-ghost':'btn-primary'} btn-block" style="margin-top:12px" href="${esc(CONFIG.ifoodLink)}" target="_blank" rel="noopener">${ic('moto')}Pedir no iFood</a>`:''}`;
}
function viewPedido(){
  const its=ITENS.filter(it=>cart[it.id]);
  if(!its.length)return `<div class="wrap view" style="padding-top:30px;max-width:640px"><h1 style="font-size:30px">Meu pedido</h1><p class="note">Seu pedido está vazio. Toque em + nos pratos para montar o pedido.</p><a class="btn btn-primary" href="#/cardapio">Ver cardápio</a></div>`;
  const sub=subtotal(),taxa=CONFIG.taxaServico?sub*CONFIG.taxaServico/100:0;
  const soIfood=tipo==='Delivery'&&!waTexto;
  return `<div class="wrap view" style="max-width:640px"><div style="padding-top:22px"><h1 style="font-size:30px">Meu pedido</h1></div>
    ${its.map(it=>`<div class="menu-item"><button type="button" class="mi mi-btn" data-ficha="${it.id}"><b>${esc(it.nome)}</b><span class="note">${brl(it.preco*cart[it.id])}${notes[it.id]?' · Obs.: '+esc(notes[it.id]):''}</span></button>${qtyCtl(it)}</div>`).join('')}
    <div class="summary" style="margin-top:14px"><div><span>Subtotal</span><b class="price">${brl(sub)}</b></div>${taxa&&tipo==='Mesa'?`<div><span>Serviço (${CONFIG.taxaServico}%)</span><b class="price">${brl(taxa)}</b></div>`:''}</div>
    <form id="pform"><span class="f" style="display:block;font-weight:600;font-size:14px;margin:18px 0 6px">Como você quer receber?</span>
      <div class="seg" role="group" aria-label="Forma de receber">${['Mesa','Retirada','Delivery'].map(t=>`<button type="button" data-tipo="${t}" aria-pressed="${t===tipo}">${t}</button>`).join('')}</div>
      ${soIfood?deliveryInfo():`<div id="tipoCampos"></div>
      <label class="f" for="pobs">Observações</label><textarea class="input" id="pobs" placeholder="Ex.: sem cebola, ponto da carne"></textarea>
      <div class="err" id="perr" role="alert"></div>
      <button class="btn btn-primary btn-block" style="margin-top:18px">${waTexto?ic('chat')+'Enviar pedido pelo WhatsApp':'Finalizar pedido'}</button>`}</form>
    <div id="presult" tabindex="-1"></div>
    <p class="note" style="text-align:center">${esc(CONFIG.aviso)}</p></div>`;
}
function mountPedido(){
  const f=$('#pform');if(!f)return;
  f.querySelectorAll('[data-tipo]').forEach(b=>b.onclick=()=>{tipo=b.dataset.tipo;store.set('veneza_tipo',tipo);route()});
  if(!$('#tipoCampos'))return;
  $('#tipoCampos').innerHTML=tipo==='Mesa'?`<label class="f" for="mesa">Número da mesa</label><input class="input" id="mesa" inputmode="numeric" placeholder="Ex.: 7">`
    :tipo==='Retirada'?`<label class="f" for="nome">Nome para retirada</label><input class="input" id="nome" autocomplete="given-name">`
    :`<label class="f" for="nome">Nome</label><input class="input" id="nome" autocomplete="name"><label class="f" for="end">Endereço de entrega</label><textarea class="input" id="end" autocomplete="street-address"></textarea>`;
  f.onsubmit=e=>{e.preventDefault();const v=id=>($('#'+id)?.value||'').trim(),err=m=>$('#perr').textContent=m;
    if(tipo==='Mesa'&&!v('mesa'))return err('Informe o número da mesa.');
    if(tipo!=='Mesa'&&!v('nome'))return err('Informe um nome.');
    if(tipo==='Delivery'&&!v('end'))return err('Informe o endereço de entrega.');
    err('');
    const linhas=ITENS.filter(it=>cart[it.id]).map(it=>`${cart[it.id]}x ${it.nome} — ${brl(it.preco*cart[it.id])}${notes[it.id]?'\n   Obs.: '+notes[it.id]:''}`);
    const msg=`Pedido (${tipo}) — ${CONFIG.nome}\n${tipo==='Mesa'?'Mesa: '+v('mesa'):'Nome: '+v('nome')}${tipo==='Delivery'?'\nEndereço: '+v('end'):''}\n\n${linhas.join('\n')}\n\nSubtotal: ${brl(subtotal())}${v('pobs')?'\nObs.: '+v('pobs'):''}`;
    // O link é um <a> comum: abrir janelas por script é bloqueado em vários navegadores embutidos.
    const r=$('#presult');
    r.innerHTML=`<section class="card" style="margin-top:18px" aria-labelledby="pok"><h2 id="pok" style="font-size:22px">Pedido pronto</h2>
      <p class="note" style="margin:6px 0 0">${waTexto?'Toque para enviar pelo WhatsApp do restaurante.':tipo==='Mesa'?'Mostre esta tela ao garçom.':temWa?'Copie o pedido e cole na conversa do WhatsApp, ou mostre esta tela no caixa.':'Mostre esta tela no caixa ao retirar.'}</p>
      <pre class="order" id="porder">${esc(msg)}</pre>
      <div style="display:grid;gap:10px;margin-top:14px">
        ${waTexto?`<a class="btn btn-primary" href="${wa(msg)}" target="_blank" rel="noopener">${ic('chat')}Abrir no WhatsApp</a>`
          :temWa&&tipo!=='Mesa'?`<a class="btn btn-primary" id="pwa" href="${esc(CONFIG.waLink)}" target="_blank" rel="noopener">${ic('chat')}Copiar e abrir o WhatsApp</a>`:''}
        <button type="button" class="btn btn-ghost" id="pcopy">${ic('copy')}Copiar pedido</button>
        <button type="button" class="btn btn-ghost" id="pnovo">Começar novo pedido</button></div></section>`;
    r.focus();r.scrollIntoView({behavior:'smooth',block:'start'});
    // Copia no próprio toque (o navegador só permite assim) e segue o link para o WhatsApp.
    const pwa=$('#pwa');if(pwa)pwa.onclick=()=>{try{navigator.clipboard.writeText(msg).then(()=>toast('Pedido copiado: cole na conversa'),()=>{})}catch(e){}};
    $('#pcopy').onclick=()=>{const sel=()=>{const rg=document.createRange();rg.selectNodeContents($('#porder'));const s=getSelection();s.removeAllRanges();s.addRange(rg);toast('Texto selecionado: copie pelo menu')};
      try{navigator.clipboard.writeText(msg).then(()=>toast('Pedido copiado'),sel)}catch(e){sel()}};
    $('#pnovo').onclick=()=>{cart={};notes={};store.set('veneza_cart',cart);store.set('veneza_obs',notes);route()};
  };
}

/* ---------- Reservar mesa / Espaço Veneza ---------- */
function pacotes(){
  const its=ITENS.filter(i=>i.cat==='espaco-veneza'),cat=catDe('espaco-veneza');
  return `<section class="section" aria-labelledby="pk"><h2 id="pk" style="font-size:24px">Espaço Veneza</h2>
    ${cat&&cat.nota?`<p class="cat-note">${esc(cat.nota)}</p>`:''}
    <div style="display:grid;gap:10px;margin-top:14px">${its.map(it=>`<article class="card"><div class="pkg"><h3 style="font-size:19px">${esc(it.nome)}</h3><b class="price">${brl(it.preco)}</b></div>${it.desc?`<p class="note" style="margin:8px 0 0">${esc(it.desc)}</p>`:''}</article>`).join('')}</div></section>`;
}
function viewReservar(){
  if(!waTexto) return `<div class="wrap view" style="max-width:640px"><div style="padding-top:22px"><span class="eyebrow">Reservas e eventos</span><h1 style="font-size:32px;margin-top:4px">Reservar</h1></div>
    ${temWa?`<p style="color:var(--muted);margin:10px 0 0">Mesas e eventos: chame a nossa equipe no WhatsApp e informe data, horário e número de pessoas.</p>
      <a class="btn btn-primary btn-block" style="margin-top:16px" href="${esc(CONFIG.waLink)}" target="_blank" rel="noopener">${ic('chat')}Reservar pelo WhatsApp</a>
      <div class="notice" style="margin-top:12px">${ic('info')}<span>A reserva só vale após a confirmação da equipe.</span></div>`
    :`<div class="notice" style="margin-top:16px">${ic('info')}<span>Para reservar uma mesa ou um evento, fale com a nossa equipe no restaurante.</span></div>`}
    ${pacotes()}</div>`;
  const today=new Date().toISOString().slice(0,10);
  return `<div class="wrap view" style="max-width:640px"><div style="padding-top:22px"><span class="eyebrow">Sujeito a confirmação</span><h1 style="font-size:32px;margin-top:4px">Reservar mesa</h1></div>
    <form id="rform" novalidate>
      <label class="f" for="data">Data</label><input class="input" type="date" id="data" min="${today}">
      <label class="f" for="hora">Horário</label><input class="input" type="time" id="hora">
      <span class="f" style="display:block;font-weight:600;font-size:14px;margin:16px 0 6px">Pessoas</span>
      <div class="periods" role="group" aria-label="Número de pessoas">${['2','3','4','5','6','7+'].map((p,i)=>`<button type="button" data-p="${p}" aria-pressed="${i===0}">${p}</button>`).join('')}</div>
      <label class="f" for="nome">Nome</label><input class="input" id="nome" autocomplete="name">
      <label class="f" for="tel">WhatsApp</label><input class="input" id="tel" type="tel" inputmode="tel" autocomplete="tel" placeholder="(00) 90000-0000">
      <label class="f" for="obs">Observações (opcional)</label><textarea class="input" id="obs" placeholder="Ex.: aniversário, cadeira para bebê"></textarea>
      <div class="err" id="err" role="alert"></div>
      <button class="btn btn-primary btn-block" style="margin-top:20px">Preparar pedido de reserva</button>
      <div id="rresult"></div>
      <div class="notice" style="margin-top:12px">${ic('info')}<span>A reserva só vale após a confirmação da equipe.</span></div>
    </form>${pacotes()}</div>`;
}
function mountReservar(){
  const f=$('#rform');if(!f)return;let pessoas='2';
  f.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{pessoas=b.dataset.p;f.querySelectorAll('[data-p]').forEach(x=>x.setAttribute('aria-pressed',x===b))});
  f.onsubmit=e=>{e.preventDefault();const v=id=>$('#'+id).value.trim(),err=m=>$('#err').textContent=m;
    if(!v('data')||!v('hora'))return err('Informe a data e o horário.');if(!v('nome'))return err('Informe um nome.');
    if(v('tel').replace(/\D/g,'').length<10)return err('Informe um WhatsApp válido com DDD.');
    err('');
    const msg=`Olá! Gostaria de reservar uma mesa.\nData: ${v('data').split('-').reverse().join('/')} às ${v('hora')}\nPessoas: ${pessoas}\nNome: ${v('nome')}\nWhatsApp: ${v('tel')}${v('obs')?'\nObs.: '+v('obs'):''}`;
    $('#rresult').innerHTML=`<a class="btn btn-light btn-block" style="margin-top:12px" href="${wa(msg)}" target="_blank" rel="noopener">${ic('chat')}Enviar no WhatsApp</a>`;
    $('#rresult a').focus()};
}

/* ---------- Outras telas ---------- */
const viewServicos=()=>`<div class="wrap view"><div style="padding-top:22px"><h1 style="font-size:34px">Serviços</h1></div>
  <div style="display:grid;gap:12px;margin-top:16px">${SERVICOS.map((p,i)=>`<article id="${p.id}" class="${i===0?'promo-hero':'card'}${p.foto?' promo-photo':''}" style="scroll-margin-top:84px;${p.foto?`--foto:url('${p.foto}')`:''}"><span class="eyebrow" ${i===0?'style="color:#ffd9b0"':''}>${esc(p.sub)}</span>
    <h2 style="font-size:24px;margin-top:4px">${esc(p.titulo)}</h2><p style="margin:8px 0;${i?'color:var(--muted)':''}">${esc(p.corpo)}</p><p class="note" style="margin:0;${i===0?'color:#ffd6d9':''}">${esc(p.regra)}</p>
    ${p.link?`<a class="btn ${i===0?'btn-light':'btn-ghost'}" style="margin-top:14px" href="${esc(p.link.href)}" ${p.link.href.startsWith('http')?'target="_blank" rel="noopener"':''}>${esc(p.link.label)}</a>`:''}</article>`).join('')}</div></div>`;
function viewChegar(){
  return `<div class="wrap view" style="max-width:720px"><div style="padding-top:22px"><h1 style="font-size:34px">Como chegar</h1></div>
    <div class="card" style="margin-top:16px;display:flex;gap:12px;align-items:flex-start">${ic('pin','width="24" height="24" style="flex:0 0 24px;color:var(--gold)"')}<div><b>${esc(CONFIG.local)}</b><p class="note" style="margin:4px 0 0">${esc(CONFIG.endereco||CONFIG.cidade)}</p></div></div>
    <div style="display:grid;gap:10px;margin-top:14px"><a class="btn btn-primary" href="${mapa()}" target="_blank" rel="noopener">${ic('pin')}Abrir no Google Maps</a>
      ${temTel||temWa?`<div style="display:grid;grid-template-columns:${temTel&&temWa?'1fr 1fr':'1fr'};gap:10px">${temTel?`<a class="btn btn-ghost" href="tel:${esc(CONFIG.telLink)}">${ic('phone')}Ligar</a>`:''}${temWa?`<a class="btn btn-ghost" href="${wa()}" target="_blank" rel="noopener">${ic('chat')}WhatsApp</a>`:''}</div>`:''}</div></div>`}
function viewMais(){const L=(h,i,t,x)=>`<a href="${esc(h)}" ${x?'target="_blank" rel="noopener"':''}>${ic(i)}${esc(t)}<span class="chev">${ic('right','width="18" height="18"')}</span></a>`;
  return `<div class="wrap view" style="max-width:640px"><div style="padding-top:22px"><h1 style="font-size:34px">Mais</h1></div>
    <div class="list">${L('#/servicos','tag','Serviços: self service, delivery e eventos')}${L('#/chegar','pin','Como chegar')}
      ${CONFIG.deliveryProprio?L(CONFIG.deliveryProprio,'moto','Delivery Veneza',1):''}${CONFIG.ifoodLink?L(CONFIG.ifoodLink,'moto','Pedir no iFood',1):''}
      ${temTel?L('tel:'+CONFIG.telLink,'phone','Ligar: '+CONFIG.telefone):''}${temWa?L(wa(),'chat',CONFIG.whatsapp?'WhatsApp: '+CONFIG.whatsapp:'WhatsApp: reservas e contato',1):''}
      ${CONFIG.instagram?L(CONFIG.instagram,'ig','Instagram',1):''}${CONFIG.site?L(CONFIG.site,'globe','Cardápio no site (Canva)',1):''}${CONFIG.email?L('mailto:'+CONFIG.email,'mail','E-mail: '+CONFIG.email):''}</div>
    ${temHorario?`<section class="section" id="horarios"><h2 style="font-size:22px">Horário de funcionamento</h2>
      <div class="hours">${HORARIOS.map(([d,h],i)=>`<div class="${i===hojeIdx()?'today':''}"><span>${d}${i===hojeIdx()?' (hoje)':''}</span><b>${h||'Fechado'}</b></div>`).join('')}</div></section>`:''}
    <p class="note" style="margin-top:24px">${esc(CONFIG.avisoAlcool)}</p></div>`}

/* ---------- Roteador ---------- */
function route(){
  const raw=location.hash.slice(1)||'/',anchor=raw.split('#')[1],path=raw.split('#')[0].split('?')[0],part=path.split('/').filter(Boolean)[0];
  const V={undefined:[viewHome,()=>{mountCarousel();document.querySelectorAll('[data-cfilter]').forEach(b=>b.onclick=()=>{carFilter=b.dataset.cfilter;document.querySelectorAll('[data-cfilter]').forEach(x=>x.setAttribute('aria-pressed',x===b));$('#drawer').classList.remove('open');mountCarousel()})},'home'],
    cardapio:[viewCardapio,mountCardapio,'cardapio'],pedido:[viewPedido,mountPedido,'pedido'],reservar:[viewReservar,mountReservar,'reservar'],
    servicos:[viewServicos,null,'servicos'],chegar:[viewChegar,null,'mais'],mais:[viewMais,null,'mais']};
  const [v,m,nav]=V[part]||V.mais;$('#app').innerHTML=v();m&&m();
  document.querySelectorAll('[data-nav]').forEach(a=>a.dataset.nav===nav?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  renderCartbar();
  if(anchor){const el=document.getElementById(anchor);el&&setTimeout(()=>el.scrollIntoView({behavior:'smooth'}),50)}else window.scrollTo(0,0);
}
window.addEventListener('hashchange',()=>{closeSheet();route()});
window.addEventListener('resize',()=>{activeIdx=-1;pickCenter()});
route();
