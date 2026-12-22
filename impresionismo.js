const detectorLocal=(()=>{
 let ready,version=0,current=null
 let acelerar=!!window.WebAssembly&&!!document.querySelector('script[data-acelerar-rostro]')
 async function init(rapido){
  const frame=document.createElement('iframe')
  frame.hidden=true
  document.body.append(frame)
  const win=frame.contentWindow
  async function script(src){
   return new Promise((resolve,reject)=>{
    const tag=win.document.createElement('script')
    tag.onload=resolve;tag.onerror=reject;tag.src=new URL(src,location.href).href
    win.document.head.append(tag)
   })
  }
  try{
   await Promise.all([script('rostro/face-api.min.js'),script('rostro/pesos.js')])
   const api=win.faceapi
   if(rapido){
    // La copia de TensorFlow de face-api vive únicamente dentro de este iframe.
    win.tf={...api.tf}
    await script('rostro/tf-wasm-1.7.0.js')
    const bytes=Uint8Array.from(atob(win.binarioTF),c=>c.charCodeAt(0))
    delete win.binarioTF
    const url=URL.createObjectURL(new Blob([bytes],{type:'application/wasm'}))
    try{
     win.tf.wasm.setWasmPath(url)
     if(!await api.tf.setBackend('wasm'))throw Error('WebAssembly no disponible')
    }finally{URL.revokeObjectURL(url)}
    // La versión 1.7 no incluye Fill. Usar el constructor del mismo contexto.
    api.tf.backend().fill=(shape,value,dtype)=>api.tf.tensor(
     new win.Float32Array(shape.reduce((a,b)=>a*b,1)).fill(value),shape,dtype)
   }else await api.tf.setBackend('cpu')
   for(const [net,key] of [[api.nets.ssdMobilenetv1,'ssd_mobilenetv1'],[api.nets.faceLandmark68Net,'face_landmark_68']]){
    const {bytes,specs}=win.pesosRostro[key]
    const data=win.Uint8Array.from(win.atob(bytes),s=>s.charCodeAt(0))
    net.loadFromWeightMap(api.tf.io.decodeWeights(data.buffer,specs))
   }
   delete win.pesosRostro
   const detectar=async img=>{
    const c=win.document.createElement('canvas')
    const scale=Math.min(1,800/Math.max(img.width,img.height))
    c.width=Math.round(img.width*scale);c.height=Math.round(img.height*scale)
    c.getContext('2d').drawImage(img,0,0,c.width,c.height)
    const faces=await api.detectAllFaces(c,new api.SsdMobilenetv1Options({minConfidence:.48,maxResults:5})).withFaceLandmarks()
    return Array.from(faces,f=>({score:f.detection.score,points:Array.from(f.landmarks.positions,p=>[p.x/c.width,p.y/c.height])}))
   }
   return {detectar,frame}
  }catch(error){frame.remove();throw error}
 }
 async function analizar(img){
  const rapido=acelerar
  const carga=ready??=init(rapido)
  let timeout
  try{
   const motor=await Promise.race([carga,new Promise((_,reject)=>{
    timeout=setTimeout(()=>reject(Error('Tiempo de carga del detector agotado')),15000)
   })])
   clearTimeout(timeout)
   if(!rapido)return await motor.detectar(img)
   return await Promise.race([motor.detectar(img),new Promise((_,reject)=>{
    timeout=setTimeout(()=>reject(Error('Detector acelerado sin respuesta')),15000)
   })])
  }catch(error){
   if(!rapido)throw error
   if(ready===carga){
    acelerar=false
    ready=null
    carga.then(m=>m.frame.remove(),()=>{})
    console.warn('Se usará el detector por CPU',error)
   }
   return analizar(img)
  }finally{clearTimeout(timeout)}
 }
 return {get faces(){return current},limpiar(){version++;current=null},async preview(img){
  const token=++version
  current=null
  try{
   const result=await analizar(img)
   if(token===version)current=result
   return result
  }catch(err){console.warn('Detector facial',err);window.detectorError=String(err);return []}
 }}
})()
;

