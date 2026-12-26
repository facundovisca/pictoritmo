const assert=require('node:assert/strict')
process.chdir(__dirname)
require('./chrome.cjs')(async({open,ev})=>{
 await open('volumen08.html')
 const total=await ev(`(async()=>{
 let n=0
 for(const op of escenas.options)for(const v of variante.options){
  escenas.value=op.value;variante.value=v.value;escenas.onchange()
  await Promise.all([antes.decode(),despues.decode()])
  if(antes.naturalWidth!==despues.naturalWidth||antes.naturalHeight!==despues.naturalHeight)throw Error(op.value)
  for(const m of [0,1,2,3,1,3,0]){
   botones[m].click()
   if(!!antes.offsetWidth!==(m!==3)||!!despues.offsetWidth!==(m!==2))throw Error('Visibilidad '+m)
   if(m===1&&antes.getBoundingClientRect().top!==despues.getBoundingClientRect().top)throw Error('Alineación')
   n++
  }
 }
 return n
 })()`)
 assert.equal(total,84)
 console.log(total,'vistas verificadas')
}).catch(e=>{console.error(e);process.exitCode=1})
