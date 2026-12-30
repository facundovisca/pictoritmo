// Pastel seco · Estudio 10 · papel arena
window.pastelPictoritmo=(()=>{
﻿'use strict'
const azarDe=s=>()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296)
const acotar=(v,a=0,b=1)=>Math.max(a,Math.min(b,v))
const valor=c=>.26*c[0]+.64*c[1]+.10*c[2]
const rgb=h=>h.match(/../g).map(x=>parseInt(x,16))
const soportes={arena:'c9b599',humo:'989894',azul:'66798a',arcilla:'ac6851',marfil:'f6f0df'}
const barras=(`161521 303038 4d4950 68656a 8d8988 a9a8a2 cdcbc1 e9e7de fffdf3
241e28 443032 693b34 8c5540 b67454 d9956a f4bb8d f6d6b4 fff0d4
411b32 742037 a93442 d74540 f36a52 eb9087 f0aba8 f7c7be ffe6d6
392332 763b54 a45166 cc6483 e993ae e6b4c3 b499b0 856382 54395b
542e22 975327 c07926 e09335 f8b93f ffda64 fbe59c fff1ba e1c390
353529 60542d 94753b b49a51 ceb960 d6d88b b3bb5e 919739 596429
172d27 264a35 396236 548845 76a854 9abe7d b7cd9e d7e6bc 859577
0f2931 16494d 156969 188884 51aba0 82c4b7 b4e0cd 567775 355356
121c32 213451 305274 3a749c 4697c7 79b9d3 a6d2e4 cce5eb e4f3f5
20204a 2e3e83 385fbd 6083d4 829ee3 a2b7dd 677f9c 93a4b5 becbd0
302040 513874 705093 8773ad a28fbe c0b2d7 ddd1e7 484558 77778b 090f15 19181a 241c1a 292739 37333b 120e15`).split(/\s+/).map(rgb)
class Papel {
 constructor(canvas,w,h,papel,semilla=29173){
  this.w=canvas.width=w;this.h=canvas.height=h
  const n=w*h,ctx=this.ctx=canvas.getContext('2d'),rnd=azarDe(semilla)
  const tono=this.tono=rgb(soportes[papel])
  const img=this.img=ctx.createImageData(w,h),d=this.d=img.data
  const grano=this.grano=new Float32Array(n),carga=this.carga=new Float32Array(n)
  this.cupo=new Float32Array(n)
  const fibras=Float32Array.from({length:n},rnd)
  // Relieve compartido: irregularidades finas, mechones y ondulación del soporte.
  function tejido(ancho,alto){
   const stride=Math.ceil(w/ancho)+2
   const f=Float32Array.from({length:stride*(Math.ceil(h/alto)+2)},rnd)
   return (x,y)=>{
    const X=x/ancho,Y=y/alto,i=Math.floor(X),j=Math.floor(Y),k=i+j*stride,u=X-i,v=Y-j
    return (1-v)*(f[k]*(1-u)+f[k+1]*u)+v*(f[k+stride]*(1-u)+f[k+stride+1]*u)
   }
  }
  const fibra=tejido(4.3,1.9),fondo=tejido(11,8)
  this.apoyo=new Float32Array(n)
  for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){
   const f=fibra(x,y),hueco=fondo(x,y)
   const z=grano[i]=.12+.33*fibras[i]+.31*f+.12*hueco
   this.cupo[i]=2.35+1.2*(1-z)+.48*hueco
   const l=(z-.5)*30+(f-.5)*4
   for(let j=0;j<3;j++)d[4*i+j]=tono[j]+l
   d[4*i+3]=255
  }
  this.mostrar()
 }
 mostrar(){this.ctx.putImageData(this.img,0,0)}
 marcar({x,y,a,l,b,p,barra,tipo,curva=0,roce=0,gradacion=0,perfil=null}){
  const {w,h,d,carga,cupo,grano,apoyo}=this,col=barras[barra]
  const u=Math.cos(a),v=Math.sin(a),lado=tipo==='lateral',punta=tipo==='punta'
  const margen=b+Math.abs(curva)+2,dx=Math.abs(u*l*.5)+margen,dy=Math.abs(v*l*.5)+margen
  const x0=Math.max(0,Math.floor(x-dx)),x1=Math.min(w-1,Math.ceil(x+dx)),y0=Math.max(0,Math.floor(y-dy)),y1=Math.min(h-1,Math.ceil(y+dy))
  const medio=b*.5, sentido=u>=0?1:-1, vertical=v>=0?1:-1
  const costado=Math.sin(a*2+barra)>.0?1:-1
  // El lateral apoya una cara gastada. El canto carga un labio y pierde el otro.
  const inclinacion=lado?.14:punta?.02:.085
  let deposito=0
  for(let j=vertical>0?y0:y1;j>=y0&&j<=y1;j+=vertical)for(let i=sentido>0?x0:x1;i>=x0&&i<=x1;i+=sentido){
   const s=(i-x)*u+(j-y)*v,t=s*2/l
   if(Math.abs(t)>1.22)continue
   const q=(j-y)*u-(i-x)*v-curva*(1-t*t)
   const k=i+w*j,z=grano[k],libre=1-carga[k]/cupo[k]
   const ancho=medio*(1-(punta?.51:lado?.12:.19)*t*t-.11*t)
   if(ancho<.15||Math.abs(q)>ancho+.7||libre<.012)continue
   const franja=q*costado/ancho
   const avance=t+inclinacion*franja
   const borde=(1-Math.abs(franja))*(lado?4:punta?5:franja>0?9:1.35)
   const extremo=(1-Math.abs(avance))*(lado?3.4:punta?5:4)
   const veta=.05*Math.sin(q*1.7+barra)+.06*Math.sin(.72*q+.05*s+barra)
   // La carga de los tres apoyos se interpola a lo largo de la barra.
   // Asentar en el primer tramo y levantar más despacio al salir.
   let apoyoLocal=1,mano=1
   if(perfil){
    const z=acotar(Math.abs(t)/.64)
    mano=perfil[1]+(perfil[t<0?0:2]-perfil[1])*z*z*(3-2*z)
    const h=acotar((1-Math.abs(t))/(t<0?.30:.48))
    apoyoLocal=h*h*(3-2*h)
   }
   const contacto=apoyoLocal*acotar(Math.min(borde,extremo)+.15+(z-.5)*(lado?2.35:2.15)+veta)
   if(!contacto)continue
   apoyo[k]+=.17*p*mano*contacto
   const descarga=1-gradacion*(.55*franja*franja+.38*t*t+.12*t)
   const presion=acotar(p*mano*apoyoLocal*descarga*(1-.31*t*t-.19*t+(lado?.12:punta?0:.39)*franja)+veta)
   // El polvo inicial se engancha en las crestas. El roce de sucesivas pasadas
   // lleva parte de la carga al valle incluso si el contacto inicial fue débil.
   const llenado=acotar(apoyo[k]*.34+carga[k]*.19)
   const alcanza=acotar((z+.69*presion+.34*llenado-(lado?.54:punta?.48:.52))*7)
   const toma=alcanza+(1-alcanza)*(.065+.29*presion+.39*llenado)
   const masa=contacto*descarga*toma*(.14+.86*presion)*acotar(.85+veta+(z-.5)*.46,.35,1)*Math.pow(libre,1.25)
   if(masa<.004)continue
   apoyo[k]+=contacto*presion
   const tapa=1-Math.exp(-(lado?4.05:punta?4.25:4.65)*masa)
   const vecino=k-Math.round(u*2)-w*Math.round(v*2)
   const mezcla=roce*(lado?.78:.32)*presion*Math.min(1,carga[k])
   const arrastre=vecino>=0&&vecino<w*h&&Math.abs(vecino%w-i)<=2&&carga[vecino]>.22?mezcla*.38:0
   for(let m=0;m<3;m++){
    const ix=k*4+m,antes=d[ix]
    const polvo=col[m]*(1-mezcla)+antes*mezcla
    d[ix]=antes+(polvo-antes)*tapa+(arrastre?(d[vecino*4+m]-antes)*arrastre:0)
   }
   carga[k]=Math.min(cupo[k],carga[k]+masa*(.88+.27*presion))
   deposito+=masa
  }
  return deposito
 }
}


