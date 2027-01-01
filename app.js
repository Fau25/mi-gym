'use strict';
const VERSION='v22';
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const pad=n=>String(n).padStart(2,'0'),iso=(d=new Date())=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const dt=s=>new Date(s+'T12:00:00'),fd=s=>dt(s).toLocaleDateString('es-ES',{day:'numeric',month:'short'});
const num=v=>{const n=parseFloat(String(v??'').replace(',','.'));return isFinite(n)?n:null},f=n=>n==null?'–':(Math.round(n*100)/100).toLocaleString('es-ES');
// Ejercicios de Mi Gym (ids con número = su dibujo en img/) más pierna. Nombre, series, rep. mínimas y máximas, salto en kg, descanso en s, músculo
const CAT={g0596:['Aperturas en máquina',3,8,8,2.5,75,'Pecho'],g0757:['Press inclinado en Smith',3,8,8,2.5,120,'Pecho'],g1299:['Press inclinado en máquina',3,8,8,2.5,120,'Pecho'],g0251:['Fondos para pecho (kg de lastre)',3,8,8,2.5,120,'Pecho'],
g1454:['Press de hombro en máquina',3,8,8,2.5,120,'Hombro'],g0310:['Elevación frontal',3,8,8,1,60,'Hombro'],polhom:['Elevación en polea para hombros',3,8,8,1.25,60,'Hombro'],g3880:['Elevación lateral en polea',3,8,8,1.25,60,'Hombro'],
g0241:['Extensión en polea con barra',3,8,8,2.5,75,'Tríceps'],g0194:['Extensión sobre la cabeza en polea',3,8,8,2.5,75,'Tríceps'],
g0313:['Curl martillo',3,8,8,1,75,'Bíceps'],g0285:['Curl alterno con mancuernas',3,8,8,1,75,'Bíceps'],g0031:['Curl con barra',3,8,8,2.5,75,'Bíceps'],
g0239:['Remo sentado en polea',3,8,8,2.5,90,'Espalda'],g0197:['Jalón al pecho',3,8,8,2.5,90,'Espalda'],g0588:['Remo en máquina agarre estrecho',3,8,8,2.5,90,'Espalda'],
prensa:['Prensa de piernas',3,8,8,5,120,'Pierna'],fem:['Curl femoral',3,8,8,2.5,90,'Pierna'],gem:['Gemelo en máquina',3,8,8,5,60,'Pierna'],hack:['Sentadilla hack',3,8,8,5,120,'Pierna'],ext:['Extensión de cuádriceps',3,8,8,2.5,75,'Pierna'],rum:['Peso muerto rumano',3,8,8,2.5,120,'Pierna'],abd:['Abdominal en máquina o polea',3,8,8,2.5,60,'Abdomen']};
const EMP='g0596 g0757 g1299 g0251 g1454 g0310 polhom g3880 g0241 g0194',TIR='g0313 g0285 g0031 g0239 g0197 g0588';
// Día: id, nombre, ejercicios, día de la semana (1 = lunes), músculos
const PL={4:[['L','Lunes',EMP,1,'Pecho, hombro y tríceps'],['M','Martes',TIR+' prensa fem gem',2,'Bíceps, espalda y pierna'],['J','Jueves',EMP,4,'Pecho, hombro y tríceps'],['V','Viernes',TIR+' hack rum abd',5,'Bíceps, espalda y pierna']],
3:[['L','Lunes',EMP,1,'Pecho, hombro y tríceps'],['X','Miércoles',TIR+' prensa fem gem',3,'Bíceps, espalda y pierna'],['V','Viernes','g0757 g1454 g0197 g0588 g0241 g0031 hack rum abd',5,'Cuerpo entero']],
5:[['L','Lunes',EMP,1,'Pecho, hombro y tríceps'],['M','Martes',TIR,2,'Bíceps y espalda'],['X','Miércoles','prensa fem ext rum gem abd',3,'Pierna'],['J','Jueves',EMP,4,'Pecho, hombro y tríceps'],['V','Viernes',TIR,5,'Bíceps y espalda']]};
// ---------- Datos: solo en este dispositivo (localStorage), nunca en el repositorio ----------
const LS='migym-datos',LEE=()=>{try{return JSON.parse(localStorage.getItem(LS)||'{}')}catch{return{}}};
let BD=LEE();const oyen=[];
const clon=x=>JSON.parse(JSON.stringify(x)),foto=p=>({exists:p in BD,id:p.split('/')[1],data:()=>clon(BD[p])});
function escribe(n){localStorage.setItem(LS,JSON.stringify(n));BD=n;oyen.forEach(f=>f())}
const db={doc:p=>({onSnapshot(f){const g=()=>f(foto(p));oyen.push(g);g()},async set(v){escribe({...BD,[p]:clon(v)})},async delete(){const n={...BD};delete n[p];escribe(n)}}),
 collection:c=>({onSnapshot(f){const g=()=>f({docs:Object.keys(BD).filter(k=>k.startsWith(c+'/')).map(foto)});oyen.push(g);g()}})};
