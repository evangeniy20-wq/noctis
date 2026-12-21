const shortcuts=['Здоровье','Привычки','Дневник','Фокус'],sym=['Стресс','Задачи','Заметки','Цели']
const quotes=['Пока город спит, ты строишь жизнь, о которой мало кто знает.','Оставь шум за окном. Выбери одно дело.','Иногда лучший итог дня — время, которое ты нашёл для себя.','Пусть сегодня будет место и для работы, и для тишины.']
const quote=quotes[Math.floor(Math.random()*quotes.length)]
const d0=()=>data[day]||{},writeDay=()=>data[day]??={},uid=()=>crypto.randomUUID(),num=(x,n=1)=>Number(x).toLocaleString('ru',{maximumFractionDigits:n}),labelDay=k=>fmt(k,{day:'numeric',month:'short',year:'numeric'}),days=(end,n)=>Array.from({length:n},(_,i)=>shift(end,i-n+1)),dates=()=>Object.keys(data).filter(x=>/^\d{4}-\d\d-\d\d$/.test(x)).sort().reverse()
function btn(text,act,cl='pill'){
 let lab=cl.includes('check')?'Отметить выполнение':text===I('plus')?'Добавить':text===I('edit')?'Изменить':text===I('settings')?'Параметры':text===I('music')?'Музыка':''
 return '<button type="button" '+(lab?'aria-label="'+lab+'" ':'')+'class="'+cl+'" onclick="'+act+'">'+text+'</button>'}
