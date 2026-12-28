'use strict';

/* ===== FERRAMENTAS DE DESENHO ===== */
const F=(t,p=400)=>p+' '+t+'px "Libre Franklin",sans-serif';
const G=t=>'400 '+t+'px "League Gothic","Arial Narrow",sans-serif';
const carregarImg=src=>new Promise(ok=>{
  if(!src)return ok(null);
  const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=src;
});
let imgLogo=null;
async function preparar(){
  const fontes=Promise.all([G(80),F(30),F(30,700)].map(f=>document.fonts.load(f,'Ação'))).catch(()=>{});
  const limite=new Promise(r=>setTimeout(r,3000));
  if(!imgLogo)imgLogo=await carregarImg('logo.png');
  await Promise.race([fontes,limite]);
}
const semente=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0};
const sorteio=a=>()=>{
  a=(a+0x6D2B79F5)|0;
  let t=Math.imul(a^(a>>>15),1|a);
  t=(t+Math.imul(t^(t>>>7),61|t))^t;
  return((t^(t>>>14))>>>0)/4294967296;
};
const disco=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()};
const forma=(g,c,f)=>{g.fillStyle=c;g.beginPath();f();g.closePath();g.fill()};
const onda=(g,W,y,a,f,d,base,c)=>forma(g,c,()=>{
  g.moveTo(0,base);
  for(let x=0;x<=W+12;x+=12)g.lineTo(x,y+Math.sin(x*f+d)*a);
  g.lineTo(W+12,base);
});
function respingo(g,x,y,R,r,c){
  forma(g,c,()=>{for(let k=0;k<72;k++){const a=k/72*Math.PI*2,d=R*(.86+.16*r());g.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d)}});
  for(let k=0;k<70;k++){const a=r()*Math.PI*2,d=R*(1+.28*r()*r());disco(g,x+Math.cos(a)*d,y+Math.sin(a)*d,R*.035*r()*r()+2,c)}
  for(let k=0;k<7;k++){
    const u=x+(r()-.5)*R*1.3,w=R*(.02+.03*r()),a=R*(.2+.32*r()),b=y+Math.sqrt(Math.max(0,R*R*.7-(u-x)*(u-x)));
    g.fillStyle=c;g.fillRect(u-w/2,b,w,a);disco(g,u,b+a,w/2+1,c);
  }
}
function quebrar(g,t,larg){
  const linhas=[];let atual='';
  for(const p of t.split(/\s+/)){
    const n=atual?atual+' '+p:p;
    if(atual&&g.measureText(n).width>larg){linhas.push(atual);atual=p}else atual=n;
  }
  if(atual)linhas.push(atual);
  return linhas;
}
function encaixar(g,t,larg,alt,max,min){
  for(let s=max;;s-=4){
    g.font=G(s);
    const l=quebrar(g,t,larg),h=l.length*s*1.04;
    if(h<=alt||s<=min)return{s,l,h};
  }
}
function umaLinha(g,t,larg,max,fonte=G){
  let s=max;g.font=fonte(s);
  while(g.measureText(t).width>larg&&s>20){s-=4;g.font=fonte(s)}
  return s;
}

/* Três combinações com as cores do projeto: f fundo, t tinta, l luz, x texto, d destaque */
const PAL=[
  {f:'#000',t:'#ED3237',l:'#fff',x:'#fff',d:'#ED3237'},
  {f:'#ED3237',t:'#000',l:'#fff',x:'#fff',d:'#000'},
  {f:'#fff',t:'#000',l:'#ED3237',x:'#000',d:'#ED3237'}
];

/* ===== CENAS =====
   Cada cena tem as palavras que a chamam. O app conta quais aparecem no versículo e escolhe a que combina mais. */
