(()=>{
 const color=Ht,pre=Kt
 const hist=new Uint32Array(256)
 for(const v of nt[1])hist[Math.round(v)]++
 function percentil(p){
  let s=0
  for(let i=0;i<256;i++)if((s+=hist[i])>=z*L*p)return i
 }
 const bajo=percentil(.1),alto=percentil(.9),centro=(bajo+alto)/2
 const amplitud=Math.min(1,Math.max(0,(alto-bajo-18)/72))
 Object.assign(stats08,{bajo,alto,omitidos:0})
 if(!amplitud)return
 const indice=(x,y)=>Math.min(L-1,Math.max(0,Math.round(y)))*z+Math.min(z-1,Math.max(0,Math.round(x)))
 // Dos familias de valor por plano. Los extremos del pigmento limitan la carga.
 const cambio=nt[1].map(v=>amplitud*24*Math.tanh((v-centro)/Math.max(15,(alto-bajo)*.14)))
 Ht=function(x,y,...rest){
  const c=color(x,y,...rest)
  const d=cambio[indice(x,y)]
  const limite=d>0?255-Math.max(...c):Math.min(...c)
  const ajuste=d*limite/(limite+32)
  return [c[0]+ajuste,c[1]+ajuste,c[2]+ajuste]
 }
 Kt=function(t){
  if(D>=3&&D<=4&&!t.repair&&!t.dab&&!t.facial&&!t.broad){
   const a=t.pts[0],i=indice(a.x,a.y)
   if(ot[3].strength[i]<(D===3?7:13)&&Math.abs(nt[4][i]-nt[1][i])<10){
    stats08.omitidos++
    return false
   }
  }
  return pre(t)
 }
})()
