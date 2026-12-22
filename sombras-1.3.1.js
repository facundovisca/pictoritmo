const sombrasPictoritmo=(()=>{
 function pintar(ctx,x,y,angulo,largo,ancho,color,alfa){
  ctx.save()
  ctx.translate(x,y)
  ctx.rotate(angulo)
  ctx.fillStyle=color
  ctx.globalAlpha=alfa
  ctx.beginPath()
  ctx.ellipse(0,0,largo,ancho,0,0,2*Math.PI)
  ctx.fill()
  ctx.restore()
 }
 function acentuar(ctx,fuente,w,h,fino=false,registro=[]){
  const plano=document.createElement('canvas')
  plano.width=w;plano.height=h
  const g=plano.getContext('2d')
  g.drawImage(fuente,0,0,w,h)
  const foto=g.getImageData(0,0,w,h).data
  const pintura=ctx.getImageData(0,0,w,h).data
  const luz=(a,i)=>.299*a[4*i]+.587*a[4*i+1]+.114*a[4*i+2]
  const gris=Float32Array.from({length:w*h},(_,i)=>luz(foto,i))
  const s=Math.min(w,h)/800
  const paso=Math.max(1,Math.round(5*s))
  // Un sector de sombra sin textura junto a la silueta debe quedar limpio.
  function fondoPlano(x,y){
   sectores.fill(0)
   for(const [a,b] of direcciones){
    bandas.fill(0)
    for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){
     const u=x+(a+i)*paso,v=y+(b+j)*paso
     if(u<0||v<0||u>=w||v>=h)continue
     const l=gris[v*w+u]
     if(l<32){
      const banda=Math.floor(l/4)
      if(++bandas[banda]===37&&++sectores[banda]>=2)return true
     }
    }
   }
   return false
  }
  const bandas=new Uint8Array(8),sectores=new Uint8Array(8)
  const direcciones=[[9,0],[-9,0],[0,9],[0,-9],[6,6],[6,-6],[-6,6],[-6,-6]]
  let semilla=29173,total=0
  const azar=()=>((semilla=Math.imul(1664525,semilla)+1013904223>>>0)/4294967296)
  ctx.save()
  for(const escala of [2,1]){
   const radio=fino?Math.max(1,Math.round(paso*escala*.6)):paso*escala
   for(let y=6*paso;y<h-6*paso;y+=radio*.54){
    for(let x=6*paso;x<w-6*paso;x+=radio*.54){
     const X=Math.floor(x+azar()*radio*.5),Y=Math.floor(y+azar()*radio*.5)
     const i=Y*w+X
     let oscuros=0,lejanos=0
     const lados=[0,0,0,0]
     for(let b=-4;b<=4;b++)for(let a=-4;a<=4;a++)
      {
       if(gris[i+paso*(b*w+a)]<54)oscuros++
       const xx=Math.min(w-1,Math.max(0,X+2*a*paso)),yy=Math.min(h-1,Math.max(0,Y+2*b*paso))
       if(gris[yy*w+xx]<54){
        lejanos++
        if(a<-1)lados[0]++
        if(a>1)lados[1]++
        if(b<-1)lados[2]++
        if(b>1)lados[3]++
       }
      }
     if(oscuros<48&&lejanos<48)continue
     if(Math.min(...lados)<11)continue
     const v=gris[i],dx=gris[i+radio]-gris[i-radio],dy=gris[i+w*radio]-gris[i-w*radio]
     const contraste=Math.max(Math.hypot(dx,dy),Math.abs(v-(gris[i+radio]+gris[i-radio]+gris[i+w*radio]+gris[i-w*radio])/4))
     if(contraste<24)continue
     if(Math.abs(v-luz(pintura,i))<9)continue
     const fuerza=Math.min(1,(contraste-13)/48)
     const tono=[0,1,2].map(c=>Math.round(.74*foto[i*4+c]+.26*pintura[i*4+c]))
     // Consumir el mismo azar incluso si se descarta el gesto.
     const angulo=Math.atan2(dy,dx)+Math.PI/2+(azar()-.5)*(fino?.2:.6)
     const largo=radio*(.65+.45*azar())
     if(fondoPlano(X,Y))continue
     const gesto=[X,Y,angulo,largo,radio*(fino?.27:.34),'rgb('+tono.join(',')+')',.32+.52*fuerza]
     registro.push(gesto)
     pintar(ctx,...gesto);total++
    }
   }
  }
  ctx.restore()
  return total
 }
 let obra,gestos=[]
 function terminar(){
  if(Ia||!u&&va!=='Realismo'||obra===Ce)return
  obra=Ce
  gestos=[]
  if(mar&&!mar.done){
   pintarCosta(k.drawingContext,1)
   mar.done=true
  }
  acentuar(k.drawingContext,E.canvas,z,L,!u,gestos)
 }
 function exportar(ctx,escala){
  if(obra!==Ce||!gestos.length)return
  ctx.save()
  ctx.scale(escala,escala)
  for(const gesto of gestos)pintar(ctx,...gesto)
  ctx.restore()
 }
 return {acentuar,terminar,exportar}
})()
window.sombrasPictoritmo=sombrasPictoritmo
