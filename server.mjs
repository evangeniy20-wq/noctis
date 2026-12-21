export default {
 async fetch(req,env){
 const path=new URL(req.url).pathname
 if(Object.hasOwn(assets,path)){
 const [body,type]=assets[path]
 return new Response(Uint8Array.from(atob(body),s=>s.charCodeAt(0)),{headers:{'Content-Type':type}})
 }
 if(/^\/media\/[a-f0-9-]{36}$/.test(path)){
 const user=req.headers.get('oai-authenticated-user-id')
 if(!user)return new Response(null,{status:401})
 const k='attachments/'+encodeURIComponent(user)+path
 if(req.method==='PUT'&&req.headers.get('X-Noctis')==='1'){
 let type=req.headers.get('Content-Type')?.split(';')[0]
 if(!/^(image\/(jpeg|webp|png|gif|avif)|audio\/(mpeg|webm|mp4|ogg|wav|x-m4a|aac|x-wav))$/.test(type))return new Response(null,{status:415})
 const bytes=await req.arrayBuffer()
 if(bytes.byteLength>18000000)return new Response(null,{status:413})
 await env.BUCKET.put(k,bytes,{httpMetadata:{contentType:type}})
 return new Response(null,{status:204})
 }
 if(req.method==='GET'){
 const range=req.headers.get('Range')
 const obj=await env.BUCKET.get(k,range?{range:req.headers}:{})
 if(obj){
 const headers={'Content-Type':obj.httpMetadata.contentType,'Cache-Control':'private, max-age=600','X-Content-Type-Options':'nosniff','Accept-Ranges':'bytes'}
 if(range&&obj.range&&obj.range.offset!=null){
 const {offset,length}=obj.range
 headers['Content-Range']='bytes '+offset+'-'+(offset+length-1)+'/'+obj.size
 return new Response(obj.body,{headers,status:206})
 }
 return new Response(obj.body,{headers})
 }
 }
 return new Response(null,{status:404})
 }
 if(path==='/versions'&&req.method==='GET'){
 const user=req.headers.get('oai-authenticated-user-id')
 if(!user)return new Response(null,{status:401})
 const prefix='versions/'+encodeURIComponent(user)+'/',options={headers:{'Cache-Control':'private, no-store'}}
 const slot=new URL(req.url).searchParams.get('slot')
 if(slot!==null){
 if(!/^(?:[0-9]|1[0-3])$/.test(slot))return new Response(null,{status:400})
 const obj=await env.BUCKET.get(prefix+slot)
 if(!obj)return new Response(null,{status:404})
 return Response.json({data:await obj.json(),when:obj.uploaded},options)
 }
 const list=await env.BUCKET.list({prefix,limit:14})
 return Response.json(list.objects.map(o=>({slot:Number(o.key.slice(prefix.length)),when:o.uploaded})),options)
 }
 if(path==='/journal'){
 const user=req.headers.get('oai-authenticated-user-id')
 if(!user)return new Response(null,{status:401})
 const k='planner/'+encodeURIComponent(user)+'.json',opts={headers:{'Cache-Control':'private, no-store'}}
 if(req.method==='GET'){
 const obj=await env.BUCKET.get(k)
 return Response.json(obj?{version:obj.etag,data:await obj.json()}:{version:'',data:{}},opts)
 }
 if(req.method==='PUT'&&req.headers.get('content-type')==='application/json'&&req.headers.has('X-Version')){
 const v=req.headers.get('X-Version'),body=await req.text()
 if(body.length>8000000)return new Response(null,{status:413})
 let d;try{d=JSON.parse(body)}catch{}
 if(!d||typeof d!=='object'||Array.isArray(d))return new Response(null,{status:400})
 // Keep the first pre-edit state for each UTC day, in a 14-slot ring.
 if(v){
 const now=Math.floor(Date.now()/86400000)
 const slot='versions/'+encodeURIComponent(user)+'/'+(now%14)
 const prior=await env.BUCKET.head(slot)
 if(!prior||Math.floor(prior.uploaded.getTime()/86400000)!==now){
 const current=await env.BUCKET.get(k)
 if(!current||current.etag!==v)return new Response(null,{status:409})
 await env.BUCKET.put(slot,current.body,{onlyIf:prior?{etagMatches:prior.etag}:{etagDoesNotMatch:'*'},httpMetadata:{contentType:'application/json'}})
 }
 }
 const obj=await env.BUCKET.put(k,body,{onlyIf:v?{etagMatches:v}:{etagDoesNotMatch:'*'},httpMetadata:{contentType:'application/json'}})
 return obj?Response.json({version:obj.etag},opts):new Response(null,{status:409})
 }
 return new Response(null,{status:405})
 }
 if(path==='/city.webp')return new Response(Uint8Array.from(atob(city),s=>s.charCodeAt(0)),{headers:{'Content-Type':'image/webp'}})
 if(path==='/app.js')return new Response(js,{headers:{'Content-Type':'application/javascript; charset=utf-8'}})
 return new Response(html,{headers:{'Content-Type':'text/html; charset=utf-8'}})
 }}
