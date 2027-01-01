import assert from 'node:assert/strict'
import {angle,cycles,identify,analyze} from './engine.mjs?v=401'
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
import {muscleMap,groups,targets} from './muscles.mjs?v=401'
import {moves} from './engine.mjs?v=401'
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
console.log('All 150 muscle maps match their exercise labels and contain selectable paths.')
import {segments,scaleOf,moment,com,derivatives,location,series,matchTime,phases} from './physics.mjs?v=401'
import {autoIds,spec} from './program.mjs?v=401'
assert.equal(Object.keys(spec).length,150)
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

import {featured,kit,matches} from './catalog.mjs?v=401'
import {feature} from './engine.mjs?v=401'
import {intervalReview,cadence,minRange} from './stations.mjs?v=401'
assert.equal(new Set(Object.values(spec).map(x=>x.name)).size,150)
assert.equal(feature(p,0).knee,180)
for(const [id,d] of Object.entries(spec)){
 assert.ok(d.name&&d.tip&&d.cue&&moves[id][2],id)
 assert.ok(d.gear.length&&d.gear.every(k=>kit[k]),id)
 assert.equal(new Set(targets[id]).size,4)
 assert.ok(d.key in feature(p,0),id)
 assert.ok(matches(d,d.name))
 assert.ok(matches(d,d.english))
 assert.ok(minRange(id)>0)
 assert.ok(analyze(holds,id).hold||analyze(holds,id).err,id)
}
assert.ok(featured.every(id=>spec[id]))
assert.ok(matches(spec.rowErg,'로잉','erg'))
assert.ok(matches(spec.trxPike,'trx pike'))
assert.ok(!matches(spec.trxRow,'row','erg'))
function sequence(rate,length,fn){
 return Array.from({length:rate*length},(_,i)=>{
 const t=i/rate,z=(1-Math.cos(t*Math.PI*2))/2
 const p=[]
 const pt=(x,y)=>({x,y,v:.99})
 for(let j=0;j<2;j++){
 p[11+j]=pt(160+60*j,160);p[23+j]=pt(160+60*j,260)
 p[13+j]=pt(135+110*j,200);p[15+j]=pt(120+140*j,260)
 p[25+j]=pt(240+60*j,260);p[27+j]=pt(240+60*j,340)
 fn(p,j,pt,z)
 }
 return {p,t}
 })
}
for(const rate of [8,15,30]){
 const rope=sequence(rate,21,(p,j,pt,z)=>p[15+j]=pt(115+150*j,250-50*(j?1-z:z)))
 const r=analyze(rope,'ropeAlt','0')
 assert.equal(r.reps.length,21);near(cadence(r.reps),60)
 assert.equal(r.windows.early.n,10);assert.equal(r.windows.late.n,10)
 assert.ok(r.notes.some(n=>n.title==='양손 타이밍'&&!n.flag))
 assert.equal(intervalReview(r.a,r.reps,rate===8?.01:.001,r.key),null)
 assert.equal(intervalReview(r.a.map(f=>({...f,hand:NaN})),r.reps,r.step,r.key),null)
 const ski=sequence(rate,6,(p,j,pt,z)=>p[15+j]=pt(90+160*j,100+180*z))
 assert.equal(analyze(ski,'skiErg').reps.length,6)
 const erg=sequence(rate,6,(p,j,pt,z)=>{
 const t=(50+90*z)*Math.PI/180
 p[27+j]=pt(p[25+j].x-75*Math.cos(t),260+75*Math.sin(t))
 })
 assert.equal(analyze(erg,'rowErg').reps.length,6)
 assert.equal(analyze(erg,'bikeErg').reps.length,5)
 assert.equal(analyze(erg,'sledPush').seconds,6)
}
console.log('150 profiles and synthetic machine / rope sequences at 8, 15 and 30 fps passed.')
assert.deepEqual(Object.keys(spec).filter(id=>matches(spec[id],'로잉')),['rowErg'])
assert.ok(spec.rowErg.tip.includes('무릎을 접고'))

import {region,angle3,angles3,filter3,project3,csv3,infer3} from './space.mjs'
const q3=(x,y,z,v=1)=>({x,y,z,v})
const torso3=q3(0,0,0), arm3=q3(1,0,0), forearm3=q3(0,0,1)
near(angle3(arm3,torso3,forearm3),90)
near(angle3(arm3,torso3,q3(-1,0,0)),180)
assert.equal(angle3(arm3,torso3,q3(-1,0,0,.3)),null)
assert.equal(angle3(arm3,torso3,torso3),null)
assert.equal(region([]),null)
const bounds=region(p)
near(bounds.rot,-Math.PI/2)
const rot=project3(forearm3,Math.PI/2,0)
near(rot.x,1);near(rot.z,0)
const fakeTF={tidy:f=>f()}
const rgb=()=>({toFloat(){return this},div(){return this},expandDims(){return this}})
const image3=Array(195).fill(8),world3=Array(117).fill(1)
world3[3*11+1]=0;world3[3*13]=2;world3[3*13+1]=0
const fakeModel=score=>({execute:()=>[image3,[score],world3].map(data=>({dataSync:()=>data}))})
assert.equal(infer3(fakeTF,fakeModel(.2),rgb,bounds),null)
const pose3=infer3(fakeTF,fakeModel(.95),rgb,bounds)
assert.equal(pose3.length,33)
near(pose3[11].x,-1);near(pose3[11].y,0);near(pose3[23].z,0)
near(angles3(pose3)[0][0],90)
assert.ok(angles3(null).flat().every(x=>x===null))
const series3=filter3([pose3,null,pose3])
assert.equal(series3[1],null)
const csv=csv3(series3,8).split('\r\n')
assert.equal(csv.length,100)
assert.equal(csv[34].split(',')[0],'0.12500')
assert.ok(csv[34].split(',').slice(2).every(x=>!x))
assert.ok(!csv.join('').includes('NaN'))
console.log('3D rotation, angle, landmark visibility, filtering and export checks passed.')