addEventListener('storage',e=>{if(e.key===LS){BD=LEE();oyen.forEach(f=>f())}});
// ---------- Imágenes privadas (IndexedDB, nunca en el repositorio) ----------
let IMG={};const CODIGOS=new Set(Object.keys(CAT).filter(k=>/^g\d{4}$/.test(k)).map(k=>k.slice(1)));
const imgValida=s=>typeof s==='string'&&s.length<600000&&/^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(s);
const idb=()=>new Promise((ok,ko)=>{const r=indexedDB.open('migym',1);r.onupgradeneeded=()=>r.result.createObjectStore('img');r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)});
async function imgCargar(){const d=await idb();return new Promise(ok=>{const o={},c=d.transaction('img').objectStore('img').openCursor();c.onsuccess=()=>{const k=c.result;if(k){o[k.key]=k.value;k.continue()}else ok(o)};c.onerror=()=>ok(o)})}
async function imgGuardar(o){const d=await idb();return new Promise((ok,ko)=>{const t=d.transaction('img','readwrite'),s=t.objectStore('img');for(const k in o)s.put(o[k],k);t.oncomplete=ok;t.onerror=()=>ko(t.error)})}
// ---------- Copia de datos: al importar se comprueba todo, campo a campo ----------
function limpia(d){const o={},N=(v,a,b)=>typeof v==='number'&&isFinite(v)&&v>=a&&v<=b,T=(v,n)=>typeof v==='string'?v.slice(0,n):'',ID=/^[a-zA-Z0-9]{1,20}$/,FE=/^\d{4}-\d\d-\d\d$/;
 const p=d['gym/perfil'];if(p&&N(p.edad,14,90)&&N(p.alt,130,220)&&N(p.kg,35,220)&&/^[hm]$/.test(p.sexo)&&[3,4,5].includes(p.dias)&&N(p.act,1,2.5))o['gym/perfil']={edad:p.edad,alt:p.alt,kg:p.kg,sexo:p.sexo,dias:p.dias,act:p.act};
 const r=d['gym/rutina'];if(r?.ex&&Array.isArray(r.dias)){const ex={};for(const[k,e]of Object.entries(r.ex))if(ID.test(k)&&e&&N(e.s,1,10)&&N(e.a,1,100)&&N(e.b,e.a,100)&&N(e.inc,.1,50)&&N(e.d,5,900))ex[k]={n:T(e.n,60),g:T(e.g,30),s:e.s,a:e.a,b:e.b,inc:e.inc,d:e.d,kg:N(e.kg,0,500)?e.kg:null,kgAt:N(e.kgAt,0,9e12)?e.kgAt:0,pr:N(e.pr,1,60)?e.pr:null};
  const di=r.dias.filter(x=>x&&ID.test(x.id)&&Array.isArray(x.l)).slice(0,7).map(x=>({id:x.id,n:T(x.n,30),m:T(x.m,60),w:N(x.w,1,7)?x.w:null,l:x.l.filter(i=>Object.hasOwn(ex,i))})).filter(x=>x.l.length);if(di.length)o['gym/rutina']={ex,dias:di}}
 const m=d['gym/menu'];if(m){const n={};for(let i=1;i<8;i++)n[i]={c:T(m[i]?.c,120),n:T(m[i]?.n,120)};o['gym/menu']=n}
 for(const[k,v]of Object.entries(d)){const[c,f]=k.split('/');if(!v||!FE.test(f||''))continue;if(c==='medidas'&&N(v.kg,35,220))o[k]={f,kg:v.kg,...(N(v.cin,40,200)?{cin:v.cin}:{})};if(c==='dias')o[k]={f,...Object.fromEntries(['crea','prot','com','sue'].map(h=>[h,v[h]===true]))}}
 return o}
// Cambios de ejercicios pedidos después de tener datos guardados: se aplican al abrir y al importar una copia antigua
const CAMBIA={g0203:'polhom',g0430:null};
function migra(d){const r=d['gym/rutina'];if(!r||!Object.keys(CAMBIA).some(k=>r.ex[k]))return d;const n=clon(r);
 for(const[a,b]of Object.entries(CAMBIA)){if(b&&n.ex[a]&&!n.ex[b]){const[t,s,x,y,inc,de,g]=CAT[b];n.ex[b]={n:t,g,s,a:x,b:y,inc,d:de,kg:null,kgAt:0}}
  for(const q of n.dias)q.l=[...new Set(q.l.map(i=>i===a?b:i).filter(Boolean))];delete n.ex[a]}
 n.dias=n.dias.filter(q=>q.l.length);return{...d,'gym/rutina':n}}
const copiaTxt=()=>JSON.stringify({tipo:'migym-datos',v:VERSION,fecha:iso(),datos:BD});
async function importa(f){try{const d=JSON.parse(await f.text()),im={};if(!/^migym-(datos|imagenes)$/.test(d?.tipo))throw 0;
  for(const[k,s]of Object.entries(d.img||{}))if(CODIGOS.has(k)&&imgValida(s))im[k]=s;const o=d.tipo==='migym-datos'&&d.datos?limpia(d.datos):{},no=Object.keys(o).length,ni=Object.keys(im).length;if(!no&&!ni)throw 0;
  if(ni){await imgGuardar(im);Object.assign(IMG,im)}if(no){F={};keep();escribe(migra({...BD,...o}));if(BD['gym/perfil']&&BD['gym/rutina'])tab='hoy'}
  draw();scrollTo(0,0);say(no&&ni?'Datos e imágenes importados.':no?'Datos importados.':ni+' imágenes importadas.')}catch{say('Ese archivo no es una copia de Mi Gym.',6000)}}
const INI='2027-01-04',TABS=[['hoy','Entreno','<path d="M6 7v10M18 7v10M3 9.5v5M21 9.5v5M6 12h12"/>'],['rutina','Rutina','<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>'],['dieta','Dieta','<path d="M7 3v7a2.5 2.5 0 0 0 5 0V3M9.5 12.5V21M17 21v-7h-2V8c0-3 1.5-5 2-5z"/>'],['progreso','Progreso','<path d="M5 20V12M12 20V5M19 20v-9"/>'],['perfil','Mis datos','<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c.8-4 3.600-6 7.500-6s6.700 2 7.500 6"/>']];
const D={perfil:undefined,rutina:undefined,medidas:[],dias:[]};
let abre=null,rutEd=false,gSel=null,editM=false,tab='hoy',F={},diaSel=null,pend=false,tick=null,mt=null;
try{F=JSON.parse(localStorage.getItem('migym-borrador')||'{}')}catch{}
const keep=()=>{try{localStorage.setItem('migym-borrador',JSON.stringify(F))}catch{}};
const val=(id,d='')=>F[id]??d,clr=p=>{for(const k in F)if(k.startsWith(p))delete F[k];keep()};
const say=(t,ms=4000)=>{clearInterval(tick);clearTimeout(mt);$('msg').textContent=t;if(ms)mt=setTimeout(()=>$('msg').textContent='',ms)};
const save=async(fn,ok)=>{try{await fn();if(ok)say(ok);return true}catch(e){say('No se ha guardado: el móvil no deja escribir datos. Revisa el espacio libre.',7000);return false}};
const inp=(id,l,d='',x='')=>`<label>${l}<input id="${id}" value="${esc(val(id,d??''))}" inputmode="decimal" autocomplete="off" ${x}></label>`;
const sel=(id,l,o,d)=>`<label>${l}<select id="${id}">${o.map(([v,t])=>`<option value="${v}"${String(val(id,d))===String(v)?' selected':''}>${t}</option>`).join('')}</select></label>`;
const semana=(d=iso())=>Math.floor(Math.round((dt(d)-dt(INI))/864e5)/7)+1,lunes=w=>{const d=dt(INI);d.setDate(d.getDate()+(w-1)*7);return iso(d)};
const fase=(w=semana())=>w<=18?'vol':w<=22?'def':'man',desc=(w=semana())=>w>0&&w<=24&&w%6===0;
const FN={vol:'Fuerza y volumen',def:'Definición',man:'Mantenimiento'};
const med=()=>[...D.medidas].sort((a,b)=>a.f<b.f?-1:1);
const peso=()=>med().filter(m=>m.kg).at(-1)?.kg??D.perfil?.kg;
// Doble progresión: primero repeticiones, después kilos
// Línea de tiempo: cerca de un 1,2 % por semana, en saltos reales de la máquina, sin subir en descarga ni fuera del volumen
const tara=id=>id==='g0251'?peso()||0:id==='g0031'?10:0;
function tl(id){const e=D.rutina.ex[id];if(e.kg==null)return null;const st=e.inc||1,N=Math.max(3,Math.round(st/(Math.max(10,e.kg+tara(id))*.012))),w0=e.kgAt?Math.max(1,semana(iso(new Date(e.kgAt)))):1,p=[{w:w0,kg:e.kg}];
 let w=e.pr||w0+N,k=e.kg;for(;;w+=N){if(desc(w))w++;if(w>17)break;k+=st;p.push({w,kg:k})}
 const h=Math.max(w0,semana());let i=0;p.forEach((x,j)=>{if(x.w<=h)i=j});return{p,i,sig:p[i+1]}}
