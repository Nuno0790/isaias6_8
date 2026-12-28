'use strict';
const APP_VERSAO='3';

/* ===== 1. DADOS DA PLANILHA "ESCALA ISAÍAS 6" =====
   Depois da primeira publicação pelo app, passa a valer o arquivo dados.json. */
const DADOS_INICIAIS={
  atualizadoEm:'2026-12-28T11:42:00.000Z',
  membros:[
    {id:'bruno',nome:'Bruno',nasc:'07-28',foto:'',obs:''},
    {id:'fernando-guizado',nome:'Fernando Guizado',nasc:'11-30',foto:'',obs:'Ausente por conta dos estudos'},
    {id:'flavio',nome:'Flavio',nasc:'04-06',foto:'',obs:''},
    {id:'grazi',nome:'Grazi',nasc:'10-16',foto:'',obs:'Licença-maternidade'},
    {id:'josimar-1',nome:'Josimar 1',nasc:'10-15',foto:'',obs:''},
    {id:'josimar-2',nome:'Josimar 2',nasc:'05-05',foto:'',obs:''},
    {id:'ju-brito',nome:'Ju Brito',nasc:'05-09',foto:'',obs:'Apenas não ministra'},
    {id:'kheverson',nome:'Kheverson',nasc:'01-23',foto:'',obs:''},
    {id:'luciano',nome:'Luciano',nasc:'05-07',foto:'',obs:''},
    {id:'mika',nome:'Mika',nasc:'02-17',foto:'',obs:''},
    {id:'simone',nome:'Simone',nasc:'06-15',foto:'',obs:'Apenas não ministra'},
    {id:'yuri',nome:'Yuri',nasc:'05-04',foto:'',obs:'Licença-paternidade'}
  ],
  antigos:{},
  lideranca:[{frente:'Geral',id:'bruno'},{frente:'Louvor',id:'kheverson'},{frente:'Intercessão',id:'flavio'},{frente:'Backup',id:'yuri'},{frente:'Palavra',id:''}],
  rodizios:[{
    inicio:'2027-02-05',
    ministradores:['bruno','kheverson','flavio','josimar-1','luciano','josimar-2','mika'],
    intercessores:['simone','ju-brito','luciano','josimar-2','mika','bruno','kheverson','flavio','josimar-1']
  }],
  trocas:{},
  eventos:[
    {id:'lideranca-jan27',data:'2027-01-22',hora:'',titulo:'Reunião de liderança',local:'',obs:''},
    {id:'geral-jan27',data:'2027-01-29',hora:'',titulo:'Reunião geral',local:'',obs:''}
  ],
  msgNiver:'🎉 Hoje é aniversário de {nome}!\n\nA família do Projeto Isaías 6:8 agradece a Deus pela sua vida e pelo seu chamado.\n\n“O Senhor te abençoe e te guarde” (Números 6:24).\n\nFeliz aniversário!'
};
const ZAP='5511939527177',PIX='+5511939527177',TELEFONE='+55 11 93952-7177';

/* ===== 2. FERRAMENTAS ===== */
const $=(s,e=document)=>e.querySelector(s);
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const clone=o=>JSON.parse(JSON.stringify(o));
const semAcento=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const maiuscula=t=>t.charAt(0).toUpperCase()+t.slice(1);
const dois=n=>String(n).padStart(2,'0');
const ler=(k,p)=>{try{const v=localStorage.getItem('i68.'+k);return v===null?p:JSON.parse(v)}catch(e){return p}};
const gravar=(k,v)=>{try{if(v==null)localStorage.removeItem('i68.'+k);else localStorage.setItem('i68.'+k,JSON.stringify(v))}catch(e){aviso('O aparelho está sem espaço para salvar.')}};
const abrirZap=(t,n='')=>window.open('https://wa.me/'+n+'?text='+encodeURIComponent(t),'_blank');
function baixar(blob,arquivo){
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=arquivo;
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
}
async function copiar(t,msg){
  try{await navigator.clipboard.writeText(t)}
  catch(e){const a=document.createElement('textarea');a.value=t;($('#dlg').open?$('#dlg'):document.body).append(a);a.select();document.execCommand('copy');a.remove()}
  aviso(msg);
}
let relogio;
function aviso(t){
  const velho=$('#aviso');if(velho)velho.remove();
  const n=document.createElement('div');n.id='aviso';n.setAttribute('role','status');n.textContent=t;
  ($('#dlg').open?$('#dlg'):document.body).append(n);
  clearTimeout(relogio);relogio=setTimeout(()=>n.remove(),5000);
}
function modal(titulo,html){
  const d=$('#dlg'),mesmo=d.open&&$('#dlgTitulo').textContent===titulo;
  $('#dlgTitulo').textContent=titulo;$('#dlgCorpo').innerHTML=html;
  if(!d.open)d.showModal();
  if(!mesmo)d.scrollTop=0;
}
const fechar=()=>{if($('#dlg').open)$('#dlg').close()};

/* ===== 3. DATAS ===== */
const MESES=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const DIAS=['domingo','segunda-feira','terça-feira','quarta-feira','quinta-feira','sexta-feira','sábado'];
const iso=d=>d.getFullYear()+'-'+dois(d.getMonth()+1)+'-'+dois(d.getDate());
const data=s=>{const[a,m,d]=s.split('-').map(Number);return new Date(a,m-1,d,12)};
const hoje=()=>iso(new Date());
const somaDias=(s,n)=>{const d=data(s);d.setDate(d.getDate()+n);return iso(d)};
const proximaSexta=s=>somaDias(s,(12-data(s).getDay())%7);
const diasAte=(a,b)=>Math.round((data(b)-data(a))/864e5);
const dm=s=>s.slice(8)+'/'+s.slice(5,7);
const diaMes=(d,m)=>(d===1?'1º':d)+' de '+MESES[m];
const porExtenso=s=>{const d=data(s);return DIAS[d.getDay()]+', '+diaMes(d.getDate(),d.getMonth())};
const diaNiver=n=>{const[m,d]=n.split('-').map(Number);return diaMes(d,m-1)};
const proximoNiver=n=>{const h=hoje(),a=Number(h.slice(0,4)),d=iso(data(a+'-'+n));return d<h?iso(data((a+1)+'-'+n)):d};

/* ===== 4. ESCALA =====
   Cada sexta que a liderança monta fica gravada em "trocas", com as quatro pessoas na mesma data.
   O rodízio só preenche as sextas que ninguém montou. */
