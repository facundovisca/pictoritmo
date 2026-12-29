// Grafito 1 · Secuencias
window.grafitoPictoritmo=(()=>{
// grafito.js
﻿'use strict'
function boceto(imagen,semilla=29173,intensidad=1,modo='01',analisis){
 const detalle=modo==='17',presion16=detalle||modo==='16',limpio=modo==='14'||presion16,volumen13=limpio||modo==='13',seguir=volumen13||modo==='12',medios=seguir||modo==='11'
 const selectivo=modo==='10'||medios
 const puntaFina=modo==='09'||selectivo
 if(puntaFina)modo='08'
 const azar=()=>((semilla=Math.imul(1664525,semilla)+1013904223>>>0)/4294967296)
 const limitar=(x,a=0,b=1)=>Math.min(b,Math.max(a,x))
 const escala=720/Math.max(imagen.naturalWidth,imagen.naturalHeight)
 const w=Math.max(1,Math.round(imagen.naturalWidth*escala)),h=Math.max(1,Math.round(imagen.naturalHeight*escala)),n=w*h
 const c=document.createElement('canvas');c.width=w;c.height=h
 const g=c.getContext('2d')
 g.fillStyle='white';g.fillRect(0,0,w,h);g.drawImage(imagen,0,0,w,h)
 const rgb=g.getImageData(0,0,w,h).data
 const luz=Float32Array.from({length:n},(_,i)=>.2126*rgb[i*4]+.7152*rgb[i*4+1]+.0722*rgb[i*4+2])
 const indice=(x,y)=>limitar(Math.floor(x),0,w-1)+w*limitar(Math.floor(y),0,h-1)
 function media(v,r){
  const s=new Float64Array((w+1)*(h+1)),p=w+1
  for(let y=0;y<h;y++){
   let fila=0
   for(let x=0;x<w;x++){
    fila+=v[y*w+x];s[(y+1)*p+x+1]=fila+s[y*p+x+1]
   }
  }
  return v.map((_,i)=>{
   const x=i%w,y=Math.floor(i/w),a=Math.max(0,x-r),b=Math.min(w,x+r+1),t=Math.max(0,y-r),u=Math.min(h,y+r+1)
   return (s[u*p+b]-s[t*p+b]-s[u*p+a]+s[t*p+a])/((b-a)*(u-t))
  })
 }
 function campo(v,r){
  const ang=new Float32Array(n),f=new Float32Array(n)
  for(let i=0;i<n;i++){
   const x=i%w,y=Math.floor(i/w)
   const dx=v[indice(x+r,y)]-v[indice(x-r,y)],dy=v[indice(x,y+r)]-v[indice(x,y-r)]
   ang[i]=Math.atan2(dx,-dy);f[i]=Math.hypot(dx,dy)
  }
  return {ang,f}
 }
 const fino=media(luz,1),plano=media(media(luz,4),4),masa=media(luz,24)
 const borde=campo(fino,2),forma=campo(plano,6),ritmo=media(borde.f,14)
 const muestra=[]
 for(let i=0;i<n;i+=9)muestra.push(luz[i])
 muestra.sort((a,b)=>a-b)
 const q=t=>muestra[Math.floor(t*muestra.length)]
 const blanco=q(.93),rango=Math.max(80,blanco-q(.04))
 const sombra=fino.map((v,i)=>limitar((blanco-v)/rango))
 const peso=ritmo.map((v,i)=>limitar((v+Math.abs(plano[i]-masa[i])*.48-1)/20))
 const etapas=['Búsqueda','Construcción','Tramas','Insistencia','Acentos']
 const trazos=[]
 const delta=(a,b)=>.5*Math.atan2(Math.sin(2*(a-b)),Math.cos(2*(a-b)))
 function linea(x,y,ang,largo,ancho,presion,etapa,guia,libertad){
  const puntos=[],pasos=Math.max(2,Math.ceil(largo/6)),paso=largo/pasos
  const curva=(azar()-.5)*.7/pasos
  for(const signo of [-1,1]){
   let u=x,v=y,a=ang
   const rama=[]
   for(let k=0;k<pasos;k++){
    const i=indice(u,v)
    if(guia&&guia.f[i]>5)a+=limitar(delta(guia.ang[i],a),-.34,.34)*.58
    a+=curva*signo+(azar()-.5)*libertad
    u+=signo*paso*Math.cos(a);v+=signo*paso*Math.sin(a)
    if(u<0||u>=w||v<0||v>=h)break
    const j=indice(u,v)
    if(etapa===2&&k>0&&sombra[j]<sombra[indice(x,y)]-.22)break
    if(etapa>=3&&k>0&&borde.f[j]<6)break
    rama.push([u+(azar()-.5)*.58,v+(azar()-.5)*.58])
   }
   if(signo<0)puntos.push(...rama.reverse(),[x,y])
   else puntos.push(...rama)
  }
  if(puntos.length>1)trazos.push({puntos,ancho,presion:limitar(presion*intensidad,0,.89),etapa})
 }
 // Los contornos se siguen desde máximos locales, sin cerrar las siluetas.
 function contornos(etapa,campo,umbral,densidad,largo,ancho,opacidad,desvio){
  for(let k=0;k<n*densidad;k++){
   const x=azar()*w,y=azar()*h,i=indice(x,y),a=campo.ang[i],f=campo.f[i]
   if(f<umbral||azar()>Math.min(1,Math.sqrt(f/100)))continue
   const dx=Math.sin(a)*2,dy=Math.cos(a)*2
   if(f<.88*Math.max(campo.f[indice(x+dx,y-dy)],campo.f[indice(x-dx,y+dy)]))continue
   const fuerza=limitar(f/100,.18,1)
   const d=(azar()-.5)*desvio
   linea(x+d*Math.sin(a),y-d*Math.cos(a),a+(azar()-.5)*.38,largo*(.28+.9*azar()),
    ancho*(.55+azar()),opacidad*(.4+.6*fuerza)*(.5+azar()),etapa,campo,.14)
  }
 }
 contornos(0,forma,12,.012,78,.52,.14,13)
 contornos(1,forma,9,.046,35,.54,.2,5)
 // Conservar el recorrido aleatorio del 01 para comparar con iguales contornos y papel.
 const inicioTramas=trazos.length
 for(let k=0;k<n*.24;k++){
  const x=azar()*w,y=azar()*h,i=indice(x,y),s=sombra[i]
  const valor=limitar(.65*s+.9*(masa[i]-fino[i])/rango)
  if(azar()>valor*(.003+.997*peso[i]))continue
  const eje=forma.ang[i],base=azar()<.3+.22*s?-.95:.78
  const ang=base+.47*delta(eje,base)*limitar(forma.f[i]/30)+(azar()-.5)*.52
  linea(x,y,ang,6+azar()*19,.29+azar()*.48,(.08+.33*valor)*(.5+azar()),2,null,.14)
 }
 const busqueda=modo==='06'||modo==='07'||modo==='08'
 if(modo==='02'||modo==='05'||busqueda){
  const continuar=semilla
  trazos.length=inicioTramas
  const volumen=campo(media(plano,9),9)
  const tono=i=>limitar(.78*sombra[i]+.82*(masa[i]-fino[i])/rango)
  const suave=t=>limitar(t)**2*(3-2*limitar(t))
  // Una familia por pasada. El gradiente orienta pequeños grupos de líneas.
  for(const cruzada of [false,true]){
   for(let k=0;k<n*.032;k++){
    const x=azar()*w,y=azar()*h,i=indice(x,y),v=tono(i)
    const direccion=.8+.56*delta(volumen.ang[i],.8)*limitar(volumen.f[i]/35)
    const a=direccion+(cruzada?1.28:0)+(azar()-.5)*.31
    const probabilidad=cruzada?suave((v-.44)/.4)*.69:suave((v-.04)/.72)
    if(azar()>probabilidad*peso[i])continue
    const separacion=3.7-2.15*v, largo=9+azar()*15, cantidad=3+Math.floor(azar()*4)
    for(let j=0;j<cantidad;j++){
     const d=(j-(cantidad-1)/2)*separacion,desfase=(azar()-.5)*largo*.6
     const u=x-d*Math.sin(a)+desfase*Math.cos(a),t=y+d*Math.cos(a)+desfase*Math.sin(a)
     if(u<0||u>=w||t<0||t>=h)continue
     const valor=tono(indice(u,t))
     if(valor<(cruzada ? .44 : .06)||Math.abs(valor-v)>.21)continue
     const antes=trazos.length
     linea(u,t,a+(azar()-.5)*.11,largo*(.63+.48*azar()),.32+azar()*.42,
      (.09+.31*valor)*(.68+azar()*.59),2,null,.075)
     if(trazos.length>antes)trazos[antes].cruzada=cruzada
    }
   }
  }
  semilla=continuar
 }
 contornos(3,borde,11,.14,13,.66,.4,2.8)
  contornos(4,borde,33,.19,6,.84,.68,1.5)
 // Acentos cortos en la zona oscura de las transiciones.
 for(let k=0;k<n*.34;k++){
  const x=azar()*w,y=azar()*h,i=indice(x,y)
  const acento=limitar((masa[i]-fino[i]-12)/62)*limitar(ritmo[i]/27)*sombra[i]
  if(azar()>acento)continue
  const a=borde.ang[i]+(azar()-.5)*1.1
  linea(x,y,a,2+azar()*4,.42+.55*azar(),.24+.42*acento,4,borde,.24)
 }
 if(modo==='05'||busqueda){
  // Conservar la luz del papel y concentrar las insistencias en cambios tonales.
  let usados=0
  for(const t of trazos){
   const [x,y]=t.puntos[t.puntos.length>>1],i=indice(x,y)
   const relieve=limitar((masa[i]-fino[i])/rango*2.8)
   const contraste=limitar(forma.f[i]/(rango*.42))
   const carga=limitar(.48*sombra[i]+.54*relieve+.35*contraste)
   if(t.etapa>=2&&azar()>.13+.94*carga)continue
   t.presion=limitar(t.presion*(t.etapa<2?1.12:.54+1.68*carga),0,.94)
   if(t.etapa===2)t.ancho*=.82
   trazos[usados++]=t
  }
  trazos.length=usados
  // Prolongar tangentes a mano alzada más allá del límite encontrado.
  for(let k=0;k<n*.004;k++){
   const x=azar()*w,y=azar()*h,i=indice(x,y)
   if(forma.f[i]<rango*.13||azar()>limitar(forma.f[i]/rango))continue
   linea(x,y,forma.ang[i]+(azar()-.5)*.68,55+azar()*143,.39+azar()*.34,
    .11+.2*azar(),0,null,.038)
  }
  // Haces de grafito sesgados con retornos cruzados sobre los planos oscuros.
  for(let k=0;k<n*.035;k++){
   const x=azar()*w,y=azar()*h,i=indice(x,y)
   const valor=limitar(.55*sombra[i]+1.8*(masa[i]-fino[i])/rango)
   if(valor<.19||azar()>valor*(.48+.52*valor)*peso[i])continue
   const a=forma.ang[i]+(azar()-.5)*.85+(azar()<.35?1.16:0)
   const largo=14+azar()*48
   for(let j=-1;j<=1;j++){
    const d=j*(1+azar()*2)
    linea(x+d*Math.sin(a),y-d*Math.cos(a),a+(azar()-.5)*.18,largo*(.55+azar()*.6),
     .38+azar()*.42,(.15+.36*azar())*valor,2,null,.08)
   }
  }
 }
 if(busqueda){
  // En la textura menuda importa el plano general más que cada borde.
  const grano=media(borde.f,8)
  let usados=0
  for(const t of trazos){
   const p=t.puntos,i=indice(...p[p.length>>1])
   const detalle=limitar((grano[i]-.28*forma.f[i])/rango*5)
   const apoyo=limitar((masa[i]-fino[i])/rango*3)
   const acento=t.etapa>=3?apoyo*limitar((sombra[i]-.48)*2.6):0
   if(t.etapa>=2 && azar()<(.12+.54*detalle*(1-.56*apoyo))*(1-acento))continue
   t.presion=limitar(t.presion*(t.etapa<2?1.18:1-.38*detalle+.62*acento))
   if(t.etapa===2)t.ancho*=.86
   trazos[usados++]=t
  }
  trazos.length=usados
  // Ensayar una curva y volver sobre ella con distinto radio y presión.
  const volumen=campo(media(plano,12),10)
  for(let k=0;k<n*.014;k++){
   const x=azar()*w,y=azar()*h,i=indice(x,y)
   const fuerza=limitar(volumen.f[i]/rango*2.5)
   if(fuerza<.19||azar()>fuerza*.42)continue
   const a=volumen.ang[i]+(azar()-.5)*.48,dx=Math.cos(a),dy=Math.sin(a)
   const radio=24+azar()*76,curva=(azar()-.5)*.65
   const veces=azar()<.32?3:1
   for(let j=0;j<veces;j++){
    const puntos=[],sesgo=(azar()-.5)*.22,offset=(azar()-.5)*10
    const largo=radio*(.64+azar()*.54)
    for(let u=-largo;u<=largo;u+=4){
     const v=offset+sesgo*u+curva*u*u/radio+(azar()-.5)*.6
     puntos.push([x+dx*u-dy*v,y+dy*u+dx*v])
    }
    const presion=(.08+.21*azar())*(.4+fuerza)*intensidad
    trazos.push({puntos,ancho:.34+.44*azar(),presion:limitar(presion),etapa:0})
   }
  }
 }
 const mapas=modo==='08'?mapas08(analisis,w,h,media,campo,limitar,rango):null
 if(modo==='07'||modo==='08'){

  // Diferenciar un plano sombreado de una multitud de pequeños bordes.
  const planoMayor=media(plano,10),volumen=campo(planoMayor,9)
  const tono=plano.map((v,i)=>limitar((blanco-v)/rango))
  const textura=ritmo.map((v,i)=>limitar((v-.3*forma.f[i])/rango*4))
  let usados=0
  for(const t of trazos){
   const i=indice(...t.puntos[t.puntos.length>>1])
   if(t.etapa===2&&azar()<.43+.39*textura[i])continue
   if(t.etapa===4&&masa[i]-fino[i]>.16*rango)t.presion=limitar(t.presion*1.18)
   trazos[usados++]=t
  }
  trazos.length=usados
  // Cada familia abre un pequeño abanico. La segunda cruza la primera
  // con más frecuencia en la sombra. Interrumpir al entrar en una luz.
  for(let k=0;k<n*.054;k++){
   const x=azar()*w,y=azar()*h,i=indice(x,y),v=tono[i]
   const modelado=limitar((volumen.f[i]+.4*forma.f[i])/rango*4)
   const actividad=limitar((forma.f[i]+ritmo[i]*.45)/rango*8)
   if(v<.12||azar()>Math.sqrt(v)*modelado*actividad*(1-.8*textura[i]))continue
   const giro=mapas?.relieve
   const ajuste=giro?.f[i]>4?delta(giro.ang[i],volumen.ang[i])*.52:0
   const base=volumen.ang[i]+ajuste+(azar()-.5)*1.14
   const largo=10+azar()*29,curva=(azar()-.5)*.55
   const familias=azar()<v*.76?2:1
   for(let f=0;f<familias;f++){
    const eje=base+f*(.91+azar()*.65),cantidad=2+Math.floor(azar()*4)
    for(let j=0;j<cantidad;j++){
     const a=eje+(azar()-.5)*.34,dx=Math.cos(a),dy=Math.sin(a)
     const d=(j-(cantidad-1)/2)*(1.4+azar()*2.7)
     const radio=largo*(.48+azar()*.72),puntos=[]
     for(const signo of [-1,1]){
      const rama=[]
      for(let u=signo<0?-3:0;Math.abs(u)<radio;u+=signo*3){
       const z=d+curva*u*u/radio+(azar()-.5)*.65
       const X=x+dx*u-dy*z,Y=y+dy*u+dx*z
       if(X<0||X>=w||Y<0||Y>=h||tono[indice(X,Y)]<Math.max(.10,v-.17))break
       rama.push([X,Y])
      }
      puntos.push(...(signo<0?rama.reverse():rama))
     }
     if(puntos.length>=4)trazos.push({puntos,ancho:.38+.46*azar(),
      presion:limitar((.12+.32*azar())*(.42+v)*intensidad),etapa:2,cruzada:!!f})
    }
   }
  }
 }
 if(modo==='08'){
  const {foco,rostro,rasgo}=mapas
  let total=0
  for(const t of trazos){
   const i=indice(...t.puntos[t.puntos.length>>1])
   const prioridad=limitar(foco[i]*.78+rostro[i]*.56+rasgo[i])
   if(t.etapa===2&&azar()>.26+.64*prioridad)continue
   if(t.etapa>=2)t.presion=limitar(t.presion*(.69+.43*prioridad+.55*rasgo[i]))
   if(t.etapa===2)t.ancho*=.85
   trazos[total++]=t
  }
  trazos.length=total
 }
 if(puntaFina){
  const papelOriginal=semilla
  if(seguir){
   // La propuesta aporta el centro y la longitud. El borde decide el recorrido.
   let usados=0
   for(const t of trazos){
    if(t.etapa===2||t.etapa===4){trazos[usados++]=t;continue}
    const p=t.puntos,[x,y]=p[p.length>>1],i=indice(x,y)
    const a=(t.etapa===3?borde:forma).ang[i]
    function apoyo(x,y,a,r,min){
     let mejor=null,valor=0
     for(let d=-r;d<=r;d++){
      const u=x-d*Math.sin(a),v=y+d*Math.cos(a)
      if(u<0||v<0||u>=w||v>=h)continue
      const j=indice(u,v),giro=delta(borde.ang[j],a),f=borde.f[j]
      if(f<min||Math.abs(giro)>.63)continue
      const peso=f/(1+.08*d*d+2*giro*giro)
      if(peso>valor){valor=peso;mejor={u,v,ang:a+giro,f}}
     }
     return mejor
    }
    const centro=apoyo(x,y,a,t.etapa===3?2:6,8)
    if(!centro)continue
    const puntos=[[centro.u,centro.v]]
    const pasos=Math.min(32,Math.ceil((p.length-1)*(t.etapa===0?1:1.4)))
    for(const signo of [-1,1]){
     let {u,v,ang}=centro
     for(let k=0;k<pasos;k++){
      const s=apoyo(u+signo*2*Math.cos(ang),v+signo*2*Math.sin(ang),ang,1,Math.max(6,centro.f*.22))
      if(!s)break
      u=s.u;v=s.v;ang=s.ang
      const pulso=.38*Math.sin(k*.64+signo*x+y)
      puntos[signo<0?'unshift':'push']([u-pulso*Math.sin(ang),v+pulso*Math.cos(ang)])
     }
    }
    if(puntos.length<3)continue
    t.puntos=puntos
    trazos[usados++]=t
   }
   trazos.length=usados
  }
  grafito09({trazos,w,h,azar,indice,mapas,plano,blanco,rango,limitar})
  if(selectivo)grafito10({trazos,azar,indice,mapas,plano,fino,masa,sombra,rango,limitar,media})
  if(volumen13)grafito13({trazos,w,h,azar,indice,plano,forma,fino,blanco,rango,limitar,media,intensidad,delta})
  else if(medios)grafito11({trazos,w,h,azar,indice,mapas,plano,forma,ritmo,blanco,rango,limitar,media,intensidad})
  if(limpio)return {w,h,limpio,valores:presion16?{imagen:detalle?imagen:null,w,h,indice,plano,fino,masa,blanco,rango,mapas,limitar}:null,trazos:sintesis14({borde,trazos,mapas,indice,media,plano,rango,w,h,azar,limitar}),etapas,azar}
  semilla=papelOriginal
 }
 return {w,h,trazos,etapas,azar}
}
function papel(canvas,obra){
 if(obra.limpio)return lienzo14(canvas,obra)
 const {w,h,azar}=obra
 canvas.width=w*2;canvas.height=h*2
 const g=canvas.getContext('2d'),hoja=g.createImageData(w*2,h*2)
 for(let i=0;i<hoja.data.length;i+=4){
  const v=246+(azar()+azar()-1)*10
  hoja.data.set([v+2,v+1,v-3,255],i)
 }
 g.putImageData(hoja,0,0)
 g.scale(2,2);g.strokeStyle='#242326';g.lineCap='round';g.lineJoin='round'
 return (t,hasta=Infinity,contexto=g)=>{
  const g=contexto
  const p=t.puntos
  for(let i=1;i<p.length&&hasta>i-1;i++){
   const carga=t.carga?t.carga[i-1]:.46+.54*Math.sin(Math.PI*(i-.5)/(p.length-1))
   g.globalAlpha=t.presion*carga;g.lineWidth=t.ancho*carga
   const f=Math.min(1,hasta-i+1),[x,y]=p[i-1]
   g.beginPath();g.moveTo(x,y)
   if(f===1)g.lineTo(...p[i])
   else g.lineTo(x+(p[i][0]-x)*f,y+(p[i][1]-y)*f)
   g.stroke()
  }
 }
}









;
// detector08.js
// Generado por preparar08.cjs desde impresionismo.js
﻿const detectorLocal=(()=>{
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
})();

;
// analisis08.js
'use strict'
async function analizar08(img){
 const masas=estudiarMasas(img)
 const caras=await detectorLocal.preview(img)
 return {masas,caras:caras.filter(f=>f.score>=.95)}
}

function mapas08({masas,caras},w,h,media,campo,limitar,rango){
 const rasgo=new Float32Array(w*h),rostro=new Float32Array(w*h)
 // Cada máscara sigue la inclinación y el tamaño de los rasgos observados.
 for(const cara of caras){
  const p=cara.points.map(([x,y])=>[x*w,y*h])
  const distancia=(a,b)=>Math.hypot(p[a][0]-p[b][0],p[a][1]-p[b][1])
  const unidad=distancia(36,45)
  if(unidad<14)continue
  function zona(mapa,a,b,rx,ry,peso){
   const cx=(p[a][0]+p[b][0])/2,cy=(p[a][1]+p[b][1])/2
   const ang=Math.atan2(p[b][1]-p[a][1],p[b][0]-p[a][0])
   const dx=Math.cos(ang),dy=Math.sin(ang),r=Math.max(rx,ry)
   for(let y=Math.max(0,Math.floor(cy-r));y<Math.min(h,cy+r);y++)
    for(let x=Math.max(0,Math.floor(cx-r));x<Math.min(w,cx+r);x++){
     const u=((x-cx)*dx+(y-cy)*dy)/rx,v=((y-cy)*dx-(x-cx)*dy)/ry
     mapa[x+y*w]=Math.max(mapa[x+y*w],peso*limitar(1-u*u-v*v)**2)
    }
  }
  zona(rostro,1,15,unidad*1.35,unidad*1.65,1)
  for(const [a,b,rx,ry,f] of [[36,39,.37,.22,1],[42,45,.37,.22,1],
    [17,21,.34,.16,.68],[22,26,.34,.16,.68],[31,35,.29,.19,.72],[48,54,.46,.24,.88]])
   zona(rasgo,a,b,rx*unidad,ry*unidad,f)
 }
 const foco=new Float32Array(w*h),planos=new Float32Array(w*h)
 for(const [nivel,peso] of [[8,.28],[24,.42],[64,.30]]){
  const {ids,width,height,palette}=masas.get(nivel)
  const valores=planos.map((_,i)=>palette[ids[Math.floor(i%w*width/w)+width*Math.floor(Math.floor(i/w)*height/h)]].value)
  const suave=media(valores,9)
  const contraste=media(campo(suave,10).f,14)
  for(let i=0;i<foco.length;i++){
   planos[i]+=peso*suave[i]
   foco[i]+=peso*limitar(contraste[i]*5/rango)
  }
 }
 return {foco,rostro,rasgo,relieve:campo(media(planos,6),8)}
}

;
// grafito09.js
'use strict'
function grafito09({trazos,w,h,azar,indice,mapas,plano,blanco,rango,limitar}){
 // Medir acumulación por dirección: dos líneas cruzadas conservan más
 // información de volumen que dos marcas casi coincidentes.
 const paso=5,columnas=Math.ceil(w/paso)
 const huella=new Float32Array(columnas*Math.ceil(h/paso)*6)
 let usados=0
 for(const t of trazos){
  const p=t.puntos,a=p[0],b=p.at(-1),medio=p[p.length>>1]
  const i=indice(...medio),rasgo=mapas.rasgo[i]
  const dx=b[0]-a[0],dy=b[1]-a[1],largo=Math.hypot(dx,dy)
  if(largo<.1)continue
  const ang=Math.atan2(dy,dx)
  const dir=(Math.round(ang*6/Math.PI)+6)%6
  const celda=([x,y])=>6*(Math.floor(limitar(y,0,h-1)/paso)*columnas+Math.floor(limitar(x,0,w-1)/paso))+dir
  const acento=t.etapa===4||rasgo>.42
  const trama=t.etapa===2
  if(t.etapa>=2){
   let carga=0
   for(const punto of p)carga+=huella[celda(punto)]
   const umbral=(acento?4.2:trama?.64:1.35)+mapas.foco[i]*.6+rasgo
   if(carga/p.length>umbral)continue
   for(const punto of p)huella[celda(punto)]+=t.presion*t.ancho
  }
  // Prolongar la dirección de la mano hasta encontrar un cambio de luz.
  if(trama&&largo>8){
   const tono=plano[i],curva=(azar()-.5)*.38
   for(const signo of [-1,1]){
    const [x,y]=signo<0?a:b
    const extra=Math.min(18,largo*(.18+azar()*.47))
    const rama=[]
    for(let d=3;d<=extra;d+=3){
     const v=curva*d*d/extra+(azar()-.5)*.4
     const X=x+(signo*dx*d-dy*v)/largo,Y=y+(signo*dy*d+dx*v)/largo
     if(X<0||Y<0||X>=w||Y>=h||huella[celda([X,Y])]>.85||
        plano[indice(X,Y)]>Math.min(blanco-.04*rango,tono+.13*rango))break
     rama.push([X,Y])
    }
    if(signo<0)p.unshift(...rama.reverse())
    else p.push(...rama)
   }
  }
  const pico=.28+.44*azar(),fase=azar()*Math.PI*2
  t.carga=new Float32Array(p.length-1)
  for(let j=0;j<t.carga.length;j++){
   const u=(j+.5)/t.carga.length
   const arco=u<pico?u/pico:(1-u)/(1-pico)
   const pulso=.93+.09*Math.sin(fase+u*9)+.18*(azar()-.5)
   t.carga[j]=(.28+.77*Math.sqrt(arco))*pulso
  }
  t.ancho*=acento ? .96 : trama ? .78 : .81
  t.presion=limitar(t.presion*(acento ? 1.22 : trama ? 1.24 : 1.32))
  trazos[usados++]=t
 }
 trazos.length=usados
}

;
// grafito10.js
'use strict'
function grafito10({trazos,azar,indice,mapas,plano,fino,masa,sombra,rango,limitar,media}){
 const {foco,rasgo,rostro}=mapas
 // Las reservas se deciden por planos amplios, no por el borde de cada raya.
 const amplio=media(plano,38)
 const interes=media(plano.map((v,i)=>limitar(
  Math.abs(amplio[i]-v)*2.4/rango+.52*foco[i]+.48*rostro[i]+rasgo[i]
 )),14)
 const salida=[]
 for(const t of trazos){
  const p=t.puntos,i=indice(...p[p.length>>1])
  const hondo=limitar((sombra[i]-.54)/.4)
  const contraste=limitar((.6*masa[i]+.4*amplio[i]-fino[i])/rango*3.6)
  const negro=hondo*limitar(contraste+.44*rasgo[i])
  const prioridad=limitar(interes[i]+.68*rasgo[i]+.45*negro)
  const estructura=t.etapa<2
  const reserva=limitar((.68-prioridad)/.54)
  if(!estructura&&azar()<reserva*(t.etapa===2?.92:.72))continue
  t.presion=limitar(t.presion*(estructura?1.06:1-.56*reserva+.85*negro))
  salida.push(t)
  // Volver sobre un fragmento del mismo gesto con la punta apenas desplazada.
  if(estructura||negro<.38||azar()>negro*.72)continue
  const a=p[0],b=p.at(-1),angulo=Math.atan2(b[1]-a[1],b[0]-a[0])
  const offset=(azar()<.5?-1:1)*(.42+azar()*.98)
  const inicio=Math.floor(azar()*.26*p.length)
  const fin=Math.max(inicio+2,Math.ceil(p.length*(.74+azar()*.26)))
  const puntos=p.slice(inicio,fin).map(([x,y],j)=>{
   const d=offset*(.6+j/p.length)+(azar()-.5)*.43
   return [x-d*Math.sin(angulo),y+d*Math.cos(angulo)]
  })
  salida.push({puntos,etapa:4,ancho:t.ancho*.92,presion:limitar(t.presion*1.16)})
 }
 trazos.length=0
 for(const t of salida)trazos.push(t)
}

;
// grafito11.js
'use strict'
function grafito11({trazos,w,h,azar,indice,mapas,plano,forma,ritmo,blanco,rango,limitar,media,intensidad}){
 // Promediar direcciones axiales sin cancelar dos rayas en sentidos opuestos.
 const componente=fn=>media(forma.ang.map((a,i)=>fn(2*a)*forma.f[i]),10)
 const cos=componente(Math.cos),sin=componente(Math.sin),fuerza=media(forma.f,10)
 const tono=plano.map(v=>limitar((blanco-v)/rango))
 const medio=v=>limitar((v-.09)/.24)*limitar((.87-v)/.28)
 // Evitar volver a sombrear lo que el 10 ya resolvió con acentos.
 const marcas=new Float32Array(w*h)
 for(const t of trazos)for(const p of t.puntos)marcas[indice(...p)]+=t.ancho*t.presion
 const carga=media(marcas,9)
 for(let k=0;k<w*h*.024;k++){
  const x=azar()*w,y=azar()*h,i=indice(x,y)
  const coherencia=Math.hypot(cos[i],sin[i])/(fuerza[i]+.001)
  const actividad=limitar(((fuerza[i]+ritmo[i]*.38)/rango-.028)*13)*
   limitar((ritmo[i]/rango-.009)*55)
  const espacio=1/(1+13*carga[i])
  const peso=medio(tono[i])*actividad*espacio*(1-.8*mapas.rasgo[i])
  if(azar()>=peso)continue
  const ang=.5*Math.atan2(sin[i],cos[i])+(azar()-.5)*(.86-.56*coherencia)
  const largo=10+azar()*18+coherencia*9
  const cantidad=2+Math.floor(3*azar()),paso=2.1+azar()*2
  const curvatura=(azar()-.5)*.32
  for(let j=0;j<cantidad;j++){
   const a=ang+(azar()-.5)*.17,dx=Math.cos(a),dy=Math.sin(a)
   const d=(j-(cantidad-1)*.5)*paso, puntos=[]
   for(const signo of [-1,1]){
    const rama=[],radio=largo*(.38+.67*azar())
    for(let u=signo<0?-3:0;Math.abs(u)<radio;u+=3*signo){
     const v=d+curvatura*u*u/largo+(azar()-.5)*.45
     const X=x+dx*u-dy*v,Y=y+dy*u+dx*v
     const m=indice(X,Y)
     if(X<0||Y<0||X>=w||Y>=h||medio(tono[m])<.08||Math.abs(tono[m]-tono[i])>.14)break
     rama.push([X,Y])
    }
    puntos.push(...(signo<0?rama.reverse():rama))
   }
   if(puntos.length<4)continue
   const presion=(.15+.28*azar())*(.65+.6*tono[i])*intensidad
   trazos.push({puntos,etapa:2,medio:true,ancho:.38+.34*azar(),presion:limitar(presion)})
  }
 }
}

;
// grafito13.js
﻿'use strict'
function grafito13({trazos,w,h,azar,indice,plano,forma,fino,blanco,rango,limitar,media,intensidad,delta}){
 // Conservar los acentos y dejar espacio para que el rayado defina el volumen.
 let usados=0
 for(const t of trazos){
  if(t.etapa===2)continue
  if(t.etapa!==4)t.presion*=t.etapa===3?.68:.48
  trazos[usados++]=t
 }
 trazos.length=usados
 const componente=fn=>media(forma.ang.map((a,i)=>fn(2*a)*forma.f[i]),9)
 const C=componente(Math.cos),S=componente(Math.sin)
 const eje=C.map((c,i)=>.5*Math.atan2(S[i],c))
 const fuerza=media(forma.f,9)
 const tono=plano.map((v,i)=>limitar((blanco-.65*v-.35*fino[i])/rango))
 const carga=new Float32Array(w*h)
 for(const cruzar of [false,true]){
  carga.fill(0)
  for(let k=0;k<w*h*.021;k++){
   const x=azar()*w,y=azar()*h,i=indice(x,y),v=tono[i]
   const peso=cruzar?limitar((v-.43)*2):limitar((v-.085)*1.65)
   if(azar()>peso||carga[i]>1)continue
   const confianza=Math.hypot(C[i],S[i])/(fuerza[i]+2)
   const giro=cruzar?1.18:0
   const base=.72+delta(eje[i],.72)*limitar(confianza*1.6)+giro+(azar()-.5)*.19
   const separacion=3.6-1.95*v, cantidad=4+Math.floor(azar()*4)
   for(let j=0;j<cantidad;j++){
    const d=(j-cantidad*.5+azar()*.32)*separacion
    const X=x-d*Math.sin(base),Y=y+d*Math.cos(base)
    const m=indice(X,Y)
    if(X<0||X>=w||Y<0||Y>=h||Math.abs(tono[m]-v)>.13||carga[m]>1)continue
    const puntos=[[X,Y]],sesgo=(azar()-.5)*.09
    for(const signo of [-1,1]){
     let u=X,b=Y,a=base+sesgo
     const largo=5+azar()*10
     for(let l=0;l<largo;l++){
      const z=indice(u,b)
      const confianza=Math.hypot(C[z],S[z])/(fuerza[z]+2)
      a+=limitar(delta(eje[z]+giro,a),-.32,.32)*.42*confianza+(azar()-.5)*.052
      u+=2*signo*Math.cos(a);b+=2*signo*Math.sin(a)
      const r=indice(u,b)
      if(u<0||u>=w||b<0||b>=h||tono[r]<(cruzar?.34:.08)||Math.abs(tono[r]-v)>.16||Math.abs(fino[r]-fino[m])>.24*rango||carga[r]>2)break
      puntos[signo<0?'unshift':'push']([u,b])
     }
    }
    if(puntos.length<5)continue
    for(const [u,b] of puntos)for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)carga[indice(u+dx,b+dy)]+=.32
    trazos.push({puntos,etapa:2,medio:true,ancho:.5+.42*azar()+.22*v,presion:limitar((.18+.65*v)*(.71+.52*azar())*intensidad)})
   }
  }
 }
}

;
// sintesis14.js
﻿'use strict'
function sintesis14({borde,trazos,mapas,indice,media,plano,rango,w,h,azar,limitar}){
 const amplio=media(plano,30)
 const interes=media(plano.map((v,i)=>limitar(.8*mapas.foco[i]+.55*mapas.rostro[i]+2.8*Math.abs(amplio[i]-v)/rango)),12)
 const paso=6,columnas=Math.ceil(w/paso)
 const marcas=new Uint8Array(columnas*Math.ceil(h/paso))
 const celda=([x,y])=>Math.floor(x/paso)+columnas*Math.floor(y/paso)
 const lineas=[]
 // Dar prioridad a gestos continuos antes de ocupar el mismo borde con fragmentos.
 trazos.sort((a,b)=>b.puntos.length-a.puntos.length)
 for(const t of trazos){
  const p=t.puntos,centro=p[p.length>>1],i=indice(...centro)
  const foco=limitar(interes[i]+mapas.rasgo[i])
  const oscuro=limitar((amplio[i]-plano[i])*4/rango)
  if(t.medio){
   if(foco+.45*oscuro<.67||azar()>.12+.46*oscuro+.18*foco)continue
  }else{
   const contraste=p.reduce((s,q)=>s+borde.f[indice(...q)],0)/(p.length*rango)
   if(contraste<.15-.08*mapas.rasgo[i])continue
   if(t.etapa===4&&azar()>.13*foco)continue
   if(p.length<6&&azar()>.25*foco)continue
   let ocupado=0
   for(const q of p)if(marcas[celda(q)])ocupado++
   if(ocupado>p.length*.46||azar()>.2+.72*foco)continue
   for(const q of p)marcas[celda(q)]=1
  }
  const peso=limitar(.44*foco+.36*oscuro+.2*t.presion)
  const puntos=p.filter((q,j)=>j%3===0||j===p.length-1)
  lineas.push({puntos,medio:t.medio,etapa:t.etapa,ancho:t.medio?.72:1,
   presion:t.medio?.16+.42*peso:.33+.66*peso})
 }
 return lineas
}

function lienzo14(canvas,{w,h}){
 canvas.width=w*2;canvas.height=h*2
 const g=canvas.getContext('2d')
 g.fillStyle='#fff';g.fillRect(0,0,canvas.width,canvas.height)
 g.scale(2,2);g.strokeStyle='#111';g.lineCap='round';g.lineJoin='round'
 // Una sola curva por gesto, sin depósitos en las uniones.
 return t=>{
  const p=t.puntos
  g.globalAlpha=t.presion;g.lineWidth=t.ancho
  g.beginPath();g.moveTo(...p[0])
  for(let j=1;j<p.length-1;j++){
   const [x,y]=p[j],[u,v]=p[j+1]
   g.quadraticCurveTo(x,y,(x+u)/2,(y+v)/2)
  }
  g.lineTo(...p.at(-1));g.stroke()
 }
}


;
// punta16.js
﻿'use strict'
// Leer los valores a lo largo del recorrido. La punta define el borde
// y el costado deja grafito preferentemente hacia el plano en sombra.
function punta16(obra,grano,lineas,sombras){
 const {w,h,indice,plano,fino,masa,blanco,rango,mapas,limitar}=obra.valores
 const W=w*2,H=h*2
 const valor=plano.map((v,i)=>limitar((blanco-.68*v-.32*fino[i])/rango))
 return (t,x,y,dx,dy,largo,paso,pulso,inclinacion)=>{
  const i=indice(x,y),nx=-2*dy/largo,ny=2*dx/largo
  const a=valor[indice(x+nx*3,y+ny*3)],b=valor[indice(x-nx*3,y-ny*3)]
  const oscuridad=valor[i],borde=Math.abs(a-b)
  const fondo=limitar((masa[i]-fino[i])/rango)
  const interes=limitar(.72*mapas.foco[i]+mapas.rasgo[i]+.32*mapas.rostro[i])
  const acento=limitar((Math.max(a,b,oscuridad)-.47)*2.1)*limitar(2.6*borde+2*fondo+.48*interes)
  const fuerza=pulso*t.presion*(t.medio?.45+oscuridad:.24+.48*oscuridad+1.32*acento)
  const radio=inclinacion*t.ancho*(.68+pulso*(.55+1.38*borde+.65*acento))
  const lado=(a-b)*3.6
  const ancho=(t.medio?5:3.2)+5*oscuridad
  const carga=paso*pulso*(t.medio?.047:.023)*(.28+.72*interes)
  const X=x*2-.5,Y=y*2-.5,r=Math.ceil(ancho+Math.abs(lado))
  for(let v=Math.max(0,Math.ceil(Y-r));v<=Math.min(H-1,Y+r);v++)
   for(let u=Math.max(0,Math.ceil(X-r));u<=Math.min(W-1,X+r);u++){
    const j=v*W+u,U=u-X,V=v-Y,d=U*U+V*V
    const contacto=grano[j]
    const punta=1-d/(radio*radio)
    if(punta>0){
     const peso=Math.max(0,1+contacto*Math.max(.28,2.3-1.52*fuerza))
     const capa=t.medio?sombras:lineas
     capa[j]+=1.34*paso*fuerza*peso*punta*punta/radio
    }
    const normal=U*nx+V*ny
    const costado=1-((normal-lado)**2+3*(d-normal*normal))/(ancho*ancho)
    if(costado<=0)continue
    const sombra=valor[(v>>1)*w+(u>>1)]
    const peso=limitar((sombra-.11)*1.4)*limitar(1.25-3*Math.abs(sombra-Math.max(a,b,oscuridad)))
    sombras[j]+=carga*costado*costado*peso*Math.max(0,1+contacto*1.65)
   }
 }
}


;
// detalle17.js
﻿'use strict'
// Punta afilada a resolución de salida. Buscar el lado oscuro de cada
// transición y seguirlo sólo mientras haya continuidad de dirección.
function detalle17(obra,grano,lineas,sombras,visitar){
 const {imagen,mapas,indice,rango,limitar,plano}=obra.valores
 const w=obra.w*2,h=obra.h*2,n=w*h
 const c=document.createElement('canvas');c.width=w;c.height=h
 const g=c.getContext('2d')
 g.fillStyle='white';g.fillRect(0,0,w,h);g.drawImage(imagen,0,0,w,h)
 const rgb=g.getImageData(0,0,w,h).data
 const luz=new Float32Array(n),peso=new Float32Array(n),ang=new Float32Array(n)
 const usado=new Uint8Array(n),semillas=[]
 for(let i=0;i<n;i++)luz[i]=.213*rgb[i*4]+.715*rgb[i*4+1]+.072*rgb[i*4+2]
 for(let y=3;y<h-3;y++)for(let x=3;x<w-3;x++){
  const i=y*w+x,j=indice(x/2,y/2)
  const realce=(plano[j]-luz[i])/rango
  // El papel sigue visible en pequeñas luces rodeadas de grafito.
  const reserva=limitar((-realce-.08)*3.6)
  if(!visitar){lineas[i]*=1-.94*reserva;sombras[i]*=1-.96*reserva}
  const dx=luz[i+2]-luz[i-2],dy=luz[i+2*w]-luz[i-2*w]
  const f=Math.hypot(dx,dy)/rango
  if(f<.045)continue
  const foco=limitar(.55*mapas.foco[j]+mapas.rasgo[j]+.25*mapas.rostro[j])
  const valor=f*(.42+.8*foco)+.5*realce
  if(valor<.055)continue
  peso[i]=valor;ang[i]=Math.atan2(dx,-dy)
  if(valor>.2-.105*foco&&realce>.015)semillas.push(i)
 }
 semillas.sort((a,b)=>peso[b]-peso[a])
 let total=0
 for(const i of semillas){
  if(usado[i])continue
  const puntos=[i]
  for(const signo of [-1,1]){
   let a=ang[i],x=i%w,y=Math.floor(i/w)
   for(let k=0;k<28;k++){
    const u=Math.cos(a),v=Math.sin(a)
    let mejor=0,m=0,giro=0
    for(let d=-1;d<=1;d++){
     const X=Math.round(x+signo*u*1.65-d*v),Y=Math.round(y+signo*v*1.65+d*u)
     if(X<2||Y<2||X>=w-2||Y>=h-2)continue
     const j=Y*w+X
     if(usado[j]||peso[j]<Math.max(.057,peso[i]*.19))continue
     const da=Math.atan2(Math.sin(ang[j]-a),Math.cos(ang[j]-a))
     if(Math.abs(da)>.73)continue
     const f=peso[j]/(1+.35*d*d+da*da)
     if(f>mejor){mejor=f;m=j;giro=da}
    }
    if(!m)break
    x=m%w;y=Math.floor(m/w);a+=.62*giro
    puntos[signo<0?'unshift':'push'](m)
   }
  }
  const j=indice((i%w)/2,Math.floor(i/w)/2)
  const rasgo=mapas.rasgo[j]
  const minimo=rasgo>.28&&peso[i]>.48?5:9
  if(puntos.length<minimo)continue
  const primero=puntos[0],ultimo=puntos.at(-1)
  const distancia=Math.hypot(primero%w-ultimo%w,Math.floor(primero/w)-Math.floor(ultimo/w))
  if(distancia<1.25*(puntos.length-1))continue
  const intensidad=.38+.62*limitar((puntos.length-8)/16+rasgo)
  total++
  if(visitar)visitar(puntos,peso,intensidad,rasgo)
  for(let k=0;k<puntos.length;k++){
   const m=puntos[k],x=m%w,y=Math.floor(m/w)
   for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++)usado[m+b*w+a]=1
   if(visitar)continue
   const pulso=.28+.72*Math.sin(Math.PI*(k+.5)/puntos.length)
   const carga=limitar(peso[m]*1.8),r=.72+pulso*(.34+1.42*carga*carga)
   const anterior=puntos[k-1]||m
   for(const f of [0,.5]){
    const X=x+(anterior%w-x)*f,Y=y+(Math.floor(anterior/w)-y)*f
    for(let b=Math.ceil(Y-r);b<=Y+r;b++)for(let a=Math.ceil(X-r);a<=X+r;a++){
     const j=b*w+a,d=1-((a-X)**2+(b-Y)**2)/(r*r)
     if(d>0&&luz[j]<luz[m]+.16*rango)
      lineas[j]+=d*pulso*intensidad*(.21+1.55*carga)*Math.max(.3,1+grano[j]*.74)
    }
   }
  }
 }
 return total
}