const CENAS=[
  ['cruz',/\b(cruz|crucific|sangue|morreu|morrer|morte\b|pecad|salv|perdo|resgat|unigenito|filho unico|ferid)/g,(g,W,y,h,r,p)=>{
    const c=W*(.32+.36*r()),k=h/100;
    disco(g,c,y+42*k,38*k,p.t);
    forma(g,p.t,()=>{g.moveTo(0,y+h);g.lineTo(0,y+92*k);g.quadraticCurveTo(c,y+64*k,W,y+92*k);g.lineTo(W,y+h)});
    g.fillStyle=p.l;g.fillRect(c-4*k,y+10*k,8*k,70*k);g.fillRect(c-21*k,y+27*k,42*k,8*k);
  }],
  ['rocha',/\b(rocha|refugio|fortaleza|escudo|castelo|torre|abrigo|proteg|muro)/g,(g,W,y,h,r,p)=>{
    const esq=r()<0.5,c=W*(esq?0.28:0.72),b=esq?W:0,k=h/100;
    forma(g,p.l,()=>{g.moveTo(c,y+20*k);g.lineTo(b,y+2*k);g.lineTo(b,y+38*k)});
    forma(g,p.t,()=>{g.moveTo(c-6*k,y+28*k);g.lineTo(c+6*k,y+28*k);g.lineTo(c+10*k,y+82*k);g.lineTo(c-10*k,y+82*k)});
    g.fillStyle=p.f;g.fillRect(c-8*k,y+42*k,16*k,5*k);g.fillRect(c-10*k,y+60*k,20*k,5*k);
    g.fillStyle=p.t;g.fillRect(c-4.5*k,y+14*k,9*k,12*k);
    forma(g,p.t,()=>{g.moveTo(c-7*k,y+14*k);g.lineTo(c,y+6*k);g.lineTo(c+7*k,y+14*k)});
    forma(g,p.t,()=>{g.moveTo(c-46*k,y+h);g.lineTo(c-30*k,y+84*k);g.lineTo(c-14*k,y+77*k);g.lineTo(c+16*k,y+79*k);g.lineTo(c+32*k,y+88*k);g.lineTo(c+44*k,y+h)});
    onda(g,W,y+89*k,1.6*k,.02,r()*6,y+h,p.f);
    onda(g,W,y+94*k,1.6*k,.024,r()*6,y+h,p.t);
  }],
  ['fogo',/\b(fogo|brasa|chamas|arde|queim|espirito)/g,(g,W,y,h,r,p)=>{
    const fora=p.f==='#ED3237'?'#000':'#ED3237',dentro=p.f==='#fff'?'#000':'#fff';
    const lingua=(x,w,a,cor)=>{
      const s=r()<0.5?-1:1,b=y+h;
      forma(g,cor,()=>{
        g.moveTo(x-w,b);
        g.bezierCurveTo(x-w*1.2,b-a*.5,x-s*w*.2,b-a*.55,x+s*w*.25,b-a);
        g.bezierCurveTo(x+w*.35,b-a*.6,x+w*1.3,b-a*.45,x+w,b);
      });
    };
    for(let k=0;k<9;k++)lingua(W*(k+.3+r()*.4)/9,W*(.09+.04*r()),h*(.5+.45*r()),fora);
    for(let k=0;k<7;k++)lingua(W*(k+.3+r()*.4)/7,W*(.05+.02*r()),h*(.22+.26*r()),dentro);
  }],
  ['colheita',/\b(seara|colh|ceif|seme|trigo|pao\b|paes|fruto|trabalhador|lavour|planta)/g,(g,W,y,h,r,p)=>{
    disco(g,W*(.3+.4*r()),y+h*.42,h*.3,p.l);
    for(let k=0;k<24;k++){
      const x=(k+.5)*W/24+(r()-.5)*20,t=y+h*(.2+.32*r()),v=(r()-.5)*70;
      g.strokeStyle=p.t;g.lineWidth=5;g.beginPath();g.moveTo(x,y+h);g.quadraticCurveTo(x,y+h*.6,x+v,t);g.stroke();
      for(let j=0;j<7;j++)for(const s of[-1,1]){
        g.save();g.translate(x+v*(1-j*.05)+s*10,t+j*19);g.rotate(s*.45);
        g.fillStyle=p.t;g.beginPath();g.ellipse(0,0,7,14,0,0,Math.PI*2);g.fill();g.restore();
      }
    }
  }],
  ['palavra',/\b(palavra|escritura|livro|lei\b|mandament|ensin|medit|estatut)/g,(g,W,y,h,r,p)=>{
    const c=W/2,b=y+h*.88,L=W*.36,A=h*.36,m=b-A*.4;
    for(let k=0;k<11;k++){
      const a=Math.PI*(1.1+k*.08),d=.03;
      forma(g,p.l,()=>{for(const[R,q]of[[h*.42,-d],[h*.68,-d*1.4],[h*.68,d*1.4],[h*.42,d]])g.lineTo(c+Math.cos(a+q)*R,m+Math.sin(a+q)*R)});
    }
    for(const s of[-1,1]){
      forma(g,p.t,()=>{
        g.moveTo(c,b);g.bezierCurveTo(c+s*L*.3,b-A*.3,c+s*L*.7,b-A*.28,c+s*L,b-A*.1);
        g.lineTo(c+s*L,b-A*1.05);g.bezierCurveTo(c+s*L*.7,b-A*1.23,c+s*L*.3,b-A*1.25,c,b-A*.95);
      });
      g.strokeStyle=p.f;g.lineWidth=7;
      for(let j=0;j<4;j++){
        const q=b-A*(.32+.17*j);
        g.beginPath();g.moveTo(c+s*L*.12,q-A*.05);g.bezierCurveTo(c+s*L*.35,q-A*.17,c+s*L*.65,q-A*.15,c+s*L*.88,q-A*.05);g.stroke();
      }
    }
    g.fillStyle=p.f;g.fillRect(c-3,b-A*.95,6,A*.95);
  }],
  ['coroa',/\b(rei\b|reis\b|reino|trono|coroa|gloria|vitoria|venc|leao|majestade)/g,(g,W,y,h,r,p)=>{
    const c=W/2,k=h/100,L=66*k;
    forma(g,p.t,()=>{for(const[a,b]of[[-1,78],[-1.12,30],[-.52,54],[0,14],[.52,54],[1.12,30],[1,78]])g.lineTo(c+a*L,y+b*k)});
    for(const[a,b]of[[-1.12,26],[0,10],[1.12,26]])disco(g,c+a*L,y+b*k,5*k,p.l);
    g.fillStyle=p.l;g.fillRect(c-L,y+82*k,2*L,6*k);
  }],
  ['asas',/\b(asas|aguia|voa|livre|libert|liberdade|paz\b|descans|pomba|alivi)/g,(g,W,y,h,r,p)=>{
    disco(g,W*(.35+.3*r()),y+h*.5,h*.38,p.t);
    for(let j=0;j<8;j++){
      const s=h*(.05+.09*r()),x=W*(.1+.8*r()),q=y+h*(.15+.7*r());
      forma(g,p.l,()=>{
        g.moveTo(x-s*2,q-s*.5);g.quadraticCurveTo(x-s*.9,q-s*1.1,x,q);g.quadraticCurveTo(x+s*.9,q-s*1.1,x+s*2,q-s*.5);
        g.quadraticCurveTo(x+s*.9,q-s*.5,x,q+s*.4);g.quadraticCurveTo(x-s*.9,q-s*.5,x-s*2,q-s*.5);
      });
    }
  }],
  ['arvore',/\b(arvore|raiz|videira|ramos?\b|galhos?\b|jardim|flor|folha)/g,(g,W,y,h,r,p)=>{
    const c=W*(.35+.3*r()),k=h/100;
    forma(g,p.t,()=>{g.moveTo(c-12*k,y+88*k);g.quadraticCurveTo(c-2*k,y+70*k,c-3.5*k,y+40*k);g.lineTo(c+3.5*k,y+40*k);g.quadraticCurveTo(c+2*k,y+70*k,c+12*k,y+88*k)});
    for(let j=0;j<22;j++){const a=r()*6.28,d=26*k*Math.sqrt(r());disco(g,c+Math.cos(a)*d*1.5,y+34*k+Math.sin(a)*d*.8,(7+5*r())*k,p.t)}
    for(let j=0;j<12;j++){const a=r()*6.28,d=26*k*Math.sqrt(r());disco(g,c+Math.cos(a)*d*1.4,y+34*k+Math.sin(a)*d*.8,2.2*k,p.l)}
    g.fillStyle=p.t;g.fillRect(0,y+88*k,W,12*k);
  }],
  ['aguas',/\b(aguas?\b|mar\b|mares|rios?\b|sede\b|ondas|fonte|beb|batiz|peix|pesc|barco|chuva)/g,(g,W,y,h,r,p)=>{
    disco(g,W/2,y+h*.36,h*.32,p.l);
    for(let k=0;k<7;k++)onda(g,W,y+h*(.38+k*.095),h*(.018+k*.006),(2+2*r())*6.28/W,r()*6,y+h,k%2?p.f:p.t);
  }],
  ['montes',/\b(montes?\b|montanha|alturas|socorro|elev|outeiro|colina)/g,(g,W,y,h,r,p)=>{
    disco(g,W*(.3+.4*r()),y+h*.34,h*.25,p.l);
    for(let k=0;k<3;k++)forma(g,k===1?p.f:p.t,()=>{
      const b=y+h*(.55+k*.17),a=h*(.34-k*.08);let x=0,alto=r()<0.5;
      g.moveTo(0,y+h);g.lineTo(0,b);
      while(x<W){x+=W*(.09+.11*r());alto=!alto;g.lineTo(x,alto?b-a*(.55+.45*r()):b)}
      g.lineTo(x,y+h);
    });
  }],
  ['caminho',/\b(caminh|veredas?|passos?\b|andar|anda\b|guia|dirig|porta\b|seguir|segue|corr(er|o\b|amos))/g,(g,W,y,h,r,p)=>{
    const z=y+h*.4,c=W*(.38+.24*r());
    disco(g,c,z,h*.3,p.l);
    g.fillStyle=p.t;g.fillRect(0,z,W,h*.6);
    forma(g,p.f,()=>{
      g.moveTo(c-5,z);g.bezierCurveTo(c+W*.26,z+h*.14,c-W*.38,z+h*.26,W*.1,y+h);
      g.lineTo(W*.62,y+h);g.bezierCurveTo(c-W*.02,z+h*.3,c+W*.4,z+h*.14,c+5,z);
    });
  }],
  ['luz',/\b(luz|lampada|ilumin|resplandec|brilh|trevas|escurid|sol\b)/g,(g,W,y,h,r,p)=>{
    const c=W*(.3+.4*r()),b=y+h;
    for(let k=0;k<13;k++){
      const a=Math.PI*(1+(k+.5)/13),d=.075;
      forma(g,p.t,()=>{for(const[R,q]of[[.5,-d*.6],[.98,-d],[.98,d],[.5,d*.6]])g.lineTo(c+Math.cos(a+q)*h*R,b+Math.sin(a+q)*h*R)});
    }
    disco(g,c,b,h*.42,p.l);
  }],
  ['noite',/\b(ceus?\b|estrela|noite|criou|criac|anjos?\b|infinit|universo|eternid)/g,(g,W,y,h,r,p)=>{
    for(let k=0;k<90;k++)disco(g,r()*W,y+r()*h*.78,1.5+r()*r()*6,p.l);
    const brilho=(x,v,R)=>forma(g,p.l,()=>{g.moveTo(x,v-R);g.quadraticCurveTo(x,v,x+R,v);g.quadraticCurveTo(x,v,x,v+R);g.quadraticCurveTo(x,v,x-R,v);g.quadraticCurveTo(x,v,x,v-R)});
    brilho(W*(.2+.6*r()),y+h*.3,h*.2);brilho(W*(.1+.8*r()),y+h*.45,h*.09);
    forma(g,p.t,()=>{g.moveTo(0,y+h);g.lineTo(0,y+h*.8);g.quadraticCurveTo(W*.3,y+h*.58,W*.6,y+h*.8);g.quadraticCurveTo(W*.82,y+h*.95,W,y+h*.76);g.lineTo(W,y+h)});
  }],
  ['coracao',/\b(corac|am(or|ou|a|ai|ar|ado|ados|em)\b|irmaos?\b|compaix|bondos)/g,(g,W,y,h,r,p)=>{
    const c=W/2,m=y+h*.52;
    for(let k=5;k>=0;k--){
      const t=h*(.14+k*.075);
      forma(g,k===0?p.l:k%2?p.t:p.f,()=>{
        g.moveTo(c,m+t*.9);
        g.bezierCurveTo(c-t*1.7,m-t*.1,c-t*.9,m-t*1.2,c,m-t*.4);
        g.bezierCurveTo(c+t*.9,m-t*1.2,c+t*1.7,m-t*.1,c,m+t*.9);
      });
    }
  }],
  ['cidade',/\b(envi|ide\b|vao\b|nac(ao|oes)|evangelh|boas.nov|anunci|proclam|preg|testemunh|cidade|povos?\b|mundo|embaixador)/g,(g,W,y,h,r,p)=>{
    disco(g,W*(.2+.6*r()),y+h*.3,h*.2,p.l);
    for(let x=-10;x<W;){
      const w=W*(.06+.07*r()),a=h*(.28+.44*r()),t=y+h-a;
      g.fillStyle=p.t;g.fillRect(x,t,w+1,a);
      if(r()<0.3)g.fillRect(x+w*.45,t-h*.07,w*.1,h*.07);
      g.fillStyle=p.f;
      for(let v=t+20;v<y+h-26;v+=36)for(let u=x+14;u<x+w-18;u+=28)if(r()<0.5)g.fillRect(u,v,12,18);
      x+=w+(r()<0.25?10:0);
    }
  }],
  ['amanhecer',/\b(manha|novos?\b|novas?\b|ressu|viv|vida|misericord|renov|esperanc|alegr|gozo)/g,(g,W,y,h,r,p)=>{
    const c=W/2,b=y+h*.9,R=h*.84;
    g.save();g.beginPath();g.arc(c,b,R,Math.PI,0);g.clip();
    g.fillStyle=p.t;g.fillRect(c-R,b-R,2*R,R);
    g.fillStyle=p.f;for(let k=0;k<6;k++)g.fillRect(c-R,b-R*(.66-k*.115),2*R,R*(.014+.009*k));
    g.restore();
    g.fillStyle=p.l;g.fillRect(0,b,W,h*.025);
  }]
];