let publicado=ler('publicado',null),rascunho=ler('rascunho',null);
if(!publicado||publicado.atualizadoEm<DADOS_INICIAIS.atualizadoEm)publicado=DADOS_INICIAIS;
let D=rascunho||publicado;
const lider=()=>!!GH.cfg().token;
const membro=id=>D.membros.find(m=>m.id===id);
const nome=id=>{const m=membro(id);return m?m.nome:(id&&(D.antigos||{})[id])||'a definir'};
const rodizios=(d=D)=>[...d.rodizios].sort((a,b)=>a.inicio<b.inicio?-1:1);
const rodizioEm=(s,d=D)=>rodizios(d).filter(r=>r.inicio<=s).pop()||null;
const ultimoRodizio=(d=D)=>rodizios(d).pop()||{ministradores:[],intercessores:[]};
const semanas=(a,b)=>Math.round((data(b)-data(a))/6048e5);
const memo=new Map();
function semanasDe(r,ate){
  const k=JSON.stringify(r);
  if(!memo.has(k))memo.set(k,{lista:[],ultima:{}});
  const c=memo.get(k),M=r.ministradores,N=r.intercessores,vez=x=>x in c.ultima?c.ultima[x]:-1;
  while(c.lista.length<=ate){
    const t=c.lista.length,m=M[t%M.length]||'',mc=M.length>1?M[(t+1)%M.length]:'';
    /* intercede quem está há mais tempo sem interceder e não ministra nem cobre no mesmo dia */
    const livres=N.filter(x=>x!==m&&x!==mc).sort((a,b)=>vez(a)-vez(b)||N.indexOf(a)-N.indexOf(b));
    if(livres[0])c.ultima[livres[0]]=t;
    c.lista.push({m,mc,i:livres[0]||'',ic:livres[1]||''});
  }
  return c.lista;
}
const PAPEIS=['m','mc','i','ic'],VAZIA={m:'',mc:'',i:'',ic:''};
const automatico=()=>D.automatico!==false;
function sugestao(s){
  const r=rodizioEm(s);if(!r)return null;
  const n=semanas(r.inicio,s);return semanasDe(r,n)[n];
}
function escala(s){
  const t=D.trocas[s],g=sugestao(s);
  if(!t&&!g)return null;
  return{...VAZIA,...(automatico()?g:null),...t};
}
/* completa os espaços vazios com o rodízio, sem repetir ninguém na mesma sexta */
function completar(s,e){
  const g=sugestao(s),r=ultimoRodizio(),l={...VAZIA},usados=new Set(PAPEIS.map(k=>e[k]).filter(Boolean));
  for(const k of PAPEIS){
    l[k]=e[k]||'';
    if(l[k]||!g)continue;
    l[k]=[g[k],...(k[0]==='m'?r.ministradores:r.intercessores)].find(x=>x&&!usados.has(x))||'';
    if(l[k])usados.add(l[k]);
  }
  return l;
}
function salvarLinhas(linhas,redesenhar){
  mudar(d=>{
    for(const[s,l]of Object.entries(linhas)){
      const{local,cancelado}=d.trocas[s]||{},t={m:l.m,mc:l.mc,i:l.i,ic:l.ic};
      if(local)t.local=local;
      if(cancelado)t.cancelado=true;
      if(!rodizioEm(s)&&!local&&!cancelado&&PAPEIS.every(k=>!t[k]))delete d.trocas[s];
      else d.trocas[s]=t;
    }
  },redesenhar);
}
function sextasDoMes(a,m){
  const r=[];let s=proximaSexta(iso(new Date(a,m,1,12)));
  while(data(s).getMonth()===m){r.push(s);s=somaDias(s,7)}
  return r;
}
function proximaEscalada(h){
  let s=proximaSexta(h);
  for(let k=0;k<80;k++,s=somaDias(s,7)){const e=escala(s);if(e&&!e.cancelado)return s}
  return'';
}
function minhasDatas(id,n){
  const r=[];let s=proximaSexta(hoje());
  for(let k=0;k<60&&r.length<n;k++,s=somaDias(s,7)){
    const e=escala(s);if(!e||e.cancelado)continue;
    const papel=e.m===id?'Ministração':e.i===id?'Intercessão':e.mc===id?'Cobertura da ministração':e.ic===id?'Cobertura da intercessão':'';
    if(papel)r.push({s,papel});
  }
  return r;
}
/* listas na ordem em que estariam em uma data, para continuar sem pular a vez de ninguém */
function listasEm(s,d=D){
  const r=rodizioEm(s,d);
  if(!r){const p=rodizios(d)[0];return p?clone(p):{ministradores:[],intercessores:[]}}
  const n=semanas(r.inicio,s),M=r.ministradores,k=M.length?n%M.length:0;
  const feitas=n?semanasDe(r,n-1).slice(0,n).map(x=>x.i):[],vez=x=>feitas.lastIndexOf(x),N=r.intercessores;
  return{ministradores:[...M.slice(k),...M.slice(0,k)],intercessores:[...N].sort((a,b)=>vez(a)-vez(b)||N.indexOf(a)-N.indexOf(b))};
}
function gravarRodizio(d,s,ministradores,intercessores){
  d.rodizios=d.rodizios.filter(r=>r.inicio<s);
  d.rodizios.push({inicio:s,ministradores,intercessores});
}
const desdePadrao=()=>{const s=proximaSexta(hoje()),p=rodizios()[0];return p&&p.inicio>s?p.inicio:s};

const porData=(a,b)=>a.data+(a.hora||'')<b.data+(b.hora||'')?-1:1;
const eventosDoMes=(a,m)=>D.eventos.filter(e=>e.data.startsWith(a+'-'+dois(m+1))).sort(porData);
const proximosEventos=()=>D.eventos.filter(e=>e.data>=hoje()).sort(porData);

/* ===== 5. TEXTOS PARA O WHATSAPP ===== */
const horaTxt=h=>h?', às '+h.replace(':','h'):'';
const quemTxt=e=>e.cancelado?'Não haverá evangelismo nesta sexta.':`Ministração: ${nome(e.m)} (cobertura: ${nome(e.mc)})\nIntercessão: ${nome(e.i)} (cobertura: ${nome(e.ic)})`;
const textoSexta=s=>{const e=escala(s);return`*Evangelismo, ${porExtenso(s)}*\n${quemTxt(e)}${e.local?'\nLocal: '+e.local:''}`};
const textoEvento=e=>`*${e.titulo}*\n${maiuscula(porExtenso(e.data))}${horaTxt(e.hora)}${e.local?'\nLocal: '+e.local:''}${e.obs?'\n'+e.obs:''}`;
function textoMes(a,m){
  const sx=sextasDoMes(a,m).filter(s=>escala(s)),ev=eventosDoMes(a,m);
  return`*Isaías 6:8, ${MESES[m]} de ${a}*`+(sx.length?'\n\n'+sx.map(textoSexta).join('\n\n'):'')+(ev.length?'\n\n'+ev.map(textoEvento).join('\n\n'):'');
}
function linkAgenda({titulo,data:dt,hora,local,obs,anual}){
  const n=dt.replace(/-/g,''),amanha=somaDias(dt,1).replace(/-/g,'');
  let q=n+'/'+amanha;
  if(hora){const[h,m]=hora.split(':').map(Number),f=h+2;q=`${n}T${dois(h)}${dois(m)}00/${f>23?amanha:n}T${dois(f%24)}${dois(m)}00`}
  const p=new URLSearchParams({action:'TEMPLATE',text:titulo,dates:q,ctz:'America/Sao_Paulo'});
  if(local)p.set('location',local);
  if(obs)p.set('details',obs);
  if(anual)p.set('recur','RRULE:FREQ=YEARLY');
  return'https://calendar.google.com/calendar/render?'+p;
}

/* ===== 6. SALVAR, SINCRONIZAR E PUBLICAR ===== */
function mudar(f,redesenhar=true){
  if(!rascunho){rascunho=clone(publicado);rascunho.baseEm=publicado.atualizadoEm}
  f(rascunho);
  rascunho.atualizadoEm=new Date().toISOString();
  D=rascunho;gravar('rascunho',rascunho);
  if(redesenhar)desenhar();
}
const emBase64=t=>{const b=new TextEncoder().encode(t);let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(s)};
function fecharRascunho(){const n=clone(rascunho||publicado);delete n.baseEm;n.atualizadoEm=new Date().toISOString();return n}
async function sincronizar(){
  try{
    const r=await fetch('dados.json?t='+Date.now(),{cache:'no-store'});
    if(!r.ok)return;
    const n=await r.json();
    if(!Array.isArray(n.membros)||n.atualizadoEm<publicado.atualizadoEm)return;
    const novo=n.atualizadoEm!==publicado.atualizadoEm;
    publicado=n;gravar('publicado',n);
    if(rascunho&&rascunho.atualizadoEm===n.atualizadoEm){rascunho=null;gravar('rascunho',null)}
    if(!rascunho){D=publicado;if(novo&&!$('#dlg').open)desenhar()}
  }catch(e){/* sem internet: segue com o que está salvo */}
}
const GH={
  cfg(){
    const c=ler('github',null);if(c)return c;
    const h=location.hostname,p=location.pathname.split('/')[1]||'';
    return h.endsWith('.github.io')?{dono:h.split('.')[0],repo:p&&!p.includes('.')?p:h,token:''}:{dono:'',repo:'',token:''};
  },
  pedir(arq,tipo,opc={}){
    const c=this.cfg();
    return fetch(`https://api.github.com/repos/${c.dono}/${c.repo}/contents/${arq}`,{cache:'no-store',...opc,headers:{Authorization:'Bearer '+c.token,Accept:tipo,...(opc.body?{'Content-Type':'application/json'}:{})}});
  },
  async enviar(arq,base64){
    const a=await this.pedir(arq,'application/vnd.github.object+json');let sha;
    if(a.ok)sha=(await a.json()).sha;else if(a.status!==404)this.erro(a.status);
    const r=await this.pedir(arq,'application/vnd.github+json',{method:'PUT',body:JSON.stringify({message:'Atualização feita pelo app',content:base64,sha})});
    if(!r.ok)this.erro(r.status);
  },
  erro(s){
    throw new Error(s===401?'A chave do GitHub é inválida ou venceu. Crie outra.':
      s===403||s===404?'A chave não pode gravar neste repositório. Confira o nome do repositório e a permissão Contents: Read and write.':
      s===409||s===422?'Outra publicação aconteceu ao mesmo tempo. Tente de novo.':'O GitHub respondeu com o erro '+s+'.');
  }
};
async function publicar(){
  if(!GH.cfg().token)return abrirPublicacao();
  aviso('Publicando…');
  const r=await GH.pedir('dados.json','application/vnd.github.raw+json');
    if(r.ok&&!rascunho){
    const atual=await r.json().catch(()=>null);
    if(atual&&atual.atualizadoEm>=publicado.atualizadoEm){
      publicado=atual;D=atual;gravar('publicado',atual);
      fechar();desenhar();
      return aviso('Nada novo para enviar. Este aparelho já está com a versão mais recente.');
    }
  }
  if(r.ok&&rascunho){
    const la=await r.json().catch(()=>null);
    if(la&&la.atualizadoEm>rascunho.baseEm&&!confirm('Outra pessoa publicou depois que você começou a editar. Publicar mesmo assim e substituir as mudanças dela?'))return;
  }
  const n=fecharRascunho();
  /* na primeira publicação, o ícone com o logo original vai junto */
  if(n.icones!=='logo'){
    aviso('Gravando o ícone com o logo…');
    try{await enviarIcones();n.icones='logo';gravar('iconesOk',true)}catch(e){console.error(e)}
    aviso('Publicando…');
  }
  await GH.enviar('dados.json',emBase64(JSON.stringify(n)));
  publicado=n;rascunho=null;D=n;gravar('publicado',n);gravar('rascunho',null);
  fechar();desenhar();aviso('Publicado. A equipe recebe assim que o GitHub atualizar o site.');
}
function abrirPublicacao(){
  const c=GH.cfg(),p=new URLSearchParams({name:'App Isaias 6.8',description:'Publicar a escala pelo app',expires_in:'365',contents:'write'});
  if(c.dono)p.set('target_name',c.dono);
  modal('Publicar para a equipe',`<p>O que você muda fica só neste aparelho até ser publicado. Há dois jeitos.</p>
  <h3>Direto pelo app</h3>
  <p>Prepare uma vez só, com a sua conta do GitHub. O ícone com o logo é gravado junto.</p>
  <ol class="passos">
    <li><a href="https://github.com/settings/personal-access-tokens/new?${esc(p)}" target="_blank" rel="noopener">Abra a página da chave</a>. Ela já vem quase toda preenchida.</li>
    <li>Em “Repository access”, marque “Only select repositories” e escolha o repositório do app.</li>
    <li>No fim da página, toque em “Generate token” e copie o código que aparecer.</li>
    <li>Cole o código no campo Chave, aqui embaixo.</li>
  </ol>
  <form data-form="github">
    <label class="campo">Usuário do GitHub<input name="dono" value="${esc(c.dono)}" autocapitalize="none" required></label>
    <label class="campo">Nome do repositório<input name="repo" value="${esc(c.repo)}" autocapitalize="none" required></label>
    <label class="campo">Chave<input name="token" type="password" value="${esc(c.token)}" autocomplete="off" required></label>
    <p class="nota">A chave fica guardada só neste aparelho e vale por um ano. Não mande para ninguém.</p>
    <div class="botoes"><button class="bt cheio">Conectar e publicar</button></div>
  </form>
  <h3>Pelo site do GitHub</h3><p>Baixe o arquivo dados.json e envie para o repositório, no lugar do anterior.</p>
  <div class="botoes"><button class="bt" data-acao="baixarDados">Baixar dados.json</button></div>`);
}

