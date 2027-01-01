import {spec} from './program.mjs?v=401'
const finite=Number.isFinite
const avg=a=>a.length?a.reduce((s,v)=>s+v,0)/a.length:null
const machines=['rowErg','skiErg','skiAlt','bikeErg','airBike']
export function minRange(m){
 const d=spec[m]
 return ({calf:3,skip:4,crunch:8,thrust:15,bird:15,bug:15,bridge:12,singleBridge:12,kickback:10,flutter:8,ropeAlt:12,ropeDouble:12,bandWalk:13,skiErg:55,skiAlt:45,snatch:75,cleanPress:75,kPress:75,kSnatch:75,devil:75,ropeSlam:45,upDown:15,boxOver:18})[m]??({reach:17,feet:22,tap:25,hands:24,sidestep:18,hand:28})[d?.key]??23
}
export function countLabel(m){
 if(spec[m]?.hold)return '추적 시간'
 if(m==='rowErg')return '스트로크'
 if(['airBike','bikeErg'].includes(m))return '페달 회전'
 if(m==='skip')return '점프 횟수'
 if(['ropeAlt','ropeDouble','ropeSlam','ropeOut','skiAlt','tapPlank','sledPull','walkLunge','bagLunge','skater','boxOver','high','climb','bicycle','flutter','jumpLunge'].includes(m))return '동작 주기'
 return '반복 횟수'
}
export function rateUnit(m){
 return ['bikeErg','airBike'].includes(m)?'rpm':m==='rowErg'?'spm':'회/분'
}
// Cadence uses completed turning-point intervals, never the time waiting before a set.
export function cadence(reps){
 const periods=reps.slice(1).map((x,i)=>x.t-reps[i].t).filter(t=>t>0)
 return periods.length?60/avg(periods):null
}
export function intervalReview(a,reps,step,key){
 const duration=a.length*step
 if(duration<20||reps.length<4)return null
 const windowAt=(start,end)=>{
 const slice=a.filter(f=>f.t>=start&&f.t<end)
 const cycles=reps.filter(x=>x.t>=start&&x.t<end)
 if(cycles.length<2||slice.filter(x=>finite(x[key])&&finite(x.tilt)).length<slice.length*.75)return null
 return {n:cycles.length,rate:cadence(cycles),rom:avg(cycles.map(x=>x.rom)),tilt:avg(cycles.map(x=>x.tilt).filter(finite)),t:cycles[0].t}
 }
 const early=windowAt(0,10),late=windowAt(duration-10,duration)
 return early&&late?{early,late}:null
}
export function stationNotes(m,a,other,reps,step,add){
 const first=reps[0]
 if(!first)return
 if(machines.includes(m)||spec[m].gear.includes('rope')){
 const rate=cadence(reps)
 if(rate)add(first,'평균 리듬',Math.round(rate)+' '+rateUnit(m)+' · 첫 정점부터 마지막 정점까지 영상에서 추정한 값입니다. 기구 계기판과 다를 수 있습니다.',false)
 }
 if(m==='rowErg'){
 // Compare onset of the leg drive and arm pull within a completed stroke.
 for(const rep of reps){
 const drive=a.filter(f=>f.t>=rep.start&&f.t<=rep.t&&finite(f.elbow)&&finite(f.knee))
 if(drive.length<4)continue
 const start=drive[0]
 const early=drive.find(x=>start.elbow-x.elbow>24&&x.knee-start.knee<rep.rom*.35)
 if(early){add(early,'로잉 당기기 순서','다리가 펴지기 전에 팔꿈치가 먼저 굽혀진 구간입니다. 다리로 밀고 몸통과 팔이 이어지는지 비교하세요.');break}
 }
 }
 if(['ropeDouble','ropeAlt'].includes(m)){
 const pairs=a.map((x,i)=>[x.hand,other[i].hand]).filter(([x,y])=>finite(x)&&finite(y))
 if(pairs.length>=a.length*.7&&reps.length>=3){
 const l=avg(pairs.map(p=>p[0])),r=avg(pairs.map(p=>p[1]))
 let xx=0,yy=0,xy=0
 for(const [x,y] of pairs){xx+=(x-l)**2;yy+=(y-r)**2;xy+=(x-l)*(y-r)}
 const corr=xy/Math.sqrt(xx*yy)
 if(Math.min(xx,yy)/pairs.length>20&&Math.abs(corr)>.45)add(first,'양손 타이밍',corr>0?'양손 높이가 주로 함께 변했습니다. 더블 웨이브를 했는지 확인하세요.':'양손 높이가 주로 반대로 변했습니다. 교대 웨이브를 했는지 확인하세요.',(corr>0)!==(m==='ropeDouble'))
 }
 }
 if(['snatch','cleanPress','kSnatch','kPress','devil','bbThruster','pushPress','bagPress'].includes(m)){
 const top=reps.find(x=>x.min<35)
 if(top)add(top,'머리 위 구간 확인','손목이 어깨 위까지 충분히 추적되지 않은 주기입니다. 손이 잘렸거나 중간 위치에서 돌아왔는지 확인하세요.')
 }
 if((spec[m].gear.includes('rope')||['skip','high','airBike','bikeErg'].includes(m))&&step>.1)add(first,'빠른 동작 촬영','빠르게 반복하면 정점을 놓칠 수 있어요. 원본 영상이 지원하면 15 또는 30 fps를 선택해 보세요.',false)
}
