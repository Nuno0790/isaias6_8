'use strict';

/* ===== VERSÕES LIVRES EM PORTUGUÊS ===== */
const API='https://bible.helloao.org/api/';
const VERSOES=[
  {id:'por_onbv',sigla:'ONBV',nome:'Nova Bíblia Viva (2007)',nota:'Linguagem simples, parecida com a da NTLH.'},
  {id:'por_blj',sigla:'BLIVRE',nome:'Bíblia Livre',nota:'Atualizada a partir da Almeida.'},
  {id:'por_blt',sigla:'BLT',nome:'Bíblia Livre para Todos',nota:'Somente o Novo Testamento.'},
  {id:'por_tft',sigla:'TpT',nome:'Tradução para Tradutores',nota:'Texto explicativo, para estudo.'},
  {id:'por_bsl',sigla:'BPM',nome:'Bíblia Portuguesa Mundial',nota:'Rascunho, ainda em revisão pelos autores.'}
];
const versoes=()=>[...VERSOES,...ler('versoesExtra',[])];
const versaoAtual=()=>ler('versao','por_onbv');
const infoVersao=id=>versoes().find(v=>v.id===id)||VERSOES[0];

/* Versões com direitos reservados: abrem no site oficial da YouVersion */
const OFICIAIS=[['NTLH',211],['NVI',129],['NAA',1840],['NVT',1930],['ARA',1608]];

const LIVROS=('GEN Gênesis 50|EXO Êxodo 40|LEV Levítico 27|NUM Números 36|DEU Deuteronômio 34|JOS Josué 24|JDG Juízes 21|RUT Rute 4|1SA 1 Samuel 31|2SA 2 Samuel 24|1KI 1 Reis 22|2KI 2 Reis 25|1CH 1 Crônicas 29|2CH 2 Crônicas 36|EZR Esdras 10|NEH Neemias 13|EST Ester 10|JOB Jó 42|PSA Salmos 150|PRO Provérbios 31|ECC Eclesiastes 12|SNG Cânticos 8|ISA Isaías 66|JER Jeremias 52|LAM Lamentações 5|EZK Ezequiel 48|DAN Daniel 12|HOS Oseias 14|JOL Joel 3|AMO Amós 9|OBA Obadias 1|JON Jonas 4|MIC Miqueias 7|NAM Naum 3|HAB Habacuque 3|ZEP Sofonias 3|HAG Ageu 2|ZEC Zacarias 14|MAL Malaquias 4|'
+'MAT Mateus 28|MRK Marcos 16|LUK Lucas 24|JHN João 21|ACT Atos 28|ROM Romanos 16|1CO 1 Coríntios 16|2CO 2 Coríntios 13|GAL Gálatas 6|EPH Efésios 6|PHP Filipenses 4|COL Colossenses 4|1TH 1 Tessalonicenses 5|2TH 2 Tessalonicenses 3|1TI 1 Timóteo 6|2TI 2 Timóteo 4|TIT Tito 3|PHM Filemom 1|HEB Hebreus 13|JAS Tiago 5|1PE 1 Pedro 5|2PE 2 Pedro 3|1JN 1 João 5|2JN 2 João 1|3JN 3 João 1|JUD Judas 1|REV Apocalipse 22')
  .split('|').map((x,i)=>{const p=x.split(' ');return{id:p[0],nome:p.slice(1,-1).join(' '),caps:Number(p[p.length-1]),nt:i>38}});
const LIVRO=Object.fromEntries(LIVROS.map(l=>[l.id,l]));
const nomeLivro=id=>id==='PSA'?'Salmo':LIVRO[id].nome;