/* ===== 7. INSTALAÇÃO E ÍCONES ===== */
let convite=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();convite=e});
addEventListener('appinstalled',()=>{convite=null;aviso('App instalado.')});
const instalado=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
async function instalar(){
  if(convite){const c=convite;convite=null;c.prompt();await c.userChoice;return}
  modal('Instalar o app',`<h3 style="margin-top:0">Android</h3><p>Abra no Chrome, toque no menu de três pontos e em “Instalar app” ou “Adicionar à tela inicial”.</p>
  <h3>iPhone</h3><p>Abra no Safari, toque em Compartilhar e em “Adicionar à Tela de Início”.</p>
  <h3>Computador</h3><p>Abra no Chrome ou no Edge e clique no ícone de instalar, no fim da barra de endereço.</p>`);
}
/* Ícones feitos com o arquivo original do logo: inteiro, centralizado e na proporção certa */
const ICONES=[
  {src:'icone-192.png',sizes:'192x192',type:'image/png',purpose:'any'},
  {src:'icone-512.png',sizes:'512x512',type:'image/png',purpose:'any'},
  {src:'icone-512.png',sizes:'512x512',type:'image/png',purpose:'maskable'}
];
const novaTela=(l,a)=>{const c=document.createElement('canvas');c.width=l;c.height=a;return c};
async function iconeDoLogo(t){
  if(!imgLogo)imgLogo=await carregarImg('logo.png');
  if(!imgLogo)throw new Error('Não achei o logo. Envie o arquivo do logo para o GitHub com o nome logo.png.');
  let L=imgLogo.naturalWidth,A=imgLogo.naturalHeight,img=imgLogo;
  /* mesma escala na largura e na altura; os 24% de margem evitam que o Android corte o logo */
  const k=t*.76/Math.max(L,A),larg=L*k,alt=A*k;
  /* logo com fundo transparente fica sobre preto; se o arquivo tiver fundo pintado, o ícone usa a mesma cor */
  const ponta=novaTela(1,1).getContext('2d');ponta.drawImage(imgLogo,0,0,1,1,0,0,1,1);
  const p=ponta.getImageData(0,0,1,1).data,fundo=p[3]>250?`rgb(${p[0]},${p[1]},${p[2]})`:'#000';
  /* diminui pela metade a cada passo, para os traços finos do leão não falharem */
  while(L/2>larg){
    L=Math.round(L/2);A=Math.round(A/2);
    const c=novaTela(L,A);c.getContext('2d').drawImage(img,0,0,L,A);img=c;
  }
  const cv=novaTela(t,t),g=cv.getContext('2d');
  g.fillStyle=fundo;g.fillRect(0,0,t,t);
  g.imageSmoothingQuality='high';g.drawImage(img,(t-larg)/2,(t-alt)/2,larg,alt);
  return cv;
}
const iconeEmTexto=async t=>(await iconeDoLogo(t)).toDataURL('image/png');
async function ajustarIcone(){
  const p=await iconeEmTexto(180);
  $('link[rel="icon"]').href=p;$('link[rel="apple-touch-icon"]').href=p;
}
async function enviarIcones(){
  for(const t of[192,512])await GH.enviar('icone-'+t+'.png',(await iconeEmTexto(t)).split(',')[1]);
  /* confere se o manifest usa estes ícones e corrige se precisar */
  const m=await(await fetch('manifest.webmanifest',{cache:'no-store'})).json();
  if(m.icons.length===ICONES.length&&m.icons.every((x,i)=>x.src===ICONES[i].src))return;
  m.icons=ICONES;
  await GH.enviar('manifest.webmanifest',emBase64(JSON.stringify(m,null,2)));
}
async function abrirIcones(){
  const grande=await iconeEmTexto(512),pequeno=await iconeEmTexto(192);
  modal('Ícones do app',`<p>Feitos com o arquivo original do logo, inteiro e na proporção certa.</p>
  <div class="icones"><img class="icone-g" src="${grande}" alt="Ícone grande com o logo do projeto"><img class="icone-p" src="${pequeno}" alt="Ícone no tamanho do celular"></div>
  <h3>Gravar pelo app</h3><p>O app coloca os arquivos no GitHub por você. Na primeira vez, ele pede a chave.</p>
  <div class="botoes"><button class="bt cheio" data-acao="gravarIcones">Gravar no GitHub</button></div>
  <h3>Gravar à mão</h3><ol class="passos"><li>Baixe os dois arquivos aqui embaixo.</li><li>No repositório, toque em “Add file” e em “Upload files”.</li><li>Escolha os dois arquivos e toque em “Commit changes”.</li></ol>
  <div class="botoes"><button class="bt" data-acao="baixarIcone" data-t="192">Baixar icone-192.png</button><button class="bt" data-acao="baixarIcone" data-t="512">Baixar icone-512.png</button></div>`);
}
/* enquanto os ícones não estiverem no GitHub, a tela inicial mostra o que falta */
async function verIcones(){
  if(!navigator.onLine||ler('iconesOk',false))return;
  let r;try{r=await fetch('icone-512.png',{method:'HEAD',cache:'no-store'})}catch(e){return}
  if(r.ok)return gravar('iconesOk',true);
  if(r.status!==404)return;
  let html;
  try{html=`<section class="papel festa"><img class="icone-p" src="${await iconeEmTexto(192)}" alt="Ícone do app com o logo do projeto"><div><h2>Falta gravar o ícone</h2><p>Ele já está pronto, com o logo original. Depois de gravado, o app pode ser instalado.</p><div class="botoes"><button class="bt cheio" data-acao="abrirIcones">Gravar o ícone</button></div></div></section>`}
  catch(e){html='<section class="papel"><h2>Falta o logo</h2><p>Envie o arquivo do logo para o GitHub com o nome logo.png, junto com os outros arquivos.</p></section>'}
  const alvo=$('#passoIcones');if(!alvo)return;
  alvo.innerHTML=html;alvo.hidden=false;
}