/* ===== PEÇAS PRONTAS ===== */
function rodape(g,W,H){
  const a=130,y=H-a;let x=60;
  g.fillStyle='#000';g.fillRect(0,y,W,a);
  if(imgLogo){const h=108,w=h*imgLogo.naturalWidth/imgLogo.naturalHeight;g.drawImage(imgLogo,x,y+11,w,h);x+=w+26}
  g.textAlign='left';g.textBaseline='alphabetic';g.fillStyle='#fff';
  g.font=F(34,700);g.fillText('Projeto Isaías 6:8',x,y+60);
  g.font=F(28);g.fillText('@isaias6_8',x,y+98);
}
function tela(cv,cor){
  const g=cv.getContext('2d');
  g.fillStyle=cor;g.fillRect(0,0,cv.width,cv.height);
  g.textAlign='left';g.textBaseline='alphabetic';
  return g;
}

function arteVersiculo(cv,v,n){
  const W=cv.width,H=cv.height,s=semente(v.ref),r=sorteio(s+n*7919),limpo=semAcento(v.texto),t=v.texto.length;
  let c=CENAS.map(x=>[x,(limpo.match(x[1])||[]).length]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>x[0]);
  if(!c.length)c=CENAS.filter(x=>['montes','luz','amanhecer'].includes(x[0]));
  const p=PAL[(s+n+Math.floor(n/3))%3],g=tela(cv,p.f);
  const topo=H>1500?190:90,alto=(H-130)*(t>600?0:t>260?0.34:0.42),y=H-130-alto;
  if(alto){
    g.save();g.beginPath();g.rect(0,y,W,alto);g.clip();
    c[n%c.length][2](g,W,y,alto,r,p);
    g.fillStyle=p.f;for(let k=0;k<420;k++){const q=1+r()*r()*4;g.fillRect(r()*W,y+r()*alto,q,q)}
    g.restore();
  }
  const b=encaixar(g,'“'+v.texto+'”',W-160,y-topo-110,150,38);
  g.fillStyle=p.x;b.l.forEach((l,i)=>g.fillText(l,80,topo+b.s*.86+i*b.s*1.04));
  g.fillStyle=p.d;g.font=F(40,700);g.fillText(v.ref+(v.sigla?', '+v.sigla:''),80,topo+b.h+62);
  rodape(g,W,H);
}