;
// material15.js
﻿'use strict'
function material15(canvas,obra,referencia=false){
 const g=canvas.getContext('2d'),w=canvas.width,h=canvas.height,n=w*h
 let seed=473192
 const azar=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const grano=new Float32Array(n),tono=new Float32Array(n)
 // Relieve fijo de la hoja, independiente de la semilla del dibujo.
 function fibra(dx,dy,peso,luz){
  const cols=Math.ceil(w/dx)+1
  const red=Float32Array.from({length:cols*(Math.ceil(h/dy)+1)},()=>azar()-.5)
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const i=y*w+x,j=Math.floor(y/dy)*cols+Math.floor(x/dx),u=x%dx/dx,v=y%dy/dy
   const a=red[j]*(1-u)+red[j+1]*u,b=red[j+cols]*(1-u)+red[j+cols+1]*u
   grano[i]+=peso*(a*(1-v)+b*v)
   tono[i]+=luz*(a-b)
  }
 }
 fibra(1,1,.68,9);fibra(3,2,.72,8);fibra(13,4,.35,4);fibra(47,39,.12,3)
 const lineas=new Float32Array(n),sombras=new Float32Array(n)
 const punta=obra.valores&&punta16(obra,grano,lineas,sombras)
 for(const t of obra.trazos){
  const p=t.puntos,masa=t.medio?sombras:lineas
  const fase=azar()*6.28,pico=.32+.36*azar(),inclinacion=.85+.55*azar()
  for(let j=1;j<p.length;j++){
   const [x,y]=p[j-1],dx=p[j][0]-x,dy=p[j][1]-y
   const largo=2*Math.hypot(dx,dy),pasos=Math.ceil(largo)
   for(let k=0;k<pasos;k++){
    const f=(k+.5)/pasos,s=(j-1+f)/(p.length-1)
    const pulso=.22+.93*Math.sqrt(s<pico?s/pico:(1-s)/(1-pico))
    if(punta){
     punta(t,x+dx*f,y+dy*f,dx,dy,largo,largo/pasos,pulso*(1+.13*Math.sin(fase+11*s)),inclinacion)
     continue
    }
    const fuerza=t.presion*pulso*(1+.13*Math.sin(fase+11*s))
    const r=t.ancho*inclinacion*(.83+1.65*fuerza)
    const X=2*(x+dx*f)-.5,Y=2*(y+dy*f)-.5
    for(let b=Math.max(0,Math.ceil(Y-r));b<=Math.min(h-1,Y+r);b++)
     for(let a=Math.max(0,Math.ceil(X-r));a<=Math.min(w-1,X+r);a++){
      const d=1-((a-X)**2+(b-Y)**2)/(r*r)
      if(d<=0)continue
      const i=b*w+a
      // Con poca presión la punta roza las crestas. Al apretar alcanza los valles.
      const contacto=Math.max(0,1+grano[i]*(2.55-1.75*fuerza))
      masa[i]+=1.18*fuerza*contacto*d*d*largo/(pasos*r)
     }
   }
  }
 }
 if(obra.valores?.imagen)canvas.dataset.detalles=detalle17(obra,grano,lineas,sombras)
 const salida=g.createImageData(w,h),out=salida.data
 const controles=['medios','hoja','mina'].map(id=>q('#'+id))
 let limpio
 function pintar(){
  const [s,p,m]=referencia?[1,1,1]:controles.map(c=>{
   q('output[for='+c.id+']').value=c.value+' %'
   return c.valueAsNumber/100
  })
  if(m<1){
   const trazar=lienzo14(canvas,obra)
   if(s===1){for(const t of obra.trazos)trazar(t)}
   else for(const t of obra.trazos)if(!t.medio)trazar(t)
   if(s&&s!==1)for(const t of obra.trazos)if(t.medio)trazar({...t,presion:Math.min(1,t.presion*s)})
   if(!p&&!m)return
   limpio=g.getImageData(0,0,w,h).data
  }
  for(let i=0;i<n;i++){
   const deposito=punta?1.65*Math.log1p(lineas[i]/1.65)+s*.52*Math.log1p(sombras[i]/.52):lineas[i]+s*sombras[i]
   const grafito=15+240*Math.exp(-deposito)
   const v=m===1?grafito:m*grafito+(1-m)*limpio[4*i]
   const papel=p*v/255
   out[4*i]=v+papel*(tono[i]-9)
   out[4*i+1]=v+papel*(tono[i]-10)
   out[4*i+2]=v+papel*(tono[i]-14)
   out[4*i+3]=255
  }
  g.putImageData(salida,0,0)
 }
 if(!referencia)for(const c of controles)c.oninput=pintar
 pintar()
}