/* ===== PASSAGENS DO VERSÍCULO DO DIA (260) ===== */
const REFS=('ISA.6.8 MAT.28.19-20 MRK.16.15 ACT.1.8 ROM.10.14-15 ROM.1.16 MAT.9.37-38 JHN.20.21 LUK.19.10 2TI.4.2 ACT.4.12 PSA.96.3 ISA.52.7 MAT.5.14 MAT.5.16 2CO.5.17 2CO.5.20 1PE.2.9 1PE.3.15 ACT.20.24 PRO.11.30 DAN.12.3 LUK.4.18 ISA.61.1 MAT.4.19 JHN.4.35 JER.1.7 ROM.10.9 ROM.10.13 '
+'JHN.1.12 JHN.3.16 JHN.3.17 JHN.5.24 JHN.6.35 JHN.7.38 JHN.8.12 JHN.8.32 JHN.8.36 JHN.10.10 JHN.10.11 JHN.11.25 JHN.13.34 JHN.13.35 JHN.14.1 JHN.14.6 JHN.14.27 JHN.15.5 JHN.15.13 JHN.15.16 JHN.16.33 '
+'ACT.3.19 ACT.16.31 ROM.5.8 ROM.6.23 ROM.8.1 ROM.8.28 ROM.8.31 ROM.8.38-39 ROM.12.2 ROM.12.12 ROM.15.13 1CO.1.18 1CO.10.13 1CO.13.13 1CO.15.57 1CO.15.58 1CO.16.13 2CO.4.18 2CO.9.7 2CO.12.9 GAL.2.20 GAL.5.1 GAL.5.22-23 GAL.6.9 EPH.2.8-9 EPH.2.10 EPH.3.20 EPH.4.32 EPH.6.10-11 PHP.1.6 PHP.1.21 PHP.2.10-11 PHP.3.13-14 PHP.4.4 PHP.4.6-7 PHP.4.13 PHP.4.19 COL.1.13-14 COL.3.2 COL.3.23 1TH.5.16-18 2TH.3.3 1TI.2.5 1TI.4.12 2TI.1.7 2TI.2.15 2TI.3.16-17 2TI.4.7 TIT.3.5 HEB.4.12 HEB.4.16 HEB.10.23 HEB.11.1 HEB.11.6 HEB.12.1-2 HEB.13.5 HEB.13.8 JAS.1.5 JAS.1.12 JAS.1.17 JAS.1.22 JAS.4.7 JAS.4.8 JAS.5.16 1PE.5.7 2PE.3.9 1JN.1.9 1JN.3.16 1JN.4.8 1JN.4.10 1JN.4.19 1JN.5.4 1JN.5.14 REV.3.20 REV.12.11 REV.21.4 REV.22.17 '
+'MAT.5.6 MAT.5.8 MAT.5.9 MAT.6.33 MAT.6.34 MAT.7.7 MAT.11.28 MAT.11.29 MAT.16.24 MAT.18.20 MAT.19.26 MAT.22.37-39 MRK.9.23 MRK.10.45 MRK.11.24 LUK.1.37 LUK.6.38 LUK.9.23 LUK.12.32 LUK.15.7 '
+'GEN.1.1 GEN.1.3 GEN.28.15 EXO.14.14 EXO.15.2 EXO.33.14 NUM.6.24-26 DEU.6.5 DEU.31.6 DEU.31.8 JOS.1.8 JOS.1.9 1SA.16.7 2CH.7.14 2CH.15.7 NEH.8.10 JOB.19.25 JOB.42.2 PSA.1.3 PSA.4.8 PSA.8.3-4 PSA.16.8 PSA.16.11 PSA.18.2 PSA.19.1 PSA.19.14 PSA.23.1 PSA.23.4 PSA.24.1 PSA.27.1 PSA.27.14 PSA.28.7 PSA.30.5 PSA.32.8 PSA.34.7 PSA.34.8 PSA.34.18 PSA.37.4 PSA.37.5 PSA.42.1 PSA.46.1 PSA.46.10 PSA.51.10 PSA.55.22 PSA.56.3 PSA.63.1 PSA.90.12 PSA.91.1-2 PSA.91.11 PSA.100.5 PSA.103.12 PSA.107.1 PSA.118.24 PSA.119.11 PSA.119.105 PSA.121.1-2 PSA.121.7-8 PSA.126.5-6 PSA.127.1 PSA.133.1 PSA.136.1 PSA.139.14 PSA.139.23-24 PSA.143.8 PSA.145.18 PSA.147.3 PSA.150.6 '
+'PRO.3.5-6 PRO.4.23 PRO.9.10 PRO.16.3 PRO.16.9 PRO.18.10 PRO.22.6 PRO.24.16 PRO.27.17 ECC.3.1 ISA.9.2 ISA.9.6 ISA.12.2 ISA.26.3 ISA.40.8 ISA.40.31 ISA.41.10 ISA.41.13 ISA.43.1 ISA.43.2 ISA.43.18-19 ISA.53.5 ISA.54.10 ISA.55.6 ISA.55.8-9 ISA.55.11 ISA.60.1 JER.17.7-8 JER.29.11 JER.29.13 JER.31.3 JER.33.3 LAM.3.22-23 EZK.36.26 HOS.6.3 JOL.2.28 MIC.6.8 MIC.7.7 MIC.7.8 NAM.1.7 HAB.3.17-18 HAB.3.19 ZEP.3.17 HAG.2.9 ZEC.4.6 MAL.4.2').split(' ');
const refDoDia=()=>REFS[Math.floor(data(hoje()).getTime()/864e5)*89%REFS.length];
const nomeRef=ref=>{const[l,c,v]=ref.split('.');return nomeLivro(l)+' '+c+':'+v};