function field(name,title,v='',type='text',extra=''){return '<label>'+title+'<input name="'+name+'" type="'+type+'" value="'+esc(v)+'" '+extra+'></label>'}
function number(k,t,v,max=9999,step='any'){return field(k,t,v,'number','min="0" max="'+max+'" step="'+step+'"')}
function area(name,title,v='',rows=3){return '<label>'+title+'<textarea name="'+name+'" maxlength="16000" rows="'+rows+'">'+esc(v)+'</textarea></label>'}
function select(k,t,list,n=0){return '<label>'+t+'<select name="'+k+'">'+list.map((v,i)=>'<option value="'+i+'" '+(n===i?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select></label>'}
function pair(...a){return '<div class="pair">'+a.join('')+'</div>'}
function section(title,html,act='',cls=''){return '<article class="'+cls+'"><div class="head"><h2>'+title+'</h2>'+act+'</div>'+html+'</article>'}
function hint(t){return '<p class="subtle">'+t+'</p>'}
function change(){save();render()}
function edit(title,html,fn,del){
 box(title,'<form>'+html+submit+'</form>')
 let el=modal.querySelector('form')
 el.onsubmit=async e=>{e.preventDefault();let b=el.querySelector('.primary');b.disabled=true;b.textContent='Сохранение…'
 try{let ok=await fn(new FormData(el));if(ok!==false){modal.close();change()}}catch(err){toast(err.message)}finally{b.disabled=false;b.textContent='Сохранить'}}
 if(del)removeBtn(del)
}
function img(id){return id?'<img alt="" class="picture" src="'+esc(mediaURL(id))+'">':''}
const localBlobs=new Map()
function blobStore(){
 return new Promise((ok,fail)=>{
 const req=indexedDB.open('NoctisAttachments',1)
 req.onupgradeneeded=()=>req.result.createObjectStore('files')
 req.onerror=()=>fail(req.error)
 req.onsuccess=()=>ok(req.result)
 })
}
async function storeAttachment(id,file){
 const db=await blobStore()
 try{await new Promise((ok,fail)=>{
 const tx=db.transaction('files','readwrite')
 tx.oncomplete=ok;tx.onabort=()=>fail(tx.error)
 tx.objectStore('files').put(file,id)
 });localBlobs.set(id,URL.createObjectURL(file))}finally{db.close()}
}
async function loadAttachment(id){
 if(localBlobs.has(id))return
 localBlobs.set(id,'')
 try{
 const db=await blobStore(),req=db.transaction('files').objectStore('files').get(id)
 req.onsuccess=()=>{if(!req.result)return
 const url=URL.createObjectURL(req.result);localBlobs.set(id,url)
 for(const el of document.querySelectorAll('img,audio[controls]'))if(el.getAttribute('src')==='#attachment-'+id)el.src=url
 if(data.bg===id)atmosphere()}
 db.close()
 }catch{toast('Не удалось прочитать вложение')}
}
function mediaURL(id){if(staticMode){loadAttachment(id);return localBlobs.get(id)||'#attachment-'+id}return local?localStorage.getItem('blob-'+id)||'':'/media/'+id}
function mediaInput(name,title,audioFile=false){return '<label>'+title+'<input name="'+name+'" type="file" accept="'+(audioFile?'audio/*':'image/jpeg,image/png,image/webp,image/avif')+'"></label>'}
function readURL(blob){return new Promise((resolve,reject)=>{let r=new FileReader;r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(blob)})}
async function upload(file,old){
 if(!file?.size)return old
 if(file.size>18000000)throw Error('Размер файла должен быть до 18 МБ')
 let id=uid()
 if(staticMode)await storeAttachment(id,file)
 else if(local)localStorage.setItem('blob-'+id,await readURL(file))
 else{let r=await fetch('/media/'+id,{method:'PUT',headers:{'X-Noctis':'1','Content-Type':file.type},body:file});if(!r.ok)throw Error('Ошибка загрузки. Попробуй JPEG, PNG или аудио MP4, WAV, MP3.')}
 return id
}
function jump(n){day=shift(day,n);month=day.slice(0,7)+'-01';render()}
function pickDate(p,k){day=k;go(p)}
let previousView=''
function render(){
 const view=page+'/'+day+'/'+month
 const changed=previousView!==view
 previousView=view
 baseRender()
 document.body.classList.toggle('compact',page!==0)
 let title=$('h1'),main=$('main'),foot=$('footer')
 if(page===0)title.insertAdjacentHTML('afterend','<p class="quote">'+quote+'</p>')
 if(page>=4){title.textContent=shortcuts[page-4];main.innerHTML=[health,habitPage,diary,focusPage,insight,timeline][page-4]();main.append(foot)}
 if(page===2){main.innerHTML=board();main.append(foot)}
 if(page===3)main.insertAdjacentHTML('afterbegin','<div class="flow">'+btn('За 7 дней','pickDate(3,today())')+btn('Итоги к воскресенью','pickDate(3,shift(today(),-date(today()).getDay()))')+'</div>'+weekly())
 if(page===0&&date(day).getDay()===0)main.insertAdjacentHTML('beforeend',weekly())
 if(page===0&&data.habits?.length)$('.home').insertAdjacentHTML('beforeend',section('Привычки',habitRows(),btn('Календарь','go(5)'),'wide'))
 main.insertAdjacentHTML('afterbegin','<div class="shortcuts">'+shortcuts.map((n,i)=>btn(I(sym[i])+n,'go('+(i+4)+')','pill '+(page===i+4?'on':''))).join('')+'</div>')
 let arrows=document.querySelectorAll('.date button')
 if(page!==1){arrows[1].onclick=()=>jump(-1);arrows[2].onclick=()=>jump(1)}
 if(page>2){$('#banner .primary').onclick=()=>pickDate(page,today())}
 if(!session.until||seconds())updateTimer()
 atmosphere()
 plusUI()
 if(changed){
 brain()
 if(!reduceMotion.matches){
 const rise=(el,i)=>el.animate([{opacity:0,transform:'translateY(15px)'},{opacity:1,transform:'translateY(0)'}],{duration:480,delay:i*55,easing:'cubic-bezier(.18,.75,.2,1)',fill:'backwards'})
 document.querySelectorAll('#banner>*').forEach(rise)
 document.querySelectorAll('main .card,main article').forEach((el,i)=>rise(el,Math.min(i+1,8)))
 }
 }
}
let themes=['Автоматически','Утро','Пасмурный день','Закат','Глубокая ночь']
function atmosphere(){
 let h=new Date().getHours(),m=+localStorage.noctisMode||(h<5?4:h<11?1:h<17?2:h<21?3:4),s=document.body.style
 s.setProperty('--intensity',[1,1.08,1,.91,.81][m]);s.setProperty('--tone',['','#cdcdcd44','#94949430','#6e6e6e66','#1a1a1a55'][m]);s.setProperty('--light',[1,1.22,1.02,.94,.73][m]);s.setProperty('--sky',m===3?'#cbcbcb':'#d9d9d9')
 s.setProperty('--wall',data.bg?'url("'+mediaURL(data.bg)+'")':'radial-gradient(ellipse at 70% 40%,#181818,#060606 65%)')
 document.body.classList.toggle('still',!animated)
}
function prefs(){
 edit('Настройки',field('name','Как тебя называть?',data.name||'Женя','text','required maxlength="24"')+select('mode','Освещение',themes,+localStorage.noctisMode||0)+'<label class="field"><input type="checkbox" name="motion" '+(animated?'checked':'')+'>Вращение ядра и движение частиц</label>'+mediaInput('bg','Свой фон')+(data.bg?'<label class="field"><input type="checkbox" name="reset">Вернуть стандартный фон</label>':'')+'<details><summary>Установить на iPhone</summary>'+hint('Открой NOCTIS в Safari. В меню «Поделиться» выбери «На экран Домой», включи «Открыть как веб-приложение» и нажми «Добавить».')+'</details>'+hint(staticMode?'Данные сохраняются только в этом браузере. При очистке данных сайта записи будут потеряны. Синхронизация не подключена.':'Записи, фон и вложения сохраняются в аккаунте. Музыка и настройки освещения остаются в браузере.'),async f=>{
 data.bg=f.has('reset')?null:await upload(f.get('bg'),data.bg);data.name=f.get('name').trim();localStorage.noctisMode=f.get('mode');animated=f.has('motion');localStorage.noctisMotion=animated?'on':'off';brain()
 })
}
function sleepEdit(){
 let d=d0(),s=d.sleep||{}
 edit('Сон',pair(field('bed','Лёг спать',s.bed,'time'),field('wake','Проснулся',s.wake,'time'))+hint('Укажи оба времени или введи длительность вручную.')+pair(number('h','Часы',d[0]==null?'':Math.floor(d[0]/60),24,1),number('m','Минуты',d[0]%60||0,59,1))+number('q','Качество сна · 0–10',s.q,10,1),f=>{
 let bed=f.get('bed'),wake=f.get('wake'),v=+f.get('h')*60+Number(f.get('m'))
 if(v>1440||(!f.get('h')&&!+f.get('m')))throw Error('Укажи длительность до 24 часов')
 let a=writeDay();a[0]=v;a.sleep={bed,wake,q:f.get('q')}
 },d[0]!=null?()=>{delete d[0];delete d.sleep}:null)
 let el=$('form').elements
 function calc(){if(el.bed.value&&el.wake.value){let v=(el.wake.valueAsNumber-el.bed.valueAsNumber+86400000)%86400000/60000;el.h.value=Math.floor(v/60);el.m.value=v%60}}
 el.bed.oninput=el.wake.oninput=calc
 el.h.oninput=el.m.oninput=()=>{el.bed.value=el.wake.value=''}
}
const nutrition=['Ккал','Белки, г','Жиры, г','Углеводы, г'],wellNames=['Энергия · 0–10','Настроение · 0–10','Верхнее, мм рт. ст.','Нижнее, мм рт. ст.','Пульс, уд/мин','Талия, см','Грудь, см','Рука, см','Бёдра, см']
function mealEdit(j){
 let a=entries(1)[j]||{}
 edit('Питание',select('meal','Приём пищи',meals,Math.max(0,meals.indexOf(a.meal)))+area('text','Что ты ел?',a.text)+pair(...nutrition.map((n,i)=>number('n'+i,n,a.macros?.[i],99999))),f=>{
 let text=f.get('text').trim();if(!text)throw Error('Напиши, что ты ел')
 let list=writeDay().Питание??=[];list[j??list.length]={text,meal:meals[+f.get('meal')],macros:nutrition.map((_,i)=>f.get('n'+i))}
 },a.text?()=>entries(1).splice(j,1):null)
}
function wellEdit(){edit('Самочувствие и замеры',pair(...wellNames.map((n,i)=>number('w'+i,n,d0().well?.[i],i<2?10:999,i<5?1:'any'))),f=>writeDay().well=wellNames.map((_,i)=>f.get('w'+i)))}
function exercise(j){
 let a=d0().gym?.[j]||{}
 edit('Упражнение',field('name','Название',a.name,'text','required')+pair(number('sets','Подходы',a.sets,999,1),number('reps','Повторения',a.reps,9999,1),number('kg','Рабочий вес, кг',a.kg))+area('note','Комментарий',a.note,2),f=>{let l=writeDay().gym??=[];l[j??l.length]=Object.fromEntries(f)},a.name?()=>d0().gym.splice(j,1):null)
}
function water(n){if(n==null)return edit('Вода',number('value','Всего за день, мл',d0().water,99999,1),f=>writeDay().water=+f.get('value'));writeDay().water=Math.max(0,(d0().water||0)+n);change()}
function health(){
 let d=d0(),s=d.sleep||{},w=d.well||[]
 return cards()+'<section class="grid"><div class="stack">'+section('Сон',hint([s.bed&&'Отбой '+s.bed,s.wake&&'Подъём '+s.wake,s.q!==''&&s.q!=null&&'Качество '+s.q+'/10'].filter(Boolean).join(' · ')||'Добавь время сна и оцени его качество.'),btn(I('edit'),'sleepEdit()','square'))+
 section('Вода · '+num(d.water||0)+' мл','<div class="flow">'+[150,250,500].map(v=>btn('+ '+v+' мл','water('+v+')')).join('')+'</div>',btn(I('edit'),'water()','square'))+
 section('Самочувствие',w.some(Boolean)?wellNames.map((n,i)=>w[i]?'<div class="item"><span class="txt">'+n+'</span>'+esc(w[i])+'</div>':'').join(''):hint('Энергия, настроение, давление, пульс и замеры тела.'),btn(I('edit'),'wellEdit()','square'))+'</div><div class="stack">'+
 section('КБЖУ за день',pair(...nutrition.map((n,i)=>{let l=entries(1).map(a=>a.macros?.[i]).filter(Boolean);return '<div><small>'+n+'</small><p>'+(l.length?num(l.reduce((s,v)=>s+Number(v),0)):'—')+'</p></div>'}))+hint('Сумма по заполненным полям.'))+panel(1)+
 section('Тренировка',d.gym?.length?d.gym.map((a,j)=>btn(esc(a.name)+' · '+esc(a.sets||'—')+' × '+esc(a.reps||'—')+' · '+esc(a.kg||'0')+' кг','exercise('+j+')','item full')).join(''):hint('Добавь упражнение, подходы и вес.'),btn(I('plus'),'exercise()','square'))+'</div></section>'
}
function habitEdit(j){
 let a=data.habits?.[j]
 edit('Привычка',field('text','Что повторять каждый день?',a?.text,'text','required maxlength="100"')+field('start','Начало',a?.start||day,'date','required'),f=>{
 let l=data.habits??=[];l[j??l.length]={id:a?.id||uid(),...Object.fromEntries(f)}
 },a?()=>{data.habits.splice(j,1);for(let k of dates())if(data[k].checks)delete data[k].checks[a.id]}:null)
}
function tickHabit(j){let a=data.habits[j],c=writeDay().checks??={};c[a.id]=!c[a.id];change()}
const checked=(k,a)=>!!data[k]?.checks?.[a.id]
function habitRows(){return (data.habits||[]).map((a,j)=>{
 let on=checked(day,a),streak=0,k=day
 if(!on)k=shift(k,-1)
 while(k>=a.start&&checked(k,a)){streak++;k=shift(k,-1)}
 let m=days(day,+day.slice(-2)).filter(k=>k>=a.start&&k<=today()),rate=m.length?Math.round(m.filter(k=>checked(k,a)).length/m.length*100):0
 return '<div class="item">'+(day>=a.start&&day<=today()?btn(on?I('ok'):'','tickHabit('+j+')','check '+(on?'checked':'')):'')+'<div class="txt">'+esc(a.text)+'<br><small>'+(day<a.start?'С '+labelDay(a.start):'Серия · '+streak+' дн. &nbsp; Месяц · '+rate+'%')+'</small></div>'+btn(I('edit'),'habitEdit('+j+')','muted')+'</div>'
 }).join('')||hint('Добавь первую привычку. Каждая отметка сохранится в истории.')}
function habitPage(){
 let end=shift(day,(7-date(day).getDay())%7),list=days(end,119)
 return '<section class="grid">'+section('Мои привычки',habitRows()+hint('Процент за месяц рассчитан с начала привычки по выбранную дату. Пропущенные дни не стирают историю.'),btn(I('plus')+' Добавить','habitEdit()'))+
 section('Активность',hint(labelDay(list[0])+' — '+labelDay(end))+'<div class="heat">'+list.map(k=>{
 let l=(data.habits||[]).filter(a=>a.start<=k),count=l.filter(a=>checked(k,a)).length
 return '<button class="'+(k===day?'selected':'')+'" title="'+labelDay(k)+' · '+count+'/'+l.length+'" aria-label="'+labelDay(k)+'" data-k="'+k+'" style="background:rgba(235,235,235,'+(count?.2+.8*count/l.length:.06)+')" onclick="pickDate(5,this.dataset.k)"></button>'
 }).join('')+'</div>'+hint('Каждый столбец — неделя с понедельника. Чем светлее день, тем больше выполнено. Нажми на квадрат, чтобы открыть дату.'))+'</section>'
}
function goalEdit(t,j){
 let a=entries(t)[j]||{}
 edit(t===2?'Цель':'Мечта',field('text','Название',a.text,'text','required maxlength="300"')+field('due','Срок',a.due,'date')+mediaInput('photo','Фото для доски')+(a.photo?'<label class="field"><input type="checkbox" name="clear">Убрать фото</label>':'')+area('steps','Этапы · каждый с новой строки',a.steps?.map(s=>s.title).join('\n'))+number('progress','Прогресс без этапов, %',a.progress??(a.done?100:0),100,1),async f=>{
 let photo=f.has('clear')?null:await upload(f.get('photo'),a.photo)
 let steps=f.get('steps').split('\n').map(s=>s.trim()).filter(Boolean).map(title=>a.steps?.find(s=>s.title===title)||{title,id:uid(),done:false})
 let l=writeGlobal(t);l[j??l.length]={id:a.id||(a.text?String(hashId(a.text+'-'+t+'-'+j)):uid()),updated:today(),text:f.get('text'),due:f.get('due'),progress:+f.get('progress'),steps,photo}
 },a.text?()=>entries(t).splice(j,1):null)
}
function writeGlobal(t){return (data.global??={})[types[t]]??=[]}
function progress(a){return a.steps?.length?Math.round(100*a.steps.filter(s=>s.done).length/a.steps.length):a.progress??(a.done?100:0)}
function goalToggle(t,j,i){
 let a=entries(t)[j],s=a.steps?.[i];a.updated=today()
 if(!s){a.progress=progress(a)===100?0:100;a.done=a.progress===100}
 else{s.done=!s.done;for(let k of dates())for(let x of data[k].Задачи||[])if(x.link===s.id)x.done=s.done}
 change()
}
function planStep(t,j,i){
 let a=entries(t)[j],s=a.steps[i]
 edit('В план дня',hint(esc(s.title))+field('k','Когда?',day,'date','required'),f=>{
 let k=f.get('k'),l=(data[k]??={}).Задачи??=[]
 if(!l.some(x=>x.link===s.id))l.push({text:s.title,done:s.done,link:s.id})
 })
}
function board(){return [2,3].map(t=>'<div class="spread" style="margin:22px 0 16px"><h2>'+types[t]+'</h2>'+btn(I('plus')+' Добавить','goalEdit('+t+')')+'</div><div class="sheet">'+(entries(t).map((a,j)=>{
 let p=progress(a),args=t+','+j
 return '<article>'+img(a.photo)+'<div class="head"><h3>'+esc(a.text)+'</h3>'+btn(I('edit'),'goalEdit('+args+')','square')+'</div><div class="spread"><small>'+(a.due?'До '+labelDay(a.due):'Без срока')+'</small><b>'+p+'%</b></div><div class="bar"><div style="width:'+p+'%"></div></div>'+
 (a.steps?.length?a.steps.map((s,i)=>'<div class="item">'+btn(s.done?I('ok'):'','goalToggle('+args+','+i+')','check '+(s.done?'checked':''))+'<span class="txt">'+esc(s.title)+'</span>'+btn('В план','planStep('+args+','+i+')')+'</div>').join(''):btn(p===100?'Вернуть в работу':'Завершить','goalToggle('+args+')'))+'</article>'
 }).join('')||'<article>'+hint(t===2?'Выбери цель, добавь фото и разбей путь на этапы.':'Сохрани мечту и добавь к ней фотографию.')+'</article>')+'</div>').join('')}
function linked(id,done){
 if(!id)return
 for(let t of [2,3])for(let a of entries(t))for(let s of a.steps||[])if(s.id===id){s.done=done;a.updated=today()}
 for(let k of dates())for(let x of data[k].Задачи||[])if(x.link===id)x.done=done
}
function weekly(){
 let l=days(day,7),prev=days(shift(day,-7),7),rows=l.map(k=>data[k]||{}),tasks=rows.flatMap(d=>d.Задачи||[]),done=tasks.filter(x=>x.done).length,active=rows.map(d=>(d.Задачи||[]).filter(a=>a.done).length),best=Math.max(...active)
 let steps=rows.filter(d=>d[3]!=null).reduce((s,d)=>s+d[3],0),gym=rows.filter(d=>d.gym?.length).length
 const avg=(list,i)=>{let a=list.map(k=>data[k]?.[i]).filter(v=>v!=null);return a.length?a.reduce((s,v)=>s+v,0)/a.length:null}
 let msg=['Выполнено дел · '+done+' из '+tasks.length,'Шаги · '+(rows.some(d=>d[3]!=null)?num(steps):'нет данных'),'Дней с тренировками · '+gym]
 if(best)msg.push('Больше всего выполненных дел · '+l.filter((k,i)=>active[i]===best).map(k=>fmt(k,{weekday:'short',day:'numeric',month:'short'})).join(', '))
 for(let i of [0,2]){let a=avg(l,i),b=avg(prev,i);if(a!=null&&b!=null)msg.push((i?'Средний вес':'Средняя длительность сна')+' к прошлой неделе · '+(a>b?'+':'')+num(a-b)+(i?' кг':' мин'))}
 let patterns=[]
 for(let [name,fn] of [['Сон',d=>d[0]],['Стресс',d=>d[1]],['Настроение',d=>d.well?.[1]]]){
 let pairs=rows.filter(d=>fn(d)!=null&&fn(d)!==''&&d.Задачи?.length).map(d=>[+fn(d),d.Задачи.filter(a=>a.done).length/d.Задачи.length]).sort((a,b)=>a[0]-b[0])
 if(pairs.length<4)continue
 let split=pairs[Math.floor(pairs.length/2)][0],low=pairs.filter(p=>p[0]<split),high=pairs.filter(p=>p[0]>=split),pct=g=>Math.round(g.reduce((s,p)=>s+p[1],0)*100/g.length)
 if(low.length>=2&&high.length>=2)patterns.push(name+' · в дни с более высокими значениями выполнено в среднем '+pct(high)+'% задач, в остальные — '+pct(low)+'%.')
 }
 return '<div class="grid" style="margin-bottom:16px">'+section('Итоги за 7 дней',hint(msg.join('\n')))+section('Наблюдения',hint(patterns.length?patterns.join('\n')+'\nЭто совпадения в записях, причинную связь они не показывают.':'Для сравнения нужны задачи и разные показатели сна, настроения или стресса минимум за четыре дня.'))+'</div>'
}
const questions=['Что сегодня получилось?','Что забрало больше всего энергии?','Что хочется изменить завтра?','Свободная запись']
let diaryKey,diarySalt,unlocked={},voice,recorder,mic,lockTimer
const b64=a=>btoa(Array.from(new Uint8Array(a),v=>String.fromCharCode(v)).join('')),un64=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0)),utf=new TextEncoder()
async function derive(pin,salt){
 const material=await crypto.subtle.importKey('raw',utf.encode(pin),'PBKDF2',false,['deriveKey'])
 return crypto.subtle.deriveKey({name:'PBKDF2',salt:un64(salt),iterations:600000,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
}
async function seal(obj,key){
 const iv=crypto.getRandomValues(new Uint8Array(12))
 return {iv:b64(iv),cipher:b64(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,utf.encode(JSON.stringify(obj))))}
}
async function unseal(obj,key){let bytes=await crypto.subtle.decrypt({name:'AES-GCM',iv:un64(obj.iv)},key,un64(obj.cipher));return JSON.parse(new TextDecoder().decode(bytes))}
function lock(){diaryKey=null;unlocked={};diarySalt=null;if(page===6||page===9)render()}
function pinBox(mode){
 edit(mode===1?'Создать PIN':mode===2?'Снять PIN':'Открыть дневник',field('pin','PIN · от 6 до 12 цифр','','password','required inputmode="numeric" pattern="[0-9]{6,12}" autocomplete="off"')+(mode===1?field('again','Повтори PIN','','password','required inputmode="numeric"')+hint('Сохрани PIN отдельно. Без него восстановить зашифрованные тексты нельзя. Фото и аудио хранятся отдельно в закрытом аккаунте. Заметки на главной остаются открытыми.') :''),async f=>{
 let pin=f.get('pin'),salt=mode===1?b64(crypto.getRandomValues(new Uint8Array(16))):data.pin.salt
 if(mode===1&&pin!==f.get('again'))throw Error('PIN не совпадает')
 let k=await derive(pin,salt),next={},out={}
 if(mode!==1)try{await unseal(data.pin.test,k)}catch{throw Error('Неверный PIN')}
 for(let d of dates())if(data[d].journal){let j=data[d].journal,x=j.cipher?await unseal(j,k):j;next[d]=x;out[d]=mode===1?await seal(x,k):mode===2?x:j}
 if(mode===1)data.pin={salt,test:await seal({ok:true},k)}
 if(mode===2)delete data.pin
 for(let d in out)data[d].journal=out[d]
 diarySalt=salt;diaryKey=k;unlocked=next
 })
}
const readEntry=k=>data.pin?unlocked[k]:data[k]?.journal
function diaryContent(a){
 return a?img(a.photo)+questions.map((q,i)=>a[i]?'<p class="story"><small>'+q+'</small><br>'+esc(a[i])+'</p>':'').join('')+(a.voice?'<audio controls preload="none" src="'+esc(mediaURL(a.voice))+'"></audio>':''):hint('Место для мыслей, фотографий и голосовых заметок.')
}
function diary(){
 if(data.pin&&(!diaryKey||diarySalt!==data.pin.salt))return section('Личный дневник',hint('Записи закрыты PIN-кодом.')+btn('Открыть дневник','pinBox(0)','primary'))
 return '<div class="grid">'+section('Запись за '+labelDay(day),diaryContent(readEntry(day))+'<div class="flow">'+btn('Записать мысли','journalEdit()','primary')+(data.pin?btn('Закрыть','lock()')+btn('Снять PIN','pinBox(2)'):btn('Установить PIN','pinBox(1)'))+'</div>')+section('История','<input type="search" placeholder="Поиск по записям" aria-label="Поиск" oninput="document.querySelector(&quot;#results&quot;).innerHTML=historyRows(this.value)"><div id="results">'+historyRows('')+'</div>')+'</div>'
}
function historyRows(q){return dates().filter(k=>readEntry(k)&&questions.map((_,i)=>readEntry(k)[i]).join(' ').toLowerCase().includes(q.toLowerCase())).map(k=>'<button class="item full" data-day="'+k+'" onclick="pickDate(6,this.dataset.day)"><small>'+labelDay(k)+'</small><span class="txt">'+esc(questions.map((_,i)=>readEntry(k)[i]).find(Boolean)?.slice(0,66)||'Вложение')+'</span></button>').join('')||hint('Записей пока нет')}
function stopMic(){if(recorder?.state==='recording')recorder.stop();mic?.getTracks().forEach(t=>t.stop());mic=null}
modal.addEventListener('close',stopMic)
async function voiceNote(){
 if(mic){stopMic();return}
 try{
 let b=$('#mic');mic=await navigator.mediaDevices.getUserMedia({audio:true});if(!b.isConnected){stopMic();return}
 recorder=new MediaRecorder(mic);let chunks=[]
 recorder.ondataavailable=e=>chunks.push(e.data)
 recorder.onstop=()=>{voice=new Blob(chunks,{type:chunks[0]?.type||recorder.mimeType});b.textContent='Записать заново';if($('#listen'))$('#listen').innerHTML='<audio controls src="'+URL.createObjectURL(voice)+'"></audio>'}
 recorder.start();b.textContent='Завершить запись'
 }catch{stopMic();toast('Микрофон недоступен. Можно выбрать аудиофайл.')}
}
function journalEdit(){
 let a=readEntry(day)||{},k=day;voice=null
 edit('Личный дневник',questions.map((q,i)=>area('q'+i,q,a[i],2)).join('')+mediaInput('photo','Фото')+mediaInput('voice','Аудиофайл',true)+'<button type="button" class="pill" id="mic" onclick="voiceNote()">Записать голос</button><div id="listen"></div>'+(a.photo||a.voice?'<label class="field"><input type="checkbox" name="clear">Убрать старые вложения</label>':'')+'<p></p>',async f=>{
 if(mic)throw Error('Сначала заверши запись')
 let x=questions.map((_,i)=>f.get('q'+i).trim()),obj={...x}
 obj.photo=await upload(f.get('photo'),f.has('clear')?null:a.photo)
 obj.voice=await upload(voice||f.get('voice'),f.has('clear')?null:a.voice)
 if(!x.some(Boolean)&&!obj.photo&&!obj.voice)throw Error('Добавь текст, фото или аудио')
 let packed=data.pin?await seal(obj,diaryKey):obj
 ;(data[k]??={}).journal=packed;unlocked[k]=obj
 },readEntry(k)?()=>{delete data[k].journal;delete unlocked[k]}:null)
}
document.addEventListener('visibilitychange',()=>{clearTimeout(lockTimer);if(document.hidden&&data.pin&&!modal.open)lockTimer=setTimeout(lock,60000)})
let session=JSON.parse(localStorage.focusState||'null')||{phase:0,left:1500,work:25,rest:5,task:'',project:'',spent:0},idle
function persist(){localStorage.focusState=JSON.stringify(session)}
function seconds(){return session.until?Math.max(0,Math.ceil((session.until-Date.now())/1000)):session.left}
function clockText(v){return String(Math.floor(v/60)).padStart(2,'0')+':'+String(v%60).padStart(2,'0')}
function focusPage(){
 let totals=new Map
 for(let k of dates())for(let x of data[k].focus||[])totals.set(x.project,(totals.get(x.project)||0)+x.seconds)
 return '<div class="grid">'+section(session.phase?'Перерыв':'Концентрация','<div id="clock">'+clockText(seconds())+'</div><p class="story">'+esc(session.task||'Выбери одно дело')+'</p><small>'+esc(session.project||'Без проекта')+'</small><div class="flow">'+btn(session.until?'Пауза':'Старт','startPause()','primary timerBtn')+btn('Завершить','finishFocus()')+btn('Погружение','solitude()')+'</div>'+hint('Оставь вкладку открытой. Таймер учитывает время, пока экран заблокирован.'),btn(I('settings'),'setFocus()','square'))+section('Время по проектам',hint('За всё время')+([...totals].map(([p,v])=>'<div class="item"><span class="txt">'+esc(p)+'</span>'+Math.floor(v/3600)+' ч '+Math.floor(v%3600/60)+' мин '+v%60+' с</div>').join('')||hint('Завершённые рабочие сессии появятся здесь.'))+btn('Выбрать задачу','setFocus()'))+'</div>'
}
function setFocus(){
 if(session.until||session.spent)return toast('Заверши текущую сессию перед настройкой')
 edit('Настроить фокус',select('item','Дела на выбранный день',['Своя задача',...entries(0).map(a=>a.text)])+field('task','Своя задача',session.task)+field('project','Проект',session.project)+pair(field('work','Работа, мин',session.work,'number','min="1" max="180" required'),field('rest','Перерыв, мин',session.rest,'number','min="1" max="60" required')),f=>{
 session={task:entries(0)[Number(f.get('item'))-1]?.text||f.get('task'),project:f.get('project'),work:+f.get('work'),rest:+f.get('rest'),phase:0,left:+f.get('work')*60,spent:0};persist()
 })
}
function stopTime(){let s=seconds();session.spent+=session.left-s;session.left=s;session.until=0}
function startPause(){if(session.until)stopTime();else session.until=Date.now()+session.left*1000;persist();updateTimer()}
function finishFocus(){
 stopTime()
 if(!session.phase&&session.spent){let l=(data[today()]??={}).focus??=[];l.push({project:session.project||'Без проекта',seconds:session.spent,task:session.task});save()}
 session.phase=1-session.phase;session.spent=0;session.left=(session.phase?session.rest:session.work)*60;persist();render();updateTimer()
}
function updateTimer(){
 let n=seconds()
 if(session.until&&!n){finishFocus();toast(session.phase?'Время отдохнуть':'Перерыв окончен');return}
 if($('#clock'))$('#clock').textContent=clockText(n)
 if($('#bigTime')){$('#bigTime').textContent=clockText(n);$('.clockLabel').textContent=(session.phase?'Перерыв':'Фокус')+' · '+new Date().toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit'})}
 document.querySelectorAll('.timerBtn').forEach(b=>b.textContent=session.until?'Пауза':'Старт')
 let chip=$('.timerChip')
 if(session.until&&page!==7){if(!chip){document.body.insertAdjacentHTML('beforeend',btn('','go(7)','pill timerChip'));chip=$('.timerChip')}chip.textContent=clockText(n)}else chip?.remove()
}
function solitude(){
 let e=document.createElement('div');e.id='solo';e.innerHTML='<div class="clockLabel"></div><div id="bigTime"></div><h2>'+esc(session.task||'Время для себя')+'</h2><button aria-label="Музыка" onclick="player()">'+record(Math.max(0,current),true)+'</button><div class="controls">'+btn('Старт','startPause()','pill timerBtn')+btn(I('music'),'player()')+btn('Выйти','leaveSolo()')+'</div>';document.body.append(e);document.body.style.overflow='hidden';e.prepend(neuralCanvas);addSpectrum();brain()
 e.onpointermove=e.onpointerdown=()=>{e.classList.remove('sleeping');clearTimeout(idle);idle=setTimeout(()=>e.classList.add('sleeping'),4000)};e.onpointermove();updateTimer();e.requestFullscreen?.().catch(()=>{})
}
function leaveSolo(){if(document.fullscreenElement)document.exitFullscreen();if($('#solo')){scene.prepend(neuralCanvas);$('#solo').remove();brain()}document.body.style.overflow=''}
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)leaveSolo()})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#solo')&&!$('dialog[open]'))leaveSolo()})
let collections=[{name:'Моя музыка',files:[]}],pl=0,covers={},loaded=false,ctx,layers={},sleepUntil=0
function initMusic(){
 try{let req=indexedDB.open('NoctisMusic',1)
 req.onupgradeneeded=()=>req.result.createObjectStore('audio')
 req.onsuccess=()=>{db=req.result;let r=db.transaction('audio').objectStore('audio').get('playlist')
 r.onsuccess=()=>{
 let result=r.result
 if(Array.isArray(result))collections[0].files=result
 else if(result?.collections){collections=result.collections;pl=result.pl;covers=result.covers||{}}
 tracks=collections[pl].files;loaded=true;showList()
 };r.onerror=()=>toast('Не удалось прочитать фонотеку')}
 req.onerror=()=>toast('Браузер заблокировал хранилище музыки')
 }catch{toast('Музыка доступна только в этом окне')}
}
function remember(){
 collections[pl].files=tracks
 if(!db||!loaded)return toast('Плейлист доступен только в этом окне')
 try{let tx=db.transaction('audio','readwrite');tx.onabort=()=>toast('Не удалось сохранить музыку. Проверь свободное место.');tx.objectStore('audio').put({collections,pl,covers},'playlist')}catch{toast('Ошибка сохранения плейлиста')}
}
const coverKey=f=>f.name+'-'+f.size+'-'+f.lastModified
function record(j,active){let a=tracks[j]&&covers[coverKey(tracks[j])],s=plainRecord(j,active)
 return a?s.replace('record ','record covered ').replace('--label:','--art:url('+a+');--label:'):s}