;
// lapiz.js
﻿'use strict'
// Coordenadas en píxeles de salida. La dosis se integra por distancia recorrida.
function lapiz(canvas){
 const w=canvas.width,h=canvas.height,n=w*h,ctx=canvas.getContext('2d',{willReadFrequently:true})
 const imagen=ctx.createImageData(w,h),rgb=imagen.data
 const campo=()=>new Float32Array(n)
 const relieve=campo(),suelto=campo(),fijo=campo()
 let seed=16237
 const azar=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 for(let i=0;i<n;i++)relieve[i]=(azar()-.5)*.71
 for(const [paso,peso] of [[2,.94],[5,.52],[22,.2],[93,.1]]){
  const cols=Math.ceil(w/paso)+1
  const red=Float32Array.from({length:cols*(Math.ceil(h/paso)+1)},()=>azar()-.5)
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const i=Math.floor(y/paso)*cols+Math.floor(x/paso),u=x%paso/paso,v=y%paso/paso
   relieve[y*w+x]+=peso*((1-v)*((1-u)*red[i]+u*red[i+1])+v*((1-u)*red[i+cols]+u*red[i+cols+1]))
  }
 }
 for(let k=0;k<n/75;k++){
  const x=azar()*w,y=azar()*h,a=azar()*Math.PI,l=5+azar()*23,f=azar()-.5
  for(let j=0;j<l;j++){
   const X=Math.floor(x+j*Math.cos(a)),Y=Math.floor(y+j*Math.sin(a))
   if(X>=0&&Y>=0&&X<w&&Y<h)relieve[Y*w+X]+=f*Math.sin(j*Math.PI/l)
  }
 }
 let izq=0,arr=0,der=w,ab=h
 function limpiar(){
  fijo.fill(0);suelto.fill(0);izq=arr=0;der=w;ab=h
 }
 function mostrar(){
  if(der<=izq||ab<=arr)return
  for(let y=arr;y<ab;y++)for(let x=izq;x<der;x++){
   const i=y*w+x,k=i*4,t=Math.exp(-1.6*(suelto[i]+fijo[i]))
   const v=21+226*t+relieve[i]*(3+9*t)
   rgb[k]=v+t;rgb[k+1]=v;rgb[k+2]=v-4*t;rgb[k+3]=255
  }
  ctx.putImageData(imagen,0,0,izq,arr,der-izq,ab-arr)
  izq=w;arr=h;der=ab=0
 }
 function tramo(s,A,B){
  const dx=B.x-A.x,dy=B.y-A.y,L=Math.hypot(dx,dy),pasos=Math.max(1,Math.ceil(L/.8))
  const blando=s.b,ca=Math.cos(s.a),sa=Math.sin(s.a)
  for(let j=0;j<pasos;j++){
   const f=(j+.5)/pasos,x=A.x+dx*f,y=A.y+dy*f
   const p=Math.min(1,(A.p+(B.p-A.p)*f)*s.p)
   if(p<=0)continue
   const inclinacion=s.t*s.t
   const r=.78+2.55*s.desgaste+(.64+1.08*blando)*p
   const rx=s.goma?17:r+inclinacion*(12+7*p),ry=s.goma?12:r+inclinacion*2
   const X=Math.abs(ca)*rx+Math.abs(sa)*ry,Y=Math.abs(sa)*rx+Math.abs(ca)*ry
   const x0=Math.max(0,Math.floor(x-X)),x1=Math.min(w,Math.ceil(x+X)+1)
   const y0=Math.max(0,Math.floor(y-Y)),y1=Math.min(h,Math.ceil(y+Y)+1)
   izq=Math.min(izq,x0);der=Math.max(der,x1);arr=Math.min(arr,y0);ab=Math.max(ab,y1)
   const avance=L?Math.hypot((dx*ca+dy*sa)/rx,(dy*ca-dx*sa)/ry)/pasos:1
   for(let v=y0;v<y1;v++)for(let u=x0;u<x1;u++){
    const a=((u-x)*ca+(v-y)*sa)/rx,b=((v-y)*ca-(u-x)*sa)/ry
    const contacto=1-a*a-b*b
    if(contacto<=0)continue
    const i=v*w+u,dosis=avance*p*contacto
    if(s.goma){
     suelto[i]*=Math.exp(-3.8*dosis);fijo[i]*=Math.exp(-.48*dosis)
    }else{
     const apoyo=Math.max(0,.69+relieve[i]*(s.suave?.52:s.plano?1.14-.66*p:2.3-1.75*p)+.38*p)
     const carga=dosis*apoyo*(.37+1.48*blando)*(1-.59*inclinacion)*(.91+.16*a)
     const adherencia=.19+.38*p+.19*(1-blando)
     fijo[i]+=carga*adherencia/(1+fijo[i])
     suelto[i]+=carga*(1-adherencia)/(1+suelto[i])
    }
   }
   if(!s.goma)s.desgaste=Math.min(1,s.desgaste+L/pasos*p*(.18+blando)/5200)
  }
 }
 return {limpiar,mostrar,tramo}
}