// Mantiene independiente el lienzo que decide los gestos del que se muestra y exporta.
let finalInk=null
function createInk(){
 const width=z,height=L,px=it.slice(),bed=w.slice()
 const borde9=ot[3].strength,angulo9=ot[3].angle,valor9=nt[4]
 const clip=v=>Math.max(0,Math.min(1,v)),y=c=>.299*c[0]+.587*c[1]+.114*c[2]
 const stats={turned:0,blended:0}
 const flow=new Float32Array(borde9.length*2)
 function adjust(original){
  const t={...original,pass:D}
  const {x,y:cy}=t.pts[t.pts.length>>1],ix=Math.round(x),iy=Math.round(cy)
  const k=iy*width+ix
  // También se pintan huellas cuyo centro queda apenas fuera del lienzo.
  // El índice y las muestras vecinas siguen las reglas del laboratorio 09.
  if(t.profile!=null&&!t.facial&&t.pass>=1&&k>=0&&k<bed.length){
   const r=Math.max(3,Math.round(t.size*.82))
   let u=0,v=0,total=0,n=0,mean=[0,0,0]
   for(let b=-1;b<=1;b++)for(let c=-1;c<=1;c++){
    const X=ix+c*r,Y=iy+b*r
    if(X<0||Y<0||X>=width||Y>=height)continue
    const j=Y*width+X,f=Math.min(30,borde9[j])
    u+=f*Math.cos(2*angulo9[j])+flow[2*j]*9
    v+=f*Math.sin(2*angulo9[j])+flow[2*j+1]*9
    total+=f+9*Math.hypot(flow[2*j],flow[2*j+1])
    for(let d=0;d<3;d++)mean[d]+=px[j*4+d]
    n++
   }
   const delta=.5*Math.atan2(Math.sin(Math.atan2(v,u)-2*t.ang),Math.cos(Math.atan2(v,u)-2*t.ang))
   const coherence=Math.hypot(u,v)/(total+8)
   const quiet=clip(1-borde9[k]/34)
   const len=Math.hypot(t.pts.at(-1).x-t.pts[0].x,t.pts.at(-1).y-t.pts[0].y)
   const stamp=clip((2.3-len/t.size)/1.6)
   const ink=t.colors[0],local=mean.map(c=>c/n)
   const distance=Math.hypot(...ink.map((c,i)=>c-local[i]))
   const gain=Math.abs(y(local)-valor9[k])-Math.abs(y(ink)-valor9[k])
   const isolated=clip((distance-14)/40)*clip((16-gain)/18)
   {
    const angle=delta*coherence*.93
    const elongate=1+stamp*.57
    if(Math.abs(angle)>.1||stamp>.25)stats.turned++
    const cos=Math.cos(angle)*elongate,sin=Math.sin(angle)*elongate
    t.pts=t.pts.map(p=>({x:x+cos*(p.x-x)-sin*(p.y-cy),y:cy+sin*(p.x-x)+cos*(p.y-cy)}))
    t.ang+=angle;t.size*=1-.26*stamp
    const xs=t.pts.map(p=>p.x),ys=t.pts.map(p=>p.y),pad=t.size*.82+3
    const left=Math.max(0,Math.floor(Math.min(...xs)-pad)),top=Math.max(0,Math.floor(Math.min(...ys)-pad))
    const w=Math.min(width,Math.ceil(Math.max(...xs)+pad))-left,h=Math.min(height,Math.ceil(Math.max(...ys)+pad))-top
    if(w<=0||h<=0)return original
    t.bounds={x:left,y:top,w,h}
   }
   {
    const initial=clip((.15+.85*quiet)*(.84*isolated+.45*stamp*clip((18-gain)/16)))*(t.pass===1?.48:1)
    const ridge=clip((18-borde9[k])/13)
    const accent=t.pass===4?.86:0
    const excess=t.pass===2?clip((distance-17)/32)*.71:0
    const amount=Math.max(initial,ridge*Math.max(accent,excess))
    if(amount>.15)stats.blended++
    const mix=c=>c.map((value,i)=>value+(local[i]-value)*.42*amount)
    t.colors=t.colors.map(mix);if(t.second)t.second=mix(t.second)
    t.opacity*=1-.75*amount;t.relief*=1-.55*amount
   }
   
   for(let b=-r;b<=r;b++)for(let c=-r;c<=r;c++){
    if(ix+c<0||ix+c>=width||iy+b<0||iy+b>=height)continue
    const j=2*(k+b*width+c),weight=clip(1-(b*b+c*c)/(r*r))
    flow[j]+=weight*(Math.cos(2*t.ang)-flow[j])
    flow[j+1]+=weight*(Math.sin(2*t.ang)-flow[j+1])
   }
  }

  return t
 }
 function paint(original){
  const mark=adjust(original)
  const {x,y,w:cols,h:rows}=mark.bounds
  const arrival=ne?new Uint8Array(cols*rows):null
  const {data:ink,mass}=a.mark(mark,1,arrival)
  a.interact(px,bed,width,mark,1,ink,mass)
  a.accumulate(bed,width,mark.bounds,mass)
  const data=new ImageData(cols,rows)
  for(let j=0,k=0;j<rows;j++)for(let i=0;i<cols;i++,k+=4){
   const q=4*((y+j)*width+x+i),alpha=ink[k+3]/255
   for(let d=0;d<3;d++)data.data[k+d]=ink[k+d]*alpha+px[q+d]*(1-alpha)
   data.data[k+3]=255
  }
  mark.mass=mass;mark.arrival=arrival;mark.cached={x,y,w:cols,h:rows,data}
  if(ne)re(mark)
  for(let j=0;j<rows;j++)px.set(data.data.subarray(4*j*cols,4*(j+1)*cols),4*((y+j)*width+x))
  if(!ne)ae(px,bed,mark.bounds)
  return mark
 }
 return {px,bed,paint,stats}
}
function paintAccepted(mark){
 if(!labProfile){
  if(ne)re(mark)
  return
 }
 finalInk??=createInk()
 // La humedad se registra por soporte desde el manchado inicial.
 if(D===0){
  if(ne)re(mark)
  const {x,y,w:cols,h:rows,data}=mark.cached
  for(let j=0;j<rows;j++)finalInk.px.set(data.data.subarray(4*j*cols,4*(j+1)*cols),4*((y+j)*z+x))
  a.accumulate(finalInk.bed,z,mark.bounds,mark.mass)
  return
 }
 mark.displayMark=finalInk.paint(mark)
}
;
function experiment(mode){
 const base=v
 v=function(q,mark){
  const a=base(q,mark),pass=D,gradientMaps=ot,W=z,H=L
  if(labProfile?.direccion!=="B"||!a||pass===0||pass===4)return a
  const field=gradientMaps[pass],r=Math.max(3,Math.round(a.size*.85))
  let u=0,v=0,sum=10
  for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){
   const x=q.x+i*r,y=q.y+j*r
   if(x<0||x>=W||y<0||y>=H)continue
   const k=y*W+x,w=Math.min(45,field.strength[k])/(1+i*i+j*j)
   u+=w*Math.cos(2*field.angle[k]);v+=w*Math.sin(2*field.angle[k]);sum+=w
  }
  const coherence=Math.hypot(u,v)/sum
  const delta=Math.atan2(v,u)-2*a.ang
  const turn=mode==='C'?0:.46*coherence*Math.atan2(Math.sin(delta),Math.cos(delta))
  const flow=noise(q.x/90,q.y/90,pass*.1)
  const stretch=mode==='B'?1:.85+.95*flow+.52*coherence
  a.ang+=turn
  const c=Math.cos(turn)*stretch,s=Math.sin(turn)*stretch
  a.pts.forEach((p,i)=>{
   const x=p.x-q.x,y=p.y-q.y
   const bend=mode==='B'?0:Math.sin(2*Math.PI*i/(a.pts.length-1))*a.size*(flow-.5)*(1-coherence)
   p.x=constrain(q.x+c*x-s*y-bend*Math.sin(a.ang),0,W-1)
   p.y=constrain(q.y+s*x+c*y+bend*Math.cos(a.ang),0,H-1)
  })
  return a
 }
}
function hierarchy(trial){
 return (queue,pass,width,grad,lum,canvas,covered)=>{
  if(trial==='Base'||pass<1||pass>3)return queue
  const stats={pass,candidates:queue.length,skipped:0,finer:0}
  window.labStats.push(stats)
  return queue.filter(q=>{
   const i=q.y*width+q.x
   const edge=grad[pass].strength[i],detail=Math.abs(lum[pass][i]-lum[0][i])
   const error=Math.abs(lum[pass][i]-(.299*canvas[4*i]+.587*canvas[4*i+1]+.114*canvas[4*i+2]))
   const energy=Math.max(edge/22,detail/20,error/34)
   if(trial!=='F'&&covered[i]&&energy<1){
    const hash=Math.sin(q.x*12.9898+q.y*78.233+pass*17)*43758.5453
    if(hash-Math.floor(hash)<[0,.42,.9,.75][pass]*(1-energy)){
     stats.skipped++;return false
    }
   }
   if(trial!=='E'&&pass>=2&&edge>16){
    q.size*=1-Math.min(1,(edge-16)/32)*(pass===3?.42:.27)
    stats.finer++
   }
   return true
  })
 }
}
function pigment(color){
 return (first,second,temp,pass)=>{
  const y=.299*first[0]+.587*first[1]+.114*first[2],sign=Math.sign(temp)
  const weight=[0,.6,1,.82,.24][pass]*Math.sqrt(Math.max(0,Math.sin(Math.PI*y/255)))
  function shift(rgb,vector){
   const l=.299*vector[0]+.587*vector[1]+.114*vector[2]
   return rgb.map((c,i)=>Math.min(255,Math.max(0,c+weight*(vector[i]-l))))
  }
  if(color==='T'){
   const a=36*Math.tanh((y-124)/60)+sign*10
   const v=[a,-.16*a,-1.14*a]
   return {dab:shift(first,v),second:shift(second,v)}
  }
  if(color==='C'){
   const v=first.map(c=>(c-y)*(sign>0?.43:-1.13))
   if(Math.max(...first)-Math.min(...first)<35){
    v[0]+=sign*21;v[1]-=sign*13;v[2]+=sign*9
   }
   return {dab:shift(first,v),second:shift(second,v)}
  }
  const v=[sign*49,-sign*14,-sign*52]
  return {dab:shift(first,v),second:shift(second,v.map(c=>-c))}
 }
}