function switchList(j){
 audio.pause();audio.removeAttribute('src');audio.load();if(src)URL.revokeObjectURL(src);current=-1;pl=+j;tracks=collections[pl].files;remember();showList()
}
function newList(){
 let name=$('#listName').value.trim();if(!name)return toast('Введи название плейлиста')
 collections.push({name,files:[]});$('#listName').value='';switchList(collections.length-1)
}
function player(){
 if(!$('#deck')){
 createDeck()
 let deck=$('#deck')
 deck.querySelector('.head').insertAdjacentHTML('afterend','<div class="flow"><select aria-label="Плейлисты" id="lists" onchange="switchList(this.value)"></select><details class="full"><summary>Создать плейлист</summary><input id="listName" placeholder="Например, для работы" maxlength="60"><p>'+btn('Создать','newList()')+'</p></details></div>')
 deck.insertAdjacentHTML('beforeend','<input hidden style="display:none" type="file" id="coverFile" accept="image/jpeg,image/png,image/webp"><details class="mix"><summary>Звуки и таймер сна</summary>'+['Дождь','Гроза','Камин','Ночной город','Винил'].map((n,i)=>'<label>'+n+'<input type="range" min="0" max="100" value="0" oninput="mix('+i+',this.value)"></label>').join('')+'<div class="flow">'+[15,30,60].map(n=>btn(n+' мин','sleepTimer('+n+')')).join('')+btn('Выключить всё','silence()')+'</div><div class="subtle" id="sleepLabel"></div></details>')
 let x=0,st=deck.querySelector('.studio')
 st.ontouchstart=e=>x=e.touches[0].clientX
 st.ontouchend=e=>{let dx=e.changedTouches[0].clientX-x;if(Math.abs(dx)>50&&tracks.length)skipTrack(dx<0?1:-1)}
 }else if(!$('#deck').open)$('#deck').showModal()
 showList()
}
function showList(){
 if($('.home .studio'))$('.home .studio').innerHTML=studio()
 if($('#solo'))$('#solo button').innerHTML=record(Math.max(0,current),true)
 addSpectrum();if(!$('#musicList'))return
 if($('#lists'))$('#lists').innerHTML=collections.map((l,i)=>'<option value="'+i+'" '+(pl===i?'selected':'')+'>'+esc(l.name)+'</option>').join('')
 $('#deck .studio').innerHTML=studio(true);addSpectrum()
 $('#musicList').innerHTML=tracks.map((f,j)=>'<div class="item '+(j===current?'selected':'')+'"><button class="txt" onclick="'+(current===j?'switchPlay()':'playTrack('+j+')')+'">'+record(j,current===j)+'<span>'+titleOf(f)+'</span></button><div class="spread">'+btn('Обложка','setCover('+j+')','muted')+'<button aria-label="Убрать трек" onclick="removeTrack('+j+')">'+I('x')+'</button></div></div>').join('')||hint('Выбери один или несколько треков. Музыка остаётся в этом браузере.')
 let item=$('#musicList .selected');if(item)$('#musicList').scrollLeft=item.offsetLeft-$('#musicList').offsetLeft
 audio.style.display=current>=0?'block':'none'
}
function setCover(j){
 let f=tracks[j],el=$('#coverFile')
 el.onchange=async()=>{if(!el.files.length)return;try{
 const bitmap=await createImageBitmap(el.files[0]),c=document.createElement('canvas');c.width=c.height=256
 let w=Math.min(bitmap.width,bitmap.height)
 c.getContext('2d').drawImage(bitmap,(bitmap.width-w)/2,(bitmap.height-w)/2,w,w,0,0,256,256);bitmap.close()
 covers[coverKey(f)]=c.toDataURL('image/jpeg',.86);remember();showList()
 }catch{toast('Не удалось открыть обложку')}el.value=''}
 el.click()
}
function mix(i,n){
 ctx??=new AudioContext();ctx.resume()
 if(!layers[i]){
 let gain=ctx.createGain(),filter=ctx.createBiquadFilter(),source=ctx.createBufferSource(),rate=ctx.sampleRate,b=ctx.createBuffer(1,rate*12,rate),wave=b.getChannelData(0)
 let crackle=0,brown=0
 for(let j=0;j<wave.length;j++){
 let t=j/rate,white=Math.random()*2-1;brown=(brown+.02*white)/1.02
 if(Math.random()<(i===4?.0002:.0008))crackle=white
 crackle*=.92
 wave[j]=[white*(.34+.055*Math.sin(t*1.571)),brown*(.3+3*Math.exp(-((t-4)**2)/2)+1.6*Math.exp(-((t-8)**2)/.4)),crackle*.7+brown*.7,brown*(.35+1.6*Math.exp(-((t-6)**2)/3))+.013*Math.sin(2*Math.PI*90*t),crackle*.54+white*.012][i]
 }
 source.buffer=b;source.loop=true;filter.type='lowpass';filter.frequency.value=[3600,110,4300,540,6500][i];gain.gain.value=0;source.connect(filter).connect(gain).connect(ctx.destination);source.start();layers[i]=gain
 }
 layers[i].gain.setTargetAtTime(n/100*[.28,.6,.35,.55,.42][i],ctx.currentTime,.08)
}
function sleepTimer(n){sleepUntil=Date.now()+60000*n;$('#sleepLabel').innerHTML='Остановка в '+new Date(sleepUntil).toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit'})+' '+btn('Отмена','cancelSleep()','muted')}
function cancelSleep(){sleepUntil=0;$('#sleepLabel').textContent=''}
function silence(){audio.pause();document.querySelectorAll('.mix input').forEach((el,i)=>{el.value=0;if(layers[i])mix(i,0)});cancelSleep()}
let lastDate=today()
setInterval(()=>{updateTimer();if(sleepUntil&&Date.now()>=sleepUntil)silence()
 if(lastDate!==today()&&!modal.open){if(day===lastDate){day=today();render()}lastDate=today()}
},1000)
setInterval(atmosphere,60000)