;
// planos19.js
﻿'use strict'
// Pasadas de costado sobre planos tonales, independientes del contorno.
function planos19(obra){
 const {w,h,mapas,indice,plano,fino,rango,blanco,limitar}=obra.valores
 const v=fino.map((f,i)=>limitar((blanco-.58*f-.42*plano[i])/rango))
 const {ang,f}=mapas.relieve
 const trazos=[]
 let seed=973
 const azar=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const giro=(a,b)=>.5*Math.atan2(Math.sin(2*(a-b)),Math.cos(2*(a-b)))
 for(let k=0;k<w*h/17;k++){
  const x=azar()*w,y=azar()*h,i=indice(x,y)
  const interes=limitar(1.55*mapas.foco[i]+mapas.rostro[i])
  if(interes<.16||v[i]<.08||azar()>interes)continue
  const a=.82+giro(ang[i],.82)*limitar(f[i]*7/rango)+(azar()-.5)*.17
  const angulo=a+Math.PI/2
  const largo=4+Math.floor(azar()*9)
  const puntos=[]
  for(const signo of [-1,1]){
   let u=x,b=y,d=a
   const rama=[]
   for(let j=signo<0?1:0;j<=largo;j++){
    if(j){u+=signo*2*Math.cos(d);b+=signo*2*Math.sin(d)}
    if(u<0||u>=w||b<0||b>=h)break
    const z=indice(u,b)
    if(Math.abs(v[z]-v[i])>.15||v[z]<.065)break
    d+=limitar(giro(ang[z],d),-.15,.15)*limitar(f[z]*6/rango)
    const p=(1-(j/largo)**2)*(.014+.253*v[z]**1.55)*limitar(1.8*mapas.foco[z]+mapas.rostro[z])*(1-.45*mapas.rasgo[z])
    rama.push({x:2*u,y:2*b,p})
   }
   puntos.push(...(signo<0?rama.reverse():rama))
  }
  if(puntos.length>=5)trazos.push({puntos,angulo})
 }
 return trazos
}


;
// planos20.js
﻿'use strict'
function planos20(obra,seleccion=null){
 const {w,h,mapas,indice,plano,fino,masa,rango,blanco,limitar}=obra.valores
 const tono=fino.map((v,i)=>limitar((blanco-.82*v-.18*plano[i])/rango))
 const planos=[]
 let semilla=318
 const azar=()=>((semilla=Math.imul(1664525,semilla)+1013904223>>>0)/4294967296)
 // El contraste local organiza el rayado. El valor decide la carga aun en sombras lisas.
 const giro=(a,b)=>.5*Math.atan2(Math.sin(2*(a-b)),Math.cos(2*(a-b)))
 for(let y=0;y<h;y+=2.4)for(let x=0;x<w;x+=2.4){
  const X=x+2.4*azar(),Y=y+2.4*azar(),i=indice(X,Y)
  if(seleccion?!seleccion(i):tono[i]<.045)continue
  const dx=plano[indice(X+4,Y)]-plano[indice(X-4,Y)]
  const dy=plano[indice(X,Y+4)]-plano[indice(X,Y-4)]
  const eje=.78+(azar()-.5)*.34+(azar()<.24?1.23:0)
  const a=eje+giro(Math.atan2(dx,-dy),eje)*limitar(Math.hypot(dx,dy)*6/rango)
  const puntos=[],l=4+Math.floor(3*azar()),fuerza=.83+.34*azar()
  for(let j=-l;j<=l;j++){
   const u=X+j*1.55*Math.cos(a),v=Y+j*1.55*Math.sin(a)
   const k=indice(u,v),osc=tono[k]
   const interes=limitar(mapas.foco[k]+mapas.rostro[k]+.85*osc**3)
   const contraste=limitar((masa[k]-fino[k])/rango*2)
   const p=fuerza*(1-(j/l)**2)*(.27+.73*interes)*(.061*osc+.202*osc**3+.039*contraste)
   puntos.push({x:u*2,y:v*2,p})
  }
  planos.push({puntos,angulo:a+Math.PI/2})
 }
 return planos
}



;
// estuche22.js
﻿'use strict'
// Una mina por recorrido. El valor amplio separa una masa oscura de
// un borde fino de igual intensidad rodeado de luz.
function estuche22({indice,mapas,masa,plano,fino,blanco,rango,limitar}){
 const grados=['H','HB','B','2B','3B','4B','5B','6B']
 const blandura=[.04,.22,.36,.5,.63,.76,.88,1]
 const usos=grados.map(()=>0)
 function elegir(puntos,t,sombra){
  let total=0,tono=0,amplio=0,acento=0,rasgo=0,entorno=0
  for(const p of puntos){
   const i=indice(p.x/2,p.y/2),peso=.01+p.p
   total+=peso
   rasgo+=peso*mapas.rasgo[i]
   entorno+=peso*limitar((blanco-masa[i])/rango)
   tono+=peso*limitar((blanco-fino[i])/rango)
   amplio+=peso*limitar((blanco-.65*plano[i]-.35*masa[i])/rango)
   acento+=peso*limitar((plano[i]-fino[i])*4/rango)
  }
  tono/=total;amplio/=total;acento/=total
  let grado
  if(sombra){
   const v=(.47*amplio+.19*tono+.34*entorno/total)*(1-.52*rasgo/total)
   grado=v<.21?1:v<.37?2:v<.62?3:v<.8?4:v<.93?5:v<.99?6:7
  }else{
   const v=.72*tono+.28*acento
   grado=v<.16?0:v<.34?1:v<.54?2:3
   // Una sombra estrecha entre planos claros admite una punta blanda afilada.
   if(tono>.66&&acento>.62)grado=tono>.88?5:4
   else if(t===.04&&grado>1&&acento<.19)grado--
  }
  usos[grado]++
  return blandura[grado]
 }
 return {elegir,resumen:()=>grados.map((g,i)=>g+' '+usos[i]).join(' · ')}
}


;
// retrato18.js
﻿'use strict'
function retrato18(c,obra,referencia=false){
 const anatomia=c.dataset.lapiz==="21"
 const tonal=c.dataset.lapiz==="23",comparacion=tonal||c.dataset.referencia==="22"
 const automatico=tonal||c.dataset.lapiz==="22"
 const continuo=automatico||anatomia||c.dataset.lapiz==="20",volumen=continuo||c.dataset.lapiz==="19"
 const planos=continuo?planos20(obra):volumen?planos19(obra):[]
 const motor=lapiz(c),{indice,plano,fino,masa,mapas,limitar,rango,blanco}=obra.valores
 const finos=[]
 c.dataset.detalles=detalle17(obra,null,null,null,(puntos,peso,intensidad,rasgo)=>{
  finos.push(puntos.map((i,k)=>{
   const x=i%c.width,y=Math.floor(i/c.width),j=indice(x/2,y/2)
   const pulso=Math.sin(Math.PI*(k+.5)/puntos.length)**.65
   const apoyo=limitar((masa[j]-fino[j])/rango*3+rasgo+.22)
   return {x,y,p:pulso*intensidad*(.13+.89*apoyo)*limitar(2*peso[i])}
  }))
 })
 const base=obra.trazos.map(t=>{
  const p=t.puntos,a=p[0],b=p.at(-1)
  const ang=Math.atan2(b[1]-a[1],b[0]-a[0])+Math.PI/2
  const puntos=p.map(([x,y],k)=>{
   const i=indice(x,y),v=limitar((blanco-fino[i])/rango)
   const acento=limitar(3*(masa[i]-fino[i])/rango+mapas.rasgo[i])
   const pulso=.18+.95*Math.max(0,Math.sin(Math.PI*(k/(p.length-1))))**.6
   const fuerza=t.medio?.09+.55*v:.26+.64*v+.55*acento
   return {x:x*2,y:y*2,p:t.presion*pulso*fuerza,s:pulso*limitar((blanco-plano[i])/rango)}
  })
  if(continuo)for(const v of puntos)v.p*=t.medio?.48:.56
  return {puntos,ang,medio:t.medio}
 })
 if(volumen)c.dataset.planos=planos.length
 const m=q('#medios'),p=q('#presion'),grado=q('#grado')
 function pintar(){
  motor.limpiar()
  const estuche=automatico&&(referencia||grado.value==="auto")?estuche22(obra.valores):null
  const mina={b:referencia?.5:+grado.value,p:referencia?.78:p.value/100,plano:volumen}
  function trazar(puntos,t,desgaste,a,sombra=false){
   if(anatomia&&!sombra)return linea21(puntos,mina,motor,obra.valores,t===.04)
   const s={...mina,t,desgaste,a,suave:continuo&&sombra}
   if(estuche)s.b=estuche.elegir(puntos,t,sombra)
   if(sombra&&!referencia)s.p*=m.value/100
   for(let j=1;j<puntos.length;j++)motor.tramo(s,puntos[j-1],puntos[j])
  }
  if(tonal)construir23(obra,c,motor,planos,trazar,m.value/100*p.value/78)
  else for(const {puntos,angulo} of planos)trazar(puntos,continuo?.55:.62,.2,angulo,true)
  if(comparacion){motor.mostrar();c.masas=c.getContext("2d").getImageData(0,0,c.width,c.height)}
  for(const {puntos,ang,medio} of base){

   if(medio)trazar(puntos,volumen?.28:.55,.28,ang,true)
   else{
    if(!continuo)trazar(puntos.map(v=>({...v,p:v.s*(volumen?.035:.19)})),.7,.3,ang,true)
    trazar(puntos,.17,volumen?.025:.1,ang)
   }
  }
  for(const puntos of finos)trazar(puntos,.04,0,1.22)
  motor.mostrar()
  if(comparacion){c.final=c.getContext("2d").getImageData(0,0,c.width,c.height);vista23(c)}
  if(automatico&&!referencia)q("#usos").textContent=estuche?"Pasadas por mina · "+estuche.resumen():"Mina única · "+grado.selectedOptions[0].textContent
  if(!referencia)for(const e of [p,m])q('output[for='+e.id+']').value=e.value+' %'
 }
 if(!referencia)for(const e of [m,p,grado])e.oninput=pintar
 pintar()
}








;
// estructura22.js
﻿'use strict'
// Campo de diagnóstico. Ningún valor vuelve al lápiz.
function estructura22({w,h,plano,fino,masa,blanco,rango},papel){
 const n=w*h,F=()=>new Float32Array(n),sat=x=>Math.max(0,Math.min(1,x))
 const paso=(x,a,b)=>{const v=sat((x-a)/(b-a));return v*v*(3-2*v)}
 const id=(x,y)=>Math.max(0,Math.min(w-1,Math.round(x)))+w*Math.max(0,Math.min(h-1,Math.round(y)))
 function media(v,r){
  const z=w+1,s=new Float64Array(z*(h+1)),out=F()
  for(let y=0;y<h;y++){
   let a=0
   for(let x=0;x<w;x++){a+=v[x+y*w];s[x+1+z*(y+1)]=a+s[x+1+z*y]}
  }
  for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){
   const a=Math.max(0,x-r),b=Math.min(w,x+r+1),c=Math.max(0,y-r),d=Math.min(h,y+r+1)
   out[i]=(s[b+d*z]-s[a+d*z]-s[b+c*z]+s[a+c*z])/((b-a)*(d-c))
  }
  return out
 }
 const normal=v=>v.map(l=>(blanco-l)/rango)
 const p=normal(plano),f=normal(fino),m=normal(masa),medio=media(p,9)
 // Tensor local. El signo del gradiente se conserva aparte para evaluar la progresión.
 function nivel(v,r){
  const x=F(),y=F(),a=F(),b=F(),g=F()
  for(let i=0;i<n;i++){
   const u=i%w,t=(i/w)|0
   x[i]=v[id(u+r,t)]-v[id(u-r,t)]
   y[i]=v[id(u,t+r)]-v[id(u,t-r)]
   g[i]=Math.hypot(x[i],y[i])
   a[i]=(x[i]*x[i]-y[i]*y[i])/(g[i]+.0001);b[i]=2*x[i]*y[i]/(g[i]+.0001)
  }
  const A=media(a,r),B=media(b,r),G=media(g,r)
  const ang=F(),coh=F()
  for(let i=0;i<n;i++){
   ang[i]=.5*Math.atan2(B[i],A[i])
   if(x[i]*Math.cos(ang[i])+y[i]*Math.sin(ang[i])<0)ang[i]+=Math.PI
   coh[i]=sat(Math.hypot(A[i],B[i])/(G[i]+.001))
  }
  return {ang,coh,g}
 }
 const local=nivel(p,4),zona=nivel(medio,11),global=nivel(m,22)
 const borde=F(),familia=F(),angulo=F(),relevancia=F(),giro=F(),propuesta=F(),funcion=new Uint8Array(n)
 const luz=F(),sombra=F(),firme=F()
 for(let i=0;i<n;i++){
  const acuerdo=Math.abs(Math.cos(local.ang[i]-zona.ang[i]))
  borde[i]=paso(local.g[i],.055,.21)*local.coh[i]*acuerdo*paso(zona.g[i],.05,.16)
  const x=i%w,y=(i/w)|0
  const dx=f[id(x+2,y)]-f[id(x-2,y)],dy=f[id(x,y+2)]-f[id(x,y-2)]
  const normal=Math.abs(dx*Math.cos(local.ang[i])+dy*Math.sin(local.ang[i]))
  firme[i]=borde[i]*paso(normal,.055,.18)*paso(normal/(local.g[i]+.001),.55,.99)
  familia[i]=Math.round(sat(.55*p[i]+.3*medio[i]+.15*m[i])*6)/6
  const a=zona.ang[i],d=global.ang[i]-a,e=local.ang[i]-a
  angulo[i]=a+Math.PI/2+.5*Math.atan2(.35*Math.sin(2*d)+.45*Math.sin(2*e),1+.35*Math.cos(2*d)+.45*Math.cos(2*e))
  luz[i]=paso(.82*f[i]+.18*p[i],.045,.16)
  sombra[i]=1-paso(.82*f[i]+.18*p[i],.60,.80)
 }
 // Vincular un plano a límites persistentes en varias direcciones, no a un único borde difuso.
 const apoyo=media(borde,5),carga=media(papel,5),contexto=media(firme,42),proximo=media(firme,19)
 const anclaje=F(),continuidad=F(),deficit=F()
 for(let i=0;i<n;i++){
  if(borde[i]>.42)funcion[i]=1
  if(zona.g[i]<.012||zona.coh[i]<.28)continue
  const x=i%w,y=(i/w)|0,u=Math.sin(angulo[i]),v=-Math.cos(angulo[i])
  const k=(a,b=0)=>id(x+a*u-b*v,y+a*v+b*u)
  const iz=k(0,-14),de=k(0,14)
  const par=Math.cos(zona.ang[iz]-zona.ang[i])*Math.cos(zona.ang[de]-zona.ang[i])
  const cont=paso(par,.22,.95)*Math.sqrt(zona.coh[iz]*zona.coh[de])
  continuidad[i]=cont
  const curv=Math.sin(zona.ang[de]-zona.ang[iz])
  giro[i]=curv*cont
  const acuerdo=paso(Math.cos(zona.ang[i]-global.ang[i]),.15,.93)
  const cerca=paso(Math.cos(zona.ang[i]-local.ang[i]),.15,.95)
  const escala=zona.coh[i]*(.55*acuerdo*global.coh[i]+.45*cerca*local.coh[i])
  const a=k(-18),b=k(-6),d=k(6),e=k(18),span=p[e]-p[a]
  if(span<.022)continue
  const segmentos=[(p[b]-p[a])*.5,p[i]-p[b],p[d]-p[i],(p[e]-p[d])*.5]
  const regular=paso(6*Math.min(...segmentos)/span,-.08,.58)
  const pasoFamilia=Math.abs(familia[e]-familia[a])
  const forma=paso(span,.022,.14)*(1-paso(span,.42,.7))*(1-paso(pasoFamilia,.33,.66))
  const textura=1-paso(Math.abs(f[i]-p[i]),.025,.12)
  let primero=0,segundo=0
  for(const [l,t] of [[1,0],[-1,0],[0,1],[0,-1]]){
   let mejor=0
   for(let r=12;r<=72;r+=6){
    const j=k(l*r,t*r)
    const afinidad=Math.abs(Math.cos(angulo[j]-angulo[i]))
    mejor=Math.max(mejor,apoyo[j]*(.45+.55*afinidad)*(1-r/120))
    if(Math.abs(familia[j]-familia[i])>.34)break
   }
   if(mejor>primero){segundo=primero;primero=mejor}else segundo=Math.max(segundo,mejor)
  }
  const limites=paso(primero,.025,.25)*(.25+.75*paso(segundo,.018,.16))
  const curva=paso(Math.abs(giro[i]),.06,.45)
  // Una mancha ópticamente difusa también puede tener isófonas curvas.
  // Buscar evidencia independiente de aristas resueltas en el entorno.
  const soporte=paso(contexto[i]+.38*proximo[i],.001,.019)
  anclaje[i]=Math.max(limites,curva*(.28+.72*paso(primero,.012,.13)))*(.07+.93*soporte)
  const confianza=escala*cont*regular*forma*textura*(1-borde[i])*anclaje[i]
  relevancia[i]=confianza
  if(confianza>.10)funcion[i]=curva>.36?3:2
  // Comparar pendientes regionales relativas del dibujo y de la forma, nunca píxeles.
  const diferencia=carga[e]-carga[a]
  deficit[i]=1-paso(diferencia/span,.08,.54)
  const reserva=luz[i]*sombra[i]*(1-paso(carga[i],.30,.58))
  if(confianza>.10&&reserva>.25&&deficit[i]>.18)
   propuesta[i]=confianza*deficit[i]*reserva
 }
 return {w,h,p,familia,borde,angulo,continuidad,giro,anclaje,relevancia,funcion,deficit,propuesta,carga}
}
if(typeof module!=='undefined')module.exports=estructura22