let labProfile=null
const labProfiles={"Retrato":{"direccion":"B","morfologia":"P","color":"T","jerarquia":"Base"},"Paisaje":{"direccion":"B","morfologia":"P","color":"T","jerarquia":"F"},"Escena urbana":{"direccion":"A","morfologia":"I","color":"T","jerarquia":"Base"}},labPigment=pigment('T'),labQueue=hierarchy('F')
experiment('B')
const labEl=id=>document.getElementById(id)
function labFixed(){return labEl('styleMode').value==='Impresionismo'}
function labStart(){
 window.labStats=[]
 labProfile=u?labProfiles[Fa.current]||null:null
 startFace()
}
function labShow(){
 document.body.classList.toggle('soloPaleta',labEl('styleMode').value==='Impresionismo')
}
labEl('styleMode').addEventListener('change',labShow)
document.addEventListener('interpretation',labShow)
labShow()
;
﻿// Las coordenadas se calculan sobre la referencia preparada, en el espacio del lienzo.
let facialRun=null
function startFace(){
 facialRun=null
 if(!labProfile||Fa.current!=='Retrato')return
 const faces=detectorLocal.faces
 if(!faces||faces.length!==1||faces[0].score<.65){
  return
 }
 facialRun={face:faces[0],started:false,extra:0}
}
function faceRegions(run){
 const p=run.face.points.map(([x,y])=>[x*z,y*L])
 const dist=(a,b)=>Math.hypot(p[a][0]-p[b][0],p[a][1]-p[b][1])
 const line=(a,b)=>Math.atan2(p[b][1]-p[a][1],p[b][0]-p[a][0])
 const eyes=[36,42]
 const span=dist(36,45),unit=span/240
 if(span<64||eyes.some(i=>dist(i,i+3)<12))return []
 const opening=eyes.reduce((s,i)=>s+(dist(i+1,i+5)+dist(i+2,i+4))/(4*dist(i,i+3)),0)
 run.mode=opening<.305?'B':'D'
 const region=(a,b,rx,ry,dy)=>[(p[a][0]+p[b][0])/2,(p[a][1]+p[b][1])/2+dy,rx,ry,line(a,b)]
 const result=eyes.map((i,j)=>{
  const brow=j?24:19
  const depth=dist(i+1,brow)
  return region(i,i+3,dist(i,i+3)*1.13,Math.min(unit*60,depth*1.1),-depth*.12)
 })
 result.push(region(31,35,Math.max(dist(31,35)*.88,unit*49),unit*42,-unit*14))
 result.push(region(48,54,dist(48,54)*.7,Math.max(unit*33,dist(51,57)*.8),unit*3))
 return result
}
function nextFacialMark(){
 const run=facialRun
 if(!run||run.finished)return null
 if(!run.started){
  run.started=true
  const zones=faceRegions(run)
  if(!zones.length){
   run.finished=true
   return null
  }
  run.iterator=facialMarks(zones,run.mode)
 }
 const old=D
 try{
  D=3
  const item=run.iterator.next()
  run.finished=item.done
  if(!item.done)run.extra++
  return item.value||null
 }finally{D=old}
}
function* facialMarks(zones,modo){
 randomSeed(P)
 const light=nt[4],fine=ot[4]
 const lum=i=>.299*it[4*i]+.587*it[4*i+1]+.114*it[4*i+2]
 const delta=(a,b)=>.5*Math.atan2(Math.sin(2*(b-a)),Math.cos(2*(b-a)))
 for(const [j,[cx,cy,rx,ry,angle]] of zones.entries()){
  const candidates=[],step=j<2?3:4
  let accepted=0
  for(let y=cy-ry;y<cy+ry;y+=step)for(let x=cx-rx;x<cx+rx;x+=step){
   const dx=x+random(0,step)-cx,dy=y+random(0,step)-cy;const X=cx+Math.cos(angle)*dx-Math.sin(angle)*dy,Y=cy+Math.sin(angle)*dx+Math.cos(angle)*dy; if(X<17||X>=z-17||Y<17||Y>=L-17)continue
   const rad=(dx/rx)**2+(dy/ry)**2
   if(rad>=1)continue
   const i=Math.round(Y)*z+Math.round(X)
   const edge=fine.strength[i]
   const err=Math.abs(light[i]-lum(i))
   if(edge<6&&err<24)continue
   const score=(.45*Math.min(edge,85)+err+random(12))*(1-.67*rad)
   candidates.push({x:Math.round(X),y:Math.round(Y),i,edge,score,rad})
  }
  candidates.sort((a,b)=>b.score-a.score)
  for(const {x,y,i,score,rad,edge} of candidates){
   if(accepted>=(j<2?80:32)||score<10)break
   const err=light[i]-lum(i)
   if(Math.abs(err)<7)continue
   const size=(j<2?3.1:4.2)*random(.73,1.29)*(1+.4*rad)
   const mark=m({x,y,size})
   const baseColor=mark.dab
   const lift=modo==='B'?0:Math.max(-50,Math.min(55,(light[i]-nt[2][i])*.52+(light[i]-Vt(baseColor))*.85))
   for(const rgb of [mark.dab,mark.second])if(rgb)for(let n=0;n<3;n++)rgb[n]=constrain(rgb[n]+lift,0,255)
   if(modo==='D'&&edge>7){
    const ang=mark.ang+.92*delta(mark.ang,fine.angle[i])
    const length=size*(j<2?2.7:2.25)
    const pts=[{x,y}]
    for(const side of [-1,1]){
     let X=x,Y=y,a=ang
     for(let n=1;n<=4;n++){
      const at=Math.round(Y)*z+Math.round(X)
      if(fine.strength[at]>6)a+=constrain(delta(a,fine.angle[at]),-.19,.19)
      X+=side*Math.cos(a)*length/8;Y+=side*Math.sin(a)*length/8
      if(side<0)pts.unshift({x:X,y:Y});else pts.push({x:X,y:Y})
     }
    }
    mark.pts=pts;mark.ang=ang
   }
   mark.brush=4*mark.family+Math.floor(random(4))
   if(!Yt(mark))continue
   const c=mark.cached,pixels=c.data.data
   let gain=0
   for(let r=0;r<c.h;r++)for(let t=0;t<c.w;t++){
    const at=(c.y+r)*z+c.x+t,off=4*(r*c.w+t)
    const val=.299*pixels[off]+.587*pixels[off+1]+.114*pixels[off+2]
    gain+=Math.abs(light[at]-lum(at))-Math.abs(light[at]-val)
   }
   if(gain<18)continue
   accepted++
   mark.facial=true
   yield mark
  }
 }
}