barras.push(...'271927 1b293c 342042 3d2220 193234 253025 513348 354161 573421 304943 211923 1a1c25'.split(' ').map(rgb))
soportes.blanco='ffffff'

;
﻿'use strict'
const etapas=['Encaje','Grandes masas','Planos de color','Volumen','Tramas y transiciones','Detalles','Luces y acentos']
const distancia=(a,b)=>Math.sqrt(.25*(a[0]-b[0])**2+.43*(a[1]-b[1])**2+.18*(a[2]-b[2])**2+.34*(valor(a)-valor(b))**2)
const entre=(a,b,f)=>a.map((c,i)=>c+(b[i]-c)*f)

const croma=c=>Math.max(...c)-Math.min(...c)
﻿// La caja se prepara antes de tocar la hoja. Los votos cuentan familias de
// valor, matices locales y acentos pequeños que se perderían por superficie.
function prepararCaja(guia,w,h,q){
 const votos=barras.map(()=>0),medios=[],seleccion=new Set()
 function votar(color,peso){
  let j=0,menor=Infinity
  for(let i=0;i<barras.length;i++){
   const d=distancia(color,barras[i])
   if(d<menor){j=i;menor=d}
  }
  votos[j]+=peso
  return j
 }
 for(let y=0;y<h;y+=9)for(let x=0;x<w;x+=9){
  const c=guia(x,y),v=valor(c),salto=distancia(guia(x+5,y),guia(x,y+5))
  const peso=1+acotar(salto/48)+acotar(croma(c)/94)
  votar(c,peso)
  votar(c.map(k=>acotar(k+.23*(k-v),0,255)),peso*.55)
  if(v>=q(.15)&&v<=q(.85))medios.push(c)
 }
 const usadas=votos.map((_,j)=>j).filter(j=>votos[j]>0).sort((a,b)=>votos[b]-votos[a])
 for(const test of [c=>valor(c)<=q(.08)+10,c=>valor(c)>=q(.92)-10,c=>croma(c)>85]){
  const i=usadas.find(j=>test(barras[j]))
  if(i!==undefined)seleccion.add(i)
 }
 // Conservar los extremos y un recorrido de valores para las mezclas.
 for(const j of [99,8,1,3,4,6])seleccion.add(j)
 const cupo=Math.min(36,16+Math.round(usadas.length*.30))
 while(seleccion.size<cupo&&seleccion.size<barras.length){
  let mejor=-1,elegida
  for(const i of usadas){
   if(seleccion.has(i))continue
   let d=Infinity
   for(const j of seleccion)d=Math.min(d,distancia(barras[i],barras[j]))
   const peso=d*Math.sqrt(votos[i])
   if(peso>mejor){mejor=peso;elegida=i}
  }
  if(elegida===undefined)break
  seleccion.add(elegida)
 }
 // Papel cercano a las masas medias, con margen para subir y bajar de valor.
 const opciones=Object.entries(soportes).map(([id,hex])=>{
  const papel=rgb(hex),v=valor(papel)
  let suma=0
  for(const c of medios){
   const par=(c[0]-c[2])*(papel[0]-papel[2])<0
   suma+=Math.min(80,distancia(c,papel))-(par?4:0)-10*acotar(1-distancia(c,papel)/30)
  }
  const costo=suma/Math.max(1,medios.length)+.34*Math.abs(v-(q(.15)+q(.85))*.5)
  return {id,costo}
 }).sort((a,b)=>a.costo-b.costo)
 return {paleta:[...seleccion].sort((a,b)=>valor(barras[a])-valor(barras[b])),sugerido:opciones[0].id}
}

