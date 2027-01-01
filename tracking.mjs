import {good,dist} from './engine.mjs?v=401'

export const hz=8
export const names={db:'덤벨',bb:'바벨'}
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
const mean=a=>a.reduce((s,n)=>s+n,0)/a.length
function torso(p){
 const sizes=[0,1].filter(i=>good(p[11+i])&&good(p[23+i])).map(i=>dist(p[11+i],p[23+i]))
 return sizes.length?mean(sizes):0
}
// Use a scene view plus a tighter view. A gym background alone is insufficient.
export function crops(p,w,h){
 const hands=p.slice(15,17).filter(good),size=torso(p)
 if(!hands.length||size<14)return []
 const x=mean(hands.map(a=>a.x)),y=mean(hands.map(a=>a.y))
 return [Math.min(w,h),Math.min(w,h,Math.round(size*2.1))].map((s,i)=>({
  x:clamp(Math.round((i?x:w/2)-s/2),0,w-s),y:clamp(Math.round((i?y:h/2)-s/2),0,h-s),s
 }))
}
export function predict(tf,model,pixels){
 return tf.tidy(()=>{
  const logits=model.predict(pixels().toFloat().div(255).expandDims(0))
  const a=tf.softmax(logits).dataSync()
  if(a.length!==1001)throw Error('model')
  return {bb:a[423],db:a[544]}
 })
}
export function classify(samples){
 if(samples.length<3)return null
 const scores={}
 for(const k of ['db','bb']){
  const context=mean(samples.map(a=>a[0][k])),hand=mean(samples.map(a=>a[1][k]))
  scores[k]=.55*context+.45*hand
  if(context<.13||hand<.22||samples.filter(a=>a[1][k]>.31).length<2||samples.filter(a=>Math.max(a[0][k],a[1][k])>.24).length<samples.length*.4)scores[k]=0
 }
 const k=scores.bb>scores.db?'bb':'db'
 return scores[k]>.21&&scores[k]>1.28*Math.min(scores.bb,scores.db)?k:null
}
const rays=Array.from({length:20},(_,j)=>[Math.cos(j*Math.PI/10),Math.sin(j*Math.PI/10)])
// Contrast along a shaft or around a compact weight, constrained by one consistent hand.
// Return no observation on weak evidence. The shaft point is not the bar's centre of mass.
export function locate(image,p,side,kind){
 const {width:w,height:h,data}=image
 const hand=p[15+side],elbow=p[13+side],size=torso(p)
 if(!good(hand)||hand.x>=w||hand.y>=h||size<14)return null
 const x=hand.x+(good(elbow)?(hand.x-elbow.x)*.14:0)
 const y=hand.y+(good(elbow)?(hand.y-elbow.y)*.14:0)
 const read=(a,b)=>{
  a=Math.round(a);b=Math.round(b)
  if(a<0||b<0||a>=w||b>=h)return NaN
  const j=(b*w+a)*4
  return .3*data[j]+.58*data[j+1]+.12*data[j+2]
 }
 const step=Math.max(1,size/48)
 let best=0,hit=null
 if(kind==='bb'){
  for(let dy=-.19*size;dy<=.19*size;dy+=step){
   for(let slope=-.45;slope<=.46;slope+=.05){
    let sum=0,edges=0
    for(let j=-16;j<=16;j++){
     const d=j*size*.05,a=x+d,b=y+dy+slope*d
     const r=clamp(size*.055,2,9),center=read(a,b)
     const u=center-read(a,b-r),l=center-read(a,b+r)
     if(u*l>0){
      const contrast=Math.min(Math.abs(u),Math.abs(l),70)
      sum+=contrast
      if(contrast>12)edges++
     }
    }
    const score=sum/33-18*Math.abs(dy)/size
    if(edges>=7&&score>Math.max(best,5)){best=score;hit={x,y:y+dy,slope}}
   }
  }
 }else{
  for(let dy=-.17*size;dy<=.17*size;dy+=step)for(let dx=-.17*size;dx<=.17*size;dx+=step){
   const d=Math.hypot(dx,dy)/size
   if(d>.175)continue
   for(const r of [.09,.13,.18,.23]){
    let pos=0,neg=0
    for(const [a,b] of rays){
     const inner=(r-.035)*size,outer=(r+.035)*size
     const v=read(x+dx+a*inner,y+dy+b*inner)-read(x+dx+a*outer,y+dy+b*outer)
     if(v>10)pos+=Math.min(v,65)
     if(v< -10)neg+=Math.min(-v,65)
    }
    const score=Math.max(pos,neg)/20-45*d
    if(score>Math.max(7,best)){best=score;hit={x:x+dx,y:y+dy}}
   }
  }
 }
 return hit&&hit.x>=0&&hit.x<w&&hit.y>=0&&hit.y<h?hit:null
}
export function resample(obs,frames,kind,side){
 const smooth=obs.map((v,j)=>{
  const a=obs[j-1],b=obs[j+1]
  if(!v||!a||!b)return v
  return {x:(a.x+2*v.x+b.x)/4,y:(a.y+2*v.y+b.y)/4}
 })
 return frames.map(({t})=>{
  const f=t*hz,j=Math.floor(f),u=f-j,a=smooth[j],b=smooth[j+1]
  if(!a||u&&!b)return null
  return {kind,side,x:u?a.x+(b.x-a.x)*u:a.x,y:u?a.y+(b.y-a.y)*u:a.y,interpolated:!!u}
 })
}