function sig(id){const t=tl(id);if(!t)return{kg:null,t:'Escribe tu peso de ahora y verás tu línea de tiempo.'};const n=t.sig;return{kg:t.p[t.i].kg,t:n?`Próxima subida: ${f(n.kg)} kg, ${fd(lunes(n.w))}`:fase()==='vol'?'Mantén este peso hasta mayo.':'Mantén este peso.'}}
const obj=id=>{const e=D.rutina.ex[id],o=sig(id);if(!desc()||o.kg==null)return{...o,s:e.s};const st=e.inc||1;return{...o,s:Math.max(2,e.s-1),t:`Semana de descarga: usa ${f(Math.floor(o.kg*.85/st)*st)} kg.`}};
const linT=id=>{const t=tl(id);return t&&t.p.length>1?`<ol class="tl">${t.p.map((x,j)=>`<li class="${j<t.i?'ya':j===t.i?'es':''}"${j===t.i?' aria-current="step"':''}><b>${f(x.kg)}</b><i></i><small>${fd(lunes(x.w))}</small></li>`).join('')}</ol>`:''};
const rep=e=>e.a===e.b?e.a:e.a+' a '+e.b;
const dib=id=>`<span class="dib">${IMG[id.slice(1)]?`<img src="${IMG[id.slice(1)]}" alt="" decoding="async" width="64" height="64">`:'<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 7v10M18 7v10M3 9.5v5M21 9.5v5M6 12h12"/></svg>'}</span>`;
function head(){const w=semana();$('discos').innerHTML=Array.from({length:24},(_,i)=>{const k=i+1,h=desc(k)?36:k<=18?46+k*2.7:k<=22?78:66;return`<i class="${k===w?'n':k<w?'h':''}" data-h="${h}"></i>`}).join('');for(const x of $('discos').children)x.style.height=x.dataset.h+'%';
 $('estado').textContent=w<1?'Empieza el lunes 4 de enero':w>24?'Plan completado':`Semana ${w} de 24 · ${desc(w)?'Descarga':FN[fase(w)]}`;
 $('tit').textContent=tab==='hoy'?(D.rutina?.dias.find(d=>d.id===diaSel)?.n||'Entreno'):tab==='perfil'&&!D.perfil?'Empieza aquí':TABS.find(t=>t[0]===tab)[1];$('plan').hidden=tab!=='hoy';document.body.classList.toggle('rut',tab==='rutina'&&!rutEd);
 $('nav').innerHTML=TABS.map(([i,t,p])=>`<button data-a="tab" data-v="${i}"${i===tab?' aria-current="page"':''}><span><svg class="i" viewBox="0 0 24 24" aria-hidden="true">${p}</svg></span>${t}</button>`).join('')}
const V={};
V.perfil=()=>{const p=D.perfil||{};return`<p class="u-t18">${D.perfil?'Si cambias los días, la rutina se rehace y conserva los pesos de cada máquina.':'Con esto se crean tu rutina y tus calorías.'}</p>
<div class="g">${inp('p_edad','Edad',p.edad)}${inp('p_alt','Altura (cm)',p.alt)}${inp('p_kg','Peso (kg)',peso())}${sel('p_sexo','Sexo (para las calorías)',[['','Elige'],['h','Hombre'],['m','Mujer']],p.sexo||'')}
${sel('p_dias','Días de gimnasio',[[3,'3 días'],[4,'4 días'],[5,'5 días']],p.dias||4)}${sel('p_act','Resto del día',[[1.5,'Casi todo sentado'],[1.65,'Me muevo bastante'],[1.8,'Trabajo físico']],p.act||1.5)}</div>
<p class="u-t16"><button class="p" data-a="perfil">${D.perfil?'Guardar cambios':'Crear mi rutina'}</button></p>
<h2>Copia de tus datos</h2><p>Todo se guarda solo en este dispositivo. Haz una copia antes de cambiar de móvil, o pégala en Claude para revisarla.</p>
<div class="r">${D.perfil?'<button data-a="copiar">Copiar</button><button data-a="descargar">Descargar</button>':''}<label class="bot">Importar archivo<input type="file" id="importar" accept="application/json,.json"></label></div>
<p class="mut u-t14">Mi Gym ${VERSION} · ${Object.keys(IMG).length} dibujos en este dispositivo</p>`};
const diaHoy=()=>{const hoy=new Date().getDay(),falta=x=>x.w?(x.w-hoy+7)%7:0,l=D.rutina.dias,d=l.find(x=>x.id===diaSel)||[...l].sort((a,b)=>falta(a)-falta(b))[0];diaSel=d.id;return d};
V.hoy=()=>{const R=D.rutina,d=diaHoy();
 return`<div class="r dias">${R.dias.map(x=>`<button data-a="dia" data-v="${x.id}" class="pill ${x.id===d.id?'on':''}" aria-pressed="${x.id===d.id}">${esc(x.n)}</button>`).join('')}</div>
 <p class="mut u-t12">${d.m?`<b class="u-tit">${esc(d.m)}</b> · `:''}${d.l.length} ejercicios, 3 series de 8</p>`+
 `${d.l.map((id,nx)=>{const e=R.ex[id],o=obj(id),t=tl(id),st=e.inc||1,cab=nx===0||e.g!==R.ex[d.l[nx-1]]?.g?`${nx?'</div>':''}<h2 class="mus">${esc(e.g||'Ejercicios')}</h2><div class="rej">`:'';
 if(abre!==id)return`${cab}<button class="tar" id="t_${id}" data-a="abre" data-v="${id}" aria-expanded="false"><span class="a">${dib(id)}<span class="num">${o.kg==null?'–':f(desc()?Math.floor(o.kg*.85/st)*st:o.kg)}<u> kg</u></span></span><b>${esc(e.n)}</b><small>${o.kg==null?'Poner peso':desc()?'Peso de descarga':t.sig?`${f(t.sig.kg)} kg el ${fd(lunes(t.sig.w))}`:'Mantener'}</small>${t&&t.p.length>1?`<span class="pun" aria-hidden="true">${t.p.map((x,k)=>`<i class="${k<t.i?'ya':k===t.i?'es':''}"></i>`).join('')}</span>`:''}</button>`;
 return`${cab}<section class="tar ab" id="t_${id}"><div class="top">${dib(id)}<div class="u-1"><h3>${esc(e.n)}</h3><small>${o.s} series de ${rep(e)}</small></div><label class="peso"><input id="k_${id}" data-peso="${id}" inputmode="decimal" autocomplete="off" placeholder="–" aria-label="${esc(e.n)}, kilos" value="${esc(val('k_'+id,o.kg==null?'':f(o.kg)))}"><u>kg</u></label></div>
 <p>${esc(o.t)}</p>${linT(id)}<div class="r u-sep"><button data-a="crono" data-v="${e.d||90}">Descanso ${e.d||90} s</button><button data-a="abre" data-v="${id}" aria-expanded="true">Cerrar</button></div></section>`}).join('')}</div>
 <p class="mut u-t22">Sube en la fecha marcada si haces todas las series sin llegar al límite. Si no puedes, abre el ejercicio y escribe el peso anterior: la línea se retrasa 2 semanas.</p>`};