function barraPara(paleta,obj,actual,opacidad){
 // El tono se juzga junto a lo ya depositado. La barra puede compensar una base cálida o fría.
 let mejor=Infinity,elegida=0
 for(const j of paleta){
  const c=barras[j],mezcla=entre(actual,c,opacidad)
  const exceso=Math.max(0,croma(c)-croma(obj)-12)
  const v=distancia(mezcla,obj)+.29*distancia(c,obj)+.40*exceso*acotar(1-croma(obj)/54)
  if(v<mejor){mejor=v;elegida=j}
 }
 return elegida
}
function construir(img,canvas,papel,semilla=29173,caja=0){
 const escala=840/Math.max(img.width,img.height)
 const w=Math.max(1,Math.round(img.width*escala)),h=Math.max(1,Math.round(img.height*escala))
 const azar=azarDe(semilla)
 const niveles=estudiarMasas(img),historial=[],cuaderno=[],bitacora=[]
 const planos=new Map()
 function mapa(lado){
  if(planos.has(lado))return planos.get(lado)
  const c=document.createElement('canvas'),W=c.width=Math.max(1,Math.round(w/lado)),H=c.height=Math.max(1,Math.round(h/lado))
  const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(img,0,0,W,H)
  const d=g.getImageData(0,0,W,H).data
  function leer(x,y){
   const i=4*(acotar(Math.floor(x*W/w),0,W-1)+W*acotar(Math.floor(y*H/h),0,H-1))
   return [d[i],d[i+1],d[i+2]]
  }
  planos.set(lado,leer);return leer
 }
 const guia=mapa(3),muestras=[]
 for(let y=0;y<h;y+=7)for(let x=0;x<w;x+=7)muestras.push(valor(guia(x,y)))
 muestras.sort((a,b)=>a-b)
 const q=p=>muestras[Math.floor(p*muestras.length)],rango=Math.max(48,q(.95)-q(.05))
 const ids=estuches[caja].ids;const {paleta,sugerido}=ids?{paleta:ids,sugerido:papel}:prepararCaja(guia,w,h,q)
 if(papel==='auto')papel=sugerido
 const hoja=new Papel(canvas,w,h,papel,semilla)
 function mirar(x,y,r){
  let R=0,G=0,B=0,ocup=0
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
   const k=acotar(Math.round(x+i*r),0,w-1)+acotar(Math.round(y+j*r),0,h-1)*w
   R+=hoja.d[4*k];G+=hoja.d[4*k+1];B+=hoja.d[4*k+2];ocup+=hoja.carga[k]/hoja.cupo[k]
  }
  return {color:[R/9,G/9,B/9],ocup:ocup/9}
 }
 // El orden espacial de las familias se decide antes de tocar el papel.
 // Revisar el plano antes de modelar. La dirección de una transición que persiste
 // a dos escalas pesa más que la de una variación local sin continuidad.
 function revisar(x,y,a,fuerza,radio,obj,ocup){
  const u=Math.cos(a),v=Math.sin(a),r=Math.max(4,radio)
  const fino=mapa(3),amplio=mapa(9)
  function banda(f,s,t){
   let suma=[0,0,0]
   for(const j of [-1,0,1]){
    const c=f(x-v*s*r+u*j*r*t,y+u*s*r+v*j*r*t)
    for(let i=0;i<3;i++)suma[i]+=c[i]/3
   }
   return suma
  }
  const l=banda(fino,-1,.72),d=banda(fino,1,.72)
  const paso=valor(l)-valor(d)
  const salto=valor(banda(amplio,-2,1))-valor(banda(amplio,2,1))
  const acorde=paso*salto>0?acotar(Math.abs(salto)/Math.max(8,Math.abs(paso))):0
  const corte=acotar(distancia(l,d)/rango*3.2)
  const duro=acotar(corte*(.42+.58*acorde)+.38*fuerza)
  const pintado=(X,Y)=>mirar(X,Y,1.4).color
  const iz=banda(pintado,-1,.72),de=banda(pintado,1,.72)
  const saltoReal=valor(iz)-valor(de)
  const claro=valor(obj)
  const relieve=claro-(valor(l)+valor(d))*.5
  const actual=valor(pintado(x,y))-(valor(iz)+valor(de))*.5
  const resuelto=paso*saltoReal>=0&&Math.abs(saltoReal)>.86*Math.abs(paso)&&Math.abs(relieve-actual)<12
  const suavidad=(1-duro)*(.55+.45*acorde)
  const union=acotar(suavidad+Math.max(0,Math.abs(saltoReal)-Math.abs(paso)-7)/65)*(1-duro*.72)
  const falta=acotar((Math.abs(paso-saltoReal)+Math.abs(relieve-actual))/rango*3)
  const desigual=Math.max(0,distancia(iz,de)-distancia(l,d))
  const saltoDeColor=distancia(entre(iz,de,.5),obj)
  const roce=acotar((desigual-4)/20)*acotar(1-duro*1.25)*acotar(1-saltoDeColor/90)
  return {duro,union:Math.max(union,roce),resuelto,falta,acorde,roce}
 }

 ﻿﻿// Estimar si el cambio atraviesa todo el plano o pertenece a una textura.
 function graduar(m,fase,meta,ocup,ficha,limite){
  if(fase<2||fase>4||ocup>.73||m.l<9)return null
  const {x,y}=m,radio=fase===2?11:7
  const centro=guia(x,y)
  let exceso=0,contraste=0,ruido=0,vx=0,vy=0
  const actual=mirar(x,y,2).color
  for(let i=0;i<4;i++){
   const u=Math.cos(i*Math.PI/4),v=Math.sin(i*Math.PI/4)
   const lado=(k)=>guia(x+k*u*radio,y+k*v*radio)
   const a=lado(-1),b=lado(1)
   const paso=distancia(a,b)
   ruido+=distancia(centro,entre(a,b,.5))*.25
   const real=entre(mirar(x-u*radio,y-v*radio,2).color,mirar(x+u*radio,y+v*radio,2).color,.5)
   exceso+=.25*(distancia(actual,real)-distancia(centro,entre(a,b,.5)))
   const grad=valor(b)-valor(a)
   vx+=u*grad;vy+=v*grad
   contraste=Math.max(contraste,paso)
  }
  const continuo=acotar(1-ruido/20)*acotar((88-contraste)/46)
  const giro=acotar(Math.hypot(vx,vy)/38)
  const union=continuo*Math.max(giro,acotar((exceso-4)/15))
  // La textura que cambia de dirección en distancias cortas conserva el canto.
  const fino=mapa(1.6)
  let rotura=0
  for(const [dx,dy] of [[3,0],[0,3],[2,2],[2,-2]]){
   rotura+=distancia(fino(x,y),entre(fino(x+dx,y+dy),fino(x-dx,y-dy),.5))*.25
  }
  if(union<.26+(fase===4?.17:0)+acotar((rotura-2)/10)*.64)return null
  const eje=Math.atan2(vy,vx)+Math.PI/2
  const dif=Math.atan2(Math.sin(2*(eje-m.a)),Math.cos(2*(eje-m.a)))/2
  const a=m.a+dif*giro*.85
  const u=Math.cos(a),v=Math.sin(a)
  let l=m.l
  while(l>9&&[-1,1].some(s=>distancia(centro,guia(x+s*u*l*.46,y+s*v*l*.46))>limite*.85))l*=.8
  ficha.gradaciones++
  return {...m,a,l,b:Math.min(m.b*(1+.28*union),radio*2.15),tipo:'lateral',
   p:m.p*(.97-.21*union),roce:.65+.29*union,curva:m.curva*.45,gradacion:union}
 }