/* ===== BANCO NO APARELHO (funciona sem internet) ===== */
const banco={
  abrir(){
    if(!this.db)this.db=new Promise((ok,erro)=>{
      const r=indexedDB.open('isaias68',1);
      r.onupgradeneeded=()=>{r.result.createObjectStore('versoes');r.result.createObjectStore('livros')};
      r.onsuccess=()=>ok(r.result);r.onerror=()=>erro(r.error);
    });
    return this.db;
  },
  async pedir(loja,metodo,...arg){
    const db=await this.abrir();
    return new Promise((ok,erro)=>{const q=db.transaction(loja).objectStore(loja)[metodo](...arg);q.onsuccess=()=>ok(q.result);q.onerror=()=>erro(q.error)});
  }
};
const memoLivro=new Map();
const linhaBiblia=c=>c.type==='verse'?[c.number,c.text.replace(/\s*\n\s*/g,' ').trim()]:(c.type==='heading'||c.type==='hebrew_subtitle')?[0,c.text]:null;

async function baixarVersao(id,andamento){
  const r=await fetch(API+id+'/complete.simple.json');
  if(!r.ok)throw new Error('A versão não respondeu.');
  let json;
  if(r.body&&r.body.getReader){
    const leitor=r.body.getReader(),partes=[];let total=0;
    for(;;){const{done,value}=await leitor.read();if(done)break;partes.push(value);total+=value.length;andamento(total)}
    json=JSON.parse(await new Blob(partes).text());
  }else json=await r.json();
  const db=await banco.abrir(),livros={};
  await new Promise((ok,erro)=>{
    const t=db.transaction(['livros','versoes'],'readwrite'),L=t.objectStore('livros');
    for(const b of json.books){
      const caps=[];
      for(const c of b.chapters)caps[c.chapter.number-1]=c.chapter.content.map(linhaBiblia).filter(Boolean);
      L.put(caps,id+'|'+b.id);livros[b.id]=caps.length;
    }
    t.objectStore('versoes').put({id,livros,em:hoje()},id);
    t.oncomplete=()=>ok();t.onerror=()=>erro(t.error);t.onabort=()=>erro(t.error||new Error('Sem espaço no aparelho.'));
  });
  memoLivro.clear();
  if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
}
async function apagarVersao(id){
  const db=await banco.abrir();
  await new Promise((ok,erro)=>{
    const t=db.transaction(['versoes','livros'],'readwrite');
    t.objectStore('versoes').delete(id);t.objectStore('livros').delete(IDBKeyRange.bound(id+'|',id+'|~'));
    t.oncomplete=()=>ok();t.onerror=()=>erro(t.error);
  });
  memoLivro.clear();
}
async function livroSalvo(v,l){
  const k=v+'|'+l;
  if(!memoLivro.has(k)){
    const b=await banco.pedir('livros','get',k).catch(()=>null);
    if(!b)return null;
    memoLivro.set(k,b);
  }
  return memoLivro.get(k);
}
async function capitulo(v,l,c){
  const b=await livroSalvo(v,l);
  if(b)return b[c-1]||[];
  const r=await fetch(API+v+'/'+l+'/'+c+'.simple.json');
  if(!r.ok)throw new Error('Capítulo não encontrado.');
  return(await r.json()).chapter.content.map(linhaBiblia).filter(Boolean);
}
async function passagem(ref,ver){
  const[l,c,v]=ref.split('.'),[a,b=a]=v.split('-').map(Number);
  let t=(await capitulo(ver,l,Number(c))).filter(x=>x[0]>=a&&x[0]<=b).map(x=>x[1]).join(' ');
  if(l==='PSA'&&a===1)t=t.replace(/^(?:(?:Um |Uma )?(?:Salmo|Cântico|Poema|Oração|Canção|Hino)[^.]{0,80}\.\s+)+/,'');
  if(!t)throw new Error('Passagem vazia.');
  return t;
}
async function textoDaRef(ref){
  const ordem=[...new Set([versaoAtual(),'por_onbv','por_blj'])];
  for(const v of ordem){try{return{ref:nomeRef(ref),texto:await passagem(ref,v),sigla:infoVersao(v).sigla}}catch(e){/* tenta a próxima */}}
  return{ref:'Isaías 6:8',texto:'Depois disto ouvi a voz do Senhor, que dizia: A quem enviarei, e quem há de ir por nós? Então disse eu: Eis-me aqui, envia-me a mim.',sigla:'Almeida'};
}
/* Quem instala o app recebe a Bíblia para uso sem internet */
async function garantirOffline(){
  if(!instalado()||!navigator.onLine||ler('autoBiblia',false))return;
  if(navigator.connection&&navigator.connection.saveData)return;
  if(!await banco.pedir('versoes','get','por_onbv')){
    await baixarVersao('por_onbv',()=>{});
    aviso('Bíblia salva no aparelho. Já abre sem internet.');
  }
  gravar('autoBiblia',true);
}