;
﻿function instalarPaisaje(){
 const base=v
 let source=null,rgb=null
 v=function(q,m){
  const a=base(q,m)
  if(!a||D===4||!u)return a
  const paisaje=labProfile&&Fa.current==="Paisaje"
  if(!paisaje&&labProfile)return a
  if(source!==C||!rgb){
   const canvas=document.createElement('canvas')
   canvas.width=z;canvas.height=L
   const ctx=canvas.getContext('2d')
   ctx.drawImage(E.canvas,0,0,z,L)
   rgb=ctx.getImageData(0,0,z,L).data
   mar=detectarCosta(rgb)
   // Exigir cobertura amplia si el selector propone otro motivo.
   if(mar&&!paisaje&&Fa.current!=="Sin clasificar"){
    const {water,foam,total}=mar.stats
    if(water+foam<total*.2)mar=null
   }
   source=C
  }
  if(!paisaje)return a
  const {x,y}=q,k=y*z+x,h=y/L,i=k*4
  const [r,g,b]=[rgb[i],rgb[i+1],rgb[i+2]]
  const verde=g>r*1.04&&g>b*1.12,flor=r>g*1.28&&b>g*1.08
  const cielo=b>r*1.18&&b>g&&h<.52
  const f=ot[D]||ot[1],step=Math.max(3,Math.round(a.size*.6))
  let U=0,V=0,S=14
  for(let j=-2;j<=2;j++)for(let l=-2;l<=2;l++){
   const X=x+l*step,Y=y+j*step
   if(X<0||X>=z||Y<0||Y>=L)continue
   const t=X+Y*z,w=Math.min(60,f.strength[t])/(1+l*l+j*j)
   U+=w*Math.cos(2*f.angle[t]);V+=w*Math.sin(2*f.angle[t]);S+=w
  }
  const edge=Math.min(1,Math.hypot(U,V)/S*1.55)
  const viento=(noise(x/105,y/95)-.45)*1.9
  const target=cielo?.17*viento:verde&&h>.49?1.45+viento:viento*.68
  const mix=cielo?.38*edge:edge
  const angle=Math.atan2((1-mix)*Math.sin(2*target)+mix*Math.sin(Math.atan2(V,U)),(1-mix)*Math.cos(2*target)+mix*Math.cos(Math.atan2(V,U)))/2
  const d=2*(angle-a.ang),turn=.5*Math.atan2(Math.sin(d),Math.cos(d))*(flor?.43:cielo?.96:.81)
  const fino=D>0
  const scale=fino?(flor?.51:verde?.64+.23*h:cielo?1:.8):1
  const length=scale*(fino&&flor?.75:1)
  a.size*=scale
  const c=Math.cos(turn)*length,s=Math.sin(turn)*length
  for(const p of a.pts){
   const dx=p.x-x,dy=p.y-y
   p.x=constrain(x+c*dx-s*dy,0,z-1);p.y=constrain(y+s*dx+c*dy,0,L-1)
  }
  a.ang+=turn
  return a
 }
}
const gestoSinPaisaje=v
instalarPaisaje()