function* gestos(m,g,fase,fuerza,meta,ocup,ficha,leer,limite){
  const suave=graduar(m,fase,meta,ocup,ficha,limite)
  if(suave){yield suave;return}
  // Frotar los saltos accidentales. Abrir el color en los planos con espacio.
  if(fase<2||fase>4||m.roce>.9||ocup>.69||fuerza>.73||m.l<13||
     g.lista.length<3||g.peso<.09||valor(meta)<32||valor(meta)>231){
   yield m;return
  }
  // Separar colores cuando el plano pide una dirección y aún falta pigmento.
  const falta=distancia(mirar(m.x,m.y,2).color,meta)
  const abanico=fase===2 ? fuerza>.14&&fuerza<.52&&falta>26 :
    (fuerza>.10||g.peso>.3)&&(fase===4||m.tipo==='canto'||croma(meta)>46)
  if(!abanico){yield m;return}
  const base=barras[m.barra]
  let segunda=m.barra,mejor=distancia(base,meta)+7
  // Dos barras próximas en valor. Evaluar su relación vistas a distancia.
  for(const j of paleta){
   const c=barras[j],separacion=distancia(c,base)
   if(separacion<17||separacion>60||Math.abs(valor(c)-valor(meta))>27||
      croma(c)>croma(meta)+38)continue
   // Contraponer temperaturas solo si la pareja conserva el valor de la forma.
   const par=(base[0]-base[2])*(c[0]-c[2])<0
   const costo=distancia(entre(base,c,.36),meta)+.09*separacion-(par?2:0)
   if(costo<mejor){mejor=costo;segunda=j}
  }
﻿  // Primero localizar apoyos sobre el mismo plano. Una sola posición
  // disponible pide una mancha contenida en lugar de una raya aislada.
  const ang=m.a+(1-fuerza)*.74*Math.atan2(Math.sin(2*(g.a-m.a)),Math.cos(2*(g.a-m.a)))/2
  const u=Math.cos(ang),v=Math.sin(ang),n=m.b>9?4:3
  const ancho=m.b/n*1.27,paso=ancho*(.69+.13*fuerza)
  const centro=leer(m.x,m.y),sitios=[]
  for(let i=0;i<n;i++){
   const t=2*i/(n-1)-1,q=(i-(n-1)/2)*paso
   const x=m.x-v*q+u*t*m.l*.065,y=m.y+u*q+v*t*m.l*.065
   if(x<0||x>=w||y<0||y>=h||mirar(x,y,1.2).ocup>.78||distancia(leer(x,y),centro)>limite)continue
   const a=ang+t*(.025+.035*fuerza)
   let l=m.l*(1.05-.14*t*t)
   while(l>6&&[-1,1].some(s=>distancia(leer(x+s*Math.cos(a)*l*.46,y+s*Math.sin(a)*l*.46),centro)>limite))l*=.76
   sitios.push({i,x,y,t,a,l})
  }
  if(sitios.length<2||sitios.at(-1).i-sitios[0].i+1!==sitios.length){
   ficha.reunidas++
   yield {...m,tipo:'lateral',p:m.p*.88,perfil:[.8,1,.75]}
   return
  }
  ficha.abanicos++
  const familia={}
  // La barra secundaria se apoya entre vecinos ya depositados.
  const [union]=sitios.splice(Math.floor(sitios.length/2),1)
  for(const sitio of [...sitios,union]){
   const {x,y,t,a,l}=sitio,fin=sitio===union
   const dx=Math.cos(a)*l*.32,dy=Math.sin(a)*l*.32
   const banda=[-1,0,1].map(s=>{
    const X=x+s*dx,Y=y+s*dy,estado=mirar(X,Y,1.2)
    const objetivo=entre(meta,leer(X,Y),.34)
    const pendiente=distancia(estado.color,objetivo)
    const aporte=pendiente-distancia(entre(estado.color,barras[segunda],.40),objetivo)
    return {pendiente,aporte,ocup:estado.ocup}
   })
   const cambiar=fin&&segunda!==m.barra&&banda[1].ocup<.7&&
    banda.filter(z=>z.aporte>0).length>=2&&banda.reduce((s,z)=>s+z.aporte,0)>0
   const punta=cambiar&&fase===4&&fuerza>.28
   const perfil=banda.map(z=>(.63+.51*acotar(z.pendiente/38))*(1-.24*z.ocup))
   if(cambiar)ficha.duetos++
   ficha.rayas++
   yield {...m,x,y,a,l,b:Math.max(1.45,ancho*(punta?.8:1)),tipo:punta?'punta':fase===2&&!fin?'lateral':'canto',
    barra:cambiar?segunda:m.barra,p:acotar(m.p*(1-.08*t)),curva:m.curva*.32,roce:fase===2?.32:.14,
    perfil,familia,ultimo:fin,secundario:cambiar}
  }
 }

 function* pintar(){
  for(let fase=0;fase<etapas.length;fase++){
   const ficha={fase:etapas[fase],gestos:0,suficiente:0,reserva:0,lleno:0,secundario:0,integrados:0,perdidos:0,fundidos:0,reunidas:0,abanicos:0,duetos:0,rayas:0,papel:0,gradaciones:0}
   bitacora.push(ficha)
   const paso=[16,27,15,9,6.6,3.8,2.35][fase]
   const b=[2.2,40,20,10,5.2,3.4,2.6][fase]
   const ancho=fase===1||fase===2
   const radio=[11,22,12,7,5,3.2,2.5][fase]
   const leer=mapa([10,25,14,8,5,3,1.6][fase])
   const nivel=niveles.get([8,8,24,64,64,64,64][fase])
   const region=(x,y)=>nivel.ids[acotar(Math.floor(x*nivel.width/w),0,nivel.width-1)+nivel.width*acotar(Math.floor(y*nivel.height/h),0,nivel.height-1)]
   const grupos=new Map(),campo=mapa(Math.max(3,radio*.85)),celda=paso*4.3
   for(let j=0;j<h;j+=paso)for(let i=0;i<w;i+=paso){
    const x=Math.min(w-1,i+azar()*paso),y=Math.min(h-1,j+azar()*paso)
    const id=region(x,y),masa=nivel.palette[id],local=leer(x,y)
    let obj=entre(local,[masa.r,masa.g,masa.b],[.42,.50,.23,.08,0,0,0][fase])
    const iz=campo(x-radio,y),de=campo(x+radio,y),ar=campo(x,y-radio),ab=campo(x,y+radio)
    const gx=valor(de)-valor(iz),gy=valor(ab)-valor(ar)
    const borde=Math.hypot(gx,gy),energia=Math.hypot(distancia(iz,de),distancia(ar,ab))
    const fuerza=acotar(energia/rango*3.2)
    const claro=valor(obj),alto=claro>=q(.94),bajo=claro<=q(.09)
    const relieve=Math.abs(claro-(valor(iz)+valor(de)+valor(ar)+valor(ab))*.25)
    if((fase===0&&fuerza<.55)||(fase===5&&fuerza<.33&&relieve<.11*rango)||(fase===6&&(!(alto||bajo||relieve>.085*rango)||fuerza<.4&&relieve<.10*rango))){
     ficha.secundario++;continue
    }
    const llave=Math.floor(x/celda)+':'+Math.floor(y/celda)+':'+(fase<4?id:0)
    if(!grupos.has(llave))grupos.set(llave,{id,x,y,a:(azar()-.5)*1.6+(fase%2?-.55:.56),lista:[],peso:0})
    const grupo=grupos.get(llave)
    const eje=Math.atan2(gy,gx)+Math.PI/2
    const dif=Math.atan2(Math.sin(2*(eje-grupo.a)),Math.cos(2*(eje-grupo.a)))/2
    const afin=fase===0?1:acotar(borde/rango*4)*(fase===4?.72:.96)
    const a=grupo.a+afin*dif+(azar()-.5)*(.28-.17*afin)
    grupo.lista.push({x,y,obj:acordar(obj,ids),a,fuerza,alto,bajo,relieve})
    grupo.peso=Math.max(grupo.peso,fuerza)
   }
   const cola=[...grupos.values()].sort((a,b)=>fase<3?nivel.palette[b.id].size-nivel.palette[a.id].size||a.id-b.id:b.peso-a.peso)
   for(const grupo of cola){
    let previa=-1
    grupo.lista.sort((a,b)=>(a.y-b.y)*Math.cos(grupo.a)-(a.x-b.x)*Math.sin(grupo.a))
    for(const {x,y,obj,a,fuerza,alto,bajo,relieve} of grupo.lista){
     const {color,ocup}=mirar(x,y,Math.max(1,b*.29))
     if(ocup>(fase<4?.65:.94)){ficha.lleno++;continue}
     if(fase<5&&fase>0&&ocup<.14&&fuerza<.19&&distancia(obj,hoja.tono)<30&&Math.abs(valor(obj)-valor(hoja.tono))<22){ficha.papel++;continue}
     const error=distancia(color,obj),contraste=distancia(hoja.tono,obj)
     if(fase<3&&((alto&&fase===1&&valor(hoja.tono)>195)||contraste<17&&fuerza<.25)){ficha.reserva++;continue}
     const revision=fase>=3?revisar(x,y,a,fuerza,radio,obj):null
     const fundir=fase>=3&&fase<=4&&revision.roce>.26&&ocup>.12&&ocup<.72
     const tolerancia=[0,11,13,14,15,13,10][fase]
     if(fase>=5&&error<19&&fuerza<.78){ficha.suficiente++;continue}
     if(!fundir&&error<tolerancia+(1-fuerza)*(fase===4?12:4)){ficha.suficiente++;continue}
     if(!fundir&&fase===4&&error<31&&fuerza<.22&&ocup>.33){ficha.suficiente++;continue}

     const unir=revision?.union||0
     if(fase>=5&&revision.resuelto&&revision.falta<.32&&error<36){
      ficha.perdidos++;continue
     }
     if(fase===4&&unir>.35&&ocup>.55&&error<30){ficha.lleno++;continue}
     const integrar=fundir||fase>=3&&fase<=4&&unir>.27
     const tipo=ancho||integrar?'lateral':fase===0||fase>=5?'punta':'canto'
     const presion=[.22,.30,.36,.44,.48,.65,.88][fase]
     const p=acotar(presion+.14*fuerza+.08*(azar()-.5)+.10*acotar(error/95)-.17*ocup-.11*unir,.18,.97)
     const meta=fase===0?entre(hoja.tono,obj,.65):obj.map(c=>acotar(c+.095*(c-valor(obj))+(fase>=5?.16*(c-valor(color)):0),0,255))
     if(integrar)ficha.integrados++
     if(fundir)ficha.fundidos++

     // Un tono puente solo si el papel exageró el desnivel entre planos.
     let objetivo=integrar?entre(meta,color,.14*unir):meta
     if(integrar && revision.roce>.12 && !alto && !bajo){
      const r=radio*.85,dx=r*Math.sin(a),dy=-r*Math.cos(a)
      const puente=entre(mirar(x+dx,y+dy,2).color,mirar(x-dx,y-dy,2).color,.5)
      const afin=acotar(1-distancia(puente,meta)/36)*revision.roce
      objetivo=entre(objetivo,puente,.46*afin)
     }
     // Recuperar el matiz de una sombra relacionada con el plano mayor.
     if(fase>=2 && valor(obj)<102){
      const familia=entre(obj,mapa(12)(x,y),.24)
      const peso=acotar((102-valor(obj))/58)*acotar((croma(familia)-5)/22)
      objetivo=objetivo.map((c,k)=>acotar(c+.35*peso*(familia[k]-valor(familia)),0,255))
     }
     let barra=barraPara(paleta,objetivo,color,fase===0?.9:acotar(.48+p*.44+.16*unir,.50,.94))
     if(previa>=0&&distancia(barras[previa],meta)<distancia(barras[barra],meta)+4&&distancia(barras[previa],barras[barra])<31)barra=previa
     previa=barra
     const u=Math.cos(a),v=Math.sin(a)
     let largo=[35,85,56,38,29,14,9][fase]*(.68+.63*azar()),iz=0,de=0
     const salto=Math.max(1,largo/10),limite=Math.max(19,rango*[.32,.29,.23,.2,.17,.15,.13][fase])
     for(const signo of [-1,1]){
      let hasta=salto
      for(let t=salto;t<=largo*.5;t+=salto){
       if(distancia(leer(x+signo*t*u,y+signo*t*v),leer(x,y))>limite)break
       hasta=t
      }
      if(signo<0)iz=hasta;else de=hasta
     }
     const anchoReal=b*(integrar?1+.88*unir:1)*(.74+.49*azar())*(1-(ancho?.54:.32)*fuerza)
     const m={x:x+(de-iz)*u*.5,y:y+(de-iz)*v*.5,a,l:Math.max(iz+de,anchoReal*1.12),b:anchoReal,p,barra,tipo,curva:(azar()-.5)*.135*(iz+de),roce:fundir?.98:integrar?.74:fase===3?.39:ancho?.20:.05}
     if(fundir){m.p*=.78;m.b*=1.3;m.l*=.87}
     for(const tr of gestos(m,grupo,fase,fuerza,meta,ocup,ficha,leer,limite)){
     if(hoja.marcar(tr)>0){
      historial.push(tr);ficha.gestos++;yield {fase,m:tr}
     }
     }
    }
   }
   hoja.mostrar()
   cuaderno.push(canvas.toDataURL('image/png'))
   yield {fase,fin:true}
  }
 }
 return {hoja,paleta,papel,sugerido,historial,cuaderno,bitacora,iter:pintar()}
}






