const $=s=>document.querySelector(s), modal=$('dialog'),audio=$('audio')
const icons={
'Обзор':'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
'Календарь':'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M7 3v4M17 3v4M3 10h18M8 14h.2M12 14h.2M16 14h.2M8 17h.2M12 17h.2',
'Цели':'M20 12a8 8 0 1 1-8-8M16 12a4 4 0 1 1-4-4M12 12l5-5m0 0V4l3-3v3h3l-3 3z',
'Статистика':'M4 20v-6m5 6V7m6 13V3m5 17V10',
music:'M3 15v-3a9 9 0 0 1 18 0v3M3 13q0-1 1-1h3v9H5q-2 0-2-2zM21 13q0-1-1-1h-3v9h2q2 0 2-2z',
settings:'M10 2h4l.7 2.6 2 .9 2.4-1.1 2.2 3.4-1.8 2.1v4.2l1.8 2.1-2.2 3.4-2.4-1.1-2 .9L14 22h-4l-.7-2.6-2-.9-2.4 1.1-2.2-3.4 1.8-2.1V9.9L2.7 7.8l2.2-3.4 2.4 1.1 2-.9zM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
'Сон':'M21 14A9 9 0 0 1 10 3a9.3 9.3 0 1 0 11 11M17 2v5m-2.5-2.5h5M13 9h.2',
'Стресс':'M2 12h5l3-9 4 18 3-9h5',
'Вес':'M6 3H18Q21 3 21 6V18Q21 21 18 21H6Q3 21 3 18V6Q3 3 6 3M7 8Q12 4 17 8L15 12Q12 10 9 12ZM12 11l1-3',
'Шаги':'M4 13Q1 8 5 4Q10 1 10 13ZM5 16h5v2q-2 4-5 0ZM14 10q0-10 5-8 4 1 1 8ZM14 13h5v2q-3 4-5 0Z',
plus:'M12 4v16M4 12h16',x:'M6 6l12 12M6 18 18 6',prev:'M15 6l-6 6 6 6',next:'M9 6l6 6-6 6',ok:'M4 12l5 5L20 6',
edit:'M4 16 17 3l4 4L8 20l-5 1ZM14 6l4 4',
'Задачи':'M9 5H5q-2 0-2 2v12q0 2 2 2h12q2 0 2-2v-8M8 11l4 4L22 4',
'Питание':'M3 3v6q0 3 4 3t4-3V3M7 3v18M20 21V3Q15 6 16 14h4',
'Заметки':'M14 3H5v18h14v-8M9 15l1-4 9-9 3 3-9 9z',
'Мечты':'M12 2l3 7 7 .5-5.5 5 1.7 7L12 18l-6.2 3.5 1.7-7L2 9.5 9 9Z',
list:'M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1',
dish:'M2 18h20M4 15a8 8 0 0 1 16 0ZM12 7V4M10 4h4'}
const I=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>', esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const pages=Object.keys(icons).slice(0,4),keys=['Сон','Стресс','Вес','Шаги'],types=['Задачи','Питание','Цели','Мечты'],units=['ч','/ 10','кг','шагов'],meals=['Завтрак','Обед','Ужин','Перекус']
const key=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-'),today=()=>key(new Date()),date=k=>new Date(k+'T12:00:00'),shift=(k,n)=>{let d=date(k);d.setDate(d.getDate()+n);return key(d)},fmt=(k,opt)=>date(k).toLocaleDateString('ru',opt),cap=s=>s[0].toUpperCase()+s.slice(1)
let day=today(),month=day.slice(0,7)+'-01',page=0,data={},timer
function toast(s){let m=document.querySelector('dialog[open]'),t=$('#toast');(m||document.body).append(t);t.classList.toggle('pop',!!m);$('#toast').textContent=s;$('#toast').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('#toast').hidden=true,3400)}
function box(title,html){if(modal.contains($('#toast')))document.body.append($('#toast'));modal.innerHTML='<div class="head"><h2>'+title+'</h2><button class="square" aria-label="Закрыть" onclick="modal.close()">'+I('x')+'</button></div>'+html;if(!modal.open)modal.showModal()}