/* ===== TELA DE LEITURA ===== */
let leitura={l:'JHN',c:1,v:0},linhasAbertas=[];
const marcados=new Set();
function telaBiblia(){
  const L=LIVRO[leitura.l],v=versaoAtual();
  const grupo=(t,nt)=>`<optgroup label="${t}">${LIVROS.filter(x=>x.nt===nt).map(x=>`<option value="${x.id}"${x.id===L.id?' selected':''}>${x.nome}</option>`).join('')}</optgroup>`;
  return `<section class="papel larga">
  <form class="busca" data-form="buscar"><input name="q" type="search" placeholder="Palavra ou João 3:16" aria-label="Buscar na Bíblia"><button class="bt cheio">Buscar</button></form>
  <div class="onde">
    <select data-muda="versao" aria-label="Versão">${versoes().map(x=>`<option value="${esc(x.id)}"${x.id===v?' selected':''}>${esc(x.nome)}</option>`).join('')}</select>
    <select data-muda="livro" aria-label="Livro">${grupo('Antigo Testamento',false)}${grupo('Novo Testamento',true)}</select>
    <select data-muda="capitulo" aria-label="Capítulo">${Array.from({length:L.caps},(_,i)=>`<option${i+1===leitura.c?' selected':''}>${i+1}</option>`).join('')}</select>
  </div>
  <h1>${nomeLivro(L.id)} ${leitura.c}</h1>
  <p class="nota">Toque em um ou mais versículos para enviar.</p>
  <div id="texto" class="leitura"><p>Abrindo o capítulo…</p></div>
  <div class="botoes"><button class="bt" data-acao="capVizinho" data-n="-1">Capítulo anterior</button><button class="bt" data-acao="capVizinho" data-n="1">Próximo capítulo</button></div>
  <h3>Este capítulo em outras versões</h3><p>Abrem no site oficial da Bíblia YouVersion.</p>
  <div class="botoes">${OFICIAIS.map(([s,n])=>`<a class="bt mini" target="_blank" rel="noopener" href="https://www.bible.com/pt/bible/${n}/${L.id}.${leitura.c}.${s}">${s}</a>`).join('')}</div>
  <h3>Sem internet</h3><div class="botoes"><button class="bt" data-acao="versoes">Baixar ou atualizar Bíblias</button></div>
  </section>
  <div id="selecao" class="selecao" hidden><b id="selRef"></b><div class="botoes"><button class="bt cheio mini" data-acao="arteTrecho">Enviar arte</button><button class="bt mini" data-acao="textoTrecho">Enviar texto</button><button class="bt mini" data-acao="copiarTrecho">Copiar</button><button class="bt mini" data-acao="limparTrecho">Limpar</button></div></div>`;
}
async function montarCapitulo(){
  const{l,c}=leitura;marcados.clear();mostrarSelecao();
  let html;
  try{
    linhasAbertas=await capitulo(versaoAtual(),l,c);
    html=linhasAbertas.map(([n,t])=>n?`<p class="vs" data-acao="marcar" data-v="${n}" role="button" tabindex="0" aria-pressed="false"><sup>${n}</sup> ${esc(t)}</p>`:`<h3>${esc(t)}</h3>`).join('')||'<p>Este capítulo não existe nesta versão.</p>';
  }catch(e){
    linhasAbertas=[];
    html=infoVersao(versaoAtual()).id==='por_blt'&&!LIVRO[l].nt?'<p>Esta versão tem somente o Novo Testamento. Escolha outra versão acima.</p>':'<p>Não foi possível abrir este capítulo. Conecte à internet ou baixe esta versão para ler sem conexão.</p>';
  }
  const alvo=$('#texto');
  if(!alvo||leitura.l!==l||leitura.c!==c)return;
  alvo.innerHTML=html;
  if(leitura.v){
    const el=$('.vs[data-v="'+leitura.v+'"]');leitura.v=0;
    if(el){marcar(el);el.scrollIntoView({block:'center'})}
  }
}
function marcar(el){
  const n=Number(el.dataset.v),liga=!marcados.has(n);
  if(liga)marcados.add(n);else marcados.delete(n);
  el.setAttribute('aria-pressed',String(liga));mostrarSelecao();
}
function trecho(){
  const ns=[...marcados].sort((a,b)=>a-b),grupos=[];
  for(const n of ns){const u=grupos[grupos.length-1];if(u&&n===u[1]+1)u[1]=n;else grupos.push([n,n])}
  return{
    ref:nomeLivro(leitura.l)+' '+leitura.c+':'+grupos.map(([a,b])=>a===b?a:a+'-'+b).join(','),
    texto:linhasAbertas.filter(x=>marcados.has(x[0])).map(x=>x[1]).join(' '),
    sigla:infoVersao(versaoAtual()).sigla
  };
}
function mostrarSelecao(){
  const s=$('#selecao');if(!s)return;
  s.hidden=!marcados.size;
  if(marcados.size)$('#selRef').textContent=trecho().ref;
}
function irPara(r){
  leitura={l:r.l,c:r.c,v:r.v||0};gravar('leitura',{l:r.l,c:r.c,v:0});fechar();
  if(rota()==='biblia')desenhar();else location.hash='biblia';
}