;
// lectura22.js
﻿'use strict'
const q=s=>document.querySelector(s)
const modos=['estructura','transiciones','direcciones','seleccion','masas','final']
function lienzo(w,h){
 const c=document.createElement('canvas')
 c.width=w;c.height=h;return c
}
function vista23(){} // El 22 entrega ambas etapas antes de cualquier diagnóstico.
function papel22(c){
 const hoja=lienzo(c.width,c.height),lap=lapiz(hoja)
 lap.limpiar();lap.mostrar()
 const base=hoja.getContext('2d').getImageData(0,0,c.width,c.height).data
 const real=c.masas.data,w=c.width/2
 return Float32Array.from({length:c.width*c.height/4},(_,i)=>{
  const k=8*(i%w+Math.floor(i/w)*c.width)+1,t=4*c.width
  return (base[k]+base[k+4]+base[k+t]+base[k+t+4]-real[k]-real[k+4]-real[k+t]-real[k+t+4])/904
 })
}
function mapas22(d){
 const {w,h,familia,borde,relevancia,angulo,funcion,propuesta}=d
 const mapas={}
 for(const modo of modos.slice(0,4)){
  const c=mapas[modo]=lienzo(w,h),g=c.getContext('2d'),im=g.createImageData(w,h)
  for(let i=0;i<w*h;i++){
   const base=246-195*familia[i],r=Math.sqrt(relevancia[i])
   let t=246-52*familia[i],color=[t,t-1,t-5]
   if(modo==='estructura'){
    t=base*(1-.75*borde[i]);color=[t+3,t+1,t-4]
   }else if(modo==='transiciones'){
    color=[t-209*r,t-128*r,t-116*r]
   }else if(modo==='seleccion'&&propuesta[i]>0){
    const s=Math.sqrt(propuesta[i])
    color=[221-120*s,151-126*s,88-75*s]
   }
   im.data.set([...color,255],4*i)
  }
  g.putImageData(im,0,0)
  if(modo==='direcciones'){
   g.lineWidth=1.3;g.lineCap='round'
   for(let y=4;y<h;y+=8)for(let x=4;x<w;x+=8){
    const i=x+w*y
    if(funcion[i]<2)continue
    g.strokeStyle=funcion[i]===3?'#aa4318':'#135862'
    for(const signo of [-1,1]){
     let u=x,v=y,a=angulo[i]
     g.beginPath();g.moveTo(u,v)
     for(let s=0;s<6;s++){
      const j=Math.round(u)+Math.round(v)*w
      if(u<0||v<0||u>=w-1||v>=h-1||funcion[j]<2||Math.abs(Math.cos(angulo[j]-a))<.86)break
      a+=Math.asin(Math.sin(2*(angulo[j]-a)))*.5
      u+=signo*1.4*Math.cos(a);v+=signo*1.4*Math.sin(a)
      g.lineTo(u,v)
     }
     g.stroke()
    }
   }
  }
 }
 return mapas
}
let lectura,imagenes={}
async function estudiar(src){
 const img=new Image();img.src=src;await img.decode()
 const analisis=await analizar08(img)
 const obra=boceto(img,29173,1,'17',analisis)
 const c=lienzo(obra.w*2,obra.h*2)
 c.dataset.lapiz='22';c.dataset.referencia='22'
 c.getContext('2d',{willReadFrequently:true})
 papel(c,obra);retrato18(c,obra,true)
 lectura=estructura22(obra.valores,papel22(c))
 imagenes=mapas22(lectura)
 for(const etapa of ['masas','final']){
  const z=imagenes[etapa]=lienzo(c.width,c.height)
  z.getContext('2d').putImageData(c[etapa],0,0)
 }
 const n=lectura.w*lectura.h
 const porcentaje=(v,umbral)=>+(100*v.reduce((s,x)=>s+(x>umbral),0)/n).toFixed(2)
 return {w:obra.w,h:obra.h,limites:porcentaje(lectura.borde,.42),transiciones:porcentaje(lectura.relevancia,.1),curvas:porcentaje(lectura.funcion,2),seleccion:porcentaje(lectura.propuesta,0)}
}

;
// capasGrafito.js
﻿'use strict'
// Esta página usa el punto de extensión de retrato18 exclusivamente en el laboratorio.
// Antes del modelado se vuelven a trazar las masas exactas del 22.
const etapasG=['original','sutil','intermedio','desarrollado']
let sesionG
function mediaG(v,w,h,r){
 const z=w+1,s=new Float64Array(z*(h+1)),salida=new Float32Array(w*h)
 for(let y=0;y<h;y++){
  let a=0
  for(let x=0;x<w;x++){a+=v[y*w+x];s[(y+1)*z+x+1]=s[y*z+x+1]+a}
 }
 for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){
  const a=Math.max(0,x-r),b=Math.min(w,x+r+1),c=Math.max(0,y-r),d=Math.min(h,y+r+1)
  salida[i]=(s[d*z+b]+s[c*z+a]-s[d*z+a]-s[c*z+b])/((d-c)*(b-a))
 }
 return salida
}
function medirG(c,motor){
 motor.mostrar()
 const {w,h,base}=sesionG
 const real=c.getContext('2d').getImageData(0,0,2*w,2*h).data
 const dosis=new Float32Array(w*h)
 for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){
  const k=8*(y*2*w+x)+1,t=w*8
  dosis[i]=(base[k]+base[k+4]+base[k+t]+base[k+t+4]-real[k]-real[k+4]-real[k+t]-real[k+t+4])/904
 }
 return dosis
}
function planG(v,papel){
 const {w,h,indice,plano,fino,masa,rango,blanco,limitar}=v
 const d=estructura22(v,papel)
 const curva=x=>{x=limitar(x);return x*x*(3-2*x)}
 const F=()=>new Float32Array(w*h)
 const objetivo=F(),peso=F(),tono=F(),ang=F()
 const muestras=[]
 for(let i=0;i<fino.length;i+=9)muestras.push(fino[i])
 muestras.sort((a,b)=>a-b)
 const luz=muestras[Math.floor(.994*(muestras.length-1))]
 const amplitud=rango+Math.max(0,luz-blanco)
 const guia=mediaG(d.relevancia,w,h,10),apoyo=mediaG(d.anclaje,w,h,18)
 const medio=mediaG(plano,w,h,10)
 for(let i=0;i<peso.length;i++){
  const x=i%w,y=(i/w)|0
  const dx=medio[indice(x+12,y)]-medio[indice(x-12,y)]
  const dy=medio[indice(x,y+12)]-medio[indice(x,y-12)]
  const a=Math.atan2(dx,-dy),b=d.angulo[i]-a
  const acuerdo=.25+.7*d.continuidad[i]
  ang[i]=a+.5*Math.atan2(acuerdo*Math.sin(2*b),1-acuerdo+acuerdo*Math.cos(2*b))
  const pendiente=Math.hypot(dx,dy)/amplitud
  const suave=curva((pendiente-.002)/.052)*(1-curva((pendiente-.25)/.32))
  const forma=limitar(.27*suave+.36*Math.sqrt(Math.max(0,guia[i]))+.36*apoyo[i]+.24*Math.sqrt(d.propuesta[i]))
  const t=tono[i]=limitar((luz-.6*plano[i]-.27*medio[i]-.13*masa[i])/amplitud)
  const local=(luz-fino[i])/amplitud
  const reserva=curva((local-.022)/.095)*(1-curva((local-.56)/.27))
  const borde=(1-.87*d.borde[i])*(1-.84*curva(Math.abs(fino[i]-plano[i])/(.12*amplitud)))
  peso[i]=forma*reserva*borde
  objetivo[i]=(.49*t+.12*t*t)*(.70+.30*forma)
 }
 return {objetivo,peso,tono,ang}
}
function pasadaG(v,plan,dosis,numero,trazar){
 const {w,h,indice,limitar}=v,{objetivo,peso,tono,ang}=plan
 const papel=mediaG(dosis,w,h,4),carga=new Float32Array(w*h)
 for(let i=0;i<carga.length;i++){
  const falta=objetivo[i]-papel[i]
  carga[i]=peso[i]*Math.max(0,falta-.003)*(1-limitar((papel[i]-.29)/.16))
 }
 let semilla=46819+numero*137,trazos=0
 const azar=()=>((semilla=Math.imul(1664525,semilla)+1013904223>>>0)/4294967296)
 // Cada pasada cubre toda la superficie. Los recorridos nacen de la carga pendiente.
 const paso=2.35
 for(let y=0;y<h;y+=paso)for(let x=0;x<w;x+=paso){
  const X=x+azar()*paso,Y=y+azar()*paso,i=indice(X,Y)
  if(carga[i]<.00045)continue
  const desv=(azar()-.5)*.32+[0,.20,-.25,.08][numero%4]
  const largo=5+Math.floor(azar()*6),fuerza=(.81+.38*azar())*.13
  const puntos=[]
  for(const signo of [-1,1]){
   let u=X,z=Y,a=ang[i]+desv
   const rama=[]
   for(let j=0;j<=largo;j++){
    if(u<0||z<0||u>=w||z>=h)break
    const k=indice(u,z)
    if(Math.abs(tono[k]-tono[i])>.105||peso[k]<.008)break
    const dif=ang[k]+desv-a
    a+=.31*Math.atan2(Math.sin(2*dif),Math.cos(2*dif))
    if(signo<0||j>0)rama.push({x:u*2,y:z*2,p:fuerza*carga[k]})
    u+=signo*1.25*Math.cos(a);z+=signo*1.25*Math.sin(a)
   }
   if(signo<0)rama.reverse()
   puntos.push(...rama)
  }
  if(puntos.length<4)continue
  for(let j=0;j<puntos.length;j++)puntos[j].p*=Math.max(0,Math.sin(j*Math.PI/(puntos.length-1)))**.8
  if(!Number.isFinite(ang[i])||puntos.some(p=>!Number.isFinite(p.p+p.x+p.y)))throw Error("Trazo no finito "+i)
  trazar(puntos,.49,.15,ang[i]+desv+Math.PI/2,true)
  trazos++
 }
 return trazos
}
function construir23(obra,c,motor,planos,trazar){
 for(const t of planos)trazar(t.puntos,.55,.2,t.angulo,true)
 const s=sesionG
 for(let j=0;j<s.pasadas;j++){
  const papel=medirG(c,motor)
  if(!s.plan)s.plan=planG(obra.valores,papel)
  const n=pasadaG(obra.valores,s.plan,papel,j,trazar)
  s.registro.push(n)
  if(!n)break
 }
}
async function iniciarG(src){
 const img=new Image();img.src=src;await img.decode()
 const obra=boceto(img,29173,1,'17',await analizar08(img))
 const {w,h}=obra,c=lienzo(w*2,h*2),lap=lapiz(c)
 lap.limpiar();lap.mostrar()
 sesionG={obra,w,h,base:c.getContext('2d').getImageData(0,0,w*2,h*2).data}
}
function renderG(n){
 const s=sesionG,c=lienzo(s.w*2,s.h*2)
 c.dataset.lapiz=n?'23':'22';c.dataset.referencia='22'
 c.getContext('2d',{willReadFrequently:true})
 s.pasadas=[0,1,2,4][n];s.registro=[]
 papel(c,s.obra);retrato18(c,s.obra,true)
 s.c=c
 return {planos:+c.dataset.planos,lineas:s.obra.trazos.length,detalles:+c.dataset.detalles,registro:s.registro}
}
function pngG(fase){
 const c=sesionG.c
 c.getContext('2d').putImageData(c[fase],0,0)
 return c.toDataURL()
}



;
// lineaG.js
﻿'use strict'
// Ensayo opcional. El lápiz y los parámetros de masas y punta fina permanecen iguales.
const lapizOriginalG=lapiz
lapiz=function(c){
 const m=lapizOriginalG(c)
 if(!sesionG?.mediaLinea)return m
 const tramo=m.tramo
 m.tramo=(s,a,b)=>{
  if(!c.masas||s.t!==.17)return tramo(s,a,b)
  const p=s.p
  try{s.p=.5*p;tramo(s,a,b)}finally{s.p=p}
 }
 return m
}