const PUNTO={Pecho:'pecho',Hombro:'hombro','Tríceps':'triceps','Bíceps':'biceps',Espalda:'espalda',Pierna:'pierna',Abdomen:'abdomen'};
V.rutina=()=>{if(rutEd)return editor();const R=D.rutina,d=diaHoy(),G=[...new Set(d.l.map(i=>R.ex[i].g||'Otros'))];
 return`<div class="dias19">${R.dias.map(x=>`<button class="d19" data-a="dia" data-v="${x.id}" aria-pressed="${x.id===d.id}"><span>${esc(x.n.slice(0,3))}</span><b>${x.l.length}</b><small>ejercicios</small></button>`).join('')}</div>
 ${G.map(g=>{const l=d.l.filter(i=>(R.ex[i].g||'Otros')===g);return`<section class="s19"><div class="cab"><h3>${esc(g)}</h3><span class="chip"><i class="g-${PUNTO[g]||'otro'}"></i>${l.length} ${l.length===1?'ejercicio':'ejercicios'}</span></div>${l.map(i=>`<div class="ej">${dib(i)}<b>${esc(R.ex[i].n)}</b><small>${R.ex[i].s} series</small></div>`).join('')}</section>`}).join('')}
 <p class="u-t22"><button data-a="rutEd">Editar ejercicios y pesos</button></p>`};
const editor=()=>{const R=D.rutina;return`<p class="u-t14"><button data-a="rutEd">‹ Volver a la rutina</button></p><h2>Cómo subir el peso</h2>${[['Sube en su fecha','Cada ejercicio tiene su línea de tiempo en Entreno y Progreso, hasta el 9 de mayo. El ritmo es de un 1 % por semana, más o menos.'],['Solo si te sale bien','Todas las series completas, sin tirones y sin llegar al límite. Si no, espera 2 semanas.'],['Descargas','Semanas 6, 12, 18 y 24: un 15 % menos de peso y una serie menos.']].map(([a,b])=>`<div class="li"><div><h3>${a}</h3><small>${b}</small></div></div>`).join('')}<p class="u-t14">En definición, el objetivo es <b>mantener los kilos</b>. Si subes, mejor, pero no lo fuerces.</p><p>Carrera: 2 días por semana, uno suave de 20 a 30 minutos y otro de series cortas, mejor lejos del día de pierna.</p>
<h2>Tus máquinas</h2><p>Pon el peso que mueves ahora y el salto real de cada máquina.</p>`+R.dias.map(d=>`<h3 class="dia">${esc(d.n)}${d.m?`<br><small>${esc(d.m)}</small>`:''}</h3>`+d.l.map(id=>{const e=R.ex[id],q=`e_${d.id}_${id}_`;return`<details class="ex u-p4" id="d_${d.id}_${id}"${F['o_'+d.id+id]?' open':''}><summary>${dib(id)}<b>${esc(e.n)}</b><span class="mut">${e.s}×${e.a===e.b?e.a:e.a+'-'+e.b}, ${sig(id).kg==null?'sin peso':f(sig(id).kg)+' kg'}</span></summary>
${inp(q+'n','Ejercicio',e.n,'inputmode="text" maxlength="60"')}<div class="g u-y10">${inp(q+'kg','Peso actual (kg)',sig(id).kg)}${inp(q+'inc','Salto (kg)',e.inc)}${inp(q+'s','Series',e.s)}${inp(q+'a','Rep. mínimas',e.a)}${inp(q+'b','Rep. máximas',e.b)}${inp(q+'d','Descanso (s)',e.d)}</div>
<div class="r u-b14"><button class="p" data-a="ejer" data-v="${d.id}|${id}">Guardar</button><button data-a="quita" data-v="${d.id}|${id}">Quitar</button></div></details>`}).join('')+`<div class="r ex"><div class="u-1">${inp('a_'+d.id,'Añadir ejercicio','','inputmode="text" maxlength="60"')}</div><button class="u-fin" data-a="pon" data-v="${d.id}">Añadir</button></div>`).join('')};
function macros(){const p=D.perfil,w=peso(),h=p.alt/100,imc=w/h/h,mant=(10*w+6.25*p.alt-5*p.edad+(p.sexo==='h'?5:-161))*p.act;let fa=fase(),nota='';
 if(fa==='vol'&&imc>=27.5){fa='man';nota='Tu IMC está cerca de 28, así que te propongo mantener en lugar de subir.'}
 if(fa==='def'&&imc<20.5){fa='man';nota='Con tu IMC actual no conviene bajar más, así que te propongo mantener.'}
 const k=Math.round(mant*(fa==='vol'?1.08:fa==='def'?.85:1)/50)*50,ref=Math.min(w,27*h*h),pr=Math.round(ref*(fa==='def'?2:1.8)),g=Math.round(ref*.9);return{k,pr,g,c:Math.max(0,Math.round((k-pr*4-g*9)/4)),imc,nota,fa}}
function ritmo(){const t=dt(iso()),m=med().filter(x=>x.kg),av=(a,b)=>{const v=m.filter(x=>{const d=Math.round((t-dt(x.f))/864e5);return d>=a&&d<b});return v.length>1?v.reduce((s,x)=>s+x.kg,0)/v.length:null},a=av(0,7),b=av(7,14);
 if(a==null||b==null)return'Pésate al menos 2 veces por semana, en ayunas. Con dos semanas de datos verás aquí si ajustar la comida.';
 const r=(a/b-1)*100,fa=macros().fa,[lo,hi]=fa==='vol'?[.1,.4]:fa==='def'?[-.8,-.3]:[-.25,.25],s=`Esta semana: ${r>0?'+':''}${f(Math.round(r*10)/10)} % de peso. `;
 return s+(r<lo?'Vas por debajo del ritmo: añade unas 150 kcal al día, por ejemplo un puñado más de arroz o pan.':r>hi?'Vas por encima del ritmo: quita unas 150 kcal al día, mejor de extras que de proteína.':'Buen ritmo, no cambies nada.')}