function arteSexta(cv,s,n){
  const W=cv.width,H=cv.height,p=PAL[(n+1)%3],verm=p===PAL[1],forte=verm?'#fff':'#ED3237',fina=verm?'#000':p.x;
  const g=tela(cv,p.f),e=escala(s),o=H>1500?230:0,mes=MESES[Number(s.slice(5,7))-1],d=s.slice(8);
  g.fillStyle=fina;g.font=G(96);g.fillText('Evangelismo',64,130+o);
  g.fillStyle=forte;g.font=G(620);g.fillText(d,52,660+o);
  const x=52+g.measureText(d).width+34;
  g.fillStyle=fina;umaLinha(g,mes,W-x-50,150);g.fillText(mes,x,580+o);
  g.font=F(40,700);g.fillText('sexta-feira',x+4,648+o);
  g.fillRect(64,710+o,W-128,8);
  if(e.cancelado){
    const b=encaixar(g,'Não haverá evangelismo nesta sexta',W-128,320,150,60);
    b.l.forEach((l,i)=>g.fillText(l,64,740+o+b.s+i*b.s*1.04));
  }else{
    const bloco=(u,rotulo,a,c)=>{
      g.font=F(32,700);g.fillText(rotulo,u,775+o);
      umaLinha(g,nome(a),440,150);g.fillText(nome(a),u,910+o);
      umaLinha(g,'Cobertura: '+nome(c),450,32,F);g.fillText('Cobertura: '+nome(c),u,965+o);
    };
    bloco(64,'Ministração',e.m,e.mc);bloco(570,'Intercessão',e.i,e.ic);
  }
  if(e.local){g.font=F(36,700);quebrar(g,e.local,W-128).slice(0,2).forEach((l,i)=>g.fillText(l,64,1030+o+i*46))}
  g.fillStyle=forte;g.font=G(84);g.fillText('Eis-me aqui, envia-me a mim.',64,H-175);
  rodape(g,W,H);
}