/* ===== 8. TELAS ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
.mt-lista{margin-top:20px}
.mt{display:grid;gap:12px;padding:20px 0;border-top:3px solid #000}
.mt:first-child{padding-top:0;border-top:0}
.mt-dia{font:400 52px/1 var(--cartaz);color:var(--vermelho)}
.mt-nomes{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.mt-nomes label{min-width:0;font-size:14px;font-weight:700}
.mt-nomes select{display:block;width:100%;min-height:48px;margin-top:4px;padding:8px;border:2px solid #000;background:#fff;color:#000;font-size:16px;font-weight:400}
.mt-alerta{margin-top:12px;padding-left:10px;border-left:8px solid var(--vermelho);font-weight:600}
.mt-alerta:empty{display:none}
.mt .bt{margin-top:12px}
.passos{margin:12px 0;padding-left:22px;list-style:decimal}
.passos li{margin-bottom:10px}
.icones{display:flex;align-items:flex-end;gap:20px;margin:18px 0}
.icone-g,.icone-p{flex:none;border:1px solid #000}
.icone-g{width:180px;height:180px;border-radius:40px}
.icone-p{width:96px;height:96px;border-radius:21px}
@media(min-width:900px){.mt{grid-template-columns:104px 1fr}.mt-nomes{grid-template-columns:repeat(4,1fr)}}
</style>`);
const rosto=m=>m.foto&&m.foto.startsWith('data:image/')?`<img class="rosto" src="${m.foto}" alt="">`:`<span class="rosto" aria-hidden="true">${esc((m.nome||'?').charAt(0))}</span>`;
const quem=id=>id&&id===ler('eu','')?`<mark>${esc(nome(id))}</mark>`:esc(nome(id));
const papeis=e=>`<dl class="papeis"><div><dt>Ministração</dt><dd>${quem(e.m)}<small>Cobertura: ${quem(e.mc)}</small></dd></div><div><dt>Intercessão</dt><dd>${quem(e.i)}<small>Cobertura: ${quem(e.ic)}</small></dd></div></dl>`;
const opMembros=(sel,vazio)=>`<option value="">${vazio}</option>`+D.membros.map(m=>`<option value="${esc(m.id)}"${m.id===sel?' selected':''}>${esc(m.nome)}</option>`).join('');
const linhaEvento=e=>`<li><div class="corpo"><b>${esc(e.titulo)}</b><small>${maiuscula(porExtenso(e.data))}${horaTxt(e.hora)}${e.local?'. '+esc(e.local):''}</small>${e.obs?`<small>${esc(e.obs)}</small>`:''}
  <div class="botoes"><button class="bt mini" data-acao="enviarEvento" data-id="${esc(e.id)}">Enviar</button><a class="bt mini" target="_blank" rel="noopener" href="${esc(linkAgenda(e))}">Pôr na agenda</a>${lider()?`<button class="bt mini" data-acao="editarEvento" data-id="${esc(e.id)}">Editar</button>`:''}</div></div></li>`;

function telaInicio(){
  const h=hoje(),s=proximaEscalada(h),e=s?escala(s):null,falta=s?diasAte(h,s):0,eu=membro(ler('eu','')),evs=proximosEventos().slice(0,3);
  const nivers=D.membros.filter(m=>m.nasc).map(m=>({m,d:proximoNiver(m.nasc)})).sort((a,b)=>a.d<b.d?-1:1);
  const datas=eu?minhasDatas(eu.id,4):[];
  return`<header class="capa larga"><img src="logo.png" alt="Logo do Projeto Isaías 6:8" onerror="this.hidden=true"><div><h1>Projeto Isaías 6:8</h1><p>Eis-me aqui, envia-me a mim.</p></div></header>
  <div id="passoIcones" class="larga" hidden></div>
  ${instalado()?'':'<button class="bt cheio larga" data-acao="instalar">Instalar no celular ou no PC</button>'}
  ${nivers.filter(x=>x.d===h).map(({m})=>`<section class="papel larga festa">${rosto(m)}<div><h2>Hoje é aniversário de ${esc(m.nome)}</h2><button class="bt cheio" data-acao="arteNiver" data-id="${esc(m.id)}">Enviar arte de aniversário</button></div></section>`).join('')}
  ${e?`<section class="tinta recorte"><h2>${falta===0?'O evangelismo é hoje':falta===1?'O evangelismo é amanhã':'Faltam '+falta+' dias para o evangelismo'}</h2>
    <p class="data"><b>${s.slice(8)}</b><span>${MESES[Number(s.slice(5,7))-1]}<br>sexta-feira</span></p>${papeis(e)}${e.local?`<p class="local">${esc(e.local)}</p>`:''}
    <div class="botoes"><button class="bt cheio" data-acao="arteSexta" data-d="${s}">Enviar no WhatsApp</button><a class="bt" href="#escala">Ver o mês</a></div></section>`:''}
  <section class="papel"><h2>Versículo do dia</h2><canvas id="arteDia" width="1080" height="1350" role="img" aria-label="Versículo do dia"></canvas>
    <div class="botoes"><button class="bt cheio" data-acao="arteDia">Enviar arte</button><button class="bt" data-acao="textoDia">Enviar só o texto</button></div></section>
  ${eu?`<section class="papel"><h2>${esc(eu.nome)}, suas datas</h2><ul class="linhas">${datas.map(x=>`<li><div class="corpo"><b>${maiuscula(porExtenso(x.s))}</b><small>${x.papel}</small></div></li>`).join('')||'<li>Você não está na escala dos próximos meses.</li>'}</ul><div class="botoes"><button class="bt mini" data-acao="trocarEu">Não sou ${esc(eu.nome)}</button></div></section>`
    :`<section class="papel"><h2>Quem é você na equipe?</h2><p>Escolha seu nome para ver suas datas aqui.</p><select class="entrada" data-muda="eu" aria-label="Seu nome">${opMembros('','Escolha seu nome')}</select></section>`}
  ${evs.length?`<section class="papel"><h2>Reuniões e eventos</h2><ul class="linhas">${evs.map(linhaEvento).join('')}</ul></section>`:''}
  <section class="papel"><h2>Próximos aniversários</h2><ul class="linhas">${nivers.filter(x=>x.d!==h).slice(0,4).map(({m})=>`<li>${rosto(m)}<div class="corpo"><b>${esc(m.nome)}</b><small>${diaNiver(m.nasc)}</small></div></li>`).join('')}</ul></section>`;
}

let versoDia=null;
async function montarVersiculo(){
  const v=await textoDaRef(refDoDia());versoDia=v;
  await preparar();
  const cv=$('#arteDia');if(!cv)return;
  arteVersiculo(cv,v,0);cv.setAttribute('aria-label',v.texto+' '+v.ref);
}

let mesVisto=null;
function mesAberto(){
  if(!mesVisto){const c=proximaEscalada(hoje())||hoje();mesVisto={a:Number(c.slice(0,4)),m:Number(c.slice(5,7))-1}}
  return mesVisto;
}
const cabecalhoMes=(a,m)=>`<header class="mes larga"><button class="seta" data-acao="mes" data-n="-1" aria-label="Mês anterior">‹</button><h1>${MESES[m]}<small>${a}</small></h1><button class="seta" data-acao="mes" data-n="1" aria-label="Próximo mês">›</button></header>`;
const linhaSexta=s=>{const e=escala(s);return`<li class="sexta"><span class="dia">${s.slice(8)}</span><div>${e.cancelado?'<p><b>Não haverá evangelismo nesta sexta.</b></p>':papeis(e)}${e.local?`<p class="local">${esc(e.local)}</p>`:''}
  <div class="botoes"><button class="bt mini" data-acao="arteSexta" data-d="${s}">Enviar</button>${lider()?`<button class="bt mini" data-acao="editarSexta" data-d="${s}">Alterar</button>`:''}</div></div></li>`};
function telaEscala(){
  const{a,m}=mesAberto(),sx=sextasDoMes(a,m).filter(s=>escala(s)),evs=eventosDoMes(a,m),ini=rodizios()[0];
  const vazio=ini&&a+'-'+dois(m+1)<ini.inicio.slice(0,7)?'A escala começa em '+diaMes(Number(ini.inicio.slice(8)),Number(ini.inicio.slice(5,7))-1)+' de '+ini.inicio.slice(0,4)+'.':'Nenhuma sexta montada neste mês.';
  return cabecalhoMes(a,m)+`<button class="bt larga" data-acao="montar">Montar escala</button>
  <section class="papel larga"><h2>Sextas de evangelismo</h2>${sx.length?`<ol>${sx.map(linhaSexta).join('')}</ol>`:`<p>${vazio}</p>`}
    ${sx.length||evs.length?'<div class="botoes"><button class="bt cheio" data-acao="arteMes">Enviar arte do mês</button><button class="bt" data-acao="textoMes">Enviar o mês em texto</button></div>':''}</section>
  <section class="papel larga"><h2>Reuniões e eventos</h2>${evs.length?`<ul class="linhas">${evs.map(linhaEvento).join('')}</ul>`:'<p>Nada marcado neste mês.</p>'}
    <div class="botoes"><button class="bt cheio" data-acao="editarEvento" data-id="">Incluir reunião ou evento</button><button class="bt" data-acao="agenda">Enviar agenda completa</button></div></section>`;
}

/* ----- Montar escala: uma linha por sexta, como na planilha ----- */
const CELULAS=[['m','Ministrador'],['mc','Cobertura'],['i','Intercessor'],['ic','Cobertura']];
function opcoesCelula(k,sel){
  const ministra=k[0]==='m',lista=ultimoRodizio()[ministra?'ministradores':'intercessores'];
  const op=m=>`<option value="${esc(m.id)}"${m.id===sel?' selected':''}>${esc(m.nome)}</option>`;
  const grupo=(t,l)=>l.length?`<optgroup label="${t}">${l.map(op).join('')}</optgroup>`:'';
  return'<option value="">A definir</option>'+(sel&&!membro(sel)?op({id:sel,nome:nome(sel)}):'')
    +grupo(ministra?'Escala de ministração':'Escala de intercessão',D.membros.filter(m=>lista.includes(m.id)))
    +grupo('Outros membros',D.membros.filter(m=>!lista.includes(m.id)));
}
function alertaLinha(s){
  const e=escala(s)||VAZIA,v=PAPEIS.map(k=>e[k]).filter(Boolean),rep=v.find((x,i)=>v.indexOf(x)!==i);
  return rep?nome(rep)+' aparece mais de uma vez nesta sexta.':'';
}
function linhaMontar(s){
  const e=escala(s)||VAZIA,junto=D.eventos.filter(x=>x.data===s).map(x=>x.titulo).join(', ');
  return`<li class="mt" data-linha="${s}"><b class="mt-dia">${dm(s)}</b><div>
    <div class="mt-nomes">${CELULAS.map(([k,t])=>`<label><span>${t}</span><select data-muda="celula" data-d="${s}" data-k="${k}" aria-label="${t}${k==='mc'?' do ministrador':k==='ic'?' do intercessor':''}, ${dm(s)}">${opcoesCelula(k,e[k])}</select></label>`).join('')}</div>
    <p class="mt-alerta">${esc(alertaLinha(s))}</p>
    ${e.cancelado?'<p class="nota">Marcada como sexta sem evangelismo.</p>':''}${e.local?`<p class="nota">Local: ${esc(e.local)}</p>`:''}${junto?`<p class="nota">Também nesta data: ${esc(junto)}.</p>`:''}
    <button class="bt mini" data-acao="editarSexta" data-d="${s}" data-so="1">Local ou cancelamento</button></div></li>`;
}
function telaMontar(){
  if(!lider())return'<section class="papel larga"><h2>Montar escala</h2><p>Esta parte é da liderança.</p><div class="botoes"><button class="bt cheio" data-acao="montar">Liberar edição neste aparelho</button><a class="bt" href="#escala">Voltar</a></div></section>';
  const{a,m}=mesAberto();
  return cabecalhoMes(a,m)+`<section class="papel larga"><h2>Montar escala</h2>
    <p>Escolha os nomes de cada sexta. O que você escolhe fica salvo na hora, neste aparelho.</p>
    <ol class="mt-lista">${sextasDoMes(a,m).map(linhaMontar).join('')}</ol>
    <div class="botoes"><button class="bt" data-acao="limparMes">Limpar o mês</button><button class="bt" data-acao="completarMes">Completar os vazios</button><button class="bt" data-acao="rodizio">Ordem do rodízio</button></div>
    <label class="marcar" style="margin-top:20px"><input type="checkbox" data-muda="automatico"${automatico()?' checked':''}>Preencher sozinho as sextas que eu ainda não montei</label>
    <p class="nota">Usa a ordem do rodízio. Se você desmarcar, elas aparecem como “a definir”.</p></section>
  <section class="tinta larga"><h2>Terminou de montar?</h2><p>Publique para a equipe ver no app e envie a arte do mês no grupo.</p>
    <div class="botoes"><button class="bt cheio" data-acao="publicar">Publicar para a equipe</button><button class="bt" data-acao="arteMes">Enviar arte do mês</button><a class="bt" href="#escala">Ver como ficou</a></div></section>`;
}

