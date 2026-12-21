// Memory graph. Only references to journal dates are used, never PIN-protected text.
Object.assign(icons,{
 graph:'M9 5a2 2 0 1 1-4 0 2 2 0 1 1 4 0M20 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0M15 13a3 3 0 1 1-6 0 3 3 0 1 1 6 0M6 20a2 2 0 1 1-4 0 2 2 0 1 1 4 0M22 19a2 2 0 1 1-4 0 2 2 0 1 1 4 0M8 7l2 4m7-3-3 3m-4 4-5 4m10-4 4 3',
 past:'M3 11a9 9 0 1 1 1 6M3 4v7h6m3-4v6l4 2',
 star:'M11 3Q10 11 2 12Q10 13 11 21Q12 13 20 12Q12 11 11 3M19 2v5M16.5 4.5h5',
 cloud:'M6 19a5 5 0 1 1 0-10 7 7 0 0 1 13 2 4 4 0 0 1 0 8H6'
})
shortcuts.push('Сводка','Хронология');sym.push('star','past')
const hashId=s=>{let h=2166136261;for(let ch of s)h=Math.imul(h^ch.charCodeAt(0),16777619);return h>>>0}
let memory={nodes:[],links:[]}
function makeMemory(){
 let nodes=[],by=new Map(),edges=[],slots=new Set()
 function add(id,label,kind,action,done=false){
 if(by.has(id))return
 let h=hashId(id),slot=h%1240
 if(slots.size<1240)while(slots.has(slot))slot=(slot+1)%1240
 slots.add(slot)
 let n={id,label,kind,action,done,h,slot,i:nodes.length}
 by.set(id,n);nodes.push(n)
 }
 const connect=(a,b,manual=false)=>edges.push([a,b,manual])
 for(let t of [2,3])entries(t).forEach((a,i)=>{
 let id='g'+(a.id||hashId(a.text+'-'+t+'-'+i))
 add(id,a.text,t===2?'Цель':'Мечта',()=>{go(2);goalEdit(t,i)},progress(a)===100)
 for(let s of a.steps||[]){
 add('s'+s.id,s.title,'Этап',()=>go(2),s.done)
 connect(id,'s'+s.id)
 }
 })
 for(let k of dates()){
 let d=data[k],root='d'+k
 if(!Object.values(d).some(v=>v!=null&&v!==''&&(!Array.isArray(v)||v.length)))continue
 add(root,labelDay(k),'День',()=>pickDate(0,k))
 if(d.note){add('n'+k,d.note,'Заметка',()=>{pickDate(0,k);entry(4)});connect(root,'n'+k)}
 if(d.journal){add('j'+k,'Дневник · '+labelDay(k),'Дневник',()=>pickDate(6,k));connect(root,'j'+k)}
 ;(d.Задачи||[]).forEach((a,i)=>{
 let id='t'+(a.id||hashId(k+a.text+i))
 add(id,a.text,'Задача',()=>{pickDate(0,k);entry(0,i)},a.done)
 connect(root,id);if(a.link)connect(id,'s'+a.link)
 })
 for(let f of d.focus||[]){
 let id='p'+hashId(f.project)
 add(id,f.project,'Проект',()=>go(7));connect(root,id)
 }
 }
 for(let a of data.thoughts||[])add(a.id,a.title,a.type,()=>thought(a.id))
 for(let [a,b] of data.connections||[])connect(a,b,true)
 let seen=new Set(),links=[]
 for(let [a,b,manual] of edges){
 if(!by.has(a)||!by.has(b)||a===b)continue
 let code=[a,b].sort().join('|');if(seen.has(code))continue
 seen.add(code);links.push({a:by.get(a),b:by.get(b),manual})
 }
 memory={nodes,links,by}
}
function memoryLight(ctx,points,glow,t){
 const ns=memory.nodes,ls=memory.links
 ctx.strokeStyle='#fff'
 for(let i=0;i<Math.min(ls.length,550);i++){
 let {a,b,manual}=ls[i],p=points[a.slot],q=points[b.slot]
 ctx.lineWidth=b.done||a.done?1.45:.7;ctx.globalAlpha=manual?.55:b.done||a.done?.4:.13
 ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(q[0],q[1]);ctx.stroke()
 }
 for(let i=0;i<Math.min(ns.length,1240);i++){
 const n=ns[i],p=points[n.slot]
 glow(p[0],p[1],(n.kind==='Цель'?17:n.done?12:8)+2*Math.cos(t*2+n.h),.88)
 }
}
function thought(id){
 let a=data.thoughts?.find(n=>n.id===id),kinds=['Мысль','Проект','Воспоминание']
 edit(a?'Изменить узел':'Новый узел',field('title','Название',a?.title,'text','required maxlength="160"')+select('type','Тип',kinds,Math.max(0,kinds.indexOf(a?.type)))+area('body','Текст',a?.body,4)+field('k','Дата',a?.k||day,'date','required'),f=>{
 let node=a||{id:'m'+uid()}
 Object.assign(node,{title:f.get('title'),type:kinds[+f.get('type')],body:f.get('body'),k:f.get('k')})
 if(!a)(data.thoughts??=[]).push(node)
 mapSelected=node.id
 },a?()=>{data.thoughts=data.thoughts.filter(n=>n.id!==id);data.connections=(data.connections||[]).filter(pair=>!pair.includes(id));mapSelected=''}:null)
}
let mapSelected='',mapState
function graph(){
 makeMemory()
 if(!$('#graph')){
 const shell=document.createElement('dialog');shell.id='graph'
 shell.innerHTML='<div class="graphTop">'+I('graph')+'<h2>Карта мыслей</h2><small id="graphCount"></small>'+btn(I('plus')+' Узел','thought()')+'<button class="square" aria-label="Закрыть карту" onclick="closeMap()">'+I('x')+'</button>'+'</div><div class="mapBody"><div class="space"><canvas id="network" aria-label="Интерактивная сеть записей"></canvas><div class="zoom">'+btn('−','zoom(.8)')+btn('+','zoom(1.25)')+btn('Обзор','fitMap()')+'</div></div><div class="mapPanel"><input id="findNode" type="search" placeholder="Поиск по узлам" aria-label="Поиск по узлам" oninput="nodeList()"><div id="nodeList"></div><div id="selected"></div></div></div>'
 document.body.append(shell)
 shell.onclose=()=>{mapState?.observer.disconnect();document.body.style.overflow=''}
 }
 const shell=$('#graph')
 if(!shell.open){shell.showModal();document.body.style.overflow='hidden'}
 mapState?.observer.disconnect()
 const {nodes,links,by}=memory
 $('#graphCount').textContent=nodes.length+' узл. · '+links.length+' связ.'
 const old=mapState,canvas=$('#network'),ctx=canvas.getContext('2d')
 const m=mapState={scale:old?.scale||1,x:old?.x||0,y:old?.y||0,canvas,ctx}
 if(!by.has(mapSelected))mapSelected=nodes[0]?.id||''
 let roots=nodes.filter(n=>!['Заметка','Дневник','Задача','Этап'].includes(n.kind))
 const cols=Math.ceil(Math.sqrt(roots.length*1.35))||1
 roots.forEach((n,j)=>{n.x=(j%cols-(Math.min(cols,roots.length)-1)/2)*292;n.y=(Math.floor(j/cols)-(Math.ceil(roots.length/cols)-1)/2)*246+Math.sin(j*2.35)*110})
 for(let n of nodes)n.kids=[]
 for(let {a,b,manual} of links)if(!manual&&b.x==null){a.kids.push(b);b.x=0}
 for(let n of nodes)n.kids.forEach((b,j)=>{let angle=j*6.283/n.kids.length+n.h%7,r=90+Math.floor(j/8)*35;b.x=n.x+Math.cos(angle)*r;b.y=n.y+Math.sin(angle)*r})
 for(let n of nodes){let p=old?.positions?.get(n.id);if(p){n.x=p.x;n.y=p.y}else if(old){n.x=-m.x/m.scale+110*Math.cos(n.i*2.4);n.y=-m.y/m.scale+110*Math.sin(n.i*2.4)}}
 // Separate labels and pull related items together, without changing stored entries.
 if(nodes.length<460&&(!old||nodes.length!==old.positions.size))for(let pass=0;pass<40;pass++){
 for(let {a,b} of links){let x=b.x-a.x,y=b.y-a.y,d=Math.hypot(x,y)||1,s=(d-125)*.035/d;a.x+=x*s;a.y+=y*s;b.x-=x*s;b.y-=y*s}
 for(let a of nodes)for(let j=0;j<a.i;j++){let b=nodes[j],x=a.x-b.x||.5,y=a.y-b.y||.5,d=Math.hypot(x*.6,y)||1;if(d<79){let s=(79-d)*.13/d;a.x+=x*s;a.y+=y*s;b.x-=x*s;b.y-=y*s}}
 }
 m.positions=by
 m.observer=new ResizeObserver(()=>drawMap());m.observer.observe(canvas)
 let drag
 canvas.onpointerdown=e=>{
 const x=e.offsetX,y=e.offsetY
 const n=nodes.find(n=>Math.hypot((n.x*m.scale+m.x+m.w/2)-x,(n.y*m.scale+m.y+m.h/2)-y)<21)
 drag={x,y,n};canvas.setPointerCapture(e.pointerId)
 if(n)selectNode(n.i,false)
 }
 canvas.onpointermove=e=>{if(!drag)return
 const dx=e.offsetX-drag.x,dy=e.offsetY-drag.y;drag.x=e.offsetX;drag.y=e.offsetY
 if(drag.n){drag.n.x+=dx/m.scale;drag.n.y+=dy/m.scale}else{m.x+=dx;m.y+=dy}
 drawMap()}
 canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=()=>drag=null
 canvas.onwheel=e=>{e.preventDefault();zoom(e.deltaY>0?.88:1.13)}
 if(!old||nodes.length!==old.positions.size)fitMap();else drawMap()
 nodeList();selectNode(by.get(mapSelected)?.i,false)
}
function closeMap(){$('#graph').close()}
function fitMap(){
 let m=mapState,ns=memory.nodes
 const xs=ns.map(n=>n.x),ys=ns.map(n=>n.y),a=Math.min(0,...xs),b=Math.max(0,...xs),c=Math.min(0,...ys),d=Math.max(0,...ys)
 m.scale=Math.min(1.3,m.canvas.clientWidth/(b-a+180),m.canvas.clientHeight/(d-c+130))
 m.x=-(a+b)*m.scale/2;m.y=-(c+d)*m.scale/2;drawMap()
}
function zoom(z){let m=mapState,prev=m.scale;m.scale=Math.min(3,Math.max(.05,m.scale*z));m.x*=m.scale/prev;m.y*=m.scale/prev;drawMap()}
function drawMap(){
 if(!$('#graph[open]'))return
 let m=mapState,{ctx:c,canvas,scale:s}=m,dpr=Math.min(devicePixelRatio,2)
 let w=m.w=canvas.clientWidth,h=m.h=canvas.clientHeight
 if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)}
 c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h)
 c.font='14px Arial';c.textAlign='center';c.fillStyle='#bababa'
 if(!memory.nodes.length){c.fillText('Начни с новой мысли или заметки',w/2,h/2);return}
 c.translate(w/2+m.x,h/2+m.y)
 for(let {a,b,manual} of memory.links){
 const on=a.id===mapSelected||b.id===mapSelected
 c.setLineDash(manual?[5,4]:[]);c.lineWidth=(b.done||a.done)?2:1;c.strokeStyle=on?'#dedede':'#555'
 c.beginPath();c.moveTo(a.x*s,a.y*s);c.lineTo(b.x*s,b.y*s);c.stroke()
 }
 c.setLineDash([])
 for(let n of memory.nodes){
 let x=n.x*s,y=n.y*s,on=n.id===mapSelected,r=on?10:Math.max(3,Math.min(10,(n.kids.length+5)*Math.sqrt(s)))
 c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=on||n.done?'white':n.kind==='День'?'#777':'#c3c3c3';c.fill()
 if(on){c.beginPath();c.arc(x,y,r+6,0,6.29);c.strokeStyle='white';c.stroke()}
 if(s>.66||on){c.fillStyle=on?'#fff':'#c8c8c8';c.font=on?'bold 14px Arial':'13px Arial';c.strokeStyle='#090909';c.lineWidth=4
 const label=n.label.slice(0,18)+(n.label.length>18?'…':'');c.strokeText(label,x,y+30);c.fillText(label,x,y+30)}
 }
}
function nodeList(){
 let q=$('#findNode').value.toLowerCase(),list=memory.nodes.filter(n=>(n.kind+' '+n.label).toLowerCase().includes(q))
 $('#nodeList').innerHTML=list.map(n=>btn(esc(n.label.slice(0,55)),'selectNode('+n.i+')','nodeTag')).join('')||hint('Узлов не найдено')
}
function selectNode(i,center=true){
 let n=memory.nodes[i],m=mapState;if(!n){$('#selected').innerHTML=hint('Добавь узел кнопкой «+ Узел». Дни, задачи и цели появятся на карте автоматически.');return}
 mapSelected=n.id
 if(center){m.scale=Math.max(.92,m.scale);m.x=-n.x*m.scale;m.y=-n.y*m.scale}
 drawMap()
 let neighbors=new Set([n]),related=''
 for(let l of memory.links)if(l.a===n||l.b===n){
 let other=l.a===n?l.b:l.a;neighbors.add(other)
 related+='<div class="item">'+btn(esc(other.label.slice(0,60)),'selectNode('+other.i+')','txt')+(l.manual?btn(I('x'),'linkNode('+other.i+',true)','square'):'')+'</div>'
 }
 let options=memory.nodes.filter(a=>!neighbors.has(a))
 $('#selected').innerHTML='<small>'+n.kind+'</small><h3>'+esc(n.label.slice(0,170))+'</h3>'+btn('Открыть','memory.nodes['+i+'].action()','primary')+(options.length?'<label>Новая связь<select id="connectTo">'+options.map(a=>'<option value="'+a.i+'">'+a.kind+' · '+esc(a.label.slice(0,64))+'</option>').join('')+'</select></label>'+btn('Связать','linkNode()'):'')+'<p>Связи · '+(neighbors.size-1)+'</p>'+related
}
function linkNode(i,remove=false){
 let a=mapSelected,b=memory.nodes[i??+$('#connectTo').value].id
 if(remove)data.connections=data.connections.filter(p=>!(p.includes(a)&&p.includes(b)))
 else(data.connections??=[]).push([a,b])
 change()
}
function insight(){
 let d=d0(),jobs=entries(0),remaining=jobs.filter(a=>!a.done),period=days(day,7),habits=(data.habits||[]).filter(a=>a.start<=day),now=new Date().getHours()
 const recap=day<today()||day===today()&&now>=18
 const next=entries(2).filter(a=>progress(a)<100).map((a,i)=>{
 let activity=dates().find(k=>k<=day&&data[k].Задачи?.some(x=>x.done&&a.steps?.some(s=>s.id===x.link)))
 let last=[activity,a.updated].filter(Boolean).sort().pop()
 return {a,last}
 }).sort((x,y)=>(x.a.due||'9999').localeCompare(y.a.due||'9999'))
 let skip=habits.filter(a=>!checked(day,a))
 return '<div class="grid"><div class="stack">'+section(recap?'Итоги дня':now<12?'Утренний план':'План на день',
 hint('Дела · '+(jobs.length-remaining.length)+' из '+jobs.length+'   /   Привычки · '+(habits.length-skip.length)+' из '+habits.length+'\nФокус · '+num((d.focus||[]).reduce((a,b)=>a+b.seconds,0)/60)+' мин')+
 (remaining.length?'<h3>Следующий шаг</h3><p>'+esc(remaining[0].text)+'</p>'+btn('Взять в фокус','startSuggested()'):hint(jobs.length?'Все задачи отмечены.':'На этот день задач пока нет.')+btn('Добавить задачу','entry(0)'))+
 (recap?'<div class="flow">'+btn('Подвести итоги в дневнике','go(6)')+'</div>':''))
 +section('Цели, которым нужно внимание',next.slice(0,6).map(({a,last})=>{
 let reason=a.due&&a.due<day?'Срок прошёл':a.due&&a.due<=shift(day,7)?'Срок · '+labelDay(a.due):!last?'Нет отметок о продвижении':last<=shift(day,-7)?'Больше недели без изменений':'Последний шаг · '+labelDay(last)
 return '<div class="item"><div class="txt">'+esc(a.text)+'<br><small>'+reason+'</small></div>'+btn('Этапы','go(2)')+'</div>'
 }).join('')||hint('Активных целей пока нет.'))+'</div><div class="stack">'+section('Привычки за 7 дней',habits.map(a=>{
 let valid=period.filter(k=>k>=a.start&&k<=today()),done=valid.filter(k=>checked(k,a)).length
 let n=valid.length?Math.round(done/valid.length*100):0
 return '<p>'+esc(a.text)+'</p><div class="bar"><div style="width:'+n+'%"></div></div><small>'+done+' из '+valid.length+' дней · '+n+'%</small>'
 }).join('')||hint('Добавь привычку, чтобы увидеть регулярность.'),btn('Открыть','go(5)'))+
 section('На сегодня',hint(skip.length?'Осталось по привычкам\n'+skip.map(a=>esc(a.text)).join('\n'):habits.length?'Привычки отмечены.':'Пока нет запланированных привычек.')+btn('Посмотреть статистику','go(3)'))+'</div></div>'
}
function startSuggested(){
 let job=entries(0).find(a=>!a.done)
 if(!session.until&&!session.spent&&job){session.task=job.text;session.phase=0;session.left=session.work*60;session.project='';persist()}
 go(7)
}
let timelineFilter='',timelineLimit=20
function timeline(){
 return '<article><div class="head"><h2>История дней</h2>'+btn('Календарь','go(1)')+'</div><input type="search" placeholder="Поиск по событиям, задачам и заметкам" value="'+esc(timelineFilter)+'" oninput="timelineFilter=this.value;timelineLimit=20;historyFeed()"><div id="feed"></div></article>'
}
function historyFeed(){
 let thoughts=data.thoughts||[],all=[...new Set([...dates(),...thoughts.map(a=>a.k)])].sort().reverse().filter(k=>k<=today())
 let out=[],prevWeight
 const weights=new Map()
 for(let k of [...all].reverse())if(data[k]?.[2]!=null){weights.set(k,prevWeight);prevWeight=data[k][2]}
 for(let k of all){
 let d=data[k]||{},a=readEntry(k),w=weights.get(k),parts=[]
 if(d[0]!=null)parts.push('Сон '+Math.floor(d[0]/60)+' ч '+d[0]%60+' мин')
 if(d[2]!=null)parts.push(num(d[2])+' кг'+(w!=null?' ('+(d[2]>w?'+':'')+num(d[2]-w)+' кг)':''))
 if(d[3]!=null)parts.push(num(d[3])+' шагов')
 if(d[1]!=null)parts.push('Стресс '+d[1]+'/10')
 if(d.gym?.length)parts.push('Тренировка · '+d.gym.length+' упр.')
 if(d.water)parts.push(num(d.water)+' мл')
 let events=[d.note,...(d.Задачи||[]).map(t=>(t.done?'✓ ':'○ ')+t.text),...(d.Питание||[]).map(t=>t.meal+' · '+t.text),...(data.habits||[]).filter(h=>checked(k,h)).map(h=>'✓ '+h.text),...(d.focus||[]).map(f=>f.project+' · '+clockText(f.seconds)),...thoughts.filter(t=>t.k===k).map(t=>t.title),...questions.map((_,i)=>a?.[i])].filter(Boolean)
 if(!events.length&&!parts.length&&!d.journal&&!d.well?.some(Boolean))continue
 if(![k,labelDay(k),...parts,...events].join(' ').toLowerCase().includes(timelineFilter.toLowerCase()))continue
 if(out.length>=timelineLimit){out.push(btn('Ещё 20 дней','timelineLimit+=20;historyFeed()'));break}
 out.push('<section class="moment"><div class="spread"><h3>'+labelDay(k)+'</h3><button class="pill" data-k="'+k+'" onclick="choose(this.dataset.k)">Открыть день</button></div>'+hint(parts.join(' · '))+(a?.photo?img(a.photo):'')+'<p class="story">'+esc(events.join('\n'))+'</p>'+(d.journal?'<button class="pill" data-k="'+k+'" onclick="pickDate(6,this.dataset.k)">'+(a?'Дневник':'Дневник закрыт')+'</button>':'')+'</section>')
 }
 $('#feed').innerHTML=out.join('')||hint('Пока нет подходящих событий. Здесь появятся заметки, фотографии и итоги прошедших дней.')
}
let analyser,bins,audioInput,beat=0,spectrumFrame
function connectMusic(){
 try{
 ctx??=new AudioContext()
 if(!analyser){
 analyser=ctx.createAnalyser();analyser.fftSize=1024;analyser.smoothingTimeConstant=.75
 bins=new Uint8Array(analyser.frequencyBinCount)
 audioInput=ctx.createMediaElementSource(audio);audioInput.connect(analyser);analyser.connect(ctx.destination)
 }
 if(ctx.state!=='running')ctx.resume().catch(()=>{})
 }catch{}
}
function scopeAudio(){
 cancelAnimationFrame(spectrumFrame)
 if(!analyser||audio.paused||document.hidden){beat=0;return}
 analyser.getByteFrequencyData(bins)
 let bass=0;for(let i=1;i<6;i++)bass+=bins[i]
 beat=.6*beat+.4*(bass/1275)**2
 if(!reduceMotion.matches)for(let canvas of document.querySelectorAll('.spectrum')){
 if(!canvas.offsetWidth)continue
 const c=canvas.getContext('2d')
 c.clearRect(0,0,320,320);c.strokeStyle='#eee';c.lineWidth=2.2;c.lineCap='round'
 for(let i=0;i<96;i++){
 let a=i*Math.PI/48,f=Math.floor(Math.pow(270,Math.abs(48-i)/48)),r=125+29*(bins[f]/255)**1.5
 c.beginPath();c.moveTo(160+123*Math.cos(a),160+123*Math.sin(a));c.lineTo(160+r*Math.cos(a),160+r*Math.sin(a));c.stroke()
 }
 }
 spectrumFrame=requestAnimationFrame(scopeAudio)
}
audio.addEventListener('play',()=>{connectMusic();scopeAudio()})
audio.addEventListener('pause',scopeAudio)
document.addEventListener('visibilitychange',scopeAudio)
function addSpectrum(){
 document.querySelectorAll('.studio .activeDisc,#solo .activeDisc').forEach(el=>{
 if(el.parentNode.querySelector('canvas'))return
 el.parentNode.classList.add('vinyl')
 el.insertAdjacentHTML('afterend','<canvas width="320" height="320" class="spectrum" aria-hidden="true"></canvas>')
 })
}
function plusUI(){
 makeMemory()
 const primary=$('#banner .primary')
 if(page===0){
 primary.outerHTML='<div class="heroActions">'+primary.outerHTML+btn(I('graph')+' Карта мыслей','graph()','pill')+'</div>'
 }
 if(page===9)historyFeed()
 const foot=$('footer')
 foot.innerHTML='<button id="state" onclick="storagePanel()">'+I('cloud')+statusText+'</button>'+btn('Копии и перенос','storagePanel()','muted')
 if($('#graph[open]'))graph()
 addSpectrum()
 if(!animated)brain()
}
const cloudURL='https://noctis-evg-4820.ruralfig6.chatgpt.site/'
let snapshots=[],pendingRestore
function dbVersions(mode,callback){
 return new Promise((ok,fail)=>{
 const open=indexedDB.open('NoctisVersions',1)
 open.onupgradeneeded=()=>open.result.createObjectStore('snapshots')
 open.onerror=()=>fail(open.error)
 open.onsuccess=()=>{
 const db=open.result,tx=db.transaction('snapshots',mode),store=tx.objectStore('snapshots')
 let request=callback(store)
 tx.oncomplete=()=>{db.close();ok(request.result)}
 tx.onabort=()=>{db.close();fail(tx.error)}
 }
 })
}
async function rememberVersion(value,force=false){
 if(!value||value==='{}')return
 let now=Date.now()
 await dbVersions('readwrite',store=>{
 const req=store.getAllKeys()
 req.onsuccess=()=>{
 let keys=req.result
 if(!force&&keys.length&&now-keys.at(-1)<600000)return
 store.put({when:now,value},now)
 for(let key of keys.slice(0,Math.max(0,keys.length-19)))store.delete(key)
 }
 return req
 })
}
async function listCloudVersions(){
 try{
 const r=await fetch('/versions',{cache:'no-store'});if(!r.ok)throw Error()
 let items=await r.json()
 if($('#serverVersions'))$('#serverVersions').innerHTML=items.sort((a,b)=>Date.parse(b.when)-Date.parse(a.when)).map(a=>btn(new Date(a.when).toLocaleString('ru'),'restoreCloud('+Number(a.slot)+')','item full')).join('')||hint('Копия появится перед следующим изменением.')
 }catch{if($('#serverVersions'))$('#serverVersions').textContent='Нет доступа к серверным копиям'}
}
async function restoreCloud(slot){
 try{let r=await fetch('/versions?slot='+slot,{cache:'no-store'});if(!r.ok)throw Error()
 pendingRestore={data:(await r.json()).data,files:{}};restorePreview(-1)
 }catch{toast('Не удалось открыть серверную копию')}
}
async function storagePanel(){
 let msg=local?'Записи хранятся в этом браузере. Чтобы синхронизировать их, скачай копию и импортируй её в закрытой версии. Затем используй закрытую версию на всех устройствах.':'Этот планер сохраняет записи в твоём аккаунте. На телефоне и компьютере открой ту же ссылку с одним аккаунтом ChatGPT.'
 box('Данные и синхронизация',hint(msg)+(local?'<a class="pill" style="display:inline-block;text-decoration:none" href="'+cloudURL+'" target="_blank" rel="noopener">Открыть закрытую версию</a>':btn('Обновить','modal.close();sync()'))+
 '<p class="subtle">Копия включает записи, фото и аудиозаметки. Музыка остаётся в браузере. Храни файл в личном месте. PIN защищает только содержимое дневника.</p>'+
 btn('Скачать копию','fullExport(this)','primary full')+'<label>Восстановить из своего файла<input type="file" accept=".json,application/json" onchange="readBackup(this)"></label><h3>Автоматические копии</h3>'+hint('До 20 версий записей в этом браузере, с интервалом от 10 минут. Вложения используются из исходного хранилища. Очистка данных сайта удалит местные копии.')+'<div id="versions">Загрузка…</div>'+(local?'':'<h3>Серверные копии</h3>'+hint('До 14 копий перед первым изменением дня по UTC. Версии сохраняют состояние защиты на момент создания.')+'<div id="serverVersions">Загрузка…</div>'))
 if(!local)listCloudVersions()
 try{
 snapshots=(await dbVersions('readonly',s=>s.getAll())).reverse()
 if($('#versions'))$('#versions').innerHTML=snapshots.map((s,i)=>btn(new Date(s.when).toLocaleString('ru'),'restorePreview('+i+')','item full')).join('')||hint('Копия появится после изменения записей.')
 }catch{if($('#versions'))$('#versions').textContent='Хранилище недоступно'}
}
const validID=id=>typeof id==='string'&&/^[0-9a-f-]{36}$/.test(id)
async function loadFile(id){
 if(staticMode){
 let db=await blobStore()
 try{return await new Promise((ok,fail)=>{let r=db.transaction('files').objectStore('files').get(id);r.onsuccess=()=>ok(r.result);r.onerror=()=>fail(r.error)})}finally{db.close()}
 }
 let r=await fetch('/media/'+id);if(!r.ok)throw Error('Не удалось получить вложение');return r.blob()
}
async function fullExport(button){
 if(data.pin&&!diaryKey){toast('Открой дневник с PIN перед переносом вложений');return}
 button.disabled=true;button.textContent='Подготовка…'
 try{
 const copy=structuredClone(data)
 let files={},ids=new Set([copy.bg])
 for(let t of [2,3])for(let a of entries(t))ids.add(a.photo)
 for(let k of dates()){let j=readEntry(k);if(j){ids.add(j.photo);ids.add(j.voice)}}
 for(let id of ids)if(validID(id)){
 let file=await loadFile(id);if(!file)throw Error('Вложение отсутствует. Проверь фото и аудио.')
 files[id]=await readURL(file)
 }
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({format:'noctis-3',data:copy,files})],{type:'application/json'}));a.download='Noctis-'+today()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
 }catch(e){toast(e.message)}finally{button.disabled=false;button.textContent='Скачать копию'}
}
function validateCopy(d){
 function check(value,depth=0){
 if(depth>10)throw Error('Слишком много уровней данных')
 if(!value||typeof value!=='object')return
 for(const [k,v] of Object.entries(value)){
 if(['__proto__','constructor','prototype'].includes(k))throw Error('Неверные поля')
 if(['photo','voice','bg'].includes(k)&&v&&!validID(v))throw Error('Неверная ссылка на файл')
 if(k==='type'&&typeof v==='string'&&!['Проект','Воспоминание','Мысль'].includes(v))throw Error('Неверный тип узла')
 if(['done','checked'].includes(k)&&v!=null&&typeof v!=='boolean')throw Error('Неверный статус')
 if(['progress','seconds','water'].includes(k)&&v!=null&&!Number.isFinite(v))throw Error('Неверное число')
 if(['title','text','name','project','note','task','type','k','due','start'].includes(k)&&v!=null&&typeof v!=='string')throw Error('Неверный формат текста')
 check(v,depth+1)
 }
 }
 if(!d||typeof d!=='object'||Array.isArray(d))throw Error('Выбери копию NOCTIS')
 check(d)
 for(let k of Object.keys(d)){
 if(['name','global','thoughts','connections','habits','bg','pin'].includes(k))continue
 if(!/^\d{4}-\d\d-\d\d$/.test(k)||!d[k]||typeof d[k]!=='object')throw Error('Некорректная дата')
 for(let i=0;i<4;i++)if(d[k][i]!=null&&!Number.isFinite(d[k][i]))throw Error('Неверные показатели')
 for(let f of ['Задачи','Питание','gym','focus','well'])if(d[k][f]&&!Array.isArray(d[k][f]))throw Error('Неверный список')
 }
 for(let m of d.thoughts||[])if(!/^m[0-9a-f-]{36}$/.test(m.id)||!/^\d{4}-\d{2}-\d{2}$/.test(m.k)||typeof m.title!=='string')throw Error('Неверный узел')
 for(let list of [d.habits,d.global?.Цели,d.global?.Мечты,d.thoughts,d.connections])if(list&&!Array.isArray(list))throw Error('Неверная структура')
 for(let a of [...(d.global?.Цели||[]),...(d.global?.Мечты||[])])if(typeof a.text!=='string'||a.steps&&!Array.isArray(a.steps))throw Error('Неверные цели')
}
async function readBackup(el){
 if(!el.files.length)return
 try{
 let input=JSON.parse(await el.files[0].text())
 if(input.format!=='noctis-3')throw Error('Используй файл из меню «Копии и перенос»')
 validateCopy(input.data)
 for(let [id,url] of Object.entries(input.files))if(!validID(id)||typeof url!=='string'||!/^data:(image\/(png|jpeg|webp|gif|avif)|audio\/(mpeg|webm|mp4|ogg|wav|x-m4a|aac|x-wav))(;codecs=[\w.\-]+)?;base64,[A-Za-z0-9+/=]+$/i.test(url))throw Error('Неверный формат вложения')
 pendingRestore=input;restorePreview(-1)
 }catch(err){toast(err.message);el.value=''}
}
function restorePreview(i){
 if(data.pin&&!diaryKey){toast('Открой дневник с PIN перед заменой записей');return}
 if(i>=0)pendingRestore={data:JSON.parse(snapshots[i].value),files:{}}
 let obj=pendingRestore.data
 box('Восстановление',hint('Дней с записями · '+Object.keys(obj).filter(k=>/^\d{4}-/.test(k)).length+'\nВложений в файле · '+Object.keys(pendingRestore.files).length)+hint('Текущие записи будут заменены'+(local?' на этом устройстве.':' в аккаунте на всех устройствах.')+' Прежде сохранится местная копия. Импортируй только собственные файлы.')+btn('Заменить записи','restoreNow(this)','primary full'))
}
async function restoreNow(button){
 if(!local&&(!ready||busy||dirty)){toast('Дождись завершения синхронизации');return}
 button.disabled=true
 try{
 await rememberVersion(JSON.stringify(data),true)
 for(let [id,url] of Object.entries(pendingRestore.files)){
 let file=await (await fetch(url)).blob()
 if(file.size>18000000)throw Error('Превышен размер файла')
 if(staticMode){if(localBlobs.has(id))localBlobs.delete(id);await storeAttachment(id,file)}
 else if(!(await fetch('/media/'+id,{method:'PUT',headers:{'X-Noctis':'1','Content-Type':file.type},body:file})).ok)throw Error('Ошибка переноса вложения')
 }
 const previous=data
 try{data=pendingRestore.data;diaryKey=null;unlocked={};mapState=null;render()}catch{data=previous;render();throw Error('Неверное содержимое копии')}
 modal.close();save();toast('Записи восстановлены')
 }catch(e){toast(e.message)}finally{button.disabled=false}
}
setInterval(()=>{if(!local&&!document.hidden&&!$('dialog[open]')&&!$('#solo'))sync()},45000)
render();brain();initMusic();sync()