;
// oficio.js
﻿'use strict'
// Experimento local. Misma base y mismo instrumento, nuevo orden de decisiones.
const desarrolloPrevio=construir23
const SAT=x=>Math.max(0,Math.min(1,x))
function pasoO(x,a,b){const t=SAT((x-a)/(b-a));return t*t*(3-2*t)}
function familiasO(v,real){
 const {w,h,indice,fino,plano,masa,rango,blanco}=v,n=w*h
 const F=()=>new Float32Array(n),d=estructura22(v,real)
 const claro=F(),fuerza=F(),enfoque=F(),acentos=F(),valor=F(),curso=F()
 // Anclas de luz y sombra estimadas por vecindades solapadas, sin etiquetas de motivo.
 const puntos=[]
 for(let i=0;i<n;i+=7)puntos.push(fino[i])
 puntos.sort((a,b)=>a-b)
 const alta=puntos[Math.floor(.999*puntos.length)],baja=puntos[Math.floor(.012*puntos.length)]
 const escala=Math.max(92,alta-baja)
 const paso=32,nx=Math.ceil(w/paso)+1,ny=Math.ceil(h/paso)+1
 const red=[]
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
  const a=[]
  for(let y=Math.max(0,j*paso-60);y<Math.min(h,j*paso+61);y+=3)
   for(let x=Math.max(0,i*paso-60);x<Math.min(w,i*paso+61);x+=3)a.push(plano[y*w+x])
  a.sort((a,b)=>a-b)
  red.push([a[Math.floor(a.length*.965)],a[Math.floor(a.length*.065)]])
 }
 function buscar(i,x,y,k){
  const u=x/paso%1,t=y/paso%1
  return (1-t)*((1-u)*red[i][k]+u*red[i+1][k])+t*((1-u)*red[i+nx][k]+u*red[i+nx+1][k])
 }
 const contraste=mediaG(fino.map((x,i)=>Math.abs(x-plano[i])),w,h,18)
 const bordes=mediaG(d.borde,w,h,25),apoyo=mediaG(d.anclaje,w,h,20)
 const medio=mediaG(plano,w,h,9),peque=mediaG(fino,w,h,2)
 const vecindad=mediaG(d.borde,w,h,8),detalle=F()
 for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){
  const j=Math.floor(x/paso)+nx*Math.floor(y/paso)
  const hi=buscar(j,x,y,0),lo=buscar(j,x,y,1)
  const t0=SAT((alta-fino[i])/escala)
  const base=.66*plano[i]+.24*medio[i]+.10*masa[i]
  const t=SAT((alta-base)/escala)
  const ancho=Math.max(.49*escala,hi-lo)
  const local=SAT((hi-base)/ancho)
  const presencia=SAT(.48*pasoO(contraste[i]/escala,.003,.042)+.30*pasoO(bordes[i],.013,.20)+.45*apoyo[i])
  const grad=Math.hypot(medio[indice(x+10,y)]-medio[indice(x-10,y)],medio[indice(x,y+10)]-medio[indice(x,y-10)])/escala
  const interes=SAT(.58*presencia+.25*pasoO(grad,.01,.12)+.28*Math.sqrt(d.relevancia[i]))
  const tono=.62*t+.38*local
  const luz=pasoO(t0,.014,.115)
  const pared=1-pasoO((base-fino[i])/-escala,.024,.18)
  const medioTono=pasoO(t,.025,.16)*(1-pasoO(t,.68,.94))
  fuerza[i]=(.48*tono+.31*tono*tono)*(.48+.52*interes)
  claro[i]=luz*pared*(1-.75*d.borde[i])*(1-pasoO(t0,.80,.97))*medioTono
  const hondo=SAT((.55*medio[i]+.45*masa[i]-fino[i])/escala)
  const propio=SAT((alta-.73*fino[i]-.27*peque[i])/escala)
  const nucleo=pasoO(hondo,.048,.27)*pasoO(propio,.24,.72)
  // Una sombra interrumpida por reflejos necesita cuerpo entre sus bordes.
  // El apoyo viene de la vecindad, no de una etiqueta del motivo.
  const tejido=pasoO(vecindad[i],.055,.29)*pasoO(propio,.10,.42)
  const reflejo=pasoO((fino[i]-plano[i])/escala,.19,.41)
  const compacto=pasoO((medio[i]-peque[i])/escala,.04,.22)
  detalle[i]=compacto*pasoO(propio,.40,.75)
  acentos[i]=Math.max(nucleo*pasoO(t0,.19,.55),.82*tejido)*(1-reflejo)*luz
  valor[i]=propio
  enfoque[i]=(.49*propio+.34*propio**2)*(.69+.31*presencia)+.075*detalle[i]
  const a=Math.atan2(peque[indice(x+2,y)]-peque[indice(x-2,y)],peque[indice(x,y-2)]-peque[indice(x,y+2)])
  const delta=a-d.angulo[i]
  curso[i]=d.angulo[i]+.5*Math.atan2(.78*Math.sin(2*delta),.22+.78*Math.cos(2*delta))
 }
 return {d,claro,fuerza,enfoque,acentos,valor,curso,alta,baja,detalle}
}
function intervenirO(v,c,motor,plan,acento){
 const {w,h,indice}=v,n=w*h
 const objetivo=acento?plan.enfoque:plan.fuerza
 const apoyo=acento?plan.acentos:plan.claro
 const ang=acento?plan.curso:plan.d.angulo
 const escala=acento?1:4
 const F=()=>new Float32Array(n)
 const pendiente=F(),eficacia=F(),registro=[],cerrado=new Uint8Array(n)
 let papel=mediaG(medirG(c,motor),w,h,escala),anterior=null
 const salto=acento?1.2:2.35
 let semilla=acento?49371:92511
 const azar=()=>((semilla=Math.imul(1664525,semilla)+1013904223>>>0)/4294967296)
 for(let vuelta=0;;vuelta++){
  let falta=0,pausas=0
  for(let i=0;i<n;i++){
   if(cerrado[i])continue
   const d=objetivo[i]-papel[i]
   const activa=apoyo[i]*pasoO(d,.012,.068)
   pendiente[i]=activa*Math.max(0,d-.009)
   if(anterior&&pendiente[i]>.002){
    const cambio=papel[i]-anterior[i]
    if(eficacia[i]>=1&&cambio<.004){
     cerrado[i]=1;pendiente[i]=0;pausas++;continue
    }
    eficacia[i]=cambio<.14*d?Math.min(2,eficacia[i]+1):0
   }
   falta+=pendiente[i]
  }
  const antes=registro.at(-1)
  // Detener cuando el nuevo gesto apenas resuelve diferencia o ya no hay tarea.
  if(!falta||antes&&falta>=antes.falta*.965)break
  let trazos=0,cambios=0
  for(let y=0;y<h;y+=salto)for(let x=0;x<w;x+=salto){
   const X=x+azar()*salto,Y=y+azar()*salto,i=indice(X,Y)
   if(pendiente[i]<.002||X>=w||Y>=h)continue
   const insistir=eficacia[i]>0
   const giro=(azar()-.5)*(acento?.72:.44)+[0,.36,-.46,.14][vuelta%4]
   const largo=(acento?2:5)+Math.floor(azar()*(acento?5:7))
   const avance=acento?.65:1.12
   const puntos=[]
   for(const signo of [-1,1]){
    const rama=[]
    let u=X,z=Y,a=ang[i]+giro
    for(let j=0;j<=largo;j++){
     if(u<0||z<0||u>=w||z>=h)break
     const k=indice(u,z),dif=ang[k]+giro-a
     if(apoyo[k]<.012||Math.abs(plan.valor[i]-plan.valor[k])>(acento?.22:.105)||pendiente[k]<.0003)break
     a+=.30*Math.atan2(Math.sin(2*dif),Math.cos(2*dif))
     if(signo<0||j>0)rama.push({x:u*2,y:z*2,p:pendiente[k]})
     u+=signo*avance*Math.cos(a);z+=signo*avance*Math.sin(a)
    }
    if(signo<0)rama.reverse()
    puntos.push(...rama)
   }
   if(puntos.length<(acento?3:5))continue
   // Apoyar el costado en las gradaciones. Reservar la punta para oscuros compactos.
   const punta=acento&&plan.detalle[i]>.28
   const b=punta?.76:plan.valor[i]>.48?.5:.36
   const s={t:punta?.14:acento?.30:.48,p:.78,desgaste:punta?.03:acento?.08:.14,b:insistir?(b===.36?.5:b===.5?.63:.88):b,a:ang[i]+giro+Math.PI/2,suave:!punta,plano:true}
   const fuerza=(acento?.23:.11)*(.79+.42*azar())
   for(let j=0;j<puntos.length;j++){
    const pulso=Math.max(0,Math.sin(Math.PI*j/(puntos.length-1)))
    puntos[j].p*=fuerza*pulso**.72
    if(j)motor.tramo(s,puntos[j-1],puntos[j])
   }
   trazos++;if(insistir)cambios++
  }
  registro.push({falta,trazos,cambios,pausas})
  if(!trazos)break
  anterior=papel
  papel=mediaG(medirG(c,motor),w,h,escala)
 }
 return registro
}
construir23=function(obra,c,motor,planos,trazar){
 if(!sesionG.oficio)return desarrolloPrevio(obra,c,motor,planos,trazar)
 for(const t of planos)trazar(t.puntos,.55,.2,t.angulo,true)
 const p=familiasO(obra.valores,medirG(c,motor))
 const registrar=()=>c.getContext('2d').getImageData(0,0,c.width,c.height)
 c.inicio=registrar()
 const amplios=intervenirO(obra.valores,c,motor,p,false)
 c.amplios=registrar()
 const acentos=intervenirO(obra.valores,c,motor,p,true)
 sesionG.registro={alta:p.alta,baja:p.baja,amplios,acentos}
}
function pruebaO(){
 sesionG.mediaLinea=true
 sesionG.oficio=true
 return renderG(3)
}

;
// continuidad.js
﻿'use strict'
// Comparar el plano con sus prolongaciones antes de autorizar modelado.
const inicialContinuidad=familiasO
familiasO=function(v,real){
 const p=inicialContinuidad(v,real)
 const {w,h,fino,indice}=v,esc=Math.max(92,p.alta-p.baja)
 const copia=['fuerza','claro','enfoque','acentos'].map(k=>[p[k],p[k].slice()])
 const rayos=Array.from({length:16},(_,j)=>[4,9,16,25].map(r=>[Math.round(r*Math.cos(j*Math.PI/8)),Math.round(r*Math.sin(j*Math.PI/8))]))
 for(let i=0,y=0;y<h;y++)for(let x=0;x<w;x++,i++){
  let salto=0,peso=0
  const suma=[0,0,0,0]
  for(const r of rayos){
   let desvio=0,k
   for(const [u,z] of r){
    k=indice(x+u,y+z)
    const dif=(fino[i]-fino[k])/esc
    salto=Math.max(salto,dif)
    desvio=Math.max(desvio,Math.abs(dif))
   }
   const a=(1-pasoO(desvio,.012,.075))*(1-pasoO(p.d.borde[k],.02,.22))
   peso+=a
   for(let m=0;m<4;m++)suma[m]+=a*copia[m][1][k]
  }
  // Una superficie que continúa en varias direcciones conserva su intención tonal.
  const certeza=pasoO(salto,.09,.27)*pasoO(peso,2,7)
  if(certeza)for(let m=0;m<4;m++){
   const campo=copia[m][0]
   campo[i]+=certeza*(suma[m]/peso-campo[i])
  }
 }
 return p
}

;
// apoyo.js
﻿'use strict'
// Para insistir con gestos pequeños, buscar una variación propia del plano.
const baseApoyo=familiasO
familiasO=function(v,real){
 const p=baseApoyo(v,real)
 const {w,h,fino,indice}=v,esc=Math.max(92,p.alta-p.baja)
 const rayos=Array.from({length:16},(_,j)=>[2,5,10,16].map(r=>[Math.round(r*Math.cos(j*Math.PI/8)),Math.round(r*Math.sin(j*Math.PI/8))]))
 for(let i=0,y=0;y<h;y++)for(let x=0;x<w;x++,i++){
  if(!p.acentos[i])continue
  let planos=0,salto=0
  for(const r of rayos){
   let variacion=0
   for(const [u,z] of r){
    const dif=(fino[i]-fino[indice(x+u,y+z)])/esc
    salto=Math.max(salto,dif)
    variacion=Math.max(variacion,Math.abs(dif))
   }
   planos+=1-pasoO(variacion,.012,.045)
  }
  p.acentos[i]*=1-pasoO(salto,.07,.20)*pasoO(planos,2,6)
 }
 return p
}

;
// medio.js
'use strict'
const construirSelectivo=construir23
function tenderPlano(v,c,motor){
 const {w,h,fino,indice}=v,n=w*h
 const inicial=medirG(c,motor),p=familiasO(v,inicial)
 const esc=Math.max(92,p.alta-p.baja),fondo=new Float32Array(n),apoyo=new Float32Array(n)
 const radios=[12,24,38].flatMap(r=>Array.from({length:16},(_,j)=>[Math.round(r*Math.cos(j*Math.PI/8)),Math.round(r*Math.sin(j*Math.PI/8))]))
 const muestra=[]
 let area=0
 for(let i=0,y=0;y<h;y++)for(let x=0;x<w;x++,i++){
  muestra.length=0
  for(const [u,z] of radios)if(x+u>=0&&x+u<w&&y+z>=0&&y+z<h)muestra.push(fino[indice(x+u,y+z)])
  if(muestra.length<12)continue
  muestra.sort((a,b)=>a-b)
  const med=muestra[muestra.length>>1],t=(p.alta-med)/esc
  let afines=0
  for(const valor of muestra){
   if(Math.abs(valor-med)<.036*esc)afines++

  }
  // El plano puede pasar por detrás de una interrupción, nunca tapar una luz.
  const union=pasoO(afines/muestra.length,.54,.80)*(1-pasoO(t,.56,.76))*pasoO(p.alta-p.baja,12,64)
  fondo[i]=union*(1-pasoO((fino[i]-med)/esc,.01,.05))*pasoO(t,.018,.10)*(.10*t+.065*t*t)
  apoyo[i]=union*(1-pasoO(Math.abs(fino[i]-med)/esc,.015,.078))
  area+=apoyo[i]
 }
 let semilla=7467
 const azar=()=>((semilla=Math.imul(1664525,semilla)+1013904223>>>0)/4294967296)
 const registro=[]
 let papel=inicial
 for(let vuelta=0;;vuelta++){
  const falta=fondo.map((t,i)=>Math.max(0,t-papel[i]-.003))
  const deuda=falta.reduce((s,x)=>s+x,0)
  if(!deuda||registro.length&&deuda>=.96*registro.at(-1).deuda)break
  let trazos=0
  const a=[-.32,.18,-.12][vuelta%3]
  for(let y=0;y<h;y+=5)for(let x=0;x<w;x+=5){
   const X=x+5*azar(),Y=y+5*azar()
   if(!falta[indice(X,Y)])continue
   const ang=a+.12*(azar()-.5),l=15+Math.floor(azar()*18)
   const s={t:.48,p:.78,b:.36,a:ang+Math.PI/2,desgaste:.14,suave:true,plano:true}
   let prev=null,hecho=false
   for(let j=-l;j<=l;j++){
    const u=X+j*Math.cos(ang),z=Y+j*Math.sin(ang)
    if(u<0||u>=w||z<0||z>=h){prev=null;continue}
    const d=falta[indice(u,z)]
    if(!d){prev=null;continue}
    const pt={x:u*2,y:z*2,p:.12*d*Math.cos(j*Math.PI/(2*l))}
    if(prev){motor.tramo(s,prev,pt);hecho=true}
    prev=pt
   }
   if(hecho)trazos++
  }
  registro.push({deuda,trazos})
  if(!trazos)break
  papel=mediaG(medirG(c,motor),w,h,3)
 }
 return {registro,area,apoyo}
}
construir23=function(obra,c,motor,planos,trazar){
 if(!sesionG.oficio||sesionG.tendido===false)return construirSelectivo(obra,c,motor,planos,trazar)
 const v=obra.valores
 const t=tenderPlano(v,c,motor)
 const guardar=()=>{motor.mostrar();return c.getContext('2d').getImageData(0,0,c.width,c.height)}
 c.fondo=guardar()
 for(const plano of planos)trazar(plano.puntos,.55,.2,plano.angulo,true)
 c.inicio=guardar()
 const p=familiasO(v,medirG(c,motor))
 for(let i=0;i<t.apoyo.length;i++){
  p.claro[i]*=1-t.apoyo[i]
  p.acentos[i]*=1-t.apoyo[i]
 }
 const amplios=intervenirO(v,c,motor,p,false)
 c.amplios=guardar()
 const acentos=intervenirO(v,c,motor,p,true)
 sesionG.registro={fondo:t.registro,area:t.area,amplios,acentos}
}

;
// pasadasVivas.js
// Generado por generarPasadas.cjs desde los estudios preservados.
function planDeFondo(v,p){
 const {w,h,fino,indice}=v,n=w*h

 const esc=Math.max(92,p.alta-p.baja),fondo=new Float32Array(n),apoyo=new Float32Array(n)
 const radios=[12,24,38].flatMap(r=>Array.from({length:16},(_,j)=>[Math.round(r*Math.cos(j*Math.PI/8)),Math.round(r*Math.sin(j*Math.PI/8))]))
 const muestra=[]
 let area=0
 for(let i=0,y=0;y<h;y++)for(let x=0;x<w;x++,i++){
  muestra.length=0
  for(const [u,z] of radios)if(x+u>=0&&x+u<w&&y+z>=0&&y+z<h)muestra.push(fino[indice(x+u,y+z)])
  if(muestra.length<12)continue
  muestra.sort((a,b)=>a-b)
  const med=muestra[muestra.length>>1],t=(p.alta-med)/esc
  let afines=0
  for(const valor of muestra){
   if(Math.abs(valor-med)<.036*esc)afines++

  }
  // El plano puede pasar por detrás de una interrupción, nunca tapar una luz.
  const union=pasoO(afines/muestra.length,.54,.80)*(1-pasoO(t,.56,.76))*pasoO(p.alta-p.baja,12,64)
  fondo[i]=union*(1-pasoO((fino[i]-med)/esc,.01,.05))*pasoO(t,.018,.10)*(.10*t+.065*t*t)
  apoyo[i]=union*(1-pasoO(Math.abs(fino[i]-med)/esc,.015,.078))
  area+=apoyo[i]
 }
 return {fondo,apoyo,area}
}
async function cerrarFondo(v,c,motor,{fondo,apoyo,area}){
 const {w,h,indice}=v,inicial=medirG(c,motor)
 let semilla=7467
 const azar=()=>((semilla=Math.imul(1664525,semilla)+1013904223>>>0)/4294967296)
 const registro=[]
 let papel=inicial
 for(let vuelta=0;;vuelta++){
  const falta=fondo.map((t,i)=>Math.max(0,t-papel[i]-.003))
  const deuda=falta.reduce((s,x)=>s+x,0)
  if(!deuda||registro.length&&deuda>=.96*registro.at(-1).deuda)break
  let trazos=0
  const a=[-.32,.18,-.12][vuelta%3]
  for(let y=0;y<h;y+=5)for(let x=0;x<w;x+=5){
   const X=x+5*azar(),Y=y+5*azar()
   if(!falta[indice(X,Y)])continue
   const ang=a+.12*(azar()-.5),l=15+Math.floor(azar()*18)
   const s={t:.48,p:.78,b:.36,a:ang+Math.PI/2,desgaste:.14,suave:true,plano:true}
   let prev=null,hecho=false
   for(let j=-l;j<=l;j++){
    const u=X+j*Math.cos(ang),z=Y+j*Math.sin(ang)
    if(u<0||u>=w||z<0||z>=h){prev=null;continue}
    const d=falta[indice(u,z)]
    if(!d){prev=null;continue}
    const pt={x:u*2,y:z*2,p:.12*d*Math.cos(j*Math.PI/(2*l))}
    if(prev){motor.tramo(s,prev,pt);hecho=true}
    prev=pt
   }
   if(hecho)trazos++
  }
  registro.push({deuda,trazos})
  if(!trazos)break
  await motor.ejecutar()
  papel=mediaG(medirG(c,motor),w,h,3)
 }
 return {registro,area,apoyo}
}