function telaEquipe(){
  const u=ultimoRodizio();
  return`<header class="larga"><h1>Equipe</h1></header>
  <ul class="equipe larga">${D.membros.map(m=>`<li><button class="membro${u.ministradores.includes(m.id)?'':' fora'}" data-acao="membro" data-id="${esc(m.id)}">${rosto(m)}<b>${esc(m.nome)}</b><small>${m.nasc?diaNiver(m.nasc):'Sem data'}</small></button></li>`).join('')}</ul>
  <section class="papel larga"><p>Toque em uma pessoa para ver as datas dela. Nome em vermelho: não está na escala de ministração no momento.</p><div class="botoes"><button class="bt cheio" data-acao="editarMembro" data-id="">Incluir membro</button></div></section>
  <section class="papel larga"><h2>Liderança</h2><ul class="linhas">${D.lideranca.map(l=>`<li><div class="corpo"><b>${esc(l.frente)}</b></div><span>${l.id?esc(nome(l.id)):'Vago'}</span></li>`).join('')}</ul>${lider()?'<div class="botoes"><button class="bt" data-acao="lideranca">Editar liderança</button></div>':''}</section>`;
}

function telaMais(){
  const contato=(t,s,u)=>`<li><div class="corpo"><b>${t}</b><small>${s}</small></div><a class="bt mini" target="_blank" rel="noopener" href="${u}">Abrir</a></li>`;
  return`<header class="larga"><h1>Mais</h1></header>
  <section class="papel"><h2>Fale com o projeto</h2><ul class="linhas">${contato('WhatsApp',TELEFONE,'https://wa.me/'+ZAP)}${contato('Instagram','@isaias6_8','https://www.instagram.com/isaias6_8')}${contato('YouTube','Projeto Isaías 6:8','https://www.youtube.com/@projetoisaias6.8')}</ul>
    <div class="botoes"><button class="bt cheio" data-acao="oracao">Enviar pedido de oração</button></div></section>
  <section class="tinta"><h2>Ofertas por Pix</h2><p class="chave">${TELEFONE}</p><p>Chave do tipo celular. Confira o nome de quem recebe antes de confirmar no seu banco.</p><div class="botoes"><button class="bt cheio" data-acao="pix">Copiar chave Pix</button></div></section>
  <section class="papel"><h2>Área da liderança</h2>${lider()?`<p>A edição está liberada neste aparelho. A equipe só recebe depois que você publica.</p>
    <div class="botoes"><button class="bt cheio" data-acao="montar">Montar escala</button><button class="bt cheio" data-acao="publicar">Publicar para a equipe</button></div>
    <div class="botoes"><button class="bt" data-acao="editarMembro" data-id="">Incluir membro</button><button class="bt" data-acao="editarEvento" data-id="">Incluir evento</button><button class="bt" data-acao="rodizio">Ordem do rodízio</button><button class="bt" data-acao="lideranca">Editar liderança</button><button class="bt" data-acao="mensagem">Mensagem de aniversário</button><button class="bt" data-acao="abrirIcones">Ícones do app</button><button class="bt" data-acao="abrirPublicacao">Chave do GitHub</button><button class="bt" data-acao="baixarDados">Baixar cópia dos dados</button><label class="bt">Restaurar cópia<input class="vh" type="file" accept=".json,application/json" data-muda="restaurar"></label><button class="bt" data-acao="sairLider">Sair da área da liderança</button></div>`
    :'<p>Para montar a escala, incluir membros com foto, marcar eventos e publicar para a equipe.</p><div class="botoes"><button class="bt cheio" data-acao="ligarLider">Liberar edição neste aparelho</button></div>'}</section>
  <section class="papel"><h2>Este app</h2><div class="botoes"><button class="bt" data-acao="instalar">Instalar</button><button class="bt" data-acao="convidar">Enviar o app para alguém</button><button class="bt" data-acao="versoes">Baixar Bíblias</button></div><p class="nota">Versão ${APP_VERSAO} do app.</p></section>
  <section class="papel larga"><h2>Créditos das Bíblias</h2><p>Biblica® Open Nova Bíblia Viva™, © 2007, 2010 Biblica, Inc., original em biblica.com e open.bible, licença <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.pt_BR" target="_blank" rel="noopener">CC BY-SA 4.0</a>. Bíblia Livre (BLIVRE), © 2018 Diego Santos, Mario Sérgio e Marco Teles, licença <a href="https://creativecommons.org/licenses/by/4.0/deed.pt_BR" target="_blank" rel="noopener">CC BY 4.0</a>. Bíblia Livre para Todos, © 2022 Free Bible Ministry, Inc., e Tradução para Tradutores, licença CC BY-SA 4.0. Bíblia Portuguesa Mundial, domínio público. Textos entregues pela <a href="https://bible.helloao.org" target="_blank" rel="noopener">Free Use Bible API</a>.</p></section>`;
}

