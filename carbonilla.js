// Carbonilla ? Ensayo 05. Se conserva la intensidad de cada huella al exportar.
window.carbonillaPictoritmo = (() => {
 function motor(canvas,tono){
  const original=ua.create(canvas,tono)
  return {...original,draw(trazo,progreso){
   return contacto(original,trazo,trazo.grano,progreso)
  }}
 }

 function preparar(fuente,papel,semilla,tono,cara){
  const lines=da(fuente,semilla,cara)
  presion(lines,fuente)
  orientar(lines,fuente)
  const textura=medirTextura(fuente)
  for(const trazo of lines)trazo.grano=textura(trazo)
  return {lines,engine:motor(papel,tono),gomaPendiente:true}
 }

 // Al terminar las masas, la goma se ejecuta como parte del dibujo animado.
 // Los acentos se calculan en la siguiente pasada sobre el papel ya corregido.
 function recuperar(obra,fuente,papel,semilla){
  obra.gomaPendiente=false
  const pasos=levantar(fuente,papel,obra.tone,semilla)
  for(const paso of pasos)obra.lines.push(paso)
  return pasos.length>0
 }

 // Ensayo 01. La carga de carbón responde al valor de la foto en la huella de la barra.
 function presion(plan,fuente){
  const {width:w,height:h}=fuente
  const p=fuente.getContext('2d').getImageData(0,0,w,h).data
  function oscuro(x,y){
   const i=4*(Math.min(w-1,Math.max(0,Math.round(x)))+w*Math.min(h-1,Math.max(0,Math.round(y))))
   return 1-(.24*p[i]+.68*p[i+1]+.08*p[i+2])/255
  }
  for(const t of plan){
   if(!['mass','model','planes'].includes(t.mode))continue
   const {x,y}=t.points[t.points.length>>1],r=t.size*.55
   const valor=(2*oscuro(x,y)+oscuro(x-r,y)+oscuro(x+r,y)+oscuro(x,y-r)+oscuro(x,y+r))/6
   const factor=.72+.75*Math.min(1,Math.max(0,(valor-.32)/.55))
   t.pressure=Math.min(1,t.pressure*factor)
  }
 }

 // Ensayo 03. Orientar la pasada según los bordes que atraviesan la huella.
 function orientar(plan,fuente){
  const {width:w,height:h}=fuente
  const rgb=fuente.getContext('2d').getImageData(0,0,w,h).data
  const gris=Float32Array.from({length:w*h},(_,i)=>
   (.24*rgb[4*i]+.68*rgb[4*i+1]+.08*rgb[4*i+2])/255)
  const limitar=x=>Math.max(0,Math.min(1,x))
  const luz=(x,y)=>gris[Math.max(0,Math.min(w-1,Math.round(x)))+
   w*Math.max(0,Math.min(h-1,Math.round(y)))]
  let cambios=0
  for(const trazo of plan){
   const mezcla=trazo.mode==='blend'
   if(!mezcla&&trazo.tool!==1)continue
   const puntos=trazo.points,{x,y}=puntos[puntos.length>>1]
   const paso=Math.max(2,trazo.size*.25)
   let xx=0,yy=0,xy=0
   for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){
    const a=x+i*paso,b=y+j*paso
    const dx=luz(a+paso,b)-luz(a-paso,b)
    const dy=luz(a,b+paso)-luz(a,b-paso)
    xx+=dx*dx;yy+=dy*dy;xy+=dx*dy
   }
   // El tensor permite que los dos lados de una misma línea se refuercen.
   const energia=xx+yy
   const coherencia=Math.hypot(xx-yy,2*xy)/(energia+1e-6)
   const peso=limitar((coherencia-.25)/.58)*limitar((Math.sqrt(energia/25)-.016)/.085)
   if(peso<.05)continue
   const diferencia=.5*Math.atan2(2*xy,xx-yy)-trazo.angle
   const giro=.5*Math.atan2(Math.sin(2*diferencia),Math.cos(2*diferencia))*peso
   const cos=Math.cos(giro),sen=Math.sin(giro)
   const estirar=1+peso*(mezcla?.35:.63)
   const centro=luz(x,y)
   for(const p of puntos){
    const dx=p.x-x,dy=p.y-y
    p.x=Math.min(w-1,Math.max(0,x+estirar*(cos*dx-sen*dy)))
    p.y=Math.min(h-1,Math.max(0,y+estirar*(sen*dx+cos*dy)))
    const salto=Math.abs(luz(p.x,p.y)-centro)
    p.p*=1-peso*limitar((salto-.08)/.24)
   }
   trazo.angle+=giro
   trazo.size*=1-peso*(mezcla?.42:.28)
   if(mezcla)trazo.pressure*=1-.42*peso
   else trazo.soft*=1-.56*peso
   cambios++
  }
  return cambios
 }

 // Una gradación uniforme conserva su pendiente. Una textura la cambia varias veces.
 function medirTextura(fuente){
  const {width:w,height:h}=fuente
  const rgb=fuente.getContext('2d').getImageData(0,0,w,h).data
  const gris=Float32Array.from({length:w*h},(_,i)=>
   (.24*rgb[4*i]+.68*rgb[4*i+1]+.08*rgb[4*i+2])/255)
  const luz=(x,y)=>gris[Math.min(h-1,Math.max(0,Math.round(y)))*w+Math.min(w-1,Math.max(0,Math.round(x)))]
  return trazo=>{
   if(![1,4,5].includes(trazo.tool))return 0
   const {x,y}=trazo.points[trazo.points.length>>1]
   const r=Math.max(2,trazo.size*.19)
   let suma=0
   for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){
    const a=x+i*r,b=y+j*r,c=2*luz(a,b)
    const dx=luz(a+r,b)+luz(a-r,b)-c
    const dy=luz(a,b+r)+luz(a,b-r)-c
    // Un borde aislado no basta para granular toda la huella.
    suma+=Math.min(.12,Math.hypot(dx,dy))
   }
   const t=Math.min(1,Math.max(0,(suma/25-.018)/.045))
   return t*t*(3-2*t)
  }
 }

 // Variar el contacto durante el depósito, sin alterar la textura visible del papel.
 function contacto(motor,trazo,intensidad,progreso){
  const papel=motor.paper
  const {grain,fibers,pores}=papel
  const barra=trazo.tool===1
  const polvo=trazo.tool===4||trazo.tool===5
  if(!intensidad||(!barra&&!polvo))return motor.draw(trazo,progreso)
  try{
   if(barra){
    // El canto apenas apoyado salta sobre las fibras. Al presionar, llena los poros.
    const roce=(1-trazo.pressure)**1.5*(1-.6*trazo.soft)
    papel.grain=grain*(.74+2.55*roce)
    papel.fibers=fibers*(1+2.6*roce)
    papel.pores=pores*(.82+.45*trazo.pressure)
   }else{
    // Las fibras retienen polvo al desplazarlo con el dedo o el difumino.
    papel.grain=grain*1.55
    papel.fibers=fibers*1.8
   }
   if(intensidad<1){
    papel.grain=grain+(papel.grain-grain)*intensidad
    papel.fibers=fibers+(papel.fibers-fibers)*intensidad
    papel.pores=pores+(papel.pores-pores)*intensidad
   }
   motor.draw(trazo,progreso)
  }finally{
   Object.assign(papel,{grain,fibers,pores})
  }
 }

 // La goma actúa antes de los acentos selectivos, sobre el polvo ya depositado.
 function levantar(fuente,papel,tono,semilla){
  const {width:w,height:h}=fuente
  const azar=ua.random(semilla^421)
  const pasos=[]
  const gris=([r,g,b])=>.24*r+.68*g+.08*b
  function mapa(canvas,blanco){
   const p=canvas.getContext('2d').getImageData(0,0,w,h).data
   const s=new Float64Array((w+1)*(h+1))
   for(let y=0;y<h;y++){
    let fila=0
    for(let x=0;x<w;x++){
     const i=4*(y*w+x),j=y*(w+1)+x+1
     fila+=(.24*p[i]+.68*p[i+1]+.08*p[i+2])/blanco
     s[j+w+1]=fila+s[j]
    }
   }
   return (x,y,r)=>{
    const a=Math.max(0,x-r),b=Math.min(w,x+r+1)
    const c=Math.max(0,y-r)*(w+1),d=Math.min(h,y+r+1)*(w+1)
    return (s[d+b]-s[d+a]-s[c+b]+s[c+a])*(w+1)/((b-a)*(d-c))
   }
  }
  const foto=mapa(fuente,255),dibujo=mapa(papel,gris(ua.tones[tono][1]))
  const r=Math.max(2,Math.round(Math.max(w,h)/210))
  for(let y=r;y<h-r;y+=r)for(let x=r;x<w-r;x+=r){
   const X=x+Math.floor(azar()*r),Y=y+Math.floor(azar()*r)
   const f=foto(X,Y,r),g=dibujo(X,Y,r)
   const luz=f-foto(X,Y,5*r),actual=g-dibujo(X,Y,5*r)
   const falta=Math.min(luz,luz-actual)
   if(g>.79||falta<.034||f<.055)continue
   const dx=foto(X+r,Y,r)-foto(X-r,Y,r),dy=foto(X,Y+r,r)-foto(X,Y-r,r)
   const angle=Math.atan2(dx,-dy)
   const largo=r*(.7+azar())
   const points=[-1,0,1].map((k,i)=>({x:X+k*largo*Math.cos(angle),y:Y+k*largo*Math.sin(angle),p:k?.36:1,time:i*9}))
   pasos.push({phase:'Goma',mode:'lift',tool:6,size:3.4*r,hard:0,tilt:0,angle,
    pressure:Math.min(.23,1.18*(falta-.025)),points,seed:azar()*1000})
  }
  return pasos
 }

 return {preparar,motor,recuperar}
})()
