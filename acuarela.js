// Las cinco capas aprobadas en el ensayo 08. Mantener el orden de aplicación.
const acuarelaBase = Ca
Ca = function prepararAcuarela(fuente) {
 const obra=acuarelaBase(fuente)
 if(!obra)return obra
 continuidad(obra,fuente)
 rasgos(obra,fuente)
 volumen(obra,fuente)
 matiz(obra,fuente)
 bordes(obra,fuente)
 return obra

 // Atenuar pigmento en trazos de detalle sin contraste local en la fuente.
 function continuidad(obra,fuente){
  const {width:w,height:h}=obra.canvas
  const hoja=document.createElement('canvas')
  hoja.width=w;hoja.height=h
  const ctx=hoja.getContext('2d')
  ctx.drawImage(fuente,0,0,w,h)
  const rgb=ctx.getImageData(0,0,w,h).data
  const indice=(x,y)=>4*(Math.max(0,Math.min(w-1,Math.round(x)))+
    w*Math.max(0,Math.min(h-1,Math.round(y))))
  function ajustar({phase,mark}){
   if(!mark||!['Formas','Acentos','Punta fina'].includes(phase))return
   const [a,b,c,d]=mark.path,x=(a+c)/2,y=(b+d)/2
   const r=Math.max(1,Math.min(...mark.brush.slice(0,2))*.55)
   const centro=indice(x,y)
   let contraste=0
   for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
    const vecino=indice(x+i*r,y+j*r)
    for(let k=0;k<3;k++)contraste=Math.max(contraste,Math.abs(rgb[centro+k]-rgb[vecino+k]))
   }
   const contrasteNormalizado=Math.max(0,Math.min(1,(contraste-8)/40))
   const fuerza=phase==='Formas'?.38:.85
   mark.ink[1]*=1-fuerza*(1-contrasteNormalizado)
  }
  obra.lines.forEach(ajustar)
  const terminar=obra.finishDetails
  obra.finishDetails=function(){
   const inicio=this.lines.length
   terminar.call(this)
   this.lines.slice(inicio).forEach(ajustar)
  }
 }

 // Segunda pasada de pincel casi seco en formas pequeñas de contraste perdido.
 function rasgos(obra,fuente){
  const {width:w,height:h}=obra.canvas
  const hoja=document.createElement('canvas')
  hoja.width=w;hoja.height=h
  const ctx=hoja.getContext('2d')
  function leer(img){
   ctx.drawImage(img,0,0,w,h)
   const p=ctx.getImageData(0,0,w,h).data
   return Float32Array.from({length:w*h},(_,i)=>(.299*p[i*4]+.587*p[i*4+1]+.114*p[i*4+2])/255)
  }
  const foto=leer(fuente),final=obra.finishDetails
  obra.finishDetails=function(){
   const pintura=leer(this.canvas)
   final.call(this)
   const candidatos=[]
   const densidad=new Float32Array(w*h)
   for(let y=13;y<h-13;y++)for(let x=13;x<w-13;x++){
    const i=x+w*y
    let luz=0,base=0,altos=0,bajos=0
    for(const r of [4,12])for(const k of [1,w,w+1,w-1]){
     const a=i-r*k,b=i+r*k
     luz+=(foto[a]+foto[b])/16
     base+=(pintura[a]+pintura[b])/16
     if(Math.min(foto[a],foto[b])>foto[i]+.075)bajos++
     if(Math.max(foto[a],foto[b])<foto[i]-.075)altos++
    }
    const delta=foto[i]-luz,claro=delta>0
    const falta=(delta-(pintura[i]-base))*(claro?1:-1)
    const apoyo=claro?altos:bajos
    if(apoyo<2||Math.abs(delta)<.105||falta<.07)continue
    const peso=falta*(1+apoyo/6)*Math.abs(delta)
    candidatos.push({x,y,i,claro,falta,peso})
    densidad[i]=peso
   }
   // Favorecer conjuntos de contrastes cercanos sobre puntos aislados.
   for(const c of candidatos){
    let suma=0
    for(let j=-8;j<=8;j+=2)for(let k=-8;k<=8;k+=2)suma+=densidad[c.i+j*w+k]
    c.peso*=Math.min(1,suma/3)
   }
   candidatos.sort((a,b)=>b.peso-a.peso)
   const ocupada=new Uint8Array(w*h),trazos=[]
   for(const {x,y,i,claro,falta,peso} of candidatos){
    if(peso<.009)break
    if(ocupada[i])continue
    const dx=foto[i+1]-foto[i-1],dy=foto[i+w]-foto[i-w]
    const a=Math.atan2(dx,-dy),u=Math.cos(a),v=Math.sin(a)
    function largo(signo){
     let t=.45
     while(t<3&&Math.abs(foto[i+Math.round(signo*t*u)+w*Math.round(signo*t*v)]-foto[i])<.09)t+=.5
     return signo*(t-.25)
    }
    const l=largo(-1),r=largo(1)
    const carga=claro?-Math.min(.71,falta*1.55):Math.min(.88,falta*1.85)
    trazos.push({phase:'Rasgos',mark:{path:[x+.5+l*u,y+.5+l*v,x+.5+r*u,y+.5+r*v],brush:[1.55,1,1,2],ink:[.006,carga,.1,.06],color:[.92,.98,1],settle:.5,tilt:[0,0]}})
    for(let j=-1;j<=1;j++)ocupada.fill(1,i+j*w-1,i+j*w+2)
    if(trazos.length>=480)break
   }
   const fin=this.lines.findIndex(t=>t.phase==='Secado')
   this.lines.splice(fin<0?this.lines.length:fin,0,...trazos)
  }
 }

 // Construir planos intermedios con pinceladas tangentes al cambio de valor.
 function volumen(obra,fuente){
  const {width:w,height:h}=obra.canvas
  const hoja=document.createElement('canvas')
  hoja.width=w;hoja.height=h
  const ctx=hoja.getContext('2d')
  ctx.drawImage(fuente,0,0,w,h)
  const rgb=ctx.getImageData(0,0,w,h).data
  const {mix}=ba(P,Na.index)
  const luz=Float32Array.from({length:w*h},(_,i)=>(.299*rgb[4*i]+.587*rgb[4*i+1]+.114*rgb[4*i+2])/255)
  const media=i=>(2*luz[i]+luz[i-1]+luz[i+1]+luz[i-w]+luz[i+w])/6
  const propuestas=[]
  for(let y=12;y<h-12;y+=2)for(let x=12;x<w-12;x+=2){
   const i=x+y*w,v=media(i)
   let sombra=0,claro=0
   const tono=[0,0,0]
   for(const k of [1,w,w+1,w-1]){
    for(const r of [5,11]){
     const a=i+k*r,b=i-k*r
     sombra+=Math.max(0,Math.min(media(a),media(b))-v)
     claro+=Math.max(0,v-Math.max(media(a),media(b)))
     for(let c=0;c<3;c++)tono[c]+=(rgb[4*a+c]+rgb[4*b+c])/16
    }
   }
   const diferencia=tono.map((n,c)=>rgb[4*i+c]-n)
   const color=(Math.max(...diferencia)-Math.min(...diferencia))/255
   const fuerza=Math.max(sombra/8+.48*color,claro/8)
   if(fuerza<.052)continue
   const dx=media(i+2)-media(i-2),dy=media(i+w*2)-media(i-w*2)
   const ang=Math.atan2(dx,-dy)
   propuestas.push({x,y,i,v,fuerza,ang,levantar:claro>sombra+4*color})
  }
  const usados=new Uint8Array(w*h),planos=[]
  for(const {x,y,i,v,fuerza,ang,levantar} of propuestas.sort((a,b)=>b.fuerza-a.fuerza)){
   if(usados[i])continue
   const u=Math.cos(ang),t=Math.sin(ang)
   function extremo(signo){
    let r=1
    while(r<6&&Math.abs(media(i+Math.round(signo*r*u)+w*Math.round(signo*r*t))-v)<.095)r++
    return [x+.5+signo*(r-.7)*u,y+.5+signo*(r-.7)*t]
   }
   const m=mix(rgb,4*i,v)
   const carga=levantar?-Math.min(.53,fuerza*1.45):Math.min(.64,fuerza*1.8)*m.load
   planos.push({phase:'Volumen',mark:{path:[...extremo(-1),...extremo(1)],brush:[2.8,2,1,2],
    ink:[.036*m.water,carga,m.stain*.65,m.grain],color:m.color,settle:m.settle,tilt:[0,0]}})
   for(let j=-3;j<=3;j++)usados.fill(1,i+j*w-3,i+j*w+4)
   if(planos.length>=720)break
  }
  const inicio=obra.lines.findIndex(t=>t.phase==='Acentos')
  if(inicio>=0)obra.lines.splice(inicio,0,...planos)
 }

 // Recuperar superficies pequeñas cuyo color difiere del entorno.
 function matiz(obra,fuente){
  const {width:w,height:h}=obra.canvas
  const hoja=document.createElement('canvas')
  hoja.width=w;hoja.height=h
  const ctx=hoja.getContext('2d')
  ctx.drawImage(fuente,0,0,w,h)
  const rgb=ctx.getImageData(0,0,w,h).data
  const {mix}=ba(P,Na.index)
  const manchas=[]
  const radio=Math.max(2,Math.round(Math.max(w,h)/144))
  const salto=radio*3
  const rango=a=>Math.max(...a)-Math.min(...a)
  for(let y=salto;y<h-salto;y+=radio)for(let x=salto;x<w-salto;x+=radio){
   const i=x+y*w
   const promedio=r=>[0,1,2].map(c=>{
    let suma=0
    for(const k of [1,w,w+1,w-1])suma+=rgb[4*(i+r*k)+c]+rgb[4*(i-r*k)+c]
    return suma/8
   })
   const centro=promedio(Math.floor(radio/2)),entorno=promedio(salto)
   const cambio=centro.map((v,c)=>v-entorno[c])
   const intensidad=Math.min(1,(rango(cambio)-17)/36,(rango(centro)-14)/30)
   if(intensidad<=0)continue
   const valor=(.299*centro[0]+.587*centro[1]+.114*centro[2])/255
   if(valor<.1||valor>.91)continue
   const media=cambio.reduce((a,b)=>a+b)/3
   const tinte=centro.map((v,c)=>Math.max(0,Math.min(255,v+2.4*(cambio[c]-media))))
   const m=mix(tinte,0,valor)
   const luz=j=>.299*rgb[4*j]+.587*rgb[4*j+1]+.114*rgb[4*j+2]
   const ang=Math.atan2(luz(i+1)-luz(i-1),luz(i-w)-luz(i+w))
   const dx=Math.cos(ang)*radio*.45,dy=Math.sin(ang)*radio*.45
   const color=m.color.map((p,c)=>.45*p-.55*Math.log((tinte[c]+30)/285))
   const marca={path:[x-dx,y-dy,x+dx,y+dy],brush:[radio*.85,radio*.8,1,2],color,settle:m.settle,tilt:[0,0]}
   for(const carga of [-.56*intensidad,.82*intensidad*m.load])
    manchas.push({phase:'Matiz',mark:{...marca,ink:[.025*m.water,carga,.12,m.grain]}})
  }
  obra.lines.push(...manchas)
 }

 // Ajustar la humedad de las capas intermedias sin reducir la carga de pigmento.
 function bordes(obra,fuente){
  const {width:w,height:h}=obra.canvas
  const hoja=document.createElement('canvas')
  hoja.width=w;hoja.height=h
  const ctx=hoja.getContext('2d')
  ctx.drawImage(fuente,0,0,w,h)
  const p=ctx.getImageData(0,0,w,h).data
  const luz=Float32Array.from({length:w*h},(_,i)=>(.299*p[i*4]+.587*p[i*4+1]+.114*p[i*4+2])/255)
  const leer=(x,y)=>luz[Math.min(h-1,Math.max(0,Math.round(y)))*w+Math.min(w-1,Math.max(0,Math.round(x)))]
  const limitar=x=>Math.max(0,Math.min(1,x))
  for(const {phase,mark} of obra.lines){
   if(!mark||!['Veladuras','Formas','Volumen'].includes(phase)||mark.ink[1]<=0)continue
   const [a,b,c,d]=mark.path,x=(a+c)/2,y=(b+d)/2
   const r=Math.max(2,(mark.brush[0]+mark.brush[1])*.45)
   // Diferencia sostenida entre dos franjas paralelas a una posible frontera.
   let borde=0
   for(const [u,v] of [[1,0],[0,1],[.707,.707],[.707,-.707]]){
    let cerca=0,lejos=0
    for(const j of [-.65,0,.65]){
     const xx=x-j*r*v,yy=y+j*r*u
     const salto=k=>leer(xx+k*u,yy+k*v)-leer(xx-k*u,yy-k*v)
     cerca+=salto(.45*r)/3
     lejos+=salto(r)/3
    }
    if(cerca*lejos>0)borde=Math.max(borde,Math.min(Math.abs(cerca),Math.abs(lejos)))
   }
   const seco=limitar((borde-.035)/.14)
   const humedo=phase==='Volumen'?0:limitar((.095-borde)/.085)
   mark.ink[0]*=1+1.45*humedo-.73*seco
   mark.ink[2]*=1-.55*humedo
   mark.ink[2]+=(1-mark.ink[2])*.46*seco
  }
 }
}