;
﻿'use strict'
// Índices de la caja física del 07. Las columnas son recorridos de sombra a luz.
const estuches=[
 ['Original','Selección automática para esta imagen.'],
 ['Tierra','Tierras tostadas, ocres y verdes oliva.',[
 [101,36,37,12,13,14,44,15,17,8],
 [99,45,46,47,48,49,50,51,43,8],
 [101,10,2,3,4,5,6,7,8]]],
 ['Luminosa','Lavanda, celeste y marfil con luces de albaricoque.',[
 [99,72,97,98,88,89,79,80,8],
 [104,27,35,93,94,95,96,7,8],
 [63,71,70,68,69,61,8],
 [10,19,29,13,23,24,15,16,17,8],
 [47,48,44,42,43,8]]],
 ['Cromática','Azules y rojos vivos entre medios tonos quebrados.',[
 [99,81,82,83,84,85,86,80,8],
 [104,18,19,20,21,22,23,25,8],
 [99,54,55,56,58,60,61,8],
 [36,38,13,14,40,42,43,8],
 [63,65,67,70,69,8],
 [1,2,97,98,4,5,6,7]]],
 ['Cálida','Cobre, ocre y ámbar con sombras de pizarra.',[
 [101,36,37,11,12,13,14,15,16,17,8],
 [104,18,20,21,22,24,26,8],
 [45,46,47,48,39,40,44,41,42,43,8],
 [99,71,97,98,5,6,7,8]]],
 ['Fría','Azul mineral, jade y violeta con acentos de siena.',[
 [99,72,73,74,75,76,77,78,79,80,8],
 [99,63,64,65,66,67,68,69,61,8],
 [104,90,91,92,93,94,95,96,8],
 [1,97,98,88,89,7,8],
 [12,44,17]]]
].map(([nombre,nota,series])=>({nombre,nota,ids:series?[...new Set(series.flat())].sort((a,b)=>valor(barras[a])-valor(barras[b])):null}))

