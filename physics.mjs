import {good,dist,Q} from './engine.mjs?v=401'
export const segments=[
 ['몸통·머리·목',.578,23,11,.66],
 ['위팔',.028,11,13,.436],
 ['아래팔·손',.022,13,15,.682],
 ['허벅지',.1,23,25,.433],
 ['종아리·발',.061,25,27,.606]
]
const finite=Number.isFinite
export const mix=(a,b,u)=>({x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u})
export function pair(p,j){
 const a=p[j],b=p[j+1]
 return good(a)&&good(b)?mix(a,b,.5):good(a)?a:good(b)?b:null
}
// Winter 2009, table 4.1. Both limbs must be tracked, or one full side is used as a symmetric proxy.
export function com(p){
 const valid=[0,1].filter(i=>[11,13,15,23,25,27].every(j=>good(p[j+i])))
 if(!valid.length)return null
 let x=0,y=0
 for(const [,mass,a,b,u] of segments)for(const i of valid){
 const pos=mix(p[a+i],p[b+i],u),w=mass*(a===23&&b===11?1:2)/valid.length
 x+=pos.x*w;y+=pos.y*w
 }
 return {x,y,mirror:valid.length===1}
}
export function scaleOf(points,cm){
 if(points.length!==2||!finite(cm)||cm<=0||cm>1000)return null
 const d=dist(...points)
 return d>=15?cm/100/d:null
}
export function moment(kg,dx,scale){
 return finite(scale)&&scale>0&&finite(kg)&&kg>0&&kg<=1000&&finite(dx)?Math.abs(kg*9.80665*dx*scale):null
}
export function location(p,side,mode,t,marks){
 if(mode==='manual'){
 const b=marks.findIndex(a=>a.t>=t)
 if(b<0)return null
 if(marks[b].t===t)return marks[b]
 if(b===0||marks[b].t-marks[b-1].t>2)return null
 const l=marks[b-1],r=marks[b]
 return mix(l,r,(t-l.t)/(r.t-l.t))
 }
 if(mode==='bar')return good(p[15])&&good(p[16])?mix(p[15],p[16],.5):null
 return good(p[15+side])?p[15+side]:null
}
// Local quadratic fit to angles in actual seconds. No differentiation over detection gaps.
export function derivatives(a,key,j,step){
 const n=Math.max(2,Math.round(.19/step))
 if(j<n||j+n>=a.length)return [null,null]
 let x2=0,x4=0,y=0,xy=0,x2y=0
 for(let k=-n;k<=n;k++){
 const f=a[j+k],val=f[key],x=k*step
 if(!finite(val)||Math.abs(f.t-a[j].t-x)>.001)return [null,null]
 x2+=x*x;x4+=x**4;y+=val;xy+=x*val;x2y+=x*x*val
 }
 const count=2*n+1
 return [xy/x2,2*(count*x2y-x2*y)/(count*x4-x2*x2)]
}
export function series(frames,r,opts){
 const {scale,kg,mode,marks,joint}=opts
 return frames.map(({p,t},j)=>{
 const mass=com(p),gear=mode==='tracked'?frames[j].equipment||null:location(p,r.side,mode,t,marks)
 const torques=[11,13,23,25].map(i=>mode!=='tracked'&&gear&&good(p[i+r.side])?moment(kg,gear.x-p[i+r.side].x,scale):null)
 const [omega,alpha]=derivatives(r.a,joint,j,r.step)
 return {t,mass,gear,torques,omega,alpha}
 })
}
export function phases(r){
 const n=Math.max(1,Math.floor(r.reps.length/3))
 return [r.reps.slice(0,n),r.reps.slice(-n)].map(rows=>{
 const avg=fn=>rows.reduce((s,v)=>s+fn(v),0)/rows.length
 return {n,rom:avg(x=>x.rom),inward:avg(x=>x.t-x.start),outward:avg(x=>x.end-x.t)}
 })
}
export function matchTime(t,reps){
 const ref=reps[0],cur=reps.find(x=>x.start<=t&&t<=x.end)
 if(!cur)return null
 if(t<=cur.t)return ref.start+(t-cur.start)/(cur.t-cur.start)*(ref.t-ref.start)
 return ref.t+(t-cur.t)/(cur.end-cur.t)*(ref.end-ref.t)
}
