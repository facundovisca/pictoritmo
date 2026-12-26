const {spawn}=require("child_process"),{pathToFileURL}=require("url"),path=require("path");
async function chrome(test){
 const browser=spawn("C:/Program Files/Google/Chrome/Application/chrome.exe",["--headless","--no-first-run","--remote-debugging-pipe","--user-data-dir="+path.join(process.env.TEMP,"agua-test-"+process.pid+"")],{stdio:["ignore","ignore","ignore","pipe","pipe"],windowsHide:true});
 let id=0, pending={}, buffer="";
 browser.stdio[4].setEncoding("utf8").on("data",chunk=>{
 buffer+=chunk;
 while(buffer.includes("\0")){
 let n=buffer.indexOf("\0"),m=JSON.parse(buffer.slice(0,n));buffer=buffer.slice(n+1);
 if(m.id)pending[m.id](m.result);
 if(m.method==="Runtime.exceptionThrown")console.log(m.params.exceptionDetails.exception?.description);
 }
 });
 const send=(method,params={},sessionId)=>new Promise(resolve=>{pending[++id]=resolve;browser.stdio[3].write(JSON.stringify({method,params,id,sessionId})+"\0")});
 try{
 const {targetId}=await send("Target.createTarget",{url:"about:blank"});
 const {sessionId}=await send("Target.attachToTarget",{targetId,flatten:true});
 const call=(m,p)=>send(m,p,sessionId);
 await call("Runtime.enable");
 async function ev(expression){
   const r=await call("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true});
   if(r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);
   return r.result.value;
 }
 async function wait(expr){
   for(let i=0;i<2400;i++){
     if(await ev(expr))return;
     await new Promise(r=>setTimeout(r,200));
   }
   throw Error("timeout "+expr);
 }
 async function open(file){
   await call("Page.navigate",{url:pathToFileURL(path.resolve(file)).href});
   await new Promise(r=>setTimeout(r,450));
 }
 await test({ev,wait,open,call});
 }finally{await send("Browser.close");}
}
module.exports=chrome;