// El pintor aproxima cada plano con dos barras que encierran su valor.
// La separación de matices compite con el parecido al motivo y la cercanía tonal.
function acordar(c,ids){
 if(!ids)return c
 const perfil=estuches.findIndex(e=>e.ids===ids)
 const luz=valor(c),intensidad=croma(c)
 // Los extremos quedan anclados. Luminosa prefiere escalones más claros en medios tonos.
 const v=luz+(perfil===2?17*Math.sin(Math.PI*luz/255):0)
 const acento=acotar((intensidad-26)/76)
 const objetivo=perfil===2?intensidad*.78:perfil===3?intensidad*(.95+.25*acento):intensidad
 const temperatura=c[0]-c[2]
 let mejor=Infinity,meta=c
 for(let k=0;k<ids.length;k++){
  const a=barras[ids[k]],va=valor(a)
  if(va>v&&k>0)break
  if(v-va>52&&k+1<ids.length)continue
  for(let j=k;j<ids.length;j++){
   const b=barras[ids[j]],vb=valor(b)
   if(vb<v&&j+1<ids.length)continue
   const mezcla=entre(a,b,acotar((v-va)/Math.max(.01,vb-va)))
   let coste=distancia(c,mezcla)+.12*(vb-va)+.10*distancia(a,b)
   if(perfil>1){
    const temp=mezcla[0]-mezcla[2],saturacion=croma(mezcla)
    // Evitar teñir las zonas de reposo. Admitir contrapuntos cuando la
    // temperatura de origen es clara y se justifica romper la dominante.
    coste+=.20*Math.abs(saturacion-objetivo)+.22*Math.max(0,saturacion-objetivo-10)
    if(temp*temperatura<0)coste+=Math.min(9,Math.abs(temperatura)*.18)
    if(perfil===3)coste-=.13*acento*Math.min(saturacion,objetivo)
    if(perfil===4){
     // En los medios tonos dejar sitio a los ocres, sin perder las sombras frías.
     const ocre=mezcla[1]-mezcla[2]
     coste-=.26*Math.min(36,Math.max(0,ocre))
     if(temp<0)coste+=Math.abs(temp)*(.55-.45*acento)
    }
    if(perfil===5&&temp>0)coste+=temp*(.95-.52*acento)
   }
   if(coste<mejor){mejor=coste;meta=mezcla}
   if(vb-v>48)break
  }
 }
 return meta
}

