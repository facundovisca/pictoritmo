// Ensayo 03. Medimos el contraste de la referencia a dos escalas.
window.relieveRealismo=(()=>{
 function mascara(foto,z,L){
 const radio=Math.max(3,Math.round(Math.min(z,L)*.009))
 const mapa=new Float64Array(z*L)
 for(let y=0;y<L;y++)for(let x=0;x<z;x++){
  const i=y*z+x, p=4*i
  let contraste=0
  for(const r of [2,radio]){
   const izq=x>=r?i-r:i, der=x+r<z?i+r:i
   const arriba=y>=r?i-z*r:i, abajo=y+r<L?i+z*r:i
   for(const j of [izq,der,arriba,abajo]){
    for(let c=0;c<3;c++)contraste=Math.max(contraste,Math.abs(foto[p+c]-foto[4*j+c]))
   }
  }
  const t=Math.max(0,Math.min(1,(42-contraste)/32))
  const suave=t*t*(3-2*t)
  // Una gradación amplia conserva materia aunque el contraste cercano sea bajo.
  const r=radio*3
  let rango=0
  for(let c=0;c<3;c++){
   let min=foto[p+c],max=min
   for(const j of [x>=r?i-r:i,x+r<z?i+r:i,y>=r?i-r*z:i,y+r<L?i+r*z:i]){
    const v=foto[4*j+c]
    min=Math.min(min,v);max=Math.max(max,v)
   }
   rango=Math.max(rango,max-min)
  }
  const u=Math.max(0,Math.min(1,(55-rango)/45))
  const calma=suave*(.22+.43*u*u*(3-2*u))
  mapa[i]=calma
 }
 return mapa
 }
 function terminar(){
  if(va!=='Realismo'||Ia)return
  const plano=it, luz=it.slice()
  a.light(luz,w,z,1)
  const ctx=k.drawingContext, imagen=ctx.getImageData(0,0,z,L)
  const mapa=mascara(O[4],z,L)
  for(let i=0;i<mapa.length;i++){
   for(let c=4*i;c<4*i+3;c++)imagen.data[c]+=mapa[i]*(plano[c]-luz[c])
  }
  ctx.putImageData(imagen,0,0)
 }
 function exportar(){
  if(va==='Realismo'&&!Ia&&Ce?.finished)return mascara(O[4],z,L)
 }
 // 08B. Cada obra calcula su propio mapa de luz antes del primer gesto.
 function preparar08(){
  const hist=new Uint32Array(256)
  for(const v of nt[1])hist[Math.round(v)]++
  function percentil(p){
   let s=0
   for(let i=0;i<256;i++)if((s+=hist[i])>=z*L*p)return i
  }
  const bajo=percentil(.1),alto=percentil(.9),centro=(bajo+alto)/2
  const amplitud=Math.min(1,Math.max(0,(alto-bajo-18)/72))
  const indice=(x,y)=>Math.min(L-1,Math.max(0,Math.round(y)))*z+Math.min(z-1,Math.max(0,Math.round(x)))
  // Dos familias de valor por plano. Los extremos del pigmento limitan la carga.
  const cambio=nt[1].map(v=>amplitud*24*Math.tanh((v-centro)/Math.max(15,(alto-bajo)*.14)))
  function pigmento(c,x,y){
   if(!amplitud)return c
   const d=cambio[indice(x,y)]
   const limite=d>0?255-Math.max(...c):Math.min(...c)
   const ajuste=d*limite/(limite+32)
   return [c[0]+ajuste,c[1]+ajuste,c[2]+ajuste]
  }
  function proponer(t){
   if(amplitud&&D>=3&&D<=4&&!t.repair&&!t.dab&&!t.facial&&!t.broad){
    const a=t.pts[0],i=indice(a.x,a.y)
    if(ot[3].strength[i]<(D===3?7:13)&&Math.abs(nt[4][i]-nt[1][i])<10){
     return false
    }
   }
   if(va!=='Realismo'||D<1||D>3||t.repair||t.dab||t.facial||t.pts.length<2||t.vol08)return true
   const p=t.pts,radio=Math.max(2,Math.round(t.size*.72)),luz=nt[D]
   function campo(x,y){
    const dx=luz[indice(x+radio,y)]-luz[indice(x-radio,y)]
    const dy=luz[indice(x,y+radio)]-luz[indice(x,y-radio)]
    return [dx,dy,Math.hypot(dx,dy)]
   }
   const [,,m]=campo(p[0].x,p[0].y)
   if(!(m>4&&m<115))return true
   const fuerza=Math.min(1,(m-4)/10,(115-m)/45)
   const ancho=1+fuerza*(D===3?.35:.72)
   const q=[{...p[0]}]
   let largo=0
   for(let i=1;i<p.length;i++){
    const a=q[i-1],dx=p[i].x-p[i-1].x,dy=p[i].y-p[i-1].y
    const len=Math.hypot(dx,dy)
    if(!len)continue
    const [x,y,h]=campo(a.x,a.y)
    const previo=q.length>1?q[q.length-2]:null
    const ang=previo?Math.atan2(a.y-previo.y,a.x-previo.x):Math.atan2(dy,dx)
    const delta=Math.atan2(x,-y)-ang
    const giro=.5*Math.atan2(Math.sin(2*delta),Math.cos(2*delta))
    const dir=ang+Math.max(-.95,Math.min(.95,giro))*Math.min(1,h/9)*fuerza
    const paso=len*(1+fuerza*(D===3?.65:1.25))
    const b={...p[i],x:a.x+paso*Math.cos(dir),y:a.y+paso*Math.sin(dir)}
    if(b.x<0||b.x>=z||b.y<0||b.y>=L||Math.abs(luz[indice(b.x,b.y)]-luz[indice(p[0].x,p[0].y)])>36)break
    q.push(b);largo+=paso
   }
   if(q.length>=2&&largo>t.size*.65){
    t.pts=q;t.size*=ancho;t.ang=Math.atan2(q[1].y-q[0].y,q[1].x-q[0].x)
    t.vol08=fuerza
   }
   return true
  }
  function cargar(t){
   if(!t.vol08)return
   const luz=nt[D],inicio=t.pts[0]
   for(let i=0;i<t.loads.length;i++){
    const b=t.pts[i+1],dif=luz[indice(b.x,b.y)]-luz[indice(inicio.x,inicio.y)]
    const u=(i+.5)/t.loads.length
    t.loads[i]*=1+t.vol08*(.55*Math.sin(Math.PI*u)-.32*u)
    const c=t.colors[i]
    for(let j=0;j<3;j++)c[j]=Math.min(255,Math.max(0,c[j]+.65*dif*t.vol08))
   }
  }
  return {pigmento,proponer,cargar}
 }
 // Detectar crestas y surcos continuos. Un escalón, un punto o una rampa no bastan.
 function detalle09(w,h,valor){
  const r=Math.max(2,Math.round(Math.min(w,h)*.004))
  const salida=new Float32Array(w*h)
  const suave=v=>v<=0?0:v>=1?1:v*v*(3-2*v)
  const ejes=[[1,w],[w,1],[w+1,w-1],[w-1,w+1]]
  for(let y=r;y<h-r;y++)for(let x=r;x<w-r;x++){
   const i=y*w+x,v=valor[i]
   let mejor=0
   for(const [normal,tangente] of ejes){
    const a=v-valor[i-r*normal],b=v-valor[i+r*normal]
    if(a*b<=0)continue
    const fuerza=Math.min(Math.abs(a),Math.abs(b))
    const d=Math.max(1,Math.round(r*.6))*tangente
    const deriva=Math.max(Math.abs(v-valor[i-d]),Math.abs(v-valor[i+d]))
    mejor=Math.max(mejor,suave((fuerza-3)/18)*suave(1-deriva/(fuerza+2)))
   }
   salida[i]=mejor
  }
  // Proteger también el ancho de la huella que rodea a una línea fina.
  const zona=new Float32Array(w*h)
  for(let i=0;i<salida.length;i++)if(salida[i]>.04){
   const d=Math.max(1,Math.floor(r/2))
   for(let a=-d;a<=d;a++)for(let b=-d;b<=d;b++){
    const j=i+a*w+b
    zona[j]=Math.max(zona[j],salida[i]*((a||b) ? .7 : 1))
   }
  }
  return zona
 }
 ﻿function mapa09(w,h,planos){
  const n=w*h, r=Math.max(2,Math.round(Math.min(w,h)*.026))
  function media(a,d){
   const s=new Float64Array((w+1)*(h+1)),out=new Float32Array(n),stride=w+1
   for(let y=0;y<h;y++){
    let fila=0
    for(let x=0;x<w;x++){
     fila+=a[y*w+x]
     s[(y+1)*stride+x+1]=fila+s[y*stride+x+1]
    }
   }
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const l=Math.max(0,x-d),b=Math.min(w,x+d+1),t=Math.max(0,y-d),u=Math.min(h,y+d+1)
    out[y*w+x]=(s[u*stride+b]-s[t*stride+b]-s[u*stride+l]+s[t*stride+l])/((b-l)*(u-t))
   }
   return out
  }
  const valor=planos[2],masa=media(valor,r*2)
  const energia=media(valor.map((v,i)=>Math.min(80,Math.abs(v-masa[i]))),r)
  const entorno=media(energia,4*r)
  const suave=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
  // El contraste concentrado pesa más que una trama que se repite por todo el campo.
  const fuerza=energia.map((v,i)=>v+.85*(v-entorno[i]))
  const muestra=[]
  for(let i=0;i<n;i+=13)muestra.push(fuerza[i])
  muestra.sort((a,b)=>a-b)
  const q=p=>muestra[Math.floor(p*muestra.length)]
  const bajo=q(.38),alto=q(.97)
  let actividad=suave((alto-bajo-3)/9)
  {
   // Exigir que una parte de la variación sobreviva al agrupar los planos.
   function varianza(a){
    let suma=0,cuadrados=0
    for(const x of a){suma+=x;cuadrados+=x*x}
    return Math.max(0,cuadrados/n-(suma/n)**2)
   }
   const proporcion=varianza(masa)/Math.max(1,varianza(planos[4]||valor))
   if(proporcion<.14)actividad=0
  }
  const foco=media(fuerza.map(v=>suave((v-bajo)/Math.max(1,alto-bajo))),r)
  return {foco,actividad,masa}
 }
 // 09E. Mantener el 08B cuando predomina una textura uniforme.
 function preparar(){
  const {foco,actividad,masa}=mapa09(z,L,nt)
  const base=preparar08(), indice=(x,y)=>Math.max(0,Math.min(L-1,Math.round(y)))*z+Math.max(0,Math.min(z-1,Math.round(x)))
  if(!actividad)return base
  const a=actividad*.76,b=actividad*.6
  const detalle=detalle09(z,L,nt[4])
  const limite=v=>Math.max(0,Math.min(255,v))
  return {
   pigmento(c,x,y){
    const p=base.pigmento(c,x,y),i=indice(x,y),f=foco[i]
    const descanso=a*(1-f)*(1-f),acento=b*f
    const v=nt[2][i],contraste=v-masa[i]
    const margen=Math.min(1,Math.max(0,Math.min(v,255-v)/78))
    const luz=acento*23*Math.tanh(contraste/28)*margen
    const sombra=b*Math.max(0,c[1]-p[1])*.78
    const linea=D>=2?detalle[i]:0
    const mezcla=(1-linea)*descanso*.78*(1/(1+Math.abs(contraste)/30))
    for(let k=0;k<3;k++){
     const plano=O[0][4*i+k]
     p[k]=limite(p[k]+mezcla*(plano-p[k])+linea*16*Math.tanh((nt[4][i]-nt[2][i])/24)+luz+sombra*(1-.6*f))
    }
    return p
   },
   proponer(t){
    if(!base.proponer(t))return false
    if(D<1||t.repair||t.facial||t.dab||t.broad)return true
    const p=t.pts[0],i=indice(p.x,p.y),f=foco[i]
    const linea=D>=2?detalle[i]:0
    if(linea<.2&&D>=3&&a*(1-f)>.68&&ot[3].strength[i]<38)return false
    t.size*=(1+.85*a*(1-f)**2*(1-linea)-.24*b*f)*(1-.32*linea)
    t.foco09=b*f
    return true
   },
   cargar(t){
    base.cargar(t)
    if(t.foco09)for(let j=0;j<t.loads.length;j++)t.loads[j]*=1+.65*t.foco09
   }
  }
 }
 return {terminar,exportar,preparar,preparar08}
})()
