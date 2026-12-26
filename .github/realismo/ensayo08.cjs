const fs=require('fs'),path=require('path')
process.chdir(__dirname)
require('./chrome.cjs')(async({open,ev,wait,call})=>{
for(const id of process.argv.slice(2).filter(x=>!x.startsWith("--"))){
 if(!/^[a-z0-9]+$/i.test(id))throw Error('Identificador inválido')
 const file=fs.readdirSync('fotos').find(f=>path.parse(f).name===id)
 if(!file)throw Error('Falta la foto '+id)
 await open('../../index.html')
 await wait("typeof k!=='undefined'&&!!k")
 await ev("document.getElementById('enter').click();noLoop();document.querySelector('[data-style=Realismo]').click();true")
 const {root}=await call('DOM.getDocument')
 const {nodeId}=await call('DOM.querySelector',{nodeId:root.nodeId,selector:'input[type=file][accept=\"image/*\"]'})
 await call('DOM.setFileInputFiles',{nodeId,files:[path.resolve('fotos',file)]})
 await wait("!document.getElementById('begin').disabled&&!document.getElementById('preview').hidden")
 await ev("labFixed=()=>true;document.getElementById('begin').click();true")
 await wait("document.getElementById('preview').hidden&&P===29173")
 console.log(id,await ev("[z,L,Na.name,_a.value,ue]"))
 const integrado=process.argv.includes('--integrado')
 await ev('realismo08='+(integrado?'relieveRealismo.preparar08()':'null')+';true')
 if(!integrado&&!process.argv.includes('--base'))await ev(fs.readFileSync('volumen08.js','utf8'))
 if(!integrado&&process.argv.includes('--masas'))await ev(fs.readFileSync('masas08.js','utf8'))
 const [n,data]=await ev(`(async()=>{let i=0;while(D<5){be(500,100);if(++i>2000)throw Error('timeout');await new Promise(r=>setTimeout(r,0))}return [T,k.canvas.toDataURL().split(',')[1]]})()`)
 if(!await ev("!!window.relieveRealismo"))throw Error("Falta el ensayo 03")
 if(integrado){
  const esperado=fs.readFileSync('masas08-'+id+'.png')
  if(!Buffer.from(data,'base64').equals(esperado))throw Error('Diferencia en '+id)
  console.log(id,n,'PNG idéntico al ensayo 08B')
  continue
 }
 const info={n,...await ev('window.stats08||{}')}
 console.log(id,info)
 const ruta=(process.argv.includes('--base')?'base08-':process.argv.includes('--masas')?'masas08-':'volumen08-')+id
 fs.writeFileSync(ruta+'.json',JSON.stringify(info))
 fs.writeFileSync(ruta+'.png',Buffer.from(data,'base64'))
}
}).catch(e=>{console.error(e);process.exitCode=1})