const HAB=[['crea','Creatina'],['prot','Proteína'],['com','Comida según plan'],['sue','7 h de sueño']];
const SEM=['','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'];
function menu(){const m=D.menu||{},h=new Date().getDay()||7,v=(i,k)=>m[i]?.[k]||'';
 if(editM)return`<h2>Editar menú</h2><table class="men"><thead><tr><th>Día</th><th>Comida</th><th>Cena</th></tr></thead><tbody>${SEM.map((d,i)=>i?`<tr><th scope="row">${d.slice(0,3)}</th>${['c','n'].map(k=>`<td><textarea id="mn_${i}_${k}" rows="4" maxlength="120" aria-label="${d}, ${k==='c'?'comida':'cena'}">${esc(val(`mn_${i}_${k}`,v(i,k)))}</textarea></td>`).join('')}</tr>`:'').join('')}</tbody></table><div class="r u-t14"><button class="p" data-a="menuOk">Guardar menú</button><button data-a="menuNo">Cancelar</button></div>`;
 const f=SEM.map((d,i)=>i&&(v(i,'c')||v(i,'n'))?`<tr${i===h?' class="hoy"':''}><th scope="row">${d}</th><td>${esc(v(i,'c'))||'–'}</td><td>${esc(v(i,'n'))||'–'}</td></tr>`:'').join('');
 return`<h2>Menú de la semana</h2>${f?`<table class="men"><thead><tr><th>Día</th><th>Comida</th><th>Cena</th></tr></thead><tbody>${f}</tbody></table>`:'<p>Aún no has escrito tu menú.</p>'}<p class="u-t12"><button data-a="menuEd">Editar menú</button></p>`}
V.dieta=()=>{const p=D.perfil;if(p.edad<18)return`<h2>Dieta</h2><p>Con menos de 18 años, las calorías y los suplementos tiene que ajustarlos un médico o un dietista. Aquí puedes llevar el entrenamiento.</p>`;
 const m=macros(),h=D.dias.find(x=>x.f===iso())||{},u=D.dias.filter(x=>{const d=Math.round((dt(iso())-dt(x.f))/864e5);return d>=0&&d<7});
 return`<h2>Hoy</h2><div class="r">${HAB.map(([k,t])=>`<button data-a="hab" data-v="${k}" class="hab ${h[k]?'on':''}" aria-pressed="${!!h[k]}"><i>${h[k]?'<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg>':''}</i>${t}</button>`).join('')}</div><p class="mut u-t10">Últimos 7 días: ${HAB.map(([k,t])=>t.toLowerCase()+' '+u.filter(x=>x[k]).length+'/7').join(', ')}. Con 6 de 7 vas muy bien.</p>
<h2>Tus números en ${FN[m.fa].toLowerCase()}</h2><div class="box lav u-b10"><small>Calorías al día</small><div class="num big">${f(m.k)} <u>kcal</u></div></div><div class="g u-3">${[['Proteína',m.pr,'g'],['Hidratos',m.c,'g'],['Grasas',m.g,'g']].map(([t,n,x])=>`<div class="box"><small>${t}</small><div class="num big">${f(n)} <u>${x}</u></div></div>`).join('')}</div>${m.nota?`<p><b>${m.nota}</b></p>`:''}<p>${ritmo()}</p>
${menu()}
<p class="u-t14">Deja 2 o 3 comidas libres a la semana. Cuentan como parte del plan.</p>
<h2>Suplementos</h2><p><b>Creatina monohidrato:</b> de 3 a 5 g al día, todos los días y a cualquier hora. No hace falta fase de carga. Puede subir la báscula 1 o 2 kg por agua.</p><p><b>Proteína en polvo:</b> un batido de 25 a 30 g solo cuando no llegues con la comida.</p><p class="mut">La creatina puede elevar la creatinina en una analítica: avisa de que la tomas. Si tienes un problema de riñón o tomas medicación, consulta antes con tu médico. Las calorías son una estimación (fórmula de Mifflin-St Jeor).</p>`};
const HOYG=()=>{const h=iso();return h<INI?INI:h};
// Peso previsto: +0,25 % por semana en volumen, −0,5 % en definición, y sin salir del IMC de la dieta
function previsto(){const m=med().filter(x=>x.kg).at(-1),h2=(D.perfil.alt/100)**2;let k=m?.kg??D.perfil.kg,w=Math.max(1,semana(m?.f||iso()));const p=[[m?.f&&m.f>INI?m.f:INI,k]];
 for(;w<=24;w++){const fa=fase(w),i=k/h2;k*=fa==='vol'&&i<27.5?1.0025:fa==='def'&&i>20.5?.995:1;p.push([lunes(w+1),k])}return p}
