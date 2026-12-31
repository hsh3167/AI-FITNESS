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
console.log('All five muscle maps match their exercise labels and contain selectable paths.')