;
﻿let mar=null
function detectarCosta(data){
 // Medir el contraste y la orientación en celdas proporcionales al lado menor.
 const s=Math.max(4,Math.round(Math.min(z,L)/60))
 const cols=Math.floor(z/s),rows=Math.floor(L/s),cells=[]
 const lum=i=>(data[i]+2*data[i+1]+data[i+2])/4
 let mean=0,square=0
 for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
  let level=0,cool=0,chroma=0,h=0,v=0,cross=0
  for(let j=0;j<s;j++)for(let k=0;k<s;k++){
   const i=4*((y*s+j)*z+x*s+k),r=data[i],g=data[i+1],b=data[i+2]
   level+=lum(i)
   cool+=Math.min(b-r,g-r,b-g+16)
   chroma+=Math.max(r,g,b)-Math.min(r,g,b)
   if(j&&k){
    const dx=lum(i)-lum(i-4),dy=lum(i)-lum(i-4*z)
    h+=Math.abs(dx);v+=Math.abs(dy);cross+=Math.sign(dx*dy)*Math.min(Math.abs(dx),Math.abs(dy))
   }
  }
  level/=s*s;mean+=level;square+=level*level
  cells.push({x,y,level,cool:cool/(s*s),chroma:chroma/(s*s),texture:(h+v)/(s-1)**2,
   horizontal:v>1.32*h,angle:.5*Math.atan2(-2*cross,v-h)})
 }
 const n=cells.length
 if(!n)return null
 mean/=n
 const spread=Math.sqrt(Math.max(0,square/n-mean*mean))
 if(spread<9)return null
 function nearby(c,r,visit){
  for(let y=Math.max(0,c.y-r);y<=Math.min(rows-1,c.y+r);y++)
   for(let x=Math.max(0,c.x-r);x<=Math.min(cols-1,c.x+r);x++)visit(cells[y*cols+x])
 }
 for(const c of cells){
  c.ripple=c.horizontal&&c.texture>spread*.055
  c.water=c.cool>6&&c.texture>spread*.045
  c.light=c.level>mean+.55*spread&&c.chroma<spread*.65&&c.texture>spread*.07
 }
 let water=0,foam=0
 for(const c of cells){
  let waves=0,wet=0,light=0,adjacent=0
  nearby(c,3,b=>{
   if(b.ripple)waves++
   if(b.water)wet++
   if(b.light)light++
   if(b.water&&b.level<c.level-spread*.45)adjacent++
  })

  if(c.light&&light>=4&&adjacent>=6&&(waves>=5||wet>=14)){c.kind=2;foam++} else if(c.water&&wet>=13&&waves>=9){c.kind=1;water++}
 }
 
 return detectarRompiente(data,cells,cols,rows,s,{water,foam,total:n})
}