const staticMode=document.documentElement.hasAttribute('data-static')
const local=staticMode||location.protocol==='file:'||location.hostname==='localhost'||location.hostname==='127.0.0.1'
let version='',busy=false,dirty=false,ready=local,statusText=local?'На устройстве':'Загрузка…'
try{data=JSON.parse(localStorage.getItem('noctis')||'{}');dirty=!!localStorage.getItem('pending');version=localStorage.getItem('version')||''}catch{}
function status(s){statusText=s;if($('#state'))$('#state').textContent=s}
function cache(){try{localStorage.setItem('noctis',JSON.stringify(data));localStorage.setItem('version',version);if(dirty)localStorage.setItem('pending','1');else localStorage.removeItem('pending')}catch{toast('Браузер не сохранил локальную копию')}}
function save(){
 try{rememberVersion(localStorage.getItem('noctis')).catch(()=>status('Не удалось сохранить копию'))}catch{}
 dirty=!local;cache();if(!local)sync()}
async function sync(){
 if(local||busy)return
 busy=true
 try{
 if(!ready||!dirty){
 let r=await fetch('/journal',{cache:'no-store'});if(!r.ok)throw Error()
 let res=await r.json();ready=true
 if(res.version!==version){
 if(($('dialog[open]')||$('#solo'))&&!dirty){ready=false;status('Обновить после ввода');return}if(dirty){status('Конфликт версий');conflict(res);return}
 if(data.pin||res.data.pin){diaryKey=null;unlocked={}}rememberVersion(localStorage.getItem('noctis')).catch(()=>{});data=res.data;version=res.version;cache();render()
 }}
 while(dirty){
 status('Сохранение…');let snapshot=JSON.stringify(data)
 let r=await fetch('/journal',{method:'PUT',headers:{'Content-Type':'application/json','X-Version':version},body:snapshot})
 if(r.status===409){ready=false;setTimeout(sync,100);return}
 if(!r.ok)throw Error()
 version=(await r.json()).version;dirty=JSON.stringify(data)!==snapshot;cache()
 }
 status('Синхронизировано')
 }catch{status('Локальная копия · Повторить');if(dirty)toast('Запись на устройстве. Повторим синхронизацию при подключении.')}
 finally{busy=false}
}
function conflict(res){ready=false;box('Две версии планера','<p>Записи изменились и здесь, и на другом устройстве. Сохрани копию перед выбором версии. Она заменит вторую целиком.</p><button class="pill" onclick="backup()">Скачать местную копию</button><p><button id="cloud" class="primary">Оставить облачную</button></p><button id="mine">Оставить местную</button>');$('#cloud').onclick=()=>{diaryKey=null;unlocked={};data=res.data;dirty=false;version=res.version;cache();modal.close();render();sync()};$('#mine').onclick=()=>{version=res.version;ready=true;modal.close();save()}}
window.addEventListener('online',sync);window.addEventListener('focus',()=>{if(!modal.open&&!$('#deck[open]'))sync()})
function backup(){let a=document.createElement('a');a.download='Noctis-'+today()+'.json';a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
function go(p){if($('#graph[open]'))closeMap();page=p;month=day.slice(0,7)+'-01';render();window.scrollTo(0,0)}
function choose(k){day=k;go(0)}
function art(i){
 let s=''
 if(i===0)for(let j=0;j<6;j++)s+='<path d="M0 '+(28+j*3)+' Q19 '+(35+j*3)+' 34 '+(19+j*3)+' T73 '+(19+j*3)+' T112 '+(20+j*3)+'" opacity="'+(1-j*.14)+'"/>'
 if(i===1)s='<path d="M0 29H21L28 21 36 36 47 5 57 49 67 19 74 31 80 25 86 29H108"/>'
 if(i===2)s='<g transform="translate(55 50)">'+Array.from({length:29},(_,j)=>'<path transform="rotate('+(j*5-70)+')" d="M0 -43v'+(j%7?6:12)+'"/>').join('')+'<path d="M-2 0 11 -29 2 0Z" fill="currentColor"/></g>'
 if(i===3)s=[9,14,22,17,25,32,21,30,40,28,37,48].map((h,j)=>'<rect x="'+(j*9)+'" y="'+(50-h)+'" height="'+h+'" width="5" rx="2" fill="currentColor" stroke="none" opacity="'+(.25+j*.06)+'"/>').join('')
 return '<svg class="art" viewBox="0 0 110 55">'+s+'</svg>'
}
function value(i,v){if(v==null)return '—';if(!i)return Math.floor(v/60)+'<small>ч</small>'+(v%60?String(v%60).padStart(2,'0')+'<small>мин</small>':'');return Number(v).toLocaleString('ru')}
function cards(){return '<div class="cards">'+keys.map((k,i)=>{let v=data[day]?.[i];return '<button class="card '+(v!=null?'filled':'')+'" onclick="metrics('+i+')"><div class="row">'+I(k)+k+'</div><span class="corner">'+I('edit')+'</span>'+art(i)+'<div class="num">'+value(i,v)+'<small>'+(i||v==null?units[i]:'')+'</small></div></button>'}).join('')+'</div>'}
const scope=t=>t<2?day:'global',entries=t=>data[scope(t)]?.[types[t]]||[]
function panel(t){
 let k=types[t],list=entries(t),done=list.filter(a=>a.done).length
 return '<article><div class="head">'+I(k)+'<h2>'+(t?'':'Дела на день')+(t?k:'')+'</h2><span class="badge">'+(t%2?'':done+' / ')+list.length+'</span><button aria-label="Добавить — '+k+'" class="square" onclick="entry('+t+')">'+I('plus')+'</button></div>'+
 (!list.length?'<div class="empty">'+I(['list','dish','Цели','Мечты'][t])+['На этот день пока нет задач','Пока нет записей о питании','Здесь будут твои цели','Сохрани то, о чём мечтаешь'][t]+'<button onclick="entry('+t+')">'+I('plus')+'Добавить '+['задачу','приём пищи','цель','мечту'][t]+'</button></div>':list.map((a,j)=>'<div class="item">'+(t===1?'<small>'+esc(a.meal)+'</small>':'<button aria-label="Выполнено" aria-pressed="'+a.done+'" class="check '+(a.done?'checked':'')+'" onclick="toggle('+t+','+j+')">'+(a.done?I('ok'):'')+'</button>')+'<button class="txt '+(a.done?'done':'')+'" onclick="entry('+t+','+j+')">'+esc(a.text)+'</button><button class="muted" aria-label="Изменить" onclick="entry('+t+','+j+')">'+I('edit')+'</button></div>').join(''))+'</article>'
}
function toggle(t,j){let a=entries(t)[j];a.done=!a.done;linked(a.link,a.done);save();render()}
function notes(){return '<article class="wide"><div class="head">'+I('Заметки')+'<h2>Заметки дня</h2><button class="square" aria-label="Редактировать заметку" onclick="entry(4)">'+I('edit')+'</button></div><button class="txt full" onclick="entry(4)">'+(esc(data[day]?.note)||'<span class="muted">Записать мысли, события и итоги дня…</span>')+'</button></article>'}
function baseRender(){
 $('nav').innerHTML=pages.map((p,i)=>'<button class="'+(page===i?'on':'')+'" onclick="go('+i+')">'+I(p)+p+'</button>').join('')
 const h=new Date().getHours(),g=h<5?'Доброй ночи':h<12?'Доброе утро':h<18?'Добрый день':'Добрый вечер'
 const title=[day===today()?g+', <span>'+esc(data.name||'Женя')+'</span>':cap(fmt(day,{weekday:'long'})),'Календарь','Цели и мечты','Статистика'][page]
 $('#banner').innerHTML='<div class="row date"><button onclick="go(1)">'+I('Календарь')+cap(fmt(day,{weekday:'long',day:'numeric',month:'long',year:'numeric'}))+'</button><button aria-label="Предыдущий день" onclick="choose(shift(day,-1))">'+I('prev')+'</button><button aria-label="Следующий день" onclick="choose(shift(day,1))">'+I('next')+'</button></div><h1>'+title+'</h1><button class="primary" onclick="'+(page===2?'entry(2)':page?'choose(today())':'quick()')+'">'+(page===2?I('plus')+'Добавить цель':page?'Сегодня':I('plus')+'Добавить запись')+'</button>'
 $('main').innerHTML=(page===0?cards()+'<section class="grid home">'+panel(0)+panel(1)+'<article class="studio">'+studio()+'</article>'+notes()+'</section>':page===1?calendar():page===2?'<section class="grid">'+panel(2)+panel(3)+'</section>':stats())+'<footer class="row between"><button id="state" onclick="sync()">'+statusText+'</button><button onclick="backup()">Скачать данные</button></footer>'
}
function calendar(){let first=(date(month).getDay()+6)%7,days=new Date(date(month).getFullYear(),date(month).getMonth()+1,0).getDate()
return '<article><div class="head"><button aria-label="Назад" style="margin:0" onclick="move(-1)">'+I('prev')+'</button><h2>'+cap(fmt(month,{month:'long',year:'numeric'}))+'</h2><button aria-label="Вперёд" onclick="move(1)">'+I('next')+'</button></div><div class="week">'+['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map(d=>'<small>'+d+'</small>').join('')+'<span></span>'.repeat(first)+Array.from({length:days},(_,i)=>{let k=shift(month,i);return '<button class="'+(day===k?'active ':'')+(Object.values(data[k]||{}).some(v=>Array.isArray(v)?v.length:v!=='' )?'marked':'')+'" onclick="choose(this.dataset.key)" data-key="'+k+'">'+(i+1)+'</button>'}).join('')+'</div><p class="muted">Точкой отмечены дни с записями</p></article>'}
function move(n){let d=date(month);d.setMonth(d.getMonth()+n);month=key(d);render()}
function stats(){return '<section class="grid"><article class="wide row between"><button aria-label="Неделей раньше" onclick="day=shift(day,-7);render()">'+I('prev')+'</button>7 дней до '+fmt(day,{day:'numeric',month:'long'})+' включительно<button aria-label="Неделей позже" onclick="day=shift(day,7);render()">'+I('next')+'</button></article>'+keys.map((k,i)=>{
 let vals=Array.from({length:7},(_,j)=>data[shift(day,j-6)]?.[i]),vs=vals.filter(v=>v!=null),max=Math.max(1,...vs)
 return '<article><div class="head">'+I(k)+'<h3>'+k+'</h3></div><small>'+(vs.length?'В среднем '+(vs.reduce((a,b)=>a+b)/vs.length/(i?1:60)).toLocaleString('ru',{maximumFractionDigits:2})+' '+units[i]:'За неделю нет данных')+'</small><div class="stats">'+vals.map((v,j)=>'<div>'+(v==null?'—':i?v:Math.floor(v/60)+':'+String(v%60).padStart(2,'0'))+'<i style="height:'+(v==null?0:2+80*v/max)+'px"></i>'+shift(day,j-6).slice(-2)+'</div>').join('')+'</div></article>'}).join('')+'</section>'}
function quick(){box('Добавить запись',[...types.slice(0,2),'Заметки',...keys,'Цели','Мечты'].map((k,i)=>'<button class="item full" onclick="'+(i<3?'entry('+[0,1,4][i]+')':i<7?'metrics('+(i-3)+')':'entry('+(i-5)+')')+'">'+I(k)+k+'</button>').join(''))}
const submit='<button class="primary full">Сохранить</button>'
function form(title,html,fn){box(title,'<form>'+html+submit+'</form>');$('form').onsubmit=e=>{e.preventDefault();fn(new FormData(e.target));modal.close();save();render()}}
function metrics(i){if(i===0)return sleepEdit();
 let v=data[day]?.[i]
 form(keys[i],i?'<label>'+['','Уровень от 0 до 10','Вес в килограммах','Количество шагов'][i]+'<input type="number" name="v" min="'+(i===2?.1:0)+'" step="'+(i===2?.1:1)+'" max="'+[0,10,999,999999][i]+'" value="'+(v??'')+'" required autofocus></label>':'<div class="row"><label>Часы<input type="number" name="h" min="0" max="24" value="'+(v==null?'':Math.floor(v/60))+'" required autofocus></label><label>Минуты<input type="number" name="m" min="0" max="59" value="'+(v%60||0)+'" required></label></div>',f=>{(data[day]??={})[i]=i?+f.get('v'):+f.get('h')*60+Number(f.get('m'))})
 if(!i)$('form').oninput=e=>{$('[name=m]').max=+$('[name=h]').value===24?0:59}
 if(v!=null)removeBtn(()=>delete data[day][i])
}
function removeBtn(fn){let b=document.createElement('button');b.textContent='Удалить';b.className='full muted';b.style.marginTop='18px';modal.append(b);b.onclick=()=>{if(b.textContent==='Удалить'){b.textContent='Подтвердить удаление';return}fn();modal.close();save();render()}}
function entry(t,j){if(t===1)return mealEdit(j);if(t===2||t===3)return goalEdit(t,j);
 let a=t===4?{text:data[day]?.note}:entries(t)[j],name=['Задача','Приём пищи','Цель','Мечта','Заметки дня'][t]
 form(name,(t===1?'<label>Приём пищи<select name="meal">'+meals.map(m=>'<option '+(a?.meal===m?'selected':'')+'>'+m+'</option>').join('')+'</select></label>':'')+'<label>'+['Что нужно сделать?','Что ты ел?','Чего хочешь достичь?','О чём мечтаешь?','Мысли и события'][t]+'<textarea name="text" rows="'+(t===4?7:3)+'" maxlength="12000" required autofocus>'+esc(a?.text)+'</textarea></label>',f=>{
 let text=f.get('text').trim();if(!text)return
 let obj=data[scope(t)]??={}
 if(t===4){obj.note=text;return}
 let list=obj[types[t]]??=[]
 list[j??list.length]={id:a?.id||(a?String(hashId(day+a.text+j)):uid()),link:a?.link,text,meal:f.get('meal'),done:a?.done||false}
 })
 if(a?.text)removeBtn(()=>{if(t===4)delete data[day].note;else entries(t).splice(j,1)})
}
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)')
let animated=localStorage.noctisMotion==='on'||(localStorage.noctisMotion!=='off'&&!reduceMotion.matches)
let frame, orbit=0, aimX=0,aimY=0, tiltX=0,tiltY=0, impulse=-10
const neuralCanvas=$('#core'), scene=$('.hero')
scene.addEventListener('pointermove',ev=>{
 const r=neuralCanvas.getBoundingClientRect()
 aimX=Math.max(-1,Math.min(1,(ev.clientX-r.left)/r.width*2-1))
 aimY=(ev.clientY-r.top)/r.height*2-1
})
scene.addEventListener('pointerleave',()=>{aimX=aimY=0})
scene.addEventListener('pointerdown',ev=>{if(!ev.target.closest('button'))impulse=orbit})
const brain=(()=>{
 const tau=2*Math.PI,{sin,cos,hypot}=Math
 let seed=21733
 const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const pts=[],links=[],cloud=[],dust=[]
 // A folded cortical surface for each hemisphere, with the medial faces separated.
 function cortex(a,b,side){
 const x=Math.abs(cos(a)*sin(b)),y=cos(b),z=sin(a)*sin(b)
 const u=x+.065*sin(9*y+side)+.05*cos(11*z)
 const v=y+.083*sin(8*x+3*z)+.045*cos(15*x+side)
 const sulcus=Math.min(Math.abs(sin(9*v+2*z)),Math.abs(sin(8*u-1.6*y+z)))
 const folds=.042*sin(16*u+3*y)*cos(14*v)+.023*sin(z*11+4*x+side)-.107*Math.exp(-32*sulcus*sulcus)
 const radius=1+folds+.032*sin(5*x+3*y)
 const lower=Math.max(0,y-.12)
 const width=1.08*(1-.18*lower+.035*cos(7*y))
 return [side*(.026+x*radius*width),y*.84*radius+.05*z+.04*x+.07*lower*cos(x*9)+.09*(1-x)*lower,z*.86*radius]
 }
 for(const side of [-1,1]){
 const start=pts.length
 for(let j=0;j<620;j++){
 let a=(j*2.39996323%tau)*.5-Math.PI/2+rng()*.08,b=Math.acos(1-2*(j+.5)/620)
 const p=cortex(a,b,side)
 pts.push([...p,rng(),rng()*tau])
 }
 for(let j=start;j<pts.length;j++){
 const p=pts[j],candidates=[]
 for(let k=start;k<pts.length;k++)if(j!==k){
 const q=pts[k],d=(p[0]-q[0])**2+(p[1]-q[1])**2+(p[2]-q[2])**2
 if(d<.082)candidates.push([k,d])
 }
 candidates.sort((a,b)=>a[1]-b[1])
 for(const [k] of candidates.slice(0,6))if(k>j)links.push([j,k,rng()])
 }
 for(let i=0;i<2000;i++){
 const p=cortex(rng()*tau,Math.acos(1-rng()*2),side)
 cloud.push([...p,rng()])
 }
 }
 for(let i=0;i<1300;i++)dust.push([rng()*tau,.92+3.1*rng()**2,rng(),rng()*tau])
 const spot=document.createElement('canvas');spot.width=spot.height=64
 const c=spot.getContext('2d'),g=c.createRadialGradient(32,32,0,32,32,32)
 for(const [n,col] of [[0,'#ffffff'],[.09,'#fafafa'],[.19,'#bdbdbdb0'],[.42,'#75757555'],[1,'#45454500']])g.addColorStop(n,col)
 c.fillStyle=g;c.fillRect(0,0,64,64)
 const projected=pts.map(()=>[0,0,0])
 return function setup(){
 cancelAnimationFrame(frame)
 if(document.hidden)return
 const ctx=neuralCanvas.getContext('2d'),w=neuralCanvas.clientWidth,h=neuralCanvas.clientHeight
 if(!w||!h)return
 const dpr=Math.min(devicePixelRatio||1,1.65)
 neuralCanvas.width=Math.round(w*dpr);neuralCanvas.height=Math.round(h*dpr)
 const mobile=w<=700,cx=mobile?w/2:w/2+Math.min(w*.246,293),cy=h*.49
 const R=Math.min(h*.367,w*(mobile?.307:.174))
 ctx.setTransform(dpr,0,0,dpr,cx*dpr,cy*dpr)
 function glow(x,y,r,alpha){ctx.globalAlpha=alpha;ctx.drawImage(spot,x-r,y-r,r*2,r*2)}
 function arc(r,a,b,l,col,alpha){ctx.lineWidth=l;ctx.strokeStyle=col;ctx.globalAlpha=alpha;ctx.beginPath();ctx.arc(0,0,r,a,b);ctx.stroke()}
 let last=0
 function paint(ms){
 if(animated)frame=requestAnimationFrame(paint)
 if(last&&ms-last<30)return
 const dt=last?Math.min(.07,(ms-last)/1000):0;last=ms
 orbit+=dt
 const t=orbit
 tiltX+=(aimX-tiltX)*.065;tiltY+=(aimY-tiltY)*.065
 const yaw=.23*sin(t*.43)+.33*tiltX,pitch=-.26+.1*sin(t*.35)+.25*tiltY
 const C=cos(yaw),S=sin(yaw),A=cos(pitch),B=sin(pitch)
 const wave=t-impulse,pulse=1+beat*.09+.026*sin(2.2*t)+.08*Math.exp(-4*wave)
 function project(p,q){
 const z=p[2]*C-p[0]*S,dep=p[1]*B+z*A
 const k=R*pulse*(1+dep*.13)
 q[0]=(p[0]*C+p[2]*S)*k;q[1]=(p[1]*A-z*B)*k;q[2]=dep
 }
 ctx.clearRect(-cx,-cy,w,h)
 ctx.globalCompositeOperation='lighter'
 glow(0,0,R*1.95,.1)
 for(const [angle,d,s,o] of dust){
 const a=angle+t*(s-.42)*.12, x=cos(a)*d*R*(1.34+beat*.1),y=sin(a)*d*R*(.94+beat*.08)
 const r=.45+s*s*1.25
 if(s>.96)glow(x,y,5,.55+.25*sin(t*2+o))
 ctx.globalAlpha=(.28+.22*sin(t*1.6+o))*(1.2-d*.13)
 ctx.fillStyle='#dedede';ctx.fillRect(x,y,r,r)
 }
 // Broken calibration rings behind the luminous graph
 const outer=R*1.16
 arc(outer,0,tau,.75,'#a6a6a6',.28)
 arc(outer+7,0,tau,.55,'#989898',.16)
 for(let j=0;j<6;j++){
 const a=j*tau/6+t*.075
 arc(outer+3,a,a+.12,1.65,'#f9f9f9',.63);arc(outer-4,a+.26,a+.71,.9,'#878787',.4)
 }
 ctx.beginPath();ctx.strokeStyle='#c7c7c7';ctx.lineWidth=.85;ctx.globalAlpha=.44
 for(let j=0;j<180;j++){
 const a=j*tau/180-t*.035,r=outer+10,l=j%15===0?8:j%5===0?5:1.6
 ctx.moveTo(cos(a)*r,sin(a)*r);ctx.lineTo(cos(a)*(r+l),sin(a)*(r+l))
 }
 ctx.stroke()
 for(let j=0;j<2;j++){
 const angle=j===0?-.24:.31
 ctx.beginPath();ctx.ellipse(0,0,R*(1.65+j*.14),R*.52,angle,0,tau)
 ctx.globalAlpha=.32;ctx.strokeStyle=j?'#acacac':'#c8c8c8';ctx.lineWidth=.8;ctx.stroke()
 const a=t*(j?-.31:.42)+j*3.1,x=cos(a)*R*(1.65+j*.14),y=sin(a)*R*.52
 glow(x*cos(angle)-y*sin(angle),x*sin(angle)+y*cos(angle),13,.98)
 }
 for(let i=0;i<pts.length;i++)project(pts[i],projected[i])
 for(let group=0;group<3;group++){
 ctx.beginPath();ctx.lineWidth=[.52,.68,.85][group]
 ctx.strokeStyle=['#717171','#999999','#e1e1e1'][group];ctx.globalAlpha=(mobile?[.14,.24,.36]:[.23,.38,.55])[group]
 for(const [i,j] of links){
 const a=projected[i],b=projected[j]
 if((a[2]<-.22?0:a[2]<.36?1:2)!==group)continue
 ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1])
 }
 ctx.stroke()
 }
 const q=[0,0,0]
 ctx.fillStyle='#eeeeee'
 for(const p of cloud){
 project(p,q);ctx.globalAlpha=(mobile?.19:.27)+q[2]*.16;ctx.fillRect(q[0],q[1],.6+p[3],.6+p[3])
 }
 for(let i=0;i<pts.length;i++){
 const [x,y,z]=projected[i],p=pts[i],f=.64+.32*sin(t*2+p[4])
 const size=(mobile?.83:1)*(.78+p[3]*1.3)*(1+z*.44)
 if(p[3]>.93)glow(x,y,size*4.8,f)
 ctx.globalAlpha=Math.min(1,f*(1+z*.34));ctx.fillStyle=z>0?'#ffffff':'#999999';ctx.fillRect(x-size/2,y-size/2,size,size)
 if(i%37===0){
 const k=(t*.42+p[3])%1
 ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(0,0);ctx.lineWidth=.6;ctx.strokeStyle='#d3d3d3';ctx.globalAlpha=.32;ctx.stroke()
 glow(x*k,y*k,7,.82)
 }
 }
 for(let i=0;i<links.length;i+=46){
 const [a,b,o]=links[i],p=projected[a],q=projected[b],k=(o+t*.72)%1
 glow(p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k,5.6,sin(k*Math.PI)*.82)
 }
 memoryLight(ctx,projected,glow,t)
 const power=.8+.12*cos(t*2.2)+beat*.37
 glow(0,0,R*(.49+beat*.32),power*.65);glow(0,0,R*.19,.85)
 for(let j=0;j<3;j++){const a=j*tau/3-t*.56;arc(R*.18,a,a+1.4,1.2,'#ffffff',.81)}
 if(wave<1.6)arc(outer*wave,0,tau,2.4,'#dfdfdf',.8-wave*.5)
 ctx.globalAlpha=1
 }
 paint(performance.now())
 }
})()
document.addEventListener('visibilitychange',brain)
new ResizeObserver(brain).observe(neuralCanvas)
let tracks=[],current=-1,db,src
Object.assign(icons,{play:'M6 4v16l14-8Z',pause:'M6 4h4v16H6zM14 4h4v16h-4z',skip:'M4 5v14l12-7ZM19 5v14',back:'M20 5v14L8 12ZM5 5v14'})
function plainRecord(j,active){
 const colors=['#ededed','#a0a0a0','#c2c2c2','#ffffff','#969696','#bababa']
 return '<span aria-hidden="true" class="record '+(active?'activeDisc':'')+'" style="--label:'+colors[j%colors.length]+'"></span>'
}
function titleOf(f){return esc(f.name.replace(/\.[^.]+$/,''))}
function studio(full=false){
 let j=Math.max(current,0),name=tracks[j]?titleOf(tracks[j]):'Добавить музыку'
 return (full?'':'<button class="queue" aria-label="Плейлист" onclick="player()">'+I('list')+'</button>')+
 '<button aria-label="'+(full?'Воспроизведение':'Открыть плейлист')+'" onclick="'+(full?'switchPlay()':'player()')+'">'+record(j,true)+'</button><button class="trackName" onclick="'+(full?'switchPlay()':'player()')+'">'+name+'</button>'+
 '<div class="actions row"><button aria-label="Предыдущий трек" onclick="skipTrack(-1)">'+I('back')+'</button><button class="play" aria-label="Воспроизведение или пауза" onclick="switchPlay()">'+I(audio.paused?'play':'pause')+'</button><button aria-label="Следующий трек" onclick="skipTrack(1)">'+I('skip')+'</button></div>'
}
function skipTrack(n){if(!tracks.length)return player();playTrack(Math.max(0,current)+n)}
function switchPlay(){
 if(tracks.length)connectMusic()
 if(!tracks.length){if($('#deck')?.open)$('#songs').click();else player();return}
 if(current<0)return playTrack(0)
 if(audio.paused)audio.play().catch(()=>toast('Не удалось воспроизвести трек'))
 else audio.pause()
}
function createDeck(){
 if(!$('#deck')){
 const deck=document.createElement('dialog');deck.id='deck';document.body.append(deck)
 deck.innerHTML='<div class="head"><h2>Моя фонотека</h2><button class="square" aria-label="Закрыть" onclick="this.closest(&quot;dialog&quot;).close()">'+I('x')+'</button></div><div class="studio"></div><button id="importTracks" class="primary full">'+I('plus')+'Добавить треки</button><div id="musicList"></div>'
 $('#importTracks').onclick=()=>$('#songs').click()
 audio.controls=true;$('#importTracks').before(audio)
 }
 showList()
 if(!$('#deck').open)$('#deck').showModal()
}
modal.onclose=()=>{if(modal.contains($('#toast')))document.body.append($('#toast'));if(!modal.open)modal.replaceChildren()}
function refreshAudio(){
 addSpectrum()
 document.body.classList.toggle('spinning',!audio.paused)
 $('#music').classList.toggle('playing',!audio.paused)
 document.querySelectorAll('.actions .play').forEach(b=>b.innerHTML=I(audio.paused?'play':'pause'))
}
function removeTrack(j){tracks.splice(j,1);if(j===current){audio.pause();audio.removeAttribute('src');audio.load();current=-1;URL.revokeObjectURL(src)}else if(j<current)current--;remember();showList()}
function playTrack(j){if(!tracks.length)return;connectMusic();current=(j+tracks.length)%tracks.length;if(src)URL.revokeObjectURL(src);audio.src=src=URL.createObjectURL(tracks[current]);audio.play().catch(()=>{$('#deck')?.open?$('#deck .trackName').textContent='Не удалось открыть файл':toast('Ошибка воспроизведения')});showList()}
$('#songs').onchange=e=>{let start=tracks.length;tracks.push(...e.target.files);e.target.value='';remember();if(current<0&&tracks.length>start)playTrack(start);showList()}
audio.onended=()=>playTrack(current+1)
audio.onplay=audio.onpause=refreshAudio
$('#music').innerHTML=I('music')+'<span>Музыка</span>';$('#settings').innerHTML=I('settings')
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!modal.open)sync()});
