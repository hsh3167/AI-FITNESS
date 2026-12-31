import assert from 'node:assert/strict'
import {angle,cycles,identify,analyze} from './engine.mjs'
assert.equal(angle({x:1,y:0},{x:0,y:0},{x:0,y:1}),90)
const samples=Array.from({length:73},(_,i)=>{
 const z=(1-Math.cos(i*Math.PI/12))/2
 return {t:i/8,z,knee:174-99*z,hip:171-93*z,tilt:10+15*z,width:.2,stance:.25,overhead:-.6,line:155,elbow:166}
})
assert.equal(identify(samples),'squat')
assert.equal(identify(samples.map(f=>({...f,stance:1.35}))),'lunge')
assert.equal(identify(samples.map(f=>({...f,tilt:5+60*f.z,knee:166-f.z*17}))),'hinge')
assert.equal(identify(samples.map(f=>({...f,knee:173,tilt:75,elbow:165-70*f.z}))),'push')
assert.equal(identify(samples.map(f=>({...f,knee:173,overhead:1.4-f.z,elbow:165-70*f.z}))),'press')
assert.equal(identify(samples.map(()=>samples[0])),'')
assert.equal(cycles(samples,'knee').length,3)
assert.equal(cycles(samples.slice(0,12),'knee').length,0)
assert.equal(cycles(samples.filter(f=>f.t<1||f.t>2),'knee').length,2)
assert.ok(analyze(samples.map(f=>({t:f.t,p:[]}))).err)
console.log('10 checks passed')
import {muscleMap,groups,targets} from './muscles.mjs'
import {moves} from './engine.mjs'
for (const [m,labels] of Object.entries(moves)){
 const map=muscleMap(m)
 assert.equal((map.match(/<figure>/g)||[]).length,2)
 assert.equal((map.match(/data-muscle=/g)||[]).length,4)
 assert.deepEqual(targets[m].map(k=>groups[k][0]),[labels[3],labels[4]].join(' · ').split(' · '))
 for (const id of targets[m]){
   assert.ok(map.includes('data-region="'+id+'"'),m+' missing region '+id)
   assert.ok(map.includes('data-muscle="'+id+'"'))
 }
}
console.log('All 32 muscle maps match their exercise labels and contain selectable paths.')
import {segments,scaleOf,moment,com,derivatives,location,series,matchTime,phases} from './physics.mjs'
import {autoIds,spec} from './program.mjs'
assert.equal(Object.keys(spec).length,32)
assert.equal(autoIds.size,19)
const near=(a,b)=>assert.ok(Number.isFinite(a)&&Math.abs(a-b)<1e-7,a+' != '+b)
near(segments.reduce((n,row,i)=>n+row[1]*(i?2:1),0),1)
const p=[]
for(const i of [0,1])for(const [index,x,y] of [[11,50,80],[13,50,110],[15,50,140],[23,120,80],[25,185,80],[27,250,80]])p[index+i]={x:x+20*i,y,v:.95}
const mirrored=com(p.map((q,i)=>i%2?q:null))
near(com(p).x,mirrored.x+10)
near(com(p).y,mirrored.y)
assert.equal(mirrored.mirror,true)
assert.equal(com(p).mirror,false)
assert.equal(com([]),null)
const holds=samples.slice(0,24).map(({t})=>({p,t}))
const hold=analyze(holds)
assert.equal(hold.m,'plank')
assert.equal(hold.seconds,3)
assert.equal(hold.reps.length,0)
const scale=scaleOf([{x:20,y:30},{x:20,y:130}],50)
near(scale,.005)
near(moment(10,-60,scale),29.41995)
assert.equal(moment(10,60,null),null)
assert.equal(moment(-10,60,scale),null)
assert.equal(scaleOf([{x:0,y:0},{x:0,y:14}],10),null)
const marks=[{t:0,x:0,y:0},{t:1,x:20,y:40},{t:4,x:30,y:10}]
assert.deepEqual(location(p,0,'manual',.5,marks),{x:10,y:20})
assert.equal(location(p,0,'manual',2,marks),null)
assert.equal(location(p,0,'manual',5,marks),null)
const d=series(holds,hold,{joint:'knee',kg:10,scale,mode:'bar',marks:[]})
near(d[3].torques[2],29.41995)
near(d[3].omega,0)
for(const rate of [8,15,30]){
 const curve=Array.from({length:2*rate+1},(_,i)=>({t:i/rate,y:5+3*i/rate+7*(i/rate)**2}))
 const [v,a]=derivatives(curve,'y',rate,1/rate)
 near(v,17);near(a,14)
 curve[rate-1].y=NaN
 assert.deepEqual(derivatives(curve,'y',rate,1/rate),[null,null])
}
const reps=cycles(samples,'knee')
assert.equal(cycles(samples.map(f=>({...f,lift:99*f.z})),'lift',true).length,3)
near(matchTime(reps[2].t,reps),reps[0].t)
assert.equal(matchTime(-1,reps),null)
near(phases({reps})[1].rom,99)
assert.equal(identify(samples.map(f=>({...f,tilt:NaN}))),'')
assert.equal(identify(samples.map(f=>({...f,tilt:75,line:NaN,len:110,wristY:144,hip:176,elbow:165-70*f.z}))),'push')
console.log('Catalog, motion, timing, missing data and mechanics checks passed.')