async function intervenirOVivo(v,c,motor,plan,acento){
 const {w,h,indice}=v,n=w*h
 const objetivo=acento?plan.enfoque:plan.fuerza
 const apoyo=acento?plan.acentos:plan.claro
 const ang=acento?plan.curso:plan.d.angulo
 const escala=acento?1:4
 const F=()=>new Float32Array(n)
 const pendiente=F(),eficacia=F(),registro=[],cerrado=new Uint8Array(n)
 let papel=mediaG(medirG(c,motor),w,h,escala),anterior=null
 const salto=acento?1.2:2.35
 let semilla=acento?49371:92511
 const azar=()=>((semilla=Math.imul(1664525,semilla)+1013904223>>>0)/4294967296)
 for(let vuelta=0;;vuelta++){
  let falta=0,pausas=0
  for(let i=0;i<n;i++){
   if(cerrado[i])continue
   const d=objetivo[i]-papel[i]
   const activa=apoyo[i]*pasoO(d,.012,.068)
   pendiente[i]=activa*Math.max(0,d-.009)
   if(anterior&&pendiente[i]>.002){
    const cambio=papel[i]-anterior[i]
    if(eficacia[i]>=1&&cambio<.004){
     cerrado[i]=1;pendiente[i]=0;pausas++;continue
    }
    eficacia[i]=cambio<.14*d?Math.min(2,eficacia[i]+1):0
   }
   falta+=pendiente[i]
  }
  const antes=registro.at(-1)
  // Detener cuando el nuevo gesto apenas resuelve diferencia o ya no hay tarea.
  if(!falta||antes&&falta>=antes.falta*.965)break
  let trazos=0,cambios=0
  for(let y=0;y<h;y+=salto)for(let x=0;x<w;x+=salto){
   const X=x+azar()*salto,Y=y+azar()*salto,i=indice(X,Y)
   if(pendiente[i]<.002||X>=w||Y>=h)continue
   const insistir=eficacia[i]>0
   const giro=(azar()-.5)*(acento?.72:.44)+[0,.36,-.46,.14][vuelta%4]
   const largo=(acento?2:5)+Math.floor(azar()*(acento?5:7))
   const avance=acento?.65:1.12
   const puntos=[]
   for(const signo of [-1,1]){
    const rama=[]
    let u=X,z=Y,a=ang[i]+giro
    for(let j=0;j<=largo;j++){
     if(u<0||z<0||u>=w||z>=h)break
     const k=indice(u,z),dif=ang[k]+giro-a
     if(apoyo[k]<.012||Math.abs(plan.valor[i]-plan.valor[k])>(acento?.22:.105)||pendiente[k]<.0003)break
     a+=.30*Math.atan2(Math.sin(2*dif),Math.cos(2*dif))
     if(signo<0||j>0)rama.push({x:u*2,y:z*2,p:pendiente[k]})
     u+=signo*avance*Math.cos(a);z+=signo*avance*Math.sin(a)
    }
    if(signo<0)rama.reverse()
    puntos.push(...rama)
   }
   if(puntos.length<(acento?3:5))continue
   // Apoyar el costado en las gradaciones. Reservar la punta para oscuros compactos.
   const punta=acento&&plan.detalle[i]>.28
   const b=punta?.76:plan.valor[i]>.48?.5:.36
   const s={t:punta?.14:acento?.30:.48,p:.78,desgaste:punta?.03:acento?.08:.14,b:insistir?(b===.36?.5:b===.5?.63:.88):b,a:ang[i]+giro+Math.PI/2,suave:!punta,plano:true}
   const fuerza=(acento?.23:.11)*(.79+.42*azar())
   for(let j=0;j<puntos.length;j++){
    const pulso=Math.max(0,Math.sin(Math.PI*j/(puntos.length-1)))
    puntos[j].p*=fuerza*pulso**.72
    if(j)motor.tramo(s,puntos[j-1],puntos[j])
   }
   trazos++;if(insistir)cambios++
  }
  registro.push({falta,trazos,cambios,pausas})
  if(!trazos)break
  await motor.ejecutar()
  anterior=papel
  papel=mediaG(medirG(c,motor),w,h,escala)
 }
 return registro
}

async function terminarVivo(obra,c,trazar,motor){
 const {indice,plano,fino,masa,mapas,limitar,rango,blanco}=obra.valores,continuo=true,volumen=true
 const finos=[]
 c.dataset.detalles=detalle17(obra,null,null,null,(puntos,peso,intensidad,rasgo)=>{
  finos.push(puntos.map((i,k)=>{
   const x=i%c.width,y=Math.floor(i/c.width),j=indice(x/2,y/2)
   const pulso=Math.sin(Math.PI*(k+.5)/puntos.length)**.65
   const apoyo=limitar((masa[j]-fino[j])/rango*3+rasgo+.22)
   return {x,y,p:pulso*intensidad*(.13+.89*apoyo)*limitar(2*peso[i])}
  }))
 })
 const base=obra.trazos.map(t=>{
  const p=t.puntos,a=p[0],b=p.at(-1)
  const ang=Math.atan2(b[1]-a[1],b[0]-a[0])+Math.PI/2
  const puntos=p.map(([x,y],k)=>{
   const i=indice(x,y),v=limitar((blanco-fino[i])/rango)
   const acento=limitar(3*(masa[i]-fino[i])/rango+mapas.rasgo[i])
   const pulso=.18+.95*Math.max(0,Math.sin(Math.PI*(k/(p.length-1))))**.6
   const fuerza=t.medio?.09+.55*v:.26+.64*v+.55*acento
   return {x:x*2,y:y*2,p:t.presion*pulso*fuerza,s:pulso*limitar((blanco-plano[i])/rango)}
  })
  if(continuo)for(const v of puntos)v.p*=t.medio?.48:.56
  return {puntos,ang,medio:t.medio}
 })

  for(const {puntos,ang,medio} of base){

   if(medio)trazar(puntos,volumen?.28:.55,.28,ang,true)
   else{
    if(!continuo)trazar(puntos.map(v=>({...v,p:v.s*(volumen?.035:.19)})),.7,.3,ang,true)
    trazar(puntos,.17,volumen?.025:.1,ang)
   }
  }
  await motor.ejecutar()
  motor.etapa(4)
  for(const puntos of finos)trazar(puntos,.04,0,1.22)

 await motor.ejecutar()
}
;
// inicioRetrato.js
﻿'use strict'
// Reordenar únicamente los gestos de masa que ya existen. Coordenadas de salida.
function inicioRetrato(caras,ancho,alto,trazos){
 const candidatas=[]
 for(const cara of caras||[]){
  if(!(cara.score>=.95)||cara.points?.length<68||!cara.points)continue
  const p=cara.points.map(([x,y])=>[x*ancho,y*alto])
  const dx=p[45][0]-p[36][0],dy=p[45][1]-p[36][1],d=Math.hypot(dx,dy)
  if(d>=Math.max(28,.105*Math.min(ancho,alto)))candidatas.push({p,d,ux:dx/d,uy:dy/d})
 }
 if(!candidatas.length)return []
 const {p,d,ux,uy}=candidatas.sort((a,b)=>b.d-a.d)[0]
 const grupos=['Ojos','Ojos','Nariz','Boca','Resto de las masas'].map(nombre=>({nombre,lista:[],peso:0}))
 function region(indices,rx,ry){
  const cx=indices.reduce((s,i)=>s+p[i][0],0)/indices.length
  const cy=indices.reduce((s,i)=>s+p[i][1],0)/indices.length
  return (x,y)=>{
   const a=(x-cx)/d,b=(y-cy)/d
   return ((a*ux+b*uy)/rx)**2+((b*ux-a*uy)/ry)**2<=1
  }
 }
 const zonas=[region([36,39,37,38],.29,.18),region([42,45,43,44],.29,.18),
  region([28,30,31,35],.235,.29),region([48,54,51,57],.36,.17)]
 for(const t of trazos){
  const m=t.puntos[t.puntos.length>>1]
  const i=zonas.findIndex(dentro=>dentro(m.x,m.y))
  const grupo=grupos[i<0?4:i]
  grupo.lista.push(t);grupo.peso+=m.p
 }
 if(grupos[1].peso>grupos[0].peso)[grupos[0],grupos[1]]=[grupos[1],grupos[0]]
 return grupos.filter(g=>g.lista.length)
}

;
// recorridoLibre.js
﻿'use strict'
// La cuadrícula sólo indexa vecinos. La mano no tiene que completar una celda.
function recorridoLibre(lista,x,y,grado,primero,vuelta){
 const paso=19,tabla=new Map(),salida=[]
 const clave=(i,j)=>i+4096*j
 let max=-1,semilla=(4787+vuelta*313)>>>0
 function azar(){semilla=(Math.imul(1664525,semilla)+1013904223)>>>0;return semilla/4294967296}
 for(const t of lista){
  const p=t.puntos,m=p[p.length>>1],a=p[0],b=p[p.length-1]
  const norma=Math.hypot(b.x-a.x,b.y-a.y)||1
  t.cx=m.x;t.cy=m.y;t.dx=(b.x-a.x)/norma;t.dy=(b.y-a.y)/norma
  const k=clave(Math.floor(m.x/paso),Math.floor(m.y/paso))
  let z=tabla.get(k)
  if(!z){z=[];tabla.set(k,z)}
  z.push(t)
  const peso=m.p*(1+t.s.b)
  if(primero&&peso>max){max=peso;x=m.x;y=m.y}
 }
 let ux=0,uy=0,dx=0,dy=0,anclaX=x,anclaY=y,restan=0
 while(salida.length<lista.length){
  let mejor=Infinity,elegida,indice,llave
  const i=Math.floor(x/paso),j=Math.floor(y/paso)
  function visitar(k){
   const zona=tabla.get(k)
   if(!zona)return
   for(let l=0;l<zona.length;l++){
    const t=zona[l],a=t.cx-x,b=t.cy-y
    const d=Math.sqrt(a*a+b*b)
    const continuidad=Math.abs(t.dx*dx+t.dy*dy)
    const alcance=Math.abs(t.cx-anclaX)+Math.abs(t.cy-anclaY)
    const costo=d-.32*(ux*a+uy*b)-4*continuidad+(t.g===grado?0:13)+.16*alcance+3*azar()
    if(costo<mejor){mejor=costo;elegida=zona;indice=l;llave=k}
   }
  }
  for(let r=1;r<=5&&!elegida;r++){
   for(let u=-r;u<=r;u++)for(let v=-r;v<=r;v++)
    if(r===1||Math.abs(u)===r||Math.abs(v)===r)visitar(clave(i+u,j+v))
  }
  if(!elegida)for(const k of tabla.keys())visitar(k)
  const t=elegida[indice]
  elegida[indice]=elegida[elegida.length-1];elegida.pop()
  if(!elegida.length)tabla.delete(llave)
  salida.push(t)
  const a=t.cx-x,b=t.cy-y,d=Math.sqrt(a*a+b*b)||1
  if(--restan<=0||d>65){
   restan=12+Math.floor(azar()*28);anclaX=t.cx;anclaY=t.cy;ux=uy=0
  }
  ux=.62*ux+.38*a/d;uy=.62*uy+.38*b/d
  dx=t.dx;dy=t.dy;grado=t.g
  const fin=t.puntos[t.puntos.length-1]
  x=.7*t.cx+.3*fin.x;y=.7*t.cy+.3*fin.y
 }
 return salida
}

;
// expresion.js
﻿'use strict'
// El apoyo se desplaza hacia el plano que se quiere afirmar.
function prepararExpresion(v,modo,stats){
 const {w,h,indice,fino,rango}=v
 const campo=estructura22(v,new Float32Array(w*h))
 const escala=Math.max(64,rango)
 const delta=a=>.5*Math.atan2(Math.sin(2*a),Math.cos(2*a))
 let familia=null
 return function gesto(t,fase,vuelta){
  const pts=t.puntos,n=pts.length-1
  if(modo==='base'||n<3||fase===4||fase===5)return
  const medio=pts[n>>1],cx=medio.x/2,cy=medio.y/2,k=indice(cx,cy)
  const borde=campo.borde[k],preservar=pasoO(borde,.20,.78)
  const A=pts[0],B=pts[n],dx=B.x-A.x,dy=B.y-A.y,L=Math.hypot(dx,dy)
  if(L<2)return
  const tono=p=>fino[indice(p.x/2,p.y/2)]
  const claro=tono(A),fin=tono(B),sesgo=Math.tanh((claro-fin)*4/escala)
  const linea=fase===3&&t.s.t===.17
  const detalle=fase===2&&t.s.t<.2
  const amplitud=linea?.55:detalle?.35:1
  const ang=Math.atan2(dy,dx)
  let giro=0,flexion=0,extension=0
  if(modo!=='pulso'&&!linea&&!detalle){
   const dir=campo.angulo[k]
   const afin=1-pasoO(Math.abs(delta(dir-ang)),.65,1.4)
   const soporte=(1-preservar)*afin
   const anterior=familia&&familia.fase===fase&&familia.vuelta===vuelta&&Math.hypot(cx-familia.x,cy-familia.y)<20&&Math.abs(delta(dir-familia.dir))<.5
   const cruzado=fase===0?0:[0,.35,-.42,.12][(vuelta-1)%4]
   const objetivo=dir+cruzado*(1-borde)
   const rumbo=anterior?objetivo+.54*delta(familia.rumbo-objetivo):objetivo
   familia={x:cx,y:cy,dir,rumbo,fase,vuelta}
   const curva=delta(campo.angulo[indice(B.x/2,B.y/2)]-campo.angulo[indice(A.x/2,A.y/2)])
   giro=soporte*.54*delta(rumbo-ang)
   flexion=soporte*.20*Math.sin(curva)
   extension=soporte*(.14-.28*pasoO(Math.abs(claro-fin)/escala,.02,.2))
   if(anterior)stats.heredados=(stats.heredados||0)+1
  }
  let antes=0,despues=0,lon=0,prevX,prevY
  for(let j=0;j<=n;j++){
   const p=pts[j],u=j/n,e=u*2-1
   const material=tono(p)
   const hondo=Math.tanh((claro+u*(fin-claro)-material)*6/escala)
   const peso=1+amplitud*(.43*sesgo*e+.38*hondo+.18*(1-3*e*e))
   antes+=p.p;p.p*=Math.max(.15,peso);despues+=p.p
   if(giro||flexion||extension){
    const av=extension*L*e*.5,per=L*(giro*e*.5+flexion*e*e)
    const x=p.x+(dx*av-dy*per)/L,y=p.y+(dy*av+dx*per)/L
    const libre=1-pasoO(Math.abs(fino[indice(x/2,y/2)]-material)/escala,.018,.09)
    p.x+=libre*(x-p.x);p.y+=libre*(y-p.y)
   }
   if(j)lon+=Math.hypot(p.x-prevX,p.y-prevY)
   prevX=p.x;prevY=p.y
  }
  if(!despues)return
  const compensar=antes/despues*Math.max(.87,Math.min(1.12,L/Math.max(L*.75,lon)))
  for(const p of pts)p.p*=compensar
  if(giro)t.s.a+=giro
  stats[fase]=(stats[fase]||0)+1
 }
}

;
// canto.js
'use strict'
// Trabajar las sombras abiertas con haces de grafito, sin repetir una trama en cada plano.
function organizarHaces(v,stats){
 const {w,h,indice,fino,plano,masa,mapas,rango}=v,esc=Math.max(72,rango)
 const d=estructura22(v,new Float32Array(w*h))
 const diferencia=fino.map((l,i)=>Math.abs(l-plano[i])/esc)
 const definicion=mediaG(diferencia,w,h,22),apoyo=mediaG(d.borde,w,h,26)
 const foco=definicion.map((t,i)=>Math.max(mapas.rostro[i],mapas.rasgo[i],pasoO(t+apoyo[i]*.13,.009,.055)))
 const delta=a=>.5*Math.atan2(Math.sin(2*a),Math.cos(2*a))
 let previo
 function trabajar(t,fase,visita){
  const p=t.puntos,centro=p[p.length>>1],x=centro.x/2,y=centro.y/2,k=indice(x,y)
  const atencion=foco[k],limite=Math.max(d.borde[k],pasoO(diferencia[k],.04,.14))
  if(fase===5)return true
  if(fase===3||fase===4){
   const grado=fase===4?.6:.26
   for(const pt of p){
    const i=indice(pt.x/2,pt.y/2)
    const fuerza=Math.max(foco[i],pasoO(diferencia[i],.012,.11),d.borde[i])
    pt.p*=grado+(1-grado)*fuerza
   }
   return true
  }
  if(fase!==0||limite>.64||mapas.rasgo[k]>.24||p.length<5)return true
  const a=p[0],b=p.at(-1),original=Math.atan2(b.y-a.y,b.x-a.x)
  const afin=previo&&Math.hypot(x-previo.x,y-previo.y)<24&&Math.abs(plano[k]-previo.valor)<.13*esc&&Math.abs(delta(d.angulo[k]-previo.eje))<.72
  const lugar=afin?(previo.lugar+1)%9:0
  const rumbo=d.angulo[k]+.40*delta(original-d.angulo[k])
  const ang=afin&&lugar?rumbo+.81*delta(previo.ang-rumbo):rumbo
  previo={x,y,valor:plano[k],eje:d.angulo[k],lugar,ang}
  // El primer apoyo prepara la sombra. El resto afirma la forma con el canto de la mina.
  if(lugar===0||lugar===2||lugar===5||lugar===7){
   for(const pt of p)pt.p*=1
   return true
  }
  const largo=10+12*(1-limite)*(1-.5*atencion)
  let carga=0
  for(const pt of p)carga+=pt.p
  const ramas=[[],[]]
  for(let lado=0;lado<2;lado++){
   const signo=lado?1:-1
   let u=x,z=y,dir=ang
   for(let j=1;j<=largo;j++){
    const i=indice(u,z)
    dir+=.16*delta(d.angulo[i]-dir)*d.continuidad[i]
    u+=signo*1.35*Math.cos(dir);z+=signo*1.35*Math.sin(dir)
    if(u<0||z<0||u>=w||z>=h)break
    const q=indice(u,z)
    if(Math.abs(fino[q]-fino[k])>.105*esc||d.borde[q]>.54)break
    ramas[lado].push({x:u*2,y:z*2,p:1})
   }
  }
  const linea=[...ramas[0].reverse(),{x:2*x,y:2*y,p:1},...ramas[1]]
  if(linea.length<9)return true
  let peso=0
  for(let j=0;j<linea.length;j++){
   const pt=linea[j],q=indice(pt.x/2,pt.y/2),u=j/(linea.length-1)
   pt.p=Math.sin(Math.PI*u)**.72*Math.max(.1,1+(fino[k]-fino[q])*6/esc)*(.7+.6*u)
   peso+=pt.p
  }
  const factor=carga/peso*(1.42+.24*atencion)*(1+.28*Math.sin(lugar*.85))
  for(const pt of linea)pt.p*=factor
  t.s.t=.39;t.s.desgaste=.125;t.s.a=ang+Math.PI/2
  t.puntos=linea
  stats.haces=(stats.haces||0)+1
  return true
 }
 function jerarquia(plan,fondo){
  for(let i=0;i<foco.length;i++){
   const interes=Math.max(foco[i],d.borde[i],pasoO(diferencia[i],.025,.13))
   fondo.fondo[i]*=.80+.20*interes
   plan.fuerza[i]*=.88+.12*interes
   plan.enfoque[i]*=.94+.06*interes
  }
 }
 return {trabajar,jerarquia}
}