const TELAS={inicio:telaInicio,escala:telaEscala,montar:telaMontar,biblia:telaBiblia,equipe:telaEquipe,mais:telaMais};
const rota=()=>{const r=location.hash.slice(1);return TELAS[r]?r:'inicio'};
function desenhar(){
  const r=rota(),aba=r==='montar'?'escala':r;
  const faixa=rascunho&&r!=='montar'?'<section class="papel larga"><p><b>Há mudanças que só este aparelho está vendo.</b></p><div class="botoes"><button class="bt cheio" data-acao="publicar">Publicar para a equipe</button><button class="bt" data-acao="descartar">Descartar mudanças</button></div></section>':'';
  $('#tela').innerHTML=faixa+TELAS[r]();
  document.querySelectorAll('#nav a').forEach(a=>{if(a.hash==='#'+aba)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
  if(r==='inicio'){montarVersiculo().catch(e=>console.error(e));verIcones().catch(e=>console.error(e))}
  if(r==='biblia')montarCapitulo();
}

/* ===== 9. JANELAS DE EDIÇÃO ===== */
/* na primeira edição, o app pergunta e libera este aparelho */
const liberar=()=>{
  if(lider())return true;
    aviso('Esta parte é da liderança. Para editar, conecte a chave na aba Mais.');
  return false;
};
let fotoEdit='',rod=null;
function abrirMembro(id){
  const m=membro(id)||{id:'',nome:'',nasc:'',foto:'',obs:''},u=ultimoRodizio(),[mm='',dd='']=(m.nasc||'').split('-');
  fotoEdit=m.foto||'';
  modal(m.id?'Editar membro':'Novo membro',`<form data-form="membro"><input type="hidden" name="id" value="${esc(m.id)}">
  <div class="foto-edit"><span id="fotoPrevia">${rosto(m)}</span><label class="bt">Escolher foto<input class="vh" type="file" accept="image/*" data-muda="foto"></label><button type="button" class="bt" data-acao="removerFoto">Remover foto</button></div>
  <label class="campo">Nome<input name="nome" value="${esc(m.nome)}" required></label>
  <div class="dupla"><label class="campo">Dia do aniversário<select name="dd" required><option value=""></option>${Array.from({length:31},(_,i)=>`<option${dois(i+1)===dd?' selected':''}>${dois(i+1)}</option>`).join('')}</select></label>
  <label class="campo">Mês<select name="mm" required><option value=""></option>${MESES.map((x,i)=>`<option value="${dois(i+1)}"${dois(i+1)===mm?' selected':''}>${x}</option>`).join('')}</select></label></div>
  <label class="marcar"><input type="checkbox" name="ministradores"${u.ministradores.includes(m.id)?' checked':''}>Está na escala de ministração</label>
  <label class="marcar"><input type="checkbox" name="intercessores"${u.intercessores.includes(m.id)?' checked':''}>Está na escala de intercessão</label>
  <label class="campo">Se mudar a escala, vale a partir da sexta<input type="date" name="desde" value="${desdePadrao()}"></label>
  <label class="campo">Observação<input name="obs" value="${esc(m.obs)}"></label>
  <p class="nota">Foto, aniversário e observação ficam visíveis para quem tiver o link do app.</p>
  <div class="botoes"><button class="bt cheio">Salvar membro</button>${m.id?`<button type="button" class="bt" data-acao="excluirMembro" data-id="${esc(m.id)}">Excluir membro</button>`:''}</div></form>`);
}
async function reduzirFoto(arq){
  const url=URL.createObjectURL(arq),i=await carregarImg(url);
  if(!i)throw new Error('Não foi possível abrir esta foto. Use JPG ou PNG.');
  const l=Math.min(i.naturalWidth,i.naturalHeight),cv=novaTela(400,400);
  cv.getContext('2d').drawImage(i,(i.naturalWidth-l)/2,(i.naturalHeight-l)*.3,l,l,0,0,400,400);
  URL.revokeObjectURL(url);
  return cv.toDataURL('image/jpeg',.8);
}
function abrirEvento(id){
  const e=D.eventos.find(x=>x.id===id)||{id:'',titulo:'',data:'',hora:'',local:'',obs:''};
  modal(e.id?'Editar evento':'Nova reunião ou evento',`<form data-form="evento"><input type="hidden" name="id" value="${esc(e.id)}">
  <label class="campo">Assunto<input name="titulo" list="assuntos" value="${esc(e.titulo)}" required></label>
  <datalist id="assuntos"><option>Reunião de liderança</option><option>Reunião geral</option><option>Visita à clínica de recuperação</option><option>Vigília</option><option>Culto</option></datalist>
  <div class="dupla"><label class="campo">Data<input type="date" name="data" value="${e.data}" required></label><label class="campo">Hora<input type="time" name="hora" value="${e.hora}"></label></div>
  <label class="campo">Local<input name="local" value="${esc(e.local)}"></label>
  <label class="campo">Recado<textarea name="obs" rows="3">${esc(e.obs)}</textarea></label>
  <div class="botoes"><button class="bt cheio">Salvar evento</button>${e.id?`<button type="button" class="bt" data-acao="excluirEvento" data-id="${esc(e.id)}">Excluir evento</button>`:''}</div></form>`);
}
function abrirSexta(s,soLocal){
  const e=escala(s)||VAZIA;
  const nomes=soLocal?PAPEIS.map(k=>`<input type="hidden" name="${k}" value="${esc(e[k])}">`).join('')
    :`<div class="dupla">${CELULAS.map(([k,t])=>`<label class="campo">${t}<select name="${k}">${opcoesCelula(k,e[k])}</select></label>`).join('')}</div>`;
  modal('Sexta, '+dm(s),`<form data-form="sexta"><input type="hidden" name="s" value="${s}">${nomes}
  <label class="campo">Local e horário<input name="local" value="${esc(e.local||'')}"></label>
  <label class="marcar"><input type="checkbox" name="cancelado"${e.cancelado?' checked':''}>Não haverá evangelismo nesta sexta</label>
  <div class="botoes"><button class="bt cheio">Salvar esta sexta</button>${D.trocas[s]&&sugestao(s)&&automatico()?`<button type="button" class="bt" data-acao="voltarRodizio" data-d="${s}">Voltar ao rodízio</button>`:''}</div></form>`);
}
function pintarRodizio(){
  const lista=(t,k)=>`<h3>${t}</h3><ol class="linhas">${rod[k].map((id,i)=>`<li><div class="corpo"><b>${i+1}. ${esc(nome(id))}</b></div>${i?`<button class="bt mini" data-acao="rodSubir" data-k="${k}" data-i="${i}" aria-label="Subir ${esc(nome(id))}">Subir</button>`:''}<button class="bt mini" data-acao="rodTirar" data-k="${k}" data-i="${i}" aria-label="Tirar ${esc(nome(id))}">Tirar</button></li>`).join('')}</ol>
  <select class="entrada" data-muda="rodPor" data-k="${k}" aria-label="Incluir em ${t}"><option value="">Incluir alguém</option>${D.membros.filter(m=>!rod[k].includes(m.id)).map(m=>`<option value="${esc(m.id)}">${esc(m.nome)}</option>`).join('')}</select>`;
  modal('Ordem do rodízio',`<p>O rodízio preenche as sextas que você não montou. As que você já montou não mudam.</p>
  <label class="campo" style="margin-top:16px">O primeiro da lista começa na sexta<input type="date" data-muda="rodDesde" value="${rod.desde}"></label>
  ${lista('Ministração','ministradores')}${lista('Intercessão','intercessores')}
  <div class="botoes"><button class="bt cheio" data-acao="rodSalvar">Salvar ordem</button></div>`);
}

/* ===== 10. AÇÕES DOS BOTÕES ===== */
const acoes={
  fechar,publicar,abrirPublicacao,instalar,abrirIcones,enviarArte,procurarVersoes,
  descartar(){if(confirm('Descartar as mudanças que ainda não foram publicadas?')){rascunho=null;gravar('rascunho',null);D=publicado;desenhar()}},
    ligarLider(){abrirPublicacao()},
  sairLider(){
    if(rascunho)return aviso('Publique ou descarte as mudanças antes de sair.');
    if(confirm('Sair da área da liderança? A chave será apagada deste aparelho.')){gravar('github',null);desenhar()}
  },
  trocarEu(){gravar('eu',null);desenhar()},
  mes(el){const{a,m}=mesAberto(),d=new Date(a,m+Number(el.dataset.n),1,12);mesVisto={a:d.getFullYear(),m:d.getMonth()};desenhar()},

  async gravarIcones(){
    if(!GH.cfg().token)return abrirPublicacao();
    aviso('Gravando os ícones…');
    await enviarIcones();gravar('iconesOk',true);
    fechar();desenhar();aviso('Ícones gravados. Eles valem assim que o GitHub atualizar o site.');
  },
  async baixarIcone(el){const t=Number(el.dataset.t),cv=await iconeDoLogo(t);cv.toBlob(b=>baixar(b,'icone-'+t+'.png'),'image/png')},

  montar(){if(!liberar())return;if(rota()==='montar')desenhar();else location.hash='montar'},
  limparMes(){
    const{a,m}=mesAberto();
    if(confirm('Apagar todos os nomes de '+MESES[m]+' de '+a+'?'))salvarLinhas(Object.fromEntries(sextasDoMes(a,m).map(s=>[s,VAZIA])));
  },
  completarMes(){
    const{a,m}=mesAberto(),linhas={};
    for(const s of sextasDoMes(a,m)){const e=escala(s)||VAZIA;if(sugestao(s)&&!e.cancelado)linhas[s]=completar(s,e)}
    if(!Object.keys(linhas).length)return aviso('O rodízio ainda não começou neste mês. Escolha os nomes à mão.');
    salvarLinhas(linhas);aviso('Espaços vazios completados.');
  },

  arteDia(){if(versoDia)return abrirVerso(versoDia)},
  textoDia(){if(versoDia)abrirZap(textoVerso(versoDia))},
  arteSexta(el){const s=el.dataset.d;return abrirEstudio({titulo:'Sexta, '+dm(s),arquivo:'evangelismo-'+s,texto:textoSexta(s),pintar:(cv,n)=>arteSexta(cv,s,n)})},
  arteMes(){const{a,m}=mesAberto();return abrirEstudio({titulo:maiuscula(MESES[m])+' de '+a,arquivo:'escala-'+a+'-'+dois(m+1),texto:textoMes(a,m),altura:alturaMes(a,m),pintar:(cv,n)=>arteMes(cv,a,m,n)})},
  textoMes(){const{a,m}=mesAberto();abrirZap(textoMes(a,m))},
  agenda(){const l=proximosEventos();if(!l.length)return aviso('Não há eventos marcados daqui para a frente.');abrirZap('*Agenda do Projeto Isaías 6:8*\n\n'+l.map(textoEvento).join('\n\n'))},
  arteNiver(el){const m=membro(el.dataset.id);return abrirEstudio({titulo:'Aniversário de '+m.nome,arquivo:'aniversario-'+m.id,texto:(D.msgNiver||DADOS_INICIAIS.msgNiver).replace(/\{nome\}/g,m.nome),pintar:(cv,n)=>arteNiver(cv,m,n)})},
  enviarTexto(){abrirZap($('#msgArte').value)},
  outraArte(){estudio.n++;return pintar()},
  formato(el){estudio.status=!estudio.status;el.textContent=estudio.status?'Formato grupo':'Formato status';return pintar()},
  baixarArte(){if(estudio.arquivo)baixar(estudio.arquivo,estudio.arquivo.name);else aviso('A arte ainda está sendo preparada.')},

  marcar,
  arteTrecho(){return abrirVerso(trecho())},
  textoTrecho(){abrirZap(textoVerso(trecho()))},
  copiarTrecho(){return copiar(textoVerso(trecho()),'Versículo copiado.')},
  limparTrecho(){document.querySelectorAll('.vs').forEach(x=>x.setAttribute('aria-pressed','false'));marcados.clear();mostrarSelecao()},
  irPara(el){irPara({l:el.dataset.l,c:Number(el.dataset.c),v:Number(el.dataset.v)})},
  capVizinho(el){
    const i=LIVROS.findIndex(x=>x.id===leitura.l);let l=leitura.l,c=leitura.c+Number(el.dataset.n);
    if(c<1){if(!i)return;l=LIVROS[i-1].id;c=LIVROS[i-1].caps}
    else if(c>LIVROS[i].caps){if(i===LIVROS.length-1)return;l=LIVROS[i+1].id;c=1}
    irPara({l,c});scrollTo(0,0);
  },
  versoes(){return abrirVersoes()},
  async baixarVersao(el){
    const id=el.dataset.id;el.disabled=true;el.textContent='Baixando…';
    try{await baixarVersao(id,b=>{el.textContent=(b/1048576).toFixed(1).replace('.',',')+' MB'})}
    catch(e){el.disabled=false;el.textContent='Baixar';throw new Error('O download não terminou. Confira a internet e o espaço do aparelho.')}
    gravar('versao',id);if(rota()==='biblia')desenhar();
    if($('#dlg').open)await abrirVersoes();
    aviso(infoVersao(id).nome+' pronta para usar sem internet.');
  },
  async apagarVersao(el){if(confirm('Apagar esta versão do aparelho?')){await apagarVersao(el.dataset.id);await abrirVersoes()}},

  membro(el){
    const m=membro(el.dataset.id),ds=minhasDatas(m.id,4),ag=m.nasc?linkAgenda({titulo:'Aniversário de '+m.nome,data:proximoNiver(m.nasc),anual:true}):'';
    modal(m.nome,`<div class="ficha">${rosto(m)}<div><p><b>Aniversário</b></p><p>${m.nasc?diaNiver(m.nasc):'Não informado'}</p>${m.obs?`<p class="nota">${esc(m.obs)}</p>`:''}</div></div>
    ${ds.length?`<h3>Próximas datas</h3><ul class="linhas">${ds.map(x=>`<li><div class="corpo"><b>${maiuscula(porExtenso(x.s))}</b><small>${x.papel}</small></div></li>`).join('')}</ul>`:''}
    <div class="botoes"><button class="bt cheio" data-acao="arteNiver" data-id="${esc(m.id)}">Arte de aniversário</button>${ag?`<a class="bt" target="_blank" rel="noopener" href="${esc(ag)}">Lembrar todo ano</a>`:''}<button class="bt" data-acao="editarMembro" data-id="${esc(m.id)}">Editar ou pôr foto</button></div>`);
  },
  editarMembro(el){if(liberar())abrirMembro(el.dataset.id)},
  removerFoto(){fotoEdit='';$('#fotoPrevia').innerHTML=rosto({nome:'?'})},
  excluirMembro(el){
    const id=el.dataset.id;if(!confirm('Excluir '+nome(id)+' da equipe?'))return;
    const s=desdePadrao();
    mudar(d=>{
      const u=ultimoRodizio(d);
      if(u.ministradores.includes(id)||u.intercessores.includes(id)){const l=listasEm(s,d);gravarRodizio(d,s,l.ministradores.filter(x=>x!==id),l.intercessores.filter(x=>x!==id))}
      d.antigos=d.antigos||{};d.antigos[id]=d.membros.find(x=>x.id===id).nome;
      d.membros=d.membros.filter(x=>x.id!==id);
      d.lideranca.forEach(l=>{if(l.id===id)l.id=''});
    });
    fechar();
  },

  editarSexta(el){abrirSexta(el.dataset.d,!!el.dataset.so)},
  voltarRodizio(el){mudar(d=>{delete d.trocas[el.dataset.d]});fechar()},
  enviarEvento(el){abrirZap(textoEvento(D.eventos.find(x=>x.id===el.dataset.id)))},
  editarEvento(el){if(liberar())abrirEvento(el.dataset.id)},
  excluirEvento(el){if(confirm('Excluir este evento?')){mudar(d=>{d.eventos=d.eventos.filter(x=>x.id!==el.dataset.id)});fechar()}},
  rodizio(){const s=desdePadrao();rod={...listasEm(s),desde:s};pintarRodizio()},
  rodSubir(el){const l=rod[el.dataset.k],i=Number(el.dataset.i);[l[i-1],l[i]]=[l[i],l[i-1]];pintarRodizio()},
  rodTirar(el){rod[el.dataset.k].splice(Number(el.dataset.i),1);pintarRodizio()},
  rodSalvar(){const s=proximaSexta(rod.desde||desdePadrao());mudar(d=>gravarRodizio(d,s,rod.ministradores,rod.intercessores));fechar();aviso('Ordem do rodízio gravada a partir de '+dm(s)+'.')},
  lideranca(){modal('Liderança',`<form data-form="lideranca">${[...D.lideranca,{frente:'',id:''}].map(l=>`<div class="dupla"><label class="campo">Frente<input name="frente" value="${esc(l.frente)}"></label><label class="campo">Responsável<select name="quem">${opMembros(l.id,'Vago')}</select></label></div>`).join('')}<p class="nota">Para tirar uma frente, apague o nome dela. A última linha inclui outra.</p><div class="botoes"><button class="bt cheio">Salvar liderança</button></div></form>`)},
  mensagem(){modal('Mensagem de aniversário',`<form data-form="mensagem"><label class="campo">Texto<textarea name="msg" rows="10">${esc(D.msgNiver||DADOS_INICIAIS.msgNiver)}</textarea></label><p class="nota">Onde estiver {nome}, o app coloca o nome do aniversariante.</p><div class="botoes"><button class="bt cheio">Salvar mensagem</button></div></form>`)},

  oracao(){modal('Pedido de oração','<form data-form="oracao"><label class="campo">Seu nome, se quiser<input name="nome"></label><label class="campo">Pedido<textarea name="pedido" rows="6" required></textarea></label><p class="nota">Abre o WhatsApp do projeto com o pedido escrito.</p><div class="botoes"><button class="bt cheio">Enviar pedido</button></div></form>')},
  pix(){return copiar(PIX,'Chave Pix copiada.')},
  convidar(){abrirZap('Instale o app do Projeto Isaías 6:8: '+location.origin+location.pathname.replace(/index\.html$/,''))},
  baixarDados(){
    const n=fecharRascunho();
    if(rascunho){rascunho={...n,baseEm:rascunho.baseEm};D=rascunho;gravar('rascunho',rascunho)}
    baixar(new Blob([JSON.stringify(n)],{type:'application/json'}),'dados.json');
  }
};

const mudas={
  eu(el){gravar('eu',el.value||null);desenhar()},
  versao(el){gravar('versao',el.value);desenhar()},
  livro(el){irPara({l:el.value,c:1})},
  capitulo(el){irPara({l:leitura.l,c:Number(el.value)})},
  /* mudou um nome na tela Montar escala: grava a linha inteira daquela sexta */
  celula(el){
    const s=el.dataset.d;
    salvarLinhas({[s]:{...VAZIA,...escala(s),[el.dataset.k]:el.value}},false);
    $('[data-linha="'+s+'"] .mt-alerta').textContent=alertaLinha(s);
  },
  automatico(el){
    const liga=el.checked,fixas={},r=rodizios()[0];
    /* ao desligar, as sextas que já passaram continuam com os nomes que a equipe viu */
    if(!liga&&r)for(let s=r.inicio;s<=hoje();s=somaDias(s,7))fixas[s]={...sugestao(s),...D.trocas[s]};
    mudar(d=>{d.automatico=liga;Object.assign(d.trocas,fixas)});
  },
  async foto(el){if(!el.files[0])return;fotoEdit=await reduzirFoto(el.files[0]);$('#fotoPrevia').innerHTML=rosto({nome:'?',foto:fotoEdit})},
  rodDesde(el){rod.desde=el.value},
  rodPor(el){if(el.value){rod[el.dataset.k].push(el.value);pintarRodizio()}},
  async restaurar(el){
    if(!el.files[0])return;
    let n;try{n=JSON.parse(await el.files[0].text())}catch(e){n=null}
    if(!n||!Array.isArray(n.membros)||!Array.isArray(n.rodizios))throw new Error('Este arquivo não é uma cópia dos dados do app.');
    mudar(d=>Object.assign(d,n));aviso('Cópia restaurada. Publique para a equipe receber.');
  }
};

const formularios={
  buscar(f){return buscarBiblia((f.get('q')||'').trim())},
  membro(f){
    const nm=f.get('nome').trim(),nasc=f.get('mm')+'-'+f.get('dd'),s=proximaSexta(f.get('desde')||desdePadrao());
    if(!nm)return aviso('Escreva o nome do membro.');
    let id=f.get('id');
    if(!id){const b=semAcento(nm).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'membro';id=b;for(let k=2;membro(id)||(D.antigos||{})[id];k++)id=b+'-'+k}
    mudar(d=>{
      let m=d.membros.find(x=>x.id===id);
      if(!m){m={id};d.membros.push(m)}
      Object.assign(m,{nome:nm,nasc,foto:fotoEdit,obs:f.get('obs').trim()});
      d.membros.sort((a,b)=>a.nome.localeCompare(b.nome,'pt-BR'));
      const u=ultimoRodizio(d);
      if(['ministradores','intercessores'].some(k=>u[k].includes(id)!==f.has(k))){
        const l=listasEm(s,d),nova=k=>f.has(k)?(l[k].includes(id)?l[k]:[...l[k],id]):l[k].filter(x=>x!==id);
        gravarRodizio(d,s,nova('ministradores'),nova('intercessores'));
      }
    });
    fechar();aviso('Cadastro de '+nm+' gravado.');
  },
  evento(f){
    const e={id:f.get('id')||'e'+Date.now(),titulo:f.get('titulo').trim(),data:f.get('data'),hora:f.get('hora'),local:f.get('local').trim(),obs:f.get('obs').trim()};
    mudar(d=>{d.eventos=d.eventos.filter(x=>x.id!==e.id);d.eventos.push(e)});
    fechar();aviso('Evento gravado.');
  },
  sexta(f){
    const s=f.get('s'),local=f.get('local').trim(),t={};
    for(const k of PAPEIS)t[k]=f.get(k)||'';
    if(local)t.local=local;
    if(f.has('cancelado'))t.cancelado=true;
    const vazia=!rodizioEm(s)&&!t.local&&!t.cancelado&&PAPEIS.every(k=>!t[k]);
    mudar(d=>{if(vazia)delete d.trocas[s];else d.trocas[s]=t});
    fechar();aviso('Sexta '+dm(s)+' gravada.');
  },
  lideranca(f){const q=f.getAll('quem');mudar(d=>{d.lideranca=f.getAll('frente').map((x,i)=>({frente:x.trim(),id:q[i]})).filter(x=>x.frente)});fechar()},
  mensagem(f){mudar(d=>{d.msgNiver=f.get('msg')});fechar()},
  oracao(f){const n=f.get('nome').trim();abrirZap('*Pedido de oração*'+(n?'\nNome: '+n:'')+'\n\n'+f.get('pedido').trim(),ZAP);fechar()},
  async github(f){
    const c={dono:f.get('dono').trim(),repo:f.get('repo').trim(),token:f.get('token').trim()};
    const r=await fetch(`https://api.github.com/repos/${c.dono}/${c.repo}`,{headers:{Authorization:'Bearer '+c.token}});
    if(!r.ok)GH.erro(r.status);
    gravar('github',c);return publicar();
  }
};

const explicar=e=>/fetch|network|load failed/i.test(e.message||'')?'Sem conexão com a internet. Tente de novo quando ela voltar.':e.message||'Algo deu errado.';
const rodar=(f,...a)=>{if(f)(async()=>f(...a))().catch(e=>{console.error(e);aviso(explicar(e))})};
document.addEventListener('click',e=>{const el=e.target.closest('[data-acao]');if(el)rodar(acoes[el.dataset.acao],el)});
document.addEventListener('change',e=>{const el=e.target.closest('[data-muda]');if(el)rodar(mudas[el.dataset.muda],el)});
document.addEventListener('submit',e=>{const f=e.target.closest('[data-form]');if(f){e.preventDefault();rodar(formularios[f.dataset.form],new FormData(f))}});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('[role=button][data-acao]')){e.preventDefault();e.target.click()}});