const alturaMes=(a,m)=>{
  const f=sextasDoMes(a,m).filter(s=>escala(s)).length,e=eventosDoMes(a,m).length;
  return Math.max(1350,330+f*190+(e?120+e*62:0)+170);
};
function arteMes(cv,a,m,n){
  const W=cv.width,H=cv.height,p=PAL[n%3],verm=p===PAL[1],forte=verm?'#fff':'#ED3237',fina=verm?'#000':p.x;
  const g=tela(cv,p.f),sx=sextasDoMes(a,m).filter(s=>escala(s)),evs=eventosDoMes(a,m),titulo=maiuscula(MESES[m]);
  g.fillStyle=forte;g.font=G(210);g.fillText(titulo,56,215);
  const x=56+g.measureText(titulo).width+28;
  g.fillStyle=fina;g.font=G(90);g.fillText(String(a),x,215);
  let y=250;
  if(sx.length){g.font=F(28,700);g.fillText('Ministração',230,y+36);g.fillText('Intercessão',650,y+36);y+=60}
  for(const s of sx){
    const e=escala(s);
    g.fillStyle=fina;g.fillRect(60,y,W-120,5);
    g.fillStyle=forte;g.font=G(150);g.fillText(s.slice(8),60,y+150);
    g.fillStyle=fina;
    if(e.cancelado){g.font=G(70);g.fillText('Não haverá evangelismo',230,y+115)}
    else{
      const coluna=(u,b,c)=>{
        umaLinha(g,nome(b),390,84);g.fillText(nome(b),u,y+98);
        umaLinha(g,'Cobertura: '+nome(c),390,28,F);g.fillText('Cobertura: '+nome(c),u,y+144);
      };
      coluna(230,e.m,e.mc);coluna(650,e.i,e.ic);
    }
    y+=190;
  }
  if(evs.length){
    g.fillStyle=fina;g.fillRect(60,y,W-120,5);g.font=G(70);g.fillText('Reuniões e eventos',60,y+85);y+=120;
    for(const e of evs){
      const t=e.titulo+(e.hora?', '+e.hora.replace(':','h'):'');
      g.fillStyle=forte;g.font=G(54);g.fillText(dm(e.data),60,y+42);
      g.fillStyle=fina;umaLinha(g,t,W-270,34,q=>F(q,700));g.fillText(t,200,y+38);y+=62;
    }
  }
  rodape(g,W,H);
}

