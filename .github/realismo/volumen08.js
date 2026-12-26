(()=>{
 const evaluar=Kt,cargar=Jt,guardar=Oa.record
 const stats={propuestos:0,aceptados:0,total:0}
 window.stats08=stats
 const indice=(x,y)=>Math.min(L-1,Math.max(0,Math.round(y)))*z+Math.min(z-1,Math.max(0,Math.round(x)))
 Kt=function(t){
  if(va!=='Realismo'||D<1||D>3||t.repair||t.dab||t.facial||t.pts.length<2||t.vol08)return evaluar(t)
  const p=t.pts,radio=Math.max(2,Math.round(t.size*.72)),luz=nt[D]
  function campo(x,y){
   const dx=luz[indice(x+radio,y)]-luz[indice(x-radio,y)]
   const dy=luz[indice(x,y+radio)]-luz[indice(x,y-radio)]
   return [dx,dy,Math.hypot(dx,dy)]
  }
  const [gx,gy,m]=campo(p[0].x,p[0].y)
  if(!(m>4&&m<115))return evaluar(t)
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
   t.vol08=fuerza;stats.propuestos++
  }
  return evaluar(t)
 }
 Jt=function(t,...args){
  cargar(t,...args)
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
 Oa.record=function(t){stats.total++;if(t.vol08)stats.aceptados++;return guardar.call(this,t)}
})()