/* ===== 11. PARTIDA ===== */
const DESENHOS={
  inicio:'<path d="M3 11 12 4l9 7v9h-6v-6H9v6H3z"/>',
  escala:'<path d="M4 6h16v14H4zM4 10h16M8 3v5M16 3v5"/>',
  biblia:'<path d="M12 6c-2-1.5-5-2-9-2v14c4 0 7 .5 9 2 2-1.5 5-2 9-2V4c-4 0-7 .5-9 2zM12 6v14"/>',
  equipe:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.5-4 3-6 6.5-6s6 2 6.5 6M16 5a3.5 3.5 0 0 1 0 6.5M18 14.5c2 .8 3.2 2.6 3.5 5.5"/>',
  mais:'<path d="M4 7h16M4 12h16M4 17h16"/>'
};
$('#nav').innerHTML='<img src="logo.png" alt="" onerror="this.hidden=true">'+[['inicio','Início'],['escala','Escala'],['biblia','Bíblia'],['equipe','Equipe'],['mais','Mais']].map(([r,t])=>`<a href="#${r}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">${DESENHOS[r]}</svg>${t}</a>`).join('');
$('#dlg').addEventListener('close',()=>{estudio.vez++});
$('#dlg').addEventListener('click',e=>{
  if(e.target!==e.currentTarget)return;
  const r=e.currentTarget.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)fechar();
});
addEventListener('hashchange',()=>{desenhar();scrollTo(0,0)});
let diaAberto=hoje();
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)return;
  sincronizar();
  if(hoje()!==diaAberto){diaAberto=hoje();if(!$('#dlg').open)desenhar()}
});
leitura=ler('leitura',{l:'JHN',c:1,v:0});
if(!LIVRO[leitura.l])leitura={l:'JHN',c:1,v:0};
desenhar();
sincronizar();
ajustarIcone().catch(()=>{});
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
setTimeout(()=>garantirOffline().catch(()=>{}),4000);