;
﻿function ordenar(lista,anterior){
 // Mantener la familia junta aun si cambia la barra. Su caja cubre
 // también la zona de arrastre de cada gesto.
 const paquetes=[]
 for(const m of lista){
  if(m.familia&&paquetes.at(-1)?.[0].familia===m.familia)paquetes.at(-1).push(m)
  else paquetes.push([m])
 }
 lista=paquetes.map(p=>p[0])
 const cajas=paquetes.map(p=>{
  let dx=0,dy=0
  for(const m of p){
  const margen=m.b+Math.abs(m.curva)+6
  dx=Math.max(dx,Math.abs(m.x-p[0].x)+Math.abs(Math.cos(m.a)*m.l/2)+margen)
   dy=Math.max(dy,Math.abs(m.y-p[0].y)+Math.abs(Math.sin(m.a)*m.l/2)+margen)
  }
  return [dx,dy]
 })
 const deps=lista.map((m,i)=>{
  const d=[]
  for(let j=0;j<i;j++)if(Math.abs(m.x-lista[j].x)<=cajas[i][0]+cajas[j][0]&&Math.abs(m.y-lista[j].y)<=cajas[i][1]+cajas[j][1])d.push(j)
  return d
 })
 const hechos=new Set(),sal=[]
 while(hechos.size<lista.length){
  let mejor=Infinity,k
  lista.forEach((m,i)=>{
   if(hechos.has(i)||deps[i].some(j=>!hechos.has(j)))return
   const t=anterior
   const costo=t?Math.hypot(t.x-m.x,t.y-m.y)+(t.barra===m.barra?0:95)+18*Math.abs(Math.sin(t.a-m.a))+25*Math.abs(t.p-m.p)+(t.tipo===m.tipo?0:30):i
   if(costo<mejor){mejor=costo;k=i}
  })
  hechos.add(k);sal.push(...paquetes[k]);anterior=sal.at(-1)
 }
 return sal
}
function estudio(img,canvas,papel,semilla=29173,agrupar=true,caja=0){
 if(!agrupar)return construir(img,canvas,papel,semilla,caja)
 const plan=construir(img,document.createElement('canvas'),papel,semilla,caja)
 const hoja=new Papel(canvas,plan.hoja.w,plan.hoja.h,plan.papel,semilla),historial=[]
 function* ejecutar(){
  let lote=[]
  for(const s of plan.iter){
   if(s.m)lote.push(s.m)
   if(!s.fin&&(lote.length<96||s.m.familia&&!s.m.ultimo))continue
   for(const m of ordenar(lote,historial.at(-1))){
    hoja.marcar(m);historial.push(m);yield {fase:s.fase,m}
   }
   lote=[]
   if(s.fin){
    hoja.mostrar()
    if(canvas.toDataURL()!==plan.cuaderno[s.fase])throw Error('Cambió una mezcla en '+s.fase)
    yield s
   }
  }
 }
 return {...plan,hoja,historial,original:plan.historial,iter:ejecutar()}
}

