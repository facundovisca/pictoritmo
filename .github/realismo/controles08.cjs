const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm')
for(const tam of [100,200]){
 for(const tipo of ['liso','luz','linea','fuerte','reparar','acento']){
  const luz=Float32Array.from({length:tam*tam},(_,i)=>{
   const x=i%tam
   if(tipo==='liso')return 120
   if(tipo==='linea')return x===tam/2?0:150
   if(tipo==='fuerte')return x<tam/2?0:255
   return 200*x/tam
  })
  const ctx={z:tam,L:tam,nt:Array(5).fill(luz),D:tipo==='acento'?4:2,va:'Realismo',window:{},Kt:t=>t,Jt:()=>{},Oa:{record:()=>{}}}
  vm.runInNewContext(fs.readFileSync(__dirname+'/volumen08.js','utf8'),ctx)
  const t={size:tam*.06,repair:tipo==='reparar',pts:[0,1,2,3].map(i=>({x:tam*(.5+.015*i),y:tam*(.5+.04*i)}))}
  const copia=JSON.stringify(t)
  ctx.Kt(t)
  if(tipo==='luz'){
   assert(t.vol08>0&&t.size>tam*.06)
   assert(t.pts.at(-1).y>tam*.62)
  }else assert.equal(JSON.stringify(t),copia)
 }
}
console.log('12 controles de trayectoria correctos')
for(const contraste of [0,12,140]){
 const luz=Float32Array.from({length:10000},(_,i)=>i%100<50?120-contraste/2:120+contraste/2)
 const ctx={z:100,L:100,nt:Array(5).fill(luz),D:3,ot:Array(5).fill({strength:new Float32Array(10000)}),
  stats08:{},Kt:()=>true,Ht:()=>[105,120,132]}
 vm.runInNewContext(fs.readFileSync(__dirname+'/masas08.js','utf8'),ctx)
 for(const x of [0,90]){
  const rgb=Array.from(ctx.Ht(x,5))
  const normal=ctx.Kt({pts:[{x,y:5}]})
  if(contraste<18){
   assert.deepEqual(rgb,[105,120,132])
   assert(normal)
  }else{
   assert(x===0?rgb[1]<120:rgb[1]>120)
   assert(!normal)
   assert(ctx.Kt({repair:true,pts:[{x,y:5}]}))
   assert(rgb.every(c=>c>=0&&c<=255))
  }
 }
}
console.log('Planos uniformes, contraste bajo y dos valores verificados')