V.progreso=()=>{const R=D.rutina,w=peso(),h=D.perfil.alt/100,imc=w/h/h,ids=[...new Set(R.dias.flatMap(d=>d.l))].filter(i=>tl(i)),m=med();
 if(!ids.includes(gSel))gSel=[...ids].sort((a,b)=>tl(b).p.length-tl(a).p.length)[0]||null;const t=gSel&&tl(gSel),z=previsto(),L0=Math.max(0,semana()-4),d0=lunes(L0),n1=x=>x.toLocaleString('es-ES',{minimumFractionDigits:1,maximumFractionDigits:1});
 const dias=Array.from({length:35},(_,i)=>{const d=dt(d0);d.setDate(d.getDate()+i);const f=iso(d),o=D.dias.find(x=>x.f===f)||{};return{f,d:d.getDate(),n:HAB.filter(([k])=>o[k]).length}});
 return(ids.length?`<h2>Fuerza hasta mayo</h2><div class="fotos" role="group" aria-label="Elegir ejercicio">${ids.map(i=>`<button data-a="gsel" data-v="${i}" aria-pressed="${i===gSel}" aria-label="${esc(R.ex[i].n)}">${dib(i)}</button>`).join('')}</div>
<div class="gcab"><div><h3>${esc(R.ex[gSel].n)}</h3><small>${t.sig?`Ahora ${f(t.p[t.i].kg)} kg. Sube el ${fd(lunes(t.sig.w))}`:`Ahora ${f(t.p[t.i].kg)} kg`}</small></div><div class="gnum"><span class="num">${f(t.p.at(-1).kg)}<u> kg</u></span><span class="chapa">+${f(t.p.at(-1).kg-t.p[t.i].kg)} kg en mayo</span></div></div>
<div class="lienzo"><svg id="g2" role="img" aria-label="Subidas de peso previstas de ${esc(R.ex[gSel].n)} de enero a mayo"></svg><div class="tip" hidden></div></div><p class="mut">Franjas grises: semanas de descarga.</p>
<h2>Cuánto te falta</h2><div class="ley"><span><i class="l1"></i>Ahora</span><span><i class="l2"></i>Hasta mayo</span></div>${ids.map(i=>{const x=tl(i),a=x.p[x.i].kg,b=x.p.at(-1).kg;return`<button class="barra" data-a="gsel" data-v="${i}"><span><b>${esc(R.ex[i].n)}</b><em>${f(a)} → <b>${f(b)} kg</b></em></span><span class="pista"><i class="l1" data-w="${b?a/b*100:100}"></i>${b>a?'<i class="l2"></i>':''}</span></button>`}).join('')}
<details><summary>Ver en tabla</summary><table class="sub"><thead><tr><th>Ejercicio</th><th>Ahora</th><th>Próxima</th><th>Mayo</th></tr></thead><tbody>${ids.map(i=>{const x=tl(i);return`<tr><th scope="row">${esc(R.ex[i].n)}</th><td>${f(x.p[x.i].kg)}</td><td>${x.sig?`${f(x.sig.kg)}<br><small>${fd(lunes(x.sig.w))}</small>`:'–'}</td><td><b>${f(x.p.at(-1).kg)}</b></td></tr>`}).join('')}</tbody></table></details>`:'<h2>Fuerza hasta mayo</h2><p>Escribe el peso de tus ejercicios en Entreno y aquí verás sus gráficas.</p>')+
`<h2>Peso corporal</h2><div class="gcab"><div><span class="num gran">${f(w)}<u> kg</u></span></div><div class="ley"><span><i class="l1"></i>Tu peso</span><span><i class="l3"></i>Previsto</span></div></div>
<div class="lienzo"><svg id="g1" role="img" aria-label="Peso corporal registrado y previsto hasta junio"></svg><div class="tip" hidden></div></div>
<div class="imc"><span>IMC <b>${n1(imc)}</b></span><div class="regla"><i data-x="${Math.max(0,Math.min(100,(imc-18)*10))}"></i></div><div class="ext"><span>18 mínimo</span><span>28 máximo</span></div></div>
<details${m.length>1?'':' open'}><summary>Apuntar peso</summary><div class="g">${inp('m_kg','Peso (kg)')}${inp('m_cin','Cintura (cm, opcional)')}${inp('m_f','Fecha, si no es hoy','','type="date"')}</div><p class="u-t12"><button class="p" data-a="medida">Guardar medida</button></p></details>
${m.length?`<details><summary>Ver medidas (${m.length})</summary>${m.slice().reverse().map(x=>`<div class="li"><span>${fd(x.f)}: ${x.kg?f(x.kg)+' kg':''} ${x.cin?'cintura '+f(x.cin)+' cm':''}</span><button data-a="bmed" data-v="${esc(x.id)}">Borrar</button></div>`).join('')}</details>`:''}
<h2>Constancia</h2><p>Creatina, proteína, comida y sueño que marcas en Dieta. Cuantos más cumples, más color.</p><div class="cal">${['L','M','X','J','V','S','D'].map(x=>`<span class="dc">${x}</span>`).join('')}${dias.map(x=>`<span class="c${x.n}${x.f===iso()?' hoyc':''}${x.f>iso()?' fut':''}" title="${fd(x.f)}: ${x.n} de 4">${x.d}</span>`).join('')}</div>`};
// Gráfica en SVG al ancho real; al tocar se ve el dato más cercano
function grafica(id,o){const s=$(id);if(!s)return;const W=s.clientWidth;if(W<120)return;const H=230,l=38,r=26,t=26,b=196,ini=+dt(o.de),fin=+dt(o.a);let a=Math.min(...o.pts.map(p=>p[1])),c=Math.max(...o.pts.map(p=>p[1]));const e=Math.max((c-a)*.18,o.min||.5);a-=e;c+=e;
 const X=d=>l+(W-l-r)*(dt(d)-ini)/(fin-ini),Y=v=>b-(b-t)*(v-a)/(c-a),q=[.25,.5,1,2,2.5,5,10,20,50].find(x=>(c-a)/x<=4)||100,g=[];for(let v=Math.ceil(a/q)*q;v<=c;v+=q)g.push(v);
 const me=[];for(let d=dt(o.de);d<=dt(o.a);d.setMonth(d.getMonth()+1,1)){const x=iso(d);if(x>=o.de&&X(x)<W-r)me.push(x)}
 s.setAttribute('viewBox',`0 0 ${W} ${H}`);
 s.innerHTML=(o.bandas||[]).map(w=>`<rect class="ban" x="${X(lunes(w))}" y="${t}" width="${X(lunes(w+1))-X(lunes(w))}" height="${b-t}"/>`).join('')+g.map(v=>`<line class="rej1" x1="${l}" x2="${W-r}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${l-8}" y="${Y(v)+4}" text-anchor="end">${f(v)}</text>`).join('')+me.map(x=>`<text x="${X(x)}" y="${H-12}">${dt(x).toLocaleDateString('es-ES',{month:'short'})}</text>`).join('')+o.dibuja(X,Y,{W,t,b,r})+`<line class="cru" y1="${t}" y2="${b}" visibility="hidden"/>`;
 const tip=s.nextElementSibling,cru=s.querySelector('.cru'),ve=ev=>{const x=ev.clientX-s.getBoundingClientRect().left,p=o.pts.reduce((m,y)=>Math.abs(X(y[0])-x)<Math.abs(X(m[0])-x)?y:m);const px=X(p[0]);cru.setAttribute('x1',px);cru.setAttribute('x2',px);cru.setAttribute('visibility','visible');tip.hidden=false;tip.textContent=`${fd(p[0])}: ${n2(p[1])} kg${p[2]||''}`;tip.style.left=Math.max(0,Math.min(W-tip.offsetWidth,px-tip.offsetWidth/2))+'px'};
 s.onpointermove=s.onpointerdown=ve;s.onpointerleave=()=>{tip.hidden=true;cru.setAttribute('visibility','hidden')}}