;
﻿const colorBarra=i=>'#'+barras[i].map(v=>v.toString(16).padStart(2,'0')).join('')
function preparar(fuente,destino,caja,semilla){
 const papel=document.createElement('canvas'),ctx=destino.getContext('2d')
 let motor=estudio(fuente,papel,'arena',semilla,true,caja),credito=0
 function mostrar(){
  motor.hoja.mostrar()
  ctx.drawImage(papel,0,0,destino.width,destino.height)
 }
 mostrar()
 return {
  pastel:true,phase:etapas[0],palette:estuches[caja].nombre,colors:motor.paleta.map(colorBarra),
  avanzar(ms,velocidad){
   if(!motor)return
   const ritmo=velocidad<=25?1100*(velocidad/25)**2:1100*60**((velocidad-25)/75)
   credito+=Math.min(ms,100)*ritmo/1000
   const hasta=performance.now()+(velocidad===100?65:22)
   if(credito<1)return
   while(credito>=1){
    const paso=motor.iter.next()
    if(paso.done){
     mostrar()
     motor=null
     D=5
     Ae()
     Pe()
     return
    }
    this.phase=etapas[paso.value.fase]
    if(paso.value.fin)break
    T++
    credito--
    if(performance.now()>=hasta)break
   }
   mostrar()
  }
 }
}
return {preparar,estuches:estuches.map(({nombre,nota,ids})=>({nombre,nota,colores:ids?.map(colorBarra)}))}
})()
