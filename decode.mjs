export function waitEvent(el,name,signal,action){
 return new Promise((resolve,reject)=>{
  const clear=()=>{
   clearTimeout(timer);signal.removeEventListener('abort',fail)
   el.removeEventListener('error',fail);el.removeEventListener(name,finish)
  }
  const fail=()=>{clear();reject(new Error('decode'))},finish=()=>{clear();resolve()}
  const timer=setTimeout(fail,18000)
  signal.addEventListener('abort',fail,{once:true})
  el.addEventListener('error',fail,{once:true});el.addEventListener(name,finish,{once:true})
  try{action()}catch{fail()}
 })
}