const n2=v=>f(Math.round(v*10)/10);
function graf(){if(tab!=='progreso'||!D.perfil||!D.rutina)return;const x0=document.querySelectorAll('[data-w]'),x1=document.querySelector('.regla i');x0.forEach(x=>x.style.width=x.dataset.w+'%');if(x1)x1.style.left=x1.dataset.x+'%';
 const t=gSel&&tl(gSel);if(t){const fin=lunes(19),P=t.p.map(x=>[lunes(x.w),x.kg]),paso=(X,Y,l,hasta)=>l.map((p,i)=>`${i?'H':'M'}${X(p[0])}${i?`V${Y(p[1])}`:` ${Y(p[1])}`}`).join('')+`H${X(hasta)}`,hoy=HOYG()>fin?fin:HOYG(),h0=P[0][0]>hoy?P[0][0]:hoy;
  grafica('g2',{de:P[0][0],a:fin,pts:P,min:D.rutina.ex[gSel].inc,bandas:[6,12,18].filter(w=>lunes(w)>=P[0][0]),dibuja:(X,Y,c)=>{const ya=P.slice(0,t.i+1),va=[[h0,P[t.i][1]],...P.slice(t.i+1)],area=paso(X,Y,P,fin);
   return`<path class="are" d="${area}V${c.b}H${X(P[0][0])}Z"/><path class="fut2" d="${paso(X,Y,va,fin)}"/><path class="lin" d="${paso(X,Y,ya,h0)}"/>`+P.map((p,i)=>`<circle class="${i===P.length-1&&i>t.i?'meta':i<=t.i?'pt':'pf'}" cx="${X(p[0])}" cy="${Y(p[1])}" r="${i===P.length-1&&i>t.i?7:5}"/><text class="eti" x="${X(p[0])}" y="${Y(p[1])-13}" text-anchor="${i?'middle':'start'}">${f(p[1])}</text>`).join('')}})}
 const M=med().filter(m=>m.kg).map(m=>[m.f,m.kg]),Z=previsto(),de=M[0]&&M[0][0]<INI?M[0][0]:INI,fin=lunes(25);
 grafica('g1',{de,a:fin,min:.8,pts:[...M,...Z.slice(1).map(z=>[z[0],z[1],' (previsto)'])],dibuja:(X,Y,c)=>{const A=(l)=>l.map((p,i)=>`${i?'L':'M'}${X(p[0])} ${Y(p[1])}`).join(''),top=Z.reduce((m,z)=>z[1]>m[1]?z:m),u=Z.at(-1),ue=M.at(-1)||Z[0],xd=X(lunes(19));
  return`<line class="div" x1="${xd}" x2="${xd}" y1="${c.t}" y2="${c.b}"/><text x="${xd-6}" y="${c.b-8}" text-anchor="end">Volumen</text><text x="${xd+6}" y="${c.b-8}">Definición</text><path class="fut2" d="${A([ue,...Z.slice(1)])}"/>`+(M.length>1?`<path class="lin" d="${A(M)}"/>`:'')+M.map(p=>`<circle class="pt" cx="${X(p[0])}" cy="${Y(p[1])}" r="4"/>`).join('')+`<circle class="meta" cx="${X(top[0])}" cy="${Y(top[1])}" r="6"/><text class="eti" x="${X(top[0])}" y="${Y(top[1])-12}" text-anchor="middle">${n2(top[1])}</text>${u===top?'':`<circle class="pf" cx="${X(u[0])}" cy="${Y(u[1])}" r="5"/><text class="eti" x="${X(u[0])+4}" y="${Y(u[1])+22}" text-anchor="middle">${n2(u[1])}</text>`}`}})}
