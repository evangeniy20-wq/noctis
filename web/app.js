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
function save(){dirty=!local;cache();if(!local)sync()}
async function sync(){
 if(local||busy)return
 busy=true
 try{
 if(!ready||!dirty){
 let r=await fetch('/journal',{cache:'no-store'});if(!r.ok)throw Error()
 let res=await r.json();ready=true
 if(res.version!==version){
 if(modal.open&&!dirty){ready=false;status('Обновить после ввода');return}if(dirty){status('Конфликт версий');conflict(res);return}
 if(data.pin||res.data.pin){diaryKey=null;unlocked={}}data=res.data;version=res.version;cache();render()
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
function go(p){page=p;month=day.slice(0,7)+'-01';render();window.scrollTo(0,0)}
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
 const title=[day===today()?g+', '+esc(data.name||'Женя'):cap(fmt(day,{weekday:'long'})),'Календарь','Цели и мечты','Статистика'][page]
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
 list[j??list.length]={link:a?.link,text,meal:f.get('meal'),done:a?.done||false}
 })
 if(a?.text)removeBtn(()=>{if(t===4)delete data[day].note;else entries(t).splice(j,1)})
}
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)')
let rainOn=localStorage.rain==='on'||(localStorage.rain!=='off'&&!reduceMotion.matches)
let frame
function rain(){
 cancelAnimationFrame(frame)
 const canvas=$('#rain'),ctx=canvas.getContext('2d'),w=canvas.clientWidth,h=canvas.clientHeight
 const ratio=Math.min(devicePixelRatio||1,1.6)
 canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)
 if(!rainOn||document.hidden||!w||!h)return
 ctx.scale(ratio,ratio)
 const rand=Math.random
 const streaks=Array.from({length:Math.min(460,Math.ceil(w*h/1750))},()=>({x:rand()*w,y:rand()*h,z:rand()}))
 const beads=Array.from({length:Math.min(130,Math.ceil(w/10))},()=>({x:w*rand(),y:h*rand(),r:.85+rand()*1.45,v:rand()*22,seed:rand()*60}))
 // Protect the figure in the standard panoramic background.
 if(!data.bg && page===0){
 const phone=w<=530,tablet=w<=800
 const scale=Math.max(w/3,h+(phone?34:tablet?85:140))
 const x=(w-3*scale)*(phone?.73:w<=1050?.66:.5)+2.13*scale
 ctx.beginPath();ctx.rect(0,0,w,h)
 ctx.moveTo(x-.58*scale,h);ctx.lineTo(x-.48*scale,.52*scale)
 ctx.lineTo(x-.18*scale,.37*scale);ctx.bezierCurveTo(x-.30*scale,-.10*scale,x+.30*scale,-.10*scale,x+.18*scale,.37*scale)
 ctx.lineTo(x+.46*scale,.52*scale);ctx.lineTo(x+.58*scale,h);ctx.closePath();ctx.clip('evenodd')
 }
 let last=0
 function draw(ms){
 frame=requestAnimationFrame(draw)
 if(ms-last<21)return
 const dt=Math.min(.05,(ms-last)/1000);last=ms
 ctx.clearRect(0,0,w,h)
 ctx.lineCap='round'
 for(let i=0;i<3;i++){
 ctx.lineWidth=.65+i*.23;ctx.strokeStyle=['#d5e6ff35','#dcecff50','#e4f2ff70'][i]
 ctx.beginPath()
 for(const p of streaks){
 if(Math.floor(p.z*3)!==i)continue
 const length=6+17*p.z,dy=(170+p.z*315)*dt
 p.y+=dy;p.x-=dy*.085
 if(p.y>h){p.y=-length;p.x=rand()*w}
 if(p.x<0)p.x+=w
 ctx.moveTo(p.x,p.y);ctx.lineTo(p.x-.085*length,p.y+length)
 }
 ctx.stroke()
 }
 for(const p of beads){
 let speed=p.v*Math.max(.04,.65+Math.sin(ms*.0016+p.seed))
 p.y+=speed*dt
 if(p.y>h+25){p.y=-5;p.x=w*rand()}
 let x=p.x+Math.sin(p.y*.058+p.seed)*1.3
 if(speed>6){
 ctx.strokeStyle='#cbeaff45';ctx.lineWidth=p.r*.65;ctx.beginPath()
 ctx.moveTo(x,p.y);ctx.quadraticCurveTo(x+1,p.y-speed*.4,p.x,p.y-speed*1.35);ctx.stroke()
 }
 ctx.fillStyle='#06142588';ctx.beginPath();ctx.ellipse(x,p.y,p.r,p.r*1.5,0,0,Math.PI*2);ctx.fill()
 ctx.strokeStyle='#e2f5ffcf';ctx.lineWidth=.9;ctx.beginPath();ctx.arc(x,p.y,p.r,.32,2.38);ctx.stroke()
 }
 }
 frame=requestAnimationFrame(draw)
}
document.addEventListener('visibilitychange',rain)
new ResizeObserver(rain).observe($('.hero'))
let tracks=[],current=-1,db,src
Object.assign(icons,{play:'M6 4v16l14-8Z',pause:'M6 4h4v16H6zM14 4h4v16h-4z',skip:'M4 5v14l12-7ZM19 5v14',back:'M20 5v14L8 12ZM5 5v14'})
function plainRecord(j,active){
 const colors=['#c2cfde','#dbc6ae','#a4b9af','#c8bed5','#aaaeb7','#c79886']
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
 document.body.classList.toggle('spinning',!audio.paused)
 $('#music').classList.toggle('playing',!audio.paused)
 document.querySelectorAll('.actions .play').forEach(b=>b.innerHTML=I(audio.paused?'play':'pause'))
}
function removeTrack(j){tracks.splice(j,1);if(j===current){audio.pause();audio.removeAttribute('src');audio.load();current=-1;URL.revokeObjectURL(src)}else if(j<current)current--;remember();showList()}
function playTrack(j){if(!tracks.length)return;current=(j+tracks.length)%tracks.length;if(src)URL.revokeObjectURL(src);audio.src=src=URL.createObjectURL(tracks[current]);audio.play().catch(()=>{$('#deck')?.open?$('#deck .trackName').textContent='Не удалось открыть файл':toast('Ошибка воспроизведения')});showList()}
$('#songs').onchange=e=>{let start=tracks.length;tracks.push(...e.target.files);e.target.value='';remember();if(current<0&&tracks.length>start)playTrack(start);showList()}
audio.onended=()=>playTrack(current+1)
audio.onplay=audio.onpause=refreshAudio
$('#music').innerHTML=I('music')+'<span>Музыка</span>';$('#settings').innerHTML=I('settings')
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!modal.open)sync()});window.onresize=rain;
