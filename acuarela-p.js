// Acuarela P · La simulación conserva el plan del Taller en 576 y pinta en 864.
;(() => {
'use strict'
const preparar = Ca
Ca = function prepararAcuarelaP(fuente){
 // Solo la creación de esta obra necesita el soporte de mayor resolución.
 const motor = Ma
 let obra
 try {
  instalarSoporte()
  obra = preparar(fuente)
 } finally {
  Ma = motor
 }
 if(!obra?.wash)return obra
 const datos={}
 agrupar(obra,fuente,datos)
 construir(obra,fuente,datos)

 // El Taller muestra y archiva el papel físico. Las decisiones intermedias
 // siguen leyendo el lienzo de planificación del tamaño original.
 const lavado=obra.wash, paso=lavado.step
 const plan=obra.canvas, detalles=obra.finishDetails
 obra.finishDetails=function(){
  obra.canvas=plan
  try { detalles.call(obra) }
  finally { obra.canvas=lavado.grande }
 }
 obra.canvas=lavado.grande
 const cierre=acentuar(obra,fuente)
 lavado.step=function(marca,n,r){
  if(marca?.puntaFinal)lavado.apoyar(marca,1,4)
  else paso.call(this,marca,n,r)
  // Tras el secado, encolar una pasada. La siguiente se decide solo
  // después de pintar la anterior, respetando el reloj y la pausa del Taller.
  if(!obra.detailPending && T===obra.lines.length){
   const siguiente=cierre.next()
   if(!siguiente.done){
    for(const m of siguiente.value){
     m.puntaFinal=true
     obra.lines.push({phase:'Punta fina',mark:m})
    }
   }
  }
 }
 return obra
}


// El lienzo de planificación sigue en 576. Solo el simulador físico cambia de escala.
function instalarSoporte(){
 const crear=Ma
 Ma=function(hoja,w,h,grano){
  const grande=document.createElement('canvas')
  grande.width=Math.round(w*1.5);grande.height=Math.round(h*1.5)
  const sx=grande.width/w,sy=grande.height/h,s=Math.sqrt(sx*sy)
  const motor=crear(grande,grande.width,grande.height,grano)
  const gl=grande.getContext('webgl2'),ctx=hoja.getContext('2d')
  let pasos=0
  const mostrar=()=>{motor.show();ctx.drawImage(grande,0,0,w,h)}
  function apoyar(m,n,r){
   motor.step(m,n,r)
   if(++pasos%192===0){gl.finish();if(gl.isContextLost())throw Error('WebGL interrumpido')}
  }
  return {grande,show:mostrar,print:motor.print,dispose:motor.dispose,apoyar,
   step(m,n,r){
    if(!m)return apoyar(m,n,r)
    const [a,b,...resto]=m.brush
    apoyar({...m,path:m.path.map((v,i)=>v*(i%2?sy:sx)),brush:[a*s,b*s,...resto]},n,r)
   }}
 }
}
// Reservar las luces antes de la primera aguada. Las veladuras siguientes
// deciden según la claridad del papel y la continuidad del plano.
function construir(obra,fuente,registro){
 const plan=obra.canvas,{width:w,height:h}=plan
 const c=document.createElement('canvas');c.width=w;c.height=h
 const ctx=c.getContext('2d',{willReadFrequently:true})
 function leer(im){
  ctx.drawImage(im,0,0,w,h)
  const d=ctx.getImageData(0,0,w,h).data
  return Float32Array.from({length:w*h},(_,i)=>(.299*d[i*4]+.587*d[i*4+1]+.114*d[i*4+2])/255)
 }
 const foto=leer(fuente),valores=foto.slice().sort()
 const q=t=>valores[Math.floor(t*valores.length)],rango=q(.95)-q(.05)
 if(rango<.1)return
 const id=(x,y)=>Math.min(w-1,Math.max(0,Math.round(x)))+w*Math.min(h-1,Math.max(0,Math.round(y)))
 const paso=(x,a,b)=>Math.max(0,Math.min(1,(x-a)/(b-a)))
 function capa(fase){
  obra.wash.show()
  const papel=leer(plan)
  const info=registro[fase]={reservas:0,transparentes:0,decididos:0}
  for(const t of obra.lines){
   const m=t.mark
   if(t.phase!==fase||!m||m.ink[1]<=0)continue
   const [a,b,c,d]=m.path,x=(a+c)/2,y=(b+d)/2,r=m.brush[0]
   let valor=0,real=0,entorno=0
   for(let j=0;j<12;j++){
    const u=Math.cos(j*Math.PI/6)*r,v=Math.sin(j*Math.PI/6)*r
    const k=id(x+.46*u,y+.46*v)
    valor+=foto[k]/12;real+=papel[k]/12;entorno+=foto[id(x+1.55*u,y+1.55*v)]/12
   }
   const luz=paso(valor,q(.70),Math.max(q(.98),q(.70)+.04))
   const relieve=paso((valor-entorno)/rango,.015,.14)
   const claro=paso((valor-q(.05))/rango,.05,.48)
   const reserva=Math.max(luz*.86,relieve*claro*.75)
   const cubierto=paso(valor-real,-.18,.015)
   const ancho=fase==='Aguada'||fase==='Veladuras'
   const dilucion=ancho?.28+.48*reserva:.12*claro+.5*reserva*cubierto
   m.ink[1]*=1-dilucion
   if(reserva>.45)info.reservas++
   if(dilucion>.2)info.transparentes++
   if(!ancho){
    const afirmar=paso((entorno-valor)/rango,.05,.23)*paso(real-valor,.02,.26)
    m.ink[1]*=1+.48*afirmar
    m.ink[0]*=1-.65*afirmar
    if(afirmar>.35)info.decididos++
   }
  }
 }
 const step=obra.wash.step
 obra.wash.step=function(...args){
  const fase=obra.lines[T-1]?.phase
  if(['Aguada','Veladuras','Formas','Volumen','Acentos'].includes(fase)&&!registro[fase]){
   if(['Veladuras','Volumen'].includes(fase))step.call(this,null,3,1)
   capa(fase)
  }
  return step.apply(this,args)
 }
}

// Comparar una marca con el cambio de valor que sostiene a ambos lados.
function agrupar(obra,fuente,datos){
 const plan=obra.canvas,{width:w,height:h}=plan
 const c=document.createElement('canvas');c.width=w;c.height=h
 const g=c.getContext('2d',{willReadFrequently:true})
 const leer=im=>{
  g.drawImage(im,0,0,w,h)
  const d=g.getImageData(0,0,w,h).data
  return Float32Array.from({length:w*h},(_,i)=>(.299*d[i*4]+.587*d[i*4+1]+.114*d[i*4+2])/255)
 }
 const foto=leer(fuente),orden=foto.slice().sort()
 const rango=orden[Math.floor(.95*w*h)]-orden[Math.floor(.05*w*h)]
 if(rango<.10)return
 const indice=(x,y)=>Math.min(w-1,Math.max(0,Math.round(x)))+w*Math.min(h-1,Math.max(0,Math.round(y)))
 const dirs=Array.from({length:12},(_,j)=>[Math.cos(j*Math.PI/6),Math.sin(j*Math.PI/6)])
 const limitar=x=>Math.min(1,Math.max(0,x))
 let papel
 datos.revision={}
 const paso=obra.wash.step
 obra.wash.step=function(m,...args){
  const fase=obra.lines[T-1]?.phase
  const ancho=fase==='Formas'||fase==='Veladuras'
  if(m&&m.ink[1]<0&&['Rasgos','Recuperar luces'].includes(fase)){
    const ink=m.ink.slice()
    ink[1]*=.47
    return paso.call(this,{...m,ink},...args)
  }
  if(!m||m.ink[1]<=0||!(ancho||['Volumen','Acentos','Punta fina'].includes(fase)))return paso.call(this,m,...args)
  const info=datos.revision[fase]??={vistas:0,suaves:0,velos:0}
  if(info.vistas++%180===0){obra.wash.show();papel=leer(plan)}
  const [a,b,c,d]=m.path,x=(a+c)/2,y=(b+d)/2
  const r=Math.max(m.brush[0]*.9,Math.min(w,h)*.012)
  let centro=0,real=0,irregular=0,plano=0
  const muestras=[]
  for(const [u,v] of dirs){
   const i=indice(x+.56*r*u,y+.56*r*v)
   centro+=foto[i]/12;real+=papel[i]/12
   muestras.push(foto[i])
  }
  for(let j=0;j<12;j++){
   irregular+=Math.abs(muestras[j]-muestras[(j+1)%12])/12
   plano+=Math.abs(muestras[j]-muestras[(j+6)%12])/12
  }
  const trama=limitar((irregular-.035*rango)/(.155*rango))*limitar(1.6-plano/(irregular+.01))
  const ink=m.ink.slice(),brush=m.brush.slice()
  if(ancho){
    const falta=limitar((real-centro-.045)/.28)
    const grupo=limitar((irregular-.035*rango)/(.11*rango))
    const mancha=grupo*limitar((.9-centro)/.36)
    ink[1]*=1-.41*mancha
    ink[1]+=mancha*falta*.085
    ink[0]*=1+.28*mancha
    brush[0]*=1+.21*mancha;brush[1]*=1+.21*mancha
    if(mancha>.3)info.velos++
  }else{
   // Un acento lineal debe sobrevivir a lo largo del recorrido.
   const l=Math.hypot(c-a,d-b)||1,u=(c-a)/l,v=(d-b)/l
   let apoyo=0
   for(const s of [-1,-.5,0,.5,1]){
    const X=x+s*r*u,Y=y+s*r*v
    const iz=indice(X-r*v,Y+r*u),de=indice(X+r*v,Y-r*u)
    const rel=p=>(p[iz]+p[de])*.5-p[indice(X,Y)]
    apoyo+=limitar((rel(foto)-.5*rel(papel)-.06*rango)/(.18*rango))/5
   }
   const ruido=limitar((irregular-.022*rango)/(.12*rango))
   const continuo=limitar((apoyo-.32)/.44)
   const soltar=Math.max(trama,ruido*.88)*(1-.9*continuo)
   const suelto=limitar(1-continuo)
   const lavar=(.4+.6*ruido)*suelto
   brush[0]*=1+lavar*.7
   brush[1]*=1+lavar*.48
   ink[0]+=.20*lavar
   ink[1]*=(1-.72*soltar)/(1+lavar*1.4)
   ink[2]*=1-.55*lavar
   if(soltar>.45)info.suaves++
  }
  return paso.call(this,{...m,ink,brush},...args)
 }
}

// El último gesto solo se justifica donde una diferencia acotada se ha
// perdido. Nunca trazar un contorno continuo ni seguir el grano de la foto.
function* acentuar(obra,fuente){
 const hoja=obra.wash.grande,{width:w,height:h}=hoja
 const c=document.createElement('canvas');c.width=w;c.height=h
 const ctx=c.getContext('2d',{willReadFrequently:true})
 function leer(im){
  ctx.drawImage(im,0,0,w,h)
  const d=ctx.getImageData(0,0,w,h).data
  const l=Float32Array.from({length:w*h},(_,i)=>(.299*d[i*4]+.587*d[i*4+1]+.114*d[i*4+2])/255)
  return {d,l}
 }
 const {l:foto,d}=leer(fuente),registro=[]
 const tono=ba(P,Na.index),usado=new Uint8Array(w*h)
 const id=(x,y)=>Math.min(w-1,Math.max(0,Math.round(x)))+w*Math.min(h-1,Math.max(0,Math.round(y)))
 const direcciones=Array.from({length:8},(_,j)=>[Math.cos(j*Math.PI/8),Math.sin(j*Math.PI/8)])
 const valores=foto.slice().sort(),rango=valores[Math.floor(.95*w*h)]-valores[Math.floor(.05*w*h)]
 if(rango<.1)return registro
 const escala=Math.max(.42,rango)
 for(const r of [6,2.75]){
  obra.wash.show()
  const {l:papel}=leer(hoja),lista=[],marcas=[]
  const salto=Math.ceil(r*.6),margen=Math.ceil(2*r)
  for(let y=margen;y<h-margen;y+=salto)for(let x=margen;x<w-margen;x+=salto){
   const k=id(x,y)
   if(usado[k])continue
   let mejor=.068*escala,gesto
   for(const [u,v] of direcciones){
    const a=id(x+u*r,y+v*r),b=id(x-u*r,y-v*r)
    const ancho=(foto[a]+foto[b])/2-foto[k]
    if(Math.abs(ancho)<.06*escala)continue
    const signo=Math.sign(ancho)
    const ambos=Math.min(signo*(foto[a]-foto[k]),signo*(foto[b]-foto[k]))
    if(ambos<.012*escala)continue
    let falta=0,soporte=0
    for(const t of [-.7,0,.7]){
     const X=x-v*r*t,Y=y+u*r*t,i=id(X,Y)
     const contraste=(p,s)=>(p[id(X+s*u,Y+s*v)]+p[id(X-s*u,Y-s*v)])/2-p[i]
     const meta=signo*contraste(foto,r)
     soporte+=Math.min(meta,signo*contraste(foto,1.6*r))/3
     falta+=(meta-signo*contraste(papel,r))/3
    }
    // La punta vuelve solo si el cambio de plano se prolonga o concentra
    // un contraste pequeño y fuerte. Evitar calcar la textura de la fuente.
    const relieve=Math.min(falta,soporte)
    const continuidad=Math.min(1,ambos/Math.max(.01,Math.abs(ancho)*.52))
    const valor=relieve*(.55+.45*continuidad)*(1+.55*Math.max(0,.55-papel[k]))
    if(valor>mejor){mejor=valor;gesto={x,y,k,u,v,signo,valor}}
   }
   if(gesto)lista.push(gesto)
  }

  // Un acento puede ordenar un plano amplio o recuperar una luz peque?a.
  // Lo comparamos con los vecinos antes de comprometer la punta.
  const pasoLocal=Math.round(Math.min(w,h)*.055)
  const pico=new Float32Array(w*h)
  for(const g of lista){
   const {x,y,k,signo}=g
   let ancho=0,visible=0
   for(const [u,v] of direcciones)for(const s of [-1,1]){
    const i=id(x+s*u*pasoLocal*.52,y+s*v*pasoLocal*.52)
    ancho+=signo*(foto[i]-foto[k])/16
    visible+=signo*(papel[i]-papel[k])/16
   }
   const estructura=Math.max(0,Math.min(1,ancho/(.24*escala)))
   const resuelto=Math.max(0,Math.min(1,visible/Math.max(.1,ancho)))
   g.prioridad=g.valor*(.48+.82*estructura)*(1-.46*resuelto)
   pico[k]=g.prioridad
  }
  let oscuros=0,luces=0,omitidos=0
  for(const g of lista){
   let max=0,sum=0,n=0
   const radio=Math.floor(pasoLocal/salto)*salto
   for(let j=-radio;j<=radio;j+=salto)for(let i=-radio;i<=radio;i+=salto){
    if(i*i+j*j>radio*radio)continue
    const a=pico[id(g.x+i,g.y+j)]
    max=Math.max(max,a);sum+=a;n++
   }
   const umbral=Math.max((r>4?.089:.116)*escala,.32*max+1.2*sum/n)
      // Exigir un eje largo o una luz aislada en un plano tranquilo.
   const {x,y,u,v,signo,k}=g
   let sosten=0,saltos=0
   for(const lado of [-1,1]){
    for(const t of [.65,1.15,1.7,2.3]){
     const X=x-lado*v*r*t,Y=y+lado*u*r*t
     const medio=foto[id(X,Y)]
     const tono=(foto[id(X+u*r,Y+v*r)]+foto[id(X-u*r,Y-v*r)])*.5
     if(signo*(tono-medio)>.075*escala)sosten++
     if(Math.abs(medio-foto[k])>.18*escala)saltos++
    }
   }
   const aislado=sum/n<.006*escala&&g.prioridad>.22*escala
   g.activo=g.prioridad>=umbral&&((sosten>=5&&saltos<=4)||aislado)
   if(!g.activo)omitidos++
  }
  for(const {x,y,k,u,v,signo,valor} of lista.filter(g=>g.activo).sort((a,b)=>b.prioridad-a.prioridad)){
   if(usado[k])continue
   const extremo=s=>{
    let j=.32
    for(;j<2.3;j+=.25){
     const i=id(x-s*v*j*r,y+s*u*j*r)
     if(usado[i]||Math.abs(foto[i]-foto[k])>.08*escala)break
    }
    return [x+.5-s*v*j*r,y+.5+s*u*j*r]
   }
   const path=[...extremo(-1),...extremo(1)]
   const pigmento=tono.mix(d,k*4,foto[k])
   const carga=signo>0?Math.min(.73,valor*2.85)*pigmento.load:-Math.min(.58,valor*2.15)
   const m={path,brush:[r*.49,r*.29,1,2],ink:[.009,carga,signo>0?pigmento.stain:.22,.06],color:pigmento.color,settle:.55,tilt:[0,0]}
   // Asentar la punta y soltarla. Cada segmento deposita pigmento real.
   const [x0,y0,x1,y1]=path,lon=Math.hypot(x1-x0,y1-y0)
   if(lon<r*1.7)continue; const tramos=lon>r*1.5?3:1
   const fuerza=Math.min(1,valor/.21)
   for(let j=0;j<tramos;j++){
    const inicio=j/tramos,fin=(j+1)/tramos
    const presion=tramos===1?1:[.64,1,.4][j]
    const ancho=r*(.32+.23*fuerza)*Math.sqrt(presion)
    const marca={...m,path:[x0+(x1-x0)*inicio,y0+(y1-y0)*inicio,x0+(x1-x0)*fin,y0+(y1-y0)*fin],brush:[ancho,ancho*.82,1,2],ink:[.105,carga*presion*(.5+.5*fuerza),m.ink[2],.12]}
    marcas.push(marca)
   }
   if(signo>0)oscuros++;else luces++
   for(let j=-margen;j<=margen;j++)for(let i=-margen;i<=margen;i++)
    if(Math.abs(i*u+j*v)<r*1.12&&Math.abs(j*u-i*v)<r*1.9)usado[id(x+i,y+j)]=1
  }
  registro.push({r,oscuros,luces,omitidos})
  if(marcas.length)yield marcas
 }
 if(registro.some(p=>p.oscuros+p.luces))obra.wash.apoyar(null,3,1)
 obra.wash.show()
 return registro
}

})()