const gestoPaisaje=v
v=function(q,m){
 const a=gestoPaisaje(q,m)
 if(!mar||!a||D===4)return a
 return mar.orientar(a,q)
}
function pintarCosta(ctx,scale){mar.pintar(ctx,scale)}
const avanzarCosta=be
be=function(...args){
 const result=avanzarCosta(...args)
 if(mar&&!mar.done&&D===5){
  pintarCosta(k.drawingContext,1)
  mar.done=true
 }
 return result
}

;
﻿function detectarRompiente(data,cells,cols,rows,s,stats){
 const active=cells.filter(c=>c.kind)
 const ripples=active.filter(c=>c.kind===1&&c.horizontal).length
 const spray=active.filter(c=>c.kind===2&&!c.horizontal&&c.cool>0).length
 const sea=stats.water>=cells.length*.012&&ripples>=stats.water*.62
 const surf=stats.foam>=cells.length*.008&&spray>=stats.foam*.5
 if(!sea&&!surf)return null
 const marks=[]
 for(const c of active){
  if(c.kind===1&&!sea||c.kind===2&&!surf&&!sea){c.kind=0;continue}
  // La dirección de la salpicadura nace del agua más oscura próxima.
  let u=0,v=0
  for(let j=Math.max(0,c.y-3);j<=Math.min(rows-1,c.y+3);j++)
   for(let i=Math.max(0,c.x-3);i<=Math.min(cols-1,c.x+3);i++){
    const b=cells[j*cols+i],dx=c.x-i,dy=c.y-j
    if(!b.water)continue
    const weight=Math.max(0,c.level-b.level)/(1+dx*dx+dy*dy)
    u+=dx*weight;v+=dy*weight
   }
  c.target=c.kind===1?.32*c.angle:Math.hypot(u,v)>1?Math.atan2(v,u):c.angle
  marks.push(c)
 }
 function orientar(a,{x,y}){
  const i=Math.floor(x/s),j=Math.floor(y/s)
  if(i<0||i>=cols||j<0||j>=rows)return a
  const c=cells[j*cols+i]
  if(!c.kind)return a
  const water=c.kind===1,d=2*(c.target-a.ang)
  const turn=(water?.42:.32)*Math.atan2(Math.sin(d),Math.cos(d))
  const length=water?1.24:D<2?1.12:.88
  const cs=Math.cos(turn)*length,sn=Math.sin(turn)*length
  for(const p of a.pts){
   const dx=p.x-x,dy=p.y-y
   p.x=constrain(x+cs*dx-sn*dy,0,z-1)
   p.y=constrain(y+sn*dx+cs*dy,0,L-1)
  }
  a.size*=D<2?.89:water?.65:.54
  a.ang+=turn
  return a
 }
 function pintar(g,scale){
  g.save();g.scale(scale,scale)
  let seed=29173
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  for(const c of marks){
   const foam=c.kind===2
   for(let n=0;n<(foam?7:1);n++){
    const x=(c.x+rand())*s,y=(c.y+rand())*s
    const i=4*(Math.floor(y)*z+Math.floor(x))
    if(foam&&data[i+1]<c.level)continue
    const a=c.target+(rand()-.5)*(foam?.85:.18)
    const reach=foam?rand()**2*s*1.6:0
    const lift=foam?.32:.09
    const channel=k=>Math.round(data[i+k]*(1-lift)+255*lift)
    g.fillStyle='rgb('+channel(0)+','+channel(1)+','+channel(2)+')'
    g.globalAlpha=foam?.32+rand()*.38:.24
    g.beginPath()
    g.ellipse(x+Math.cos(a)*reach,y+Math.sin(a)*reach,s*(foam?.08+rand()*.22:.45+rand()),s*(.04+rand()*.08),a,0,Math.PI*2)
    g.fill()
   }
  }
  g.restore()
 }
 return {orientar,pintar,done:false,stats:{water:sea?stats.water:0,foam:marks.length-(sea?stats.water:0),total:cells.length}}
}