async function arteNiver(cv,m,n){
  const foto=await carregarImg(m.foto),W=cv.width,H=cv.height,cy=H*.33,R=270,N=m.nome.toUpperCase();
  const[f,b,a]=[['#000','#ED3237','#fff'],['#ED3237','#000','#fff'],['#fff','#ED3237','#000']][n%3];
  const g=tela(cv,f),r=sorteio(semente(m.id)+n*31);
  respingo(g,W/2,cy,390,r,b);
  disco(g,W/2,cy,R+14,a);
  g.save();g.beginPath();g.arc(W/2,cy,R,0,Math.PI*2);g.clip();
  if(foto)g.drawImage(foto,W/2-R,cy-R,2*R,2*R);
  else{g.fillStyle=f;g.fillRect(W/2-R,cy-R,2*R,2*R);g.fillStyle=a;g.textAlign='center';g.font=G(440);g.fillText(N.charAt(0),W/2,cy+160)}
  g.restore();
  g.textAlign='center';g.fillStyle=a;
  const base=cy+700,s=umaLinha(g,N,W-120,230);
  g.fillText(N,W/2,base);
  g.font=G(86);g.fillText('Feliz aniversário',W/2,base-s*.78-22);
  if(m.nasc){g.font=F(34,700);g.fillText(diaNiver(m.nasc),W/2,base+54)}
  if(H>1500){g.font=G(72);g.fillText('“O Senhor te abençoe e te guarde”',W/2,base+220);g.font=F(34);g.fillText('Números 6:24',W/2,base+280)}
  rodape(g,W,H);
}