/* ===== ENVIO DE VERSÍCULOS ===== */
const textoVerso=v=>`“${v.texto}”\n\n*${v.ref}* (${v.sigla})\n\nProjeto Isaías 6:8`;
const abrirVerso=v=>v.texto.length>1500?aviso('Escolha menos versículos para caber na arte.'):abrirEstudio({titulo:v.ref,arquivo:'versiculo',texto:textoVerso(v),pintar:(cv,n)=>arteVersiculo(cv,v,n)});

/* ===== BUSCA ===== */
const ATALHOS={gn:'GEN',ex:'EXO',js:'JOS',sl:'PSA',pv:'PRO',ec:'ECC',is:'ISA',jr:'JER',ez:'EZK',dn:'DAN',mt:'MAT',mc:'MRK',lc:'LUK',jo:'JHN',at:'ACT',rm:'ROM','1co':'1CO','2co':'2CO',gl:'GAL',ef:'EPH',fp:'PHP',cl:'COL','1ts':'1TH','2ts':'2TH','1tm':'1TI','2tm':'2TI',hb:'HEB',tg:'JAS','1pe':'1PE','2pe':'2PE','1jo':'1JN',ap:'REV'};
function lerReferencia(q){
  const m=semAcento(q).trim().match(/^(\d?\s*[a-z][a-z ]*?)\.?\s*(\d+)(?:\s*[:.,]\s*(\d+))?$/);
  if(!m)return null;
  const alvo=m[1].replace(/\s+/g,''),limpo=x=>semAcento(x.nome).replace(/\s+/g,'');
  const L=LIVRO[ATALHOS[alvo]]||LIVROS.find(x=>limpo(x)===alvo)||LIVROS.find(x=>limpo(x).startsWith(alvo));
  const c=Number(m[2]);
  return L&&c>=1&&c<=L.caps?{l:L.id,c,v:Number(m[3])||0}:null;
}
async function buscarBiblia(q){
  const r=lerReferencia(q);
  if(r)return irPara(r);
  if(q.length<3)return aviso('Escreva pelo menos 3 letras.');
  const v=versaoAtual(),salva=await banco.pedir('versoes','get',v).catch(()=>null);
  if(!salva)return modal('Buscar na Bíblia',`<p>A busca funciona na versão baixada no aparelho. Baixe a ${esc(infoVersao(v).nome)} e busque de novo.</p><div class="botoes"><button class="bt cheio" data-acao="baixarVersao" data-id="${esc(v)}">Baixar agora</button></div>`);
  const alvo=semAcento(q),achados=[];
  for(const L of LIVROS){
    if(achados.length>=60)break;
    const caps=await livroSalvo(v,L.id);if(!caps)continue;
    caps.forEach((c,i)=>(c||[]).forEach(([n,t])=>{if(n&&achados.length<60&&semAcento(t).includes(alvo))achados.push({l:L.id,c:i+1,v:n,t})}));
  }
  modal('Resultados',achados.length?`<ul class="linhas">${achados.map(a=>`<li><button class="achado" data-acao="irPara" data-l="${a.l}" data-c="${a.c}" data-v="${a.v}"><b>${nomeLivro(a.l)} ${a.c}:${a.v}</b>${esc(a.t)}</button></li>`).join('')}</ul>`:`<p>Nada encontrado para “${esc(q)}”.</p>`);
}