;
// criterioTrama.js
'use strict'
// Ensayo que parte del gesto aceptado. Sólo se modifica la trayectoria antes de tocar papel.
function criterioTrama(v,stats){
 const base=organizarHaces(v,stats)
 const {w,h,indice,fino,plano,masa,rango,mapas}=v,esc=Math.max(72,rango)
 const d=estructura22(v,new Float32Array(w*h))
 const delta=a=>.5*Math.atan2(Math.sin(2*a),Math.cos(2*a))
 // Una dirección persistente puede justificar curvatura. Si se contradice cerca, apoyar la muñeca.
 const cx=mediaG(d.angulo.map(a=>Math.cos(2*a)),w,h,15)
 const cy=mediaG(d.angulo.map(a=>Math.sin(2*a)),w,h,15)
 let mano=null
 function trabajar(t,fase,vuelta){
  base.trabajar(t,fase,vuelta)
  if(fase>2||t.s.t<.23)return
  const p=t.puntos,n=p.length-1
  if(n<3)return
  const m=n>>1,x=p[m].x/2,y=p[m].y/2,k=indice(x,y)
  const borde=Math.max(d.borde[k],mapas.rasgo[k],pasoO(Math.abs(fino[k]-plano[k])/esc,.035,.115))
  if(borde>.56)return
  const estable=Math.hypot(cx[k],cy[k])
  const eje=.5*Math.atan2(cy[k],cx[k])
  const flujo=estable*d.continuidad[k]
  // La curva sólo manda cuando se prolonga más allá del gesto y describe un límite.
  const textura=pasoO(Math.abs(fino[k]-masa[k])/esc,.04,.20)
  if((flujo>.49&&Math.abs(d.giro[k])<.36)||(textura>.70&&estable>.52)){
   stats.curvos=(stats.curvos||0)+1;return
  }
  const seguir=mano&&mano.fase===fase&&mano.vuelta===vuelta&&Math.hypot(x-mano.x,y-mano.y)<23&&Math.abs(plano[k]-mano.tono)<.095*esc
  const sombra=pasoO((v.blanco-plano[k])/esc,.14,.73)
  // Al girar la muñeca cambia el ángulo de apoyo. El canto une, el costado cruza en sombra.
  const segundo=fase===0&&t.s.t>.46&&sombra>.48
  const cruce=segundo||fase===2&&vuelta%3!==0||fase===1&&vuelta>1&&vuelta%2===0
  const sesgo=(cruce?.53:-.94)+.42*(sombra-.5)
  const apoyo=sesgo+.44*estable*delta(eje-sesgo)
  const ang=seguir&&mano.cruce===cruce?mano.ang+.12*delta(apoyo-mano.ang):apoyo
  mano={x,y,fase,vuelta,ang,tono:plano[k],cruce}
  const original=Math.atan2(p[n].y-p[0].y,p[n].x-p[0].x)
  const giro=delta(ang-original)*(1-.48*borde)
  const dir=original+giro,ux=Math.cos(dir),uy=Math.sin(dir)
  // Admitir los tramos que pertenecen al mismo plano, sin invadir una luz ni raspar el borde.
  const a=[[],[]]
  for(let r=0;r<2;r++){
   const signo=r?1:-1
   let distancia=0
   for(let i=m+signo;i>=0&&i<=n;i+=signo){
    const q=p[i],ant=p[i-signo]
    distancia+=Math.hypot(q.x-ant.x,q.y-ant.y)
    const arco=flujo*.17*Math.sin(2*delta(d.angulo[k]-dir))*distancia*distancia/25
    const X=2*x+signo*distancia*ux-arco*uy,Y=2*y+signo*distancia*uy+arco*ux
    if(X<0||X>=2*w||Y<0||Y>=2*h)break
    const j=indice(X/2,Y/2)
    if(d.borde[j]>.62||Math.abs(fino[j]-fino[k])>.115*esc)break
    a[r].push({x:X,y:Y,p:q.p})
   }
  }
  if(a[0].length+a[1].length<n*.78)return
  const pts=[...a[0].reverse(),p[m],...a[1]]
  if(pts.length<p.length){
   pts[0].p*=.12;pts.at(-1).p*=.12
   stats.cortes=(stats.cortes||0)+1
  }
  t.puntos=pts;t.s.a+=giro
  const tipo=cruce?'cruzados':'paralelos'
  stats[tipo]=(stats[tipo]||0)+1
 }
 return {trabajar,jerarquia:base.jerarquia}
}


;
// secuencia.js
﻿'use strict'
// Cada visita conserva sus propios recorridos. El cambio de mina corta la serie.
function secuenciar(lista,v,stats){
 const m=stats.series??={antes:0,despues:0,aireAntes:0,aireDespues:0,pares:0,tamanos:{}}
 const escala=Math.max(72,v.rango)
 const aire=(a,b)=>Math.hypot(a.fin.x-b.ini.x,a.fin.y-b.ini.y)
 function ficha(t){
  const p=t.puntos,ini=p[0],fin=p.at(-1),c=p[p.length>>1]
  const x=c.x,y=c.y,dx=fin.x-ini.x,dy=fin.y-ini.y
  const l=Math.hypot(dx,dy)||.01,k=v.indice(x/2,y/2)
  return {t,ini,fin,x,y,l,u:dx/l,w:dy/l,p:c.p*t.s.p,z:v.plano[k]/escala,
   libre:p.length>=4&&t.s.t>=.23&&l>2&&Math.abs(v.fino[k]-v.plano[k])<.09*escala}
 }
 function medir(a,b,previo){
  m[previo?'aireAntes':'aireDespues']+=aire(a,b)
  if(Math.abs(a.u*b.u+a.w*b.w)>.94&&Math.abs(a.p-b.p)<.1)m[previo?'antes':'despues']++
  if(previo)m.pares++
 }
 const f=lista.map(ficha)
 for(let i=1;i<f.length;i++)medir(f[i-1],f[i],true)
 for(let i=0;i<f.length;){
  const inicio=f[i++]
  if(!inicio.libre)continue
  let n=1,lado=0,paso=0
  while(n<7&&i<f.length){
   const a=f[i-1]
   let mejor=-1,coste=2.3,separa
   for(let j=i;j<Math.min(i+18,f.length);j++){
    const b=f[j]
    if(b.t.g!==a.t.g||!b.libre)break
    const eje=Math.abs(inicio.u*b.u+inicio.w*b.w)
    if(eje<.91||Math.abs(b.z-inicio.z)>.075||Math.abs(b.p-a.p)>.16)continue
    const dx=b.x-a.x,dy=b.y-a.y,d=dy*inicio.u-dx*inicio.w
    const alcance=6+.62*Math.min(a.l,b.l)
    if(lado*d<0||dx*dx+dy*dy>alcance*alcance)continue
    // Penalizar el viaje extra de la mano al sacar un gesto de su lugar.
    const sig=f[j+1],prev=f[j-1]
    const extra=j===i?0:aire(a,b)+aire(b,f[i])-aire(a,f[i])-aire(prev,b)+(sig?aire(prev,sig)-aire(b,sig):0)
    const valor=8*(1-eje)+Math.abs(b.p-a.p)*4+Math.abs(b.z-a.z)*6+
     (Math.abs(dx*inicio.u+dy*inicio.w)+.45*Math.abs(d-paso)+Math.max(0,extra))/alcance+
     .32*Math.abs(Math.log(b.l/a.l))+.03*(j-i)
    if(valor<coste){mejor=j;coste=valor;separa=d}
   }
   if(mejor<0)break
   const elegido=f[mejor]
   for(let j=mejor;j>i;j--)f[j]=f[j-1]
   f[i++]=elegido
   lado=lado||Math.sign(separa);paso=separa;n++
  }
  m.tamanos[n]=(m.tamanos[n]||0)+1
  if(n>1)inicio.t.serie=n
 }
 for(let i=1;i<f.length;i++)medir(f[i-1],f[i],false)
 return f.map(a=>a.t)
}

;
// anticiparPlan.js
﻿'use strict'
// Sólo anticipamos los campos de referencia que consume intervenirOVivo.
// El déficit de grafito se calcula sobre el papel real en cada visita.
const anticiparPlan=(()=>{
 const fuente=[
  'const SAT='+SAT.toString(),
  pasoO,mediaG,estructura22,planDeFondo,
  'const inicialContinuidad='+inicialContinuidad,
  'const baseApoyo='+baseApoyo,
  'const familiasO='+familiasO,
  function preparar(v){
   const {w,h}=v
   v.indice=(x,y)=>Math.min(w-1,Math.max(0,Math.floor(x)))+w*Math.min(h-1,Math.max(0,Math.floor(y)))
   const plan=familiasO(v,new Float32Array(w*h))
   const fondo=planDeFondo(v,plan)
   // Descartar cualquier campo dependiente del soporte provisional.
   plan.d={angulo:plan.d.angulo}
   const buffers=[...Object.values(plan),plan.d.angulo,...Object.values(fondo)]
    .filter(a=>ArrayBuffer.isView(a)).map(a=>a.buffer)
   postMessage({plan,fondo},buffers)
  },
  'onmessage=e=>preparar(e.data)'
 ].join(';\n')
 return ({w,h,plano,fino,masa,rango,blanco})=>{
  let worker,url,fin
  const listo=new Promise(resolve=>{fin=resolve})
  function cerrar(valor=null){
   worker?.terminate()
   if(url)URL.revokeObjectURL(url)
   worker=url=null
   fin(valor)
  }
  try{
   url=URL.createObjectURL(new Blob([fuente],{type:'text/javascript'}))
   worker=new Worker(url)
   worker.onmessage=e=>cerrar(e.data)
   worker.onerror=e=>{console.warn('Se usará el análisis local',e.message);cerrar()}
   worker.onmessageerror=()=>cerrar()
   worker.postMessage({w,h,plano,fino,masa,rango,blanco})
  }catch(e){console.warn(e.message);cerrar()}
  return {listo,cerrar}
 }
})()



;
// ejecucionExpresiva.js
'use strict'
async function dibujoExpresivo(src,c,control){
 const cuadro=control.cuadro
 async function respirar(){
  do{await cuadro();if(control.cancelado)throw new DOMException('Cancelado','AbortError')}while(control.pausa)
 }
 await respirar()
 await iniciarG(src)
 const {obra,w,h}=sesionG
 const v=obra.valores,stats=control.stats||{}
 const previo=control.modo==='series'?anticiparPlan(v):null
 try{
 const modular=prepararExpresion(v,control.modo,stats)
 const haces=['trama','series'].includes(control.modo)?criterioTrama(v,stats):control.modo==='canto'?organizarHaces(v,stats):null
 c.width=w*2;c.height=h*2
 const lap=lapizOriginalG(c)
 lap.limpiar();lap.mostrar()
 await respirar()
 const estuche=estuche22(v)
 let rasgo='',lista=[],prev,mina,actual,fase=-1,x=0,y=0,grado=-1,total=0,vuelta=0
 const nombres=['H','HB','B','2B','3B','4B','5B','6B']
 const durezas=[.04,.22,.36,.5,.63,.76,.88,1]
 function etapa(i){
  fase=i;rasgo='';vuelta=0;control.actualizar(fase,total,'',0)
 }
 function tramo(s,a,b){
  if(s!==mina||prev!==a){
   actual={s,puntos:[a],g:durezas.indexOf(s.b)}
   lista.push(actual);mina=s
  }
  actual.puntos.push(b);prev=b
 }
 function trazar(puntos,t,desgaste,a,sombra=false){
  if(puntos.length<2)return
  const s={b:estuche.elegir(puntos,t,sombra),p:t===.17?.39:.78,plano:true,t,desgaste,a,suave:sombra}
  lista.push({s,puntos,g:durezas.indexOf(s.b)})
 }
 async function ejecutar(){
  if(!lista.length)return
  lista=recorridoLibre(lista,x,y,grado,!total,vuelta++)

  // Dejar tiempo para ver el cierre incluso cuando son pocos gestos.
  const lote=fase===3||fase===4?Math.max(1,Math.ceil(lista.length/(fase===3?72:42))):Infinity
  let inicio=performance.now(),pulso=0,desde=total

  const agrupar=control.modo==='series'&&fase<=2
  if(agrupar){
    for(const gesto of lista){
     modular(gesto,fase,vuelta)
     haces.trabajar(gesto,fase,vuelta)
    }
    lista=secuenciar(lista,v,stats)
   }
   control.observar?.(fase,lista)
  let restantes=0

  const series=control.modo==='series'
  // Unidades de recorrido por cuadro nominal. El reloj compensa la duraci?n real.
  const peso=series?[.72,1,1.13,2,2.8,.58][fase]:1
  let limite=control.ritmo()/peso
  inicio=performance.now()
  for(const t of lista){
   if(!agrupar){
   modular(t,fase,vuelta)
   haces?.trabajar(t,fase,vuelta)
   }
   // Levantar al abrir la serie y recuperar el movimiento entre apoyos.
   if(t.serie)restantes=t.serie
   const cadencia=restantes?(t.serie?1.16:restantes===1?1.08:.82):1
   if(restantes)restantes--
   const {s,puntos,g}=t
   const primero=puntos[0]
   pulso+=1+Math.hypot(x-primero.x,y-primero.y)*.12+(grado!==g?48:0)
   grado=g
   for(let i=1;i<puntos.length;i++){
    const a=puntos[i-1],b=puntos[i]
    lap.tramo(s,a,b)
    pulso+=cadencia*(Math.abs(b.x-a.x)+Math.abs(b.y-a.y)+.25)*(fase===3||fase===4?2.4:1)
    if((control.ritmo()!==Infinity&&total-desde>=lote)||pulso>=limite||((i&15)===1&&performance.now()-inicio>32)){
     lap.mostrar();control.actualizar(fase,total,nombres[grado],vuelta,rasgo)
     await respirar()
     const ahora=performance.now(),ritmo=control.ritmo()
     const resto=Number.isFinite(limite)?Math.max(0,pulso-limite):0
     limite=ritmo*(series?Math.min(5,(ahora-inicio)*.06):1)/peso
     pulso=series&&Number.isFinite(ritmo)?Math.min(resto,limite*.5):0
     inicio=ahora;desde=total
    }
   }
   const ultimo=puntos.at(-1);x=ultimo.x;y=ultimo.y;total++
  }
  lap.mostrar();control.actualizar(fase,total,nombres[grado],vuelta,rasgo)
  lista=[];actual=prev=mina=null
  await respirar()
 }
 const motor={tramo,etapa,ejecutar,mostrar:lap.mostrar}
 etapa(0)
 for(const plano of planos20(obra))trazar(plano.puntos,.55,.2,plano.angulo,true)
 const grupos=inicioRetrato(detectorLocal.faces,c.width,c.height,lista)
 if(grupos.length){
  for(const grupo of grupos){
   rasgo=grupo.nombre;lista=grupo.lista
   control.actualizar(0,total,"",0,rasgo)
   await ejecutar()
  }
 }else await ejecutar()
 etapa(1)
 const aviso=previo&&setTimeout(()=>control.actualizar(1,total,'',0,'Preparando el modelado…'),350)
 const anticipado=await previo?.listo
 if(aviso)clearTimeout(aviso)
 if(previo){
  stats.anticipado=!!anticipado;control.actualizar(1,total,"",0)
  await respirar()
 }
 const plan=anticipado?.plan??familiasO(v,medirG(c,motor))
 const fondo=anticipado?.fondo??planDeFondo(v,plan)
 haces?.jerarquia(plan,fondo)
 for(let i=0;i<fondo.apoyo.length;i++){
  plan.claro[i]*=1-fondo.apoyo[i];plan.acentos[i]*=1-fondo.apoyo[i]
 }
 await intervenirOVivo(v,c,motor,plan,false)
 etapa(2)
 await intervenirOVivo(v,c,motor,plan,true)
 etapa(3)
 await terminarVivo(obra,c,trazar,motor)
 etapa(5)
 await cerrarFondo(v,c,motor,fondo)
 control.actualizar(6,total,'',0)
 }finally{previo?.cerrar()}
}

;
﻿// El motor conserva el tamaño y la lectura del papel del laboratorio.
// Cada turno se invalida al abandonar la obra o cambiar de técnica.
const etapas=['Grandes masas','Modelado amplio','Gestos cortos','Línea y trama','Acentos','Fondo','Dibujo terminado']
let cola=Promise.resolve()
function preparar(fuente,destino){
 const obra={grafito:true,phase:'Preparando papel',palette:'Papel blanco',colors:['#292828','#faf9f6']}
 const vigente=()=>Ia===obra&&!Ce?.stopped
 const papel=lienzo(1,1)
 const ctx=destino.getContext('2d')
 ctx.fillStyle='#faf9f6'
 ctx.fillRect(0,0,destino.width,destino.height)
 // El reloj del Taller tambi?n avanza con la pesta?a oculta.
 let pendiente
 obra.avanzar=()=>{if(document.hidden)pendiente?.()}
 function cuadro(){
  return new Promise(resolve=>{
   const frame=requestAnimationFrame(continuar)
   function continuar(){
    cancelAnimationFrame(frame)
    pendiente=null
    resolve()
   }
   pendiente=continuar
  })
 }
 const control={
  cuadro,
  modo:'series',
  get cancelado(){return !vigente()},
  get pausa(){return j||!ue||xe},
  ritmo:()=>ue===100||(document.hidden&&pe.value==='fast'&&ue>0)?Infinity:ue<=25?1100*(ue/25)**2:1100*60**((ue-25)/75),
  actualizar(fase,total,mina,vuelta,rasgo){
   if(!vigente())return
   obra.phase=(rasgo||etapas[fase])+(mina?' · '+mina:'')
   T=total
   ctx.drawImage(papel,0,0,destino.width,destino.height)
   if(fase===6){D=5;Ae();Pe()}
  }
 }
 cola=cola.then(async()=>{
  if(!vigente())return
  try{
   await dibujoExpresivo(fuente.toDataURL(),papel,control)
  }catch(error){
   if(!vigente()||error.name==='AbortError')return
   console.error('Grafito',error)
   Ce.stopped=true
   alert('No se pudo completar el dibujo en grafito. Probá con otra referencia.')
  }finally{sesionG=null}
 })
 return obra
}
return {preparar}

})()