/* Ícone do app: logo sobre fundo preto */
async function desenharIcone(t){
  await preparar();
  if(!imgLogo)throw new Error('Não achei o logo. Envie o arquivo logo.png para o GitHub primeiro.');
  const cv=document.createElement('canvas');cv.width=cv.height=t;
  const g=tela(cv,'#000'),k=Math.min(t*.76/imgLogo.naturalWidth,t*.76/imgLogo.naturalHeight),w=imgLogo.naturalWidth*k,h=imgLogo.naturalHeight*k;
  g.drawImage(imgLogo,(t-w)/2,(t-h)/2,w,h);
  return cv;
}

/* ===== ESTÚDIO: prévia, troca de arte e envio ===== */
const CELULAR=matchMedia('(pointer:coarse)').matches;
const estudio={vez:0};
function abrirEstudio(op){
  Object.assign(estudio,{op,n:0,status:false,arquivo:null});
  modal(op.titulo,`<canvas id="arte" role="img" aria-label="Prévia da arte"></canvas>
  <div class="botoes"><button class="bt cheio" data-acao="enviarArte">Enviar arte no WhatsApp</button><button class="bt" data-acao="enviarTexto">Enviar só o texto</button></div>
  <div class="botoes"><button class="bt mini" data-acao="outraArte">Outra arte</button>${op.altura?'':'<button class="bt mini" data-acao="formato">Formato status</button>'}<button class="bt mini" data-acao="baixarArte">Baixar imagem</button></div>
  <label class="campo" style="margin-top:20px">Mensagem<textarea id="msgArte" rows="6">${esc(op.texto)}</textarea></label>`);
  return pintar();
}
async function pintar(){
  const vez=++estudio.vez,cv=$('#arte');
  estudio.arquivo=null;
  await preparar();
  if(!cv||vez!==estudio.vez)return;
  cv.width=1080;cv.height=estudio.op.altura||(estudio.status?1920:1350);
  await estudio.op.pintar(cv,estudio.n);
  cv.toBlob(b=>{if(b&&vez===estudio.vez)estudio.arquivo=new File([b],estudio.op.arquivo+'.jpg',{type:'image/jpeg'})},'image/jpeg',.92);
}
async function enviarArte(){
  const a=estudio.arquivo,t=$('#msgArte').value;
  if(!a)return aviso('A arte ainda está sendo preparada. Toque de novo em um instante.');
  if(CELULAR&&navigator.canShare&&navigator.canShare({files:[a]})){
    try{await navigator.share({files:[a],text:t})}
    catch(e){if(e.name!=='AbortError')aviso('O compartilhamento não abriu. Use "Baixar imagem".')}
    return;
  }
  baixar(a,a.name);abrirZap(t);aviso('Imagem baixada. Anexe na conversa do WhatsApp que abriu.');
}
