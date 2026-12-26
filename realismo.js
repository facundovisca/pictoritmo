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
 return {terminar,exportar}
})()
