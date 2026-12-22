// Partición jerárquica por vecindad. Cada nivel conserva los límites del anterior
// al pasar de pocas masas a muchas. La técnica y el motivo no intervienen.
function estudiarMasas(source){
 const scale=Math.min(1,216/Math.max(source.width,source.height))
 const plane=document.createElement('canvas')
 const width=plane.width=Math.max(1,Math.round(source.width*scale))
 const height=plane.height=Math.max(1,Math.round(source.height*scale))
 const ctx=plane.getContext('2d')
 ctx.imageSmoothingQuality='high'
 ctx.drawImage(source,0,0,width,height)
 const data=ctx.getImageData(0,0,width,height).data
 const n=width*height
 const regions=Array.from({length:n},(_,i)=>({
  n:1,r:data[i*4],g:data[i*4+1],b:data[i*4+2],parent:i
 }))
 const find=i=>{
  while(regions[i].parent!==i){
   regions[i].parent=regions[regions[i].parent].parent
   i=regions[i].parent
  }
  return i
 }
 // Una arista por par de regiones. Su peso mide la frontera compartida.
 let edges=new Map()
 function connect(map,a,b,len){
  if(a===b)return
  const key=Math.min(a,b)*n+Math.max(a,b)
  map.set(key,(map.get(key)||0)+len)
 }
 for(let i=0;i<n;i++){
  if(i%width)connect(edges,i-1,i,1)
  if(i>=width)connect(edges,i-width,i,1)
 }
 let count=n
 function step(target){
  const pairs=[]
  for(const [key,length] of edges){
   const i=Math.floor(key/n),j=key%n,a=regions[i],b=regions[j]
   const dr=a.r-b.r,dg=a.g-b.g,db=a.b-b.b
   const light=.299*dr+.587*dg+.114*db
   const distance=light*light+.16*(dr*dr+dg*dg+db*db)
   const area=a.n*b.n/(a.n+b.n)
   // Penalizar las uniones por un único punto entre regiones extensas.
   const cost=(distance+6)*area*(1+Math.sqrt(area)/length)
   pairs.push({i,j,cost})
  }
  pairs.sort((a,b)=>a.cost-b.cost)
  const busy=new Uint8Array(n)
  for(const {i,j} of pairs){
   if(busy[i]||busy[j])continue
   busy[i]=busy[j]=1
   const a=regions[i],b=regions[j]
   const mix=b.n/(a.n+b.n)
   a.r+=mix*(b.r-a.r);a.g+=mix*(b.g-a.g);a.b+=mix*(b.b-a.b)
   a.n+=b.n;b.parent=i
   if(--count===target)break
  }
  const next=new Map()
  for(const [key,length] of edges)connect(next,find(Math.floor(key/n)),find(key%n),length)
  edges=next
 }
 const levels=new Map()
 for(const target of [64,24,8]){
  while(count>target)step(target)
  const ids=new Uint8Array(n),palette=[],index=new Map()
  for(let i=0;i<n;i++){
   const key=find(i)
   if(!index.has(key)){
    const {n:size,r,g,b}=regions[key]
    index.set(key,palette.length)
    palette.push({size,r,g,b,value:Math.round(.299*r+.587*g+.114*b)})
   }
   ids[i]=index.get(key)
  }
  levels.set(target,{width,height,ids,palette})
 }
 return levels
}

function pintarMasas(ctx,level,gray,selected){
 const {width,height,ids,palette}=level
 const plane=document.createElement('canvas')
 plane.width=width;plane.height=height
 const flat=plane.getContext('2d')
 const pixels=flat.createImageData(width,height)
 for(let i=0;i<ids.length;i++){
  const {r,g,b,value}=palette[ids[i]]
  const alpha=selected===null||ids[i]===selected?1:.23
  pixels.data[i*4]=(gray?value:r)*alpha
  pixels.data[i*4+1]=(gray?value:g)*alpha
  pixels.data[i*4+2]=(gray?value:b)*alpha
  pixels.data[i*4+3]=255
 }
 flat.putImageData(pixels,0,0)
 ctx.drawImage(plane,0,0,ctx.canvas.width,ctx.canvas.height)
}