/* ===== BAIXAR E ATUALIZAR ===== */
async function abrirVersoes(){
  const salvas=await banco.pedir('versoes','getAll').catch(()=>[]);
  modal('Bíblias no aparelho',`<p>Baixe uma vez com internet. Depois a versão abre sem conexão.</p>
  <ul class="linhas" style="margin-top:16px">${versoes().map(v=>{
    const b=salvas.find(x=>x.id===v.id);
    return`<li><div class="corpo"><b>${esc(v.nome)}</b><small>${esc(v.nota)}${b?' Baixada em '+dm(b.em)+'.':''}</small><div class="botoes"><button class="bt mini${b?'':' cheio'}" data-acao="baixarVersao" data-id="${esc(v.id)}">${b?'Atualizar':'Baixar'}</button>${b?`<button class="bt mini" data-acao="apagarVersao" data-id="${esc(v.id)}">Apagar</button>`:''}</div></div></li>`;
  }).join('')}</ul>
  <div class="botoes"><button class="bt" data-acao="procurarVersoes">Procurar versões novas</button></div>
  <h3>NTLH, NVI, NAA, NVT e ARA</h3><p>Pertencem a editoras e não podem ser copiadas para dentro do app sem autorização. Na leitura de cada capítulo há um botão que abre todas no site oficial.</p>`);
}
async function procurarVersoes(){
  aviso('Consultando a lista de Bíblias livres…');
  const r=await fetch(API+'available_translations.json');
  if(!r.ok)throw new Error('A lista não respondeu. Tente mais tarde.');
  const lista=(await r.json()).translations,tem=new Set(VERSOES.map(v=>v.id));
  const novas=lista.filter(t=>t.language==='por'&&!tem.has(t.id)).map(t=>({id:t.id,sigla:t.shortName||t.id,nome:t.name,nota:t.numberOfBooks<66?t.numberOfBooks+' livros.':'Bíblia completa.'}));
  gravar('versoesExtra',novas);
  await abrirVersoes();
  aviso(novas.length?'Versões novas na lista: '+novas.length+'.':'Nenhuma versão nova por enquanto.');
}