function draw(){pend=false;if(D.perfil===undefined||D.rutina===undefined)return;if(!D.perfil||!D.rutina)tab='perfil';$('app').innerHTML=V[tab]();head();graf()}
const typing=()=>$('app').contains(document.activeElement)&&/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName),soft=()=>{if(typing())pend=true;else draw()};
const copia=()=>JSON.parse(JSON.stringify(D.rutina)),wr=(r,ok)=>save(()=>db.doc('gym/rutina').set(r),ok);
const A={
 async copiar(){try{await navigator.clipboard.writeText(copiaTxt());say('Copiado. Ya puedes pegarlo.')}catch{say('No se ha podido copiar. Usa Descargar.')}},
 descargar(){const a=document.createElement('a'),u=URL.createObjectURL(new Blob([copiaTxt()],{type:'application/json'}));a.href=u;a.download='mi-gym-copia-'+iso()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),5000)},
 menuEd(){if(D.menu===undefined)return say('El menú aún se está cargando.');editM=true;draw()},
 menuNo(){editM=false;clr('mn_');draw()},
 async menuOk(){const m={};for(let i=1;i<8;i++)m[i]={c:$(`mn_${i}_c`).value.trim(),n:$(`mn_${i}_n`).value.trim()};if(await save(()=>db.doc('gym/menu').set(m),'Menú guardado.')){D.menu=m;editM=false;clr('mn_');draw()}},
 rutEd(){rutEd=!rutEd;draw();scrollTo(0,0)},
 gsel(v){gSel=v;const x=document.querySelector('.fotos')?.scrollLeft||0;draw();const n=document.querySelector('.fotos');if(n)n.scrollLeft=x},
 tab(v){tab=v;rutEd=false;draw();scrollTo(0,0)},
 abre(v){abre=abre===v?null:v;draw();$('t_'+v)?.scrollIntoView({block:'nearest'})},
 dia(v){diaSel=v;abre=null;draw()},
 crono(v){const fin=Date.now()+v*1000;say('',0);const go=()=>{const q=Math.ceil((fin-Date.now())/1000);if(q<=0){say('Descanso terminado. A por la siguiente serie.',6000);try{navigator.vibrate?.(300)}catch{}return}$('msg').textContent='Descanso: '+Math.floor(q/60)+':'+pad(q%60)};go();tick=setInterval(go,250)},
 async perfil(){const g=i=>$('p_'+i).value,p={edad:num(g('edad')),alt:num(g('alt')),kg:num(g('kg')),sexo:g('sexo'),dias:+g('dias'),act:+g('act')};
  if(!(p.edad>=14&&p.edad<=90))return say('Revisa la edad.');if(!(p.alt>=130&&p.alt<=220))return say('Escribe la altura en centímetros, por ejemplo 178.');if(!(p.kg>=35&&p.kg<=220))return say('Revisa el peso.');if(!p.sexo)return say('Elige hombre o mujer para calcular las calorías.');
  const pri=!D.perfil,old=D.rutina,antes=peso();
  if(!old||D.perfil?.dias!==p.dias){const r={ex:{...(old?.ex||{})},dias:PL[p.dias].map(([id,n,l,w,m])=>({id,n,w,m,l:l.split(' ')}))};for(const d of r.dias)for(const i of d.l)if(!r.ex[i]){const[n,s,a,b,inc,de,g]=CAT[i];r.ex[i]={n,g,s,a,b,inc,d:de,kg:null,kgAt:0}}if(!await wr(r))return;D.rutina=r}
  if(!await save(async()=>{await db.doc('gym/perfil').set(p);if(antes!==p.kg)await db.doc('medidas/'+iso()).set({...(({id,...x})=>x)(D.medidas.find(m=>m.f===iso())||{}),f:iso(),kg:p.kg})},pri?'Rutina creada. Ahora pon tus pesos actuales.':'Datos guardados.'))return;
  D.perfil=p;clr('p_');if(pri)tab='hoy';draw()},
 async ejer(v){const[d,id]=v.split('|'),q=`e_${d}_${id}_`,g=k=>$(q+k).value,r=copia(),e=r.ex[id],n={s:num(g('s')),a:num(g('a')),b:num(g('b')),inc:num(g('inc')),d:num(g('d'))},kg=num(g('kg'));
  if(!g('n').trim()||!(n.s>=1&&n.s<=10)||!(n.a>=1)||!(n.b>=n.a)||!(n.inc>0)||!(n.d>0)||(kg!=null&&kg<0))return say('Revisa los números: series, repeticiones, salto y descanso.');
  n.s=Math.round(n.s);n.d=Math.round(n.d);if(kg!==sig(id).kg&&kg!=null){e.kg=kg;e.kgAt=Date.now();e.pr=null}Object.assign(e,n,{n:g('n').trim()});if(await wr(r,'Ejercicio guardado.')){D.rutina=r;clr(q);delete F['o_'+d+id];delete F['k_'+id];draw()}},
 async quita(v){const[d,id]=v.split('|'),r=copia(),x=r.dias.find(y=>y.id===d);if(x.l.length<2)return say('Deja al menos un ejercicio.');x.l=x.l.filter(i=>i!==id);if(await wr(r,'Ejercicio quitado. Su historial se conserva.')){D.rutina=r;draw()}},
 async pon(d){const n=$('a_'+d).value.trim();if(!n)return say('Escribe el nombre del ejercicio.');const r=copia(),x=r.dias.find(y=>y.id===d),k=Object.keys(r.ex).find(i=>r.ex[i].n.toLowerCase()===n.toLowerCase())||'x'+Date.now().toString(36);if(x.l.includes(k))return say('Ya está en este día.');r.ex[k]=r.ex[k]||{n,g:'Otros',s:3,a:8,b:8,inc:2.5,d:90,kg:null,kgAt:0};x.l.push(k);if(await wr(r,'Añadido. Ábrelo para ajustar series y peso.')){D.rutina=r;clr('a_');draw()}},
 async pesoEx(id,v){const kg=num(v),now=sig(id).kg;if(kg==null||kg<0||kg>500){delete F['k_'+id];keep();say('Escribe un peso en kilos.');return draw()}if(kg===now){delete F['k_'+id];return keep()}
  const r=copia(),e=r.ex[id],baja=now!=null&&kg<now;e.kg=kg;e.kgAt=Date.now();e.pr=baja?Math.max(1,semana())+2:null;if(await wr(r,baja?'Peso ajustado. La próxima subida se retrasa 2 semanas.':'Peso guardado. Línea de tiempo actualizada.')){D.rutina=r;delete F['k_'+id];keep();pend=true;if(!typing())draw()}},
 async bmed(v){if(await save(()=>db.doc('medidas/'+v).delete(),'Medida borrada.')){D.medidas=D.medidas.filter(x=>x.id!==v);draw()}},
 async medida(){const kg=num($('m_kg').value),cin=num($('m_cin').value),fe=$('m_f').value||iso();if(!(kg>=35&&kg<=220))return say('Revisa el peso.');if(cin!=null&&!(cin>=40&&cin<=200))return say('Revisa la cintura.');if(fe>iso())return say('La fecha no puede ser futura.');const m={f:fe,kg,...(cin?{cin}:{})};if(await save(()=>db.doc('medidas/'+fe).set(m),'Medida guardada.')){D.medidas=[...D.medidas.filter(x=>x.id!==fe),{id:fe,...m}];clr('m_');draw()}},
 async hab(k){const h=iso(),{id,...o}=D.dias.find(x=>x.f===h)||{},n={...o,f:h,[k]:!o[k]};if(await save(()=>db.doc('dias/'+h).set(n))){D.dias=[...D.dias.filter(x=>x.f!==h),{id:h,...n}];draw()}}
};
let busy=false;
document.addEventListener('click',async e=>{const b=e.target.closest('[data-a]');if(!b||busy)return;const a=b.dataset.a;
 if(/^(quita|bmed)$/.test(a)&&!b.dataset.ok){b.dataset.ok=1;b.textContent='¿Seguro? Pulsa otra vez';setTimeout(()=>{if(b.isConnected){delete b.dataset.ok;b.textContent=a==='quita'?'Quitar':'Borrar'}},4000);return}
 if(!/^(tab|crono|abre|dia|gsel|rutEd)$/.test(a)&&!db)return say('Sin conexión con tus datos.');
 busy=true;try{await A[a](b.dataset.v,b)}finally{busy=false}});
$('app').addEventListener('change',async e=>{if(e.target.id==='importar'){const f=e.target.files[0];if(f)importa(f);return}const id=e.target.dataset?.peso;if(!id)return;if(!db)return say('Sin conexión con tus datos.');while(busy)await new Promise(r=>setTimeout(r,50));busy=true;try{await A.pesoEx(id,e.target.value)}finally{busy=false}});
$('app').addEventListener('input',e=>{const t=e.target;if(!t.id||t.type==='file')return;F[t.id]=t.value;
keep()});
$('app').addEventListener('toggle',e=>{const m=/^d_([^_]+)_(.+)$/.exec(e.target.id||'');if(m){if(e.target.open)F['o_'+m[1]+m[2]]=1;else delete F['o_'+m[1]+m[2]]}},true);
$('app').addEventListener('focusout',()=>setTimeout(()=>{if(pend&&!typing()&&!busy)draw()},250));
const ro=new ResizeObserver(graf);ro.observe($('app'));
function start(){head();
 for(const k of['perfil','rutina'])db.doc('gym/'+k).onSnapshot(s=>{D[k]=s.exists?s.data():null;if(D.perfil!==undefined&&D.rutina!==undefined)soft()});
 db.doc('gym/menu').onSnapshot(s=>{D.menu=s.exists?s.data():null;soft()});
 for(const k of['medidas','dias'])db.collection(k).onSnapshot(s=>{D[k]=s.docs.map(d=>({...d.data(),id:d.id}));soft()});
 imgCargar().then(t=>{for(const k in t)if(CODIGOS.has(k)&&imgValida(t[k]))IMG[k]=t[k];soft()}).catch(()=>{})}
try{const n=migra(BD);if(n!==BD)escribe(n)}catch{}
start();
try{navigator.storage?.persist?.()}catch{}
if('serviceWorker'in navigator){const habia=!!navigator.serviceWorker.controller;let ya=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(habia&&!ya){ya=true;location.reload()}});navigator.serviceWorker.register('sw.js')}