import {classify,locate,resample} from './tracking.mjs?v=42'
const votes=(bb,db)=>Array.from({length:7},()=>[{bb,db},{bb,db}])
assert.equal(classify(votes(.85,.05)),'bb')
assert.equal(classify(votes(.08,.65)),'db')
assert.equal(classify(votes(.45,.44)),null)
assert.equal(classify(votes(.08,.04)),null)
assert.equal(classify(votes(.7,.2).map(([a])=>[a,{bb:0,db:.1}])),null)
const grip=[]
grip[11]={x:40,y:10,v:1};grip[23]={x:40,y:70,v:1}
grip[15]={x:80,y:60,v:1}
const scene={width:160,height:120,data:new Uint8ClampedArray(160*120*4)}
assert.equal(locate(scene,grip,0,'db'),null)
assert.equal(locate(scene,grip,0,'bb'),null)
scene.data.fill(255,160*4*64,160*4*67)
assert.ok(Math.abs(locate(scene,grip,0,'bb').y-65)<=2)
assert.equal(locate(scene,grip,1,'bb'),null)
scene.data.fill(0)
for(let y=0;y<120;y++)for(let x=0;x<160;x++)if(Math.hypot(x-84,y-58)<9)scene.data.fill(190,(y*160+x)*4,(y*160+x+1)*4)
const center=locate(scene,grip,0,'db')
assert.ok(center&&Math.hypot(center.x-84,center.y-58)<4)
const path42=resample([{x:2,y:8},{x:4,y:0},null,{x:0,y:1}],Array.from({length:7},(_,i)=>({t:i/16})),'bb',0)
assert.equal(path42[1].y,4)
assert.ok(path42[1].interpolated)
assert.deepEqual(path42.slice(3,6),[null,null,null])
const tracked=series(holds.map((f,i)=>({...f,equipment:path42[i]})),hold,{joint:'knee',kg:10,scale,mode:'tracked',marks:[]})
assert.equal(tracked[3].gear,null)
assert.equal(tracked[1].gear.y,4)
assert.ok(tracked[1].torques.every(x=>x===null))
console.log('Equipment type, pixel alignment, occlusion, interpolation and torque exclusions passed.')
const weakGrip=votes(.02,.62).map(([a],i)=>[a,{bb:.01,db:i===0?.52:.18}])
assert.equal(classify(weakGrip),null)

import {review} from './coach.mjs?v=43'
for(const hz of [8,15,30]){
 const checkPlank=(offset,reverse=false)=>{
  const fs=Array.from({length:2*hz},(_,j)=>({t:j/hz,p:p.map((v,i)=>({...v,x:reverse?340-v.x:v.x,y:v.y+([23,24].includes(i)?offset(j):0)}))}))
  return review(analyze(fs,'plank'),fs)[0]
 }
 assert.ok(checkPlank(()=>0).neutral)
 assert.ok(checkPlank(i=>i===3?45:0).neutral)
 for(const mirror of [true,false]){
  const low=checkPlank(j=>j>hz?41:0,mirror)
  assert.match(low.title,/아래/);assert.match(low.how,/들어/);assert.ok(low.t>1)
  const high=checkPlank(()=>-41,mirror)
  assert.match(high.title,/위로/);assert.match(high.how,/낮추/)
 }
 const a=Array.from({length:2*hz+1},(_,i)=>{
  const t=i/hz
  return {t,tilt:t>1.05&&t<1.6?45:25,width:.25,knee:80+Math.abs(1-t)*85,hip:70+t*50,shoulder:10+t*40,elbow:150}
 })
 const r={m:'squat',a,reps:[{start:0,t:1,end:2,min:80,rom:85,tilt:25}],first:1,step:1/hz,key:'knee',notes:[],coverage:100}
 const finding=review(r,[])[0]
 assert.match(finding.title,/상체/);assert.equal(finding.reference,1);assert.ok(finding.t>1&&finding.t<1.6)
 assert.match(finding.how,/어깨와 골반/)
 assert.match(review({...r,m:'curl',key:'elbow'},[])[0].title,/위팔/)
 const liftR={...r,m:'deadlift',key:'hip',reps:[{start:0,t:2,end:2,min:170,rom:100,tilt:25}],
  a:a.map(f=>({...f,knee:100+Math.min(75,200*f.t),tilt:60-30*f.t}))}
 assert.match(review(liftR,[])[0].title,/무릎이 고관절/)
 const later=review({...r,m:'step',reps:[r.reps[0],r.reps[0],{...r.reps[0],rom:45}]},[])[0]
 assert.match(later.title,/후반/);assert.match(later.why,/47%/)
}
for(const [id,d] of Object.entries(spec)){
 const failed=analyze(holds,id)
 if(failed.err)assert.ok(review(failed,holds)[0].limited)
 const a=holds.map(f=>({...feature(f.p,0),t:f.t}))
 const reps=d.hold?[]:[{start:0,t:1,end:2,min:55,rom:50,tilt:90}]
 const cards=review({...hold,m:id,key:d.key,hold:d.hold,a,reps,notes:[],first:1},holds)
 assert.ok(cards.length&&cards.every(c=>c.title&&c.why&&c.how&&!/undefined|NaN/.test(c.why+c.how)),id)
}
console.log('Coaching evidence, corrective cues, mirrored hips, transient noise and inconclusive views passed.')
