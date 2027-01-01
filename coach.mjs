import {good,dist,Q} from './engine.mjs?v=401'
import {spec,labels} from './program.mjs?v=401'

const finite=Number.isFinite,round=Math.round
const align=new Set('push plank side inclinePush declinePush diamond handPush trxPress renegade tapPlank'.split(' '))
const stand=new Set('squat goblet split lunge frontSquat backSquat sumo zercher heelSquat walkLunge bagSquat bagLunge splitStatic reverse bagReverse trxSquat boxSquat trxLunge thruster wallBall'.split(' '))
const lift=new Set('deadlift sumoDead kDead bagDead'.split(' '))
const hips=new Set('hinge oneRdl goodMorning'.split(' '))
const curls=new Set(['curl','hammer','trxCurl'])
const stable=new Set('row raise curl press bbRow bagRow frontRaise hammer upright arnold zpress supportedRow'.split(' '))
const focus={knee:25,elbow:13,hip:23,line:23,shoulder:11,tilt:11,rise:27,feet:27,sidestep:27}
const instructions={
 '로잉 당기기 순서':'팔을 길게 둔 채 발판을 먼저 밀어 보세요. 다리가 거의 펴질 때 몸통을 열고 마지막에 손잡이를 당기세요.',
 '양손 타이밍':'먼저 작은 파도로 천천히 연습하세요. 교대는 한 손이 올라갈 때 다른 손을 내리고, 더블은 양손을 함께 올리고 내리세요.',
 '머리 위 구간 확인':'손끝까지 보이도록 다시 찍으세요. 동작이 중간에 멈춘다면 중량을 줄여 편안한 범위에서 머리 위로 밀어 보세요.',
 '양팔 움직임 확인':'정면에서 양손을 같은 높이로 출발시키고, 먼저 움직이는 팔의 속도를 늦춰 두 팔이 함께 돌아오게 해 보세요.'
}
const maxBy=(list,fn)=>list.reduce((b,f)=>!b||fn(f)>fn(b)?f:b,null)
const span=(list,key)=>Q(list.map(x=>x[key]),.92)-Q(list.map(x=>x[key]),.08)
// A single stray joint should not produce a correction. Never join a tracking gap.
function sustained(list,step){
 const min=Math.max(2,Math.ceil(.20/step))
 let best=null,run=[]
 for(const x of list){
  if(!x||x.score<=0||run.length&&(x.t-run.at(-1).t>step*1.1||x.sign!==run.at(-1).sign))run=[]
  if(!x||!(x.score>0))continue
  run.push(x)
  if(run.length===min){const pick=maxBy(run,y=>y.score);if(!best||pick.score>best.score)best=pick}
  if(run.length>min&&x.score>best.score)best=x
 }
 return best
}
function alignment(p,side){
 const [s,h,a]=[11,23,27].map(j=>p[j+side])
 if(![s,h,a].every(good)||Math.abs(s.x-a.x)<.58*dist(s,a)||dist(s,h)<10)return null
 const dx=a.x-s.x,dy=a.y-s.y,len=dist(s,a)
 const u=((h.x-s.x)*dx+(h.y-s.y)*dy)/(len*len)
 if(!(u>.12&&u<.88))return null
 const offset=((h.y-s.y)*dx-(h.x-s.x)*dy)*Math.sign(dx)/len
 return 100*offset/dist(s,h)
}
function summary(r,d){
 const {reps,a,key,hold}=r
 const what=labels[key]+(['knee','hip','shoulder','elbow'].includes(key)?' 각도':'')
 const unit=d.unit,values=reps.map(x=>x.min),low=Math.min(...values),high=Math.max(...values)
 if(hold){
  const angles=a.map(f=>f.line).filter(finite)
  return '어깨·골반·발목 각도의 중앙값은 '+round(Q(angles))+'°입니다. 추적한 구간은 '+r.seconds.toFixed(1)+'초입니다.'
 }
 if(reps.length===1){
  const f=reps[0],start=a[round(f.start/r.step)][key]
  return '1회 동안 '+what+' 측정값은 처음 '+round(start)+unit+', 정점에서 '+f.min+unit+'였습니다. 반복 간 차이는 비교할 수 없습니다.'
 }
 return reps.length+'회 동작의 정점에서 '+what+' 측정값은 '+(high===low?low:low+'~'+high)+unit+'입니다. 첫 회와 마지막 회의 움직임 폭은 각각 '+reps[0].rom+unit+', '+reps.at(-1).rom+unit+'입니다.'
}
export function review(r,frames){
 const {m,a,key,side,step,reps,notes}=r,d=spec[m]
 const points=[],warnings=[]
 let measured='',practice=''
 const at=t=>a[round(t/step)]
 const add=(title,why,how,t,joint=focus[key]||15,extra={})=>points.push({title,why,how,t,joint,...extra})
 const warn=(title,why,how)=>warnings.push({title,why,how,limited:true})
 if(r.err){
  const more=d?d.view+'에서 '+d.tip+' 시작부터 복귀까지 담아 주세요.':'촬영한 운동을 아래에서 직접 선택한 후 다시 확인하세요.'
  warn('자세 판정 보류',r.err,more)
  return warnings
 }
 const active=a.filter(f=>finite(f[key])&&finite(f.tilt)&&(r.hold||reps.some(x=>f.t>=x.start&&f.t<=x.end)))
 const width=Q(active.map(f=>f.width))
 const sideOn=width<.58
 const wrongView=notes.some(n=>n.title==='촬영 방향 확인')
 if(wrongView)warn('촬영 방향을 확인하세요','양쪽 어깨 간격으로 볼 때 '+d.view+' 촬영이 아닐 수 있어 각도 판정이 제한됩니다.',d.tip+' 카메라를 '+d.view+'에 고정해 다시 촬영하세요.')
 if(r.coverage<75)warn('관절이 가려진 구간이 있습니다','주요 관절을 추적한 비율은 '+r.coverage+'%입니다.','분석할 쪽을 바꾸거나 '+d.view+'에서 전신과 관절이 겹치지 않게 다시 찍으세요.')
 if(align.has(m)){
  const positions=active.map(f=>{
   const offset=alignment(frames[round(f.t/step)].p,side)
   if(!finite(offset)||!finite(f.line))return null
   return {t:f.t,sign:Math.sign(offset),score:Math.min(155-f.line,Math.abs(offset)-12),line:f.line}
  })
  const bad=sustained(positions,step)
  if(positions.filter(Boolean).length<active.length*.55){
   warn('골반 높이를 판정하기 어렵습니다','어깨에서 발목까지 기준선을 충분히 그릴 수 없습니다.','어깨, 골반, 발목이 화면에 함께 보이도록 '+d.view+'에서 몸 전체를 담으세요.')
  }else if(!bad&&!wrongView){
   measured='어깨와 발목 사이 선에서 골반이 계속 벗어나는 구간은 감지되지 않았습니다.'
   practice='골반이 점선 아래로 처지면 복부에 힘을 주고 골반을 조금 들어 올리세요. 위로 솟으면 골반을 낮춰 점선에 맞춰 보세요.'
  }else if(bad&&!wrongView){
   const low=bad.sign>0
   add(low?'골반이 아래로 처지는 구간':'골반이 위로 들리는 구간','어깨·골반·발목 각도는 '+round(bad.line)+'°입니다. 골반이 어깨와 발목을 이은 선보다 '+(low?'아래':'위')+'에 머물렀습니다.',
   (low?'복부에 힘을 주고 골반을 조금 들어 올리세요.':'엉덩이를 조금 낮추고 몸통을 길게 유지하세요.')+(r.hold?' 어깨와 발목 사이 점선에 골반을 맞춰 보세요.':' 가슴과 골반이 함께 움직이는 범위로 반복하세요.'),bad.t,23,{line:true})
  }
 }
 if((stand.has(m)||lift.has(m)||hips.has(m))&&sideOn&&!wrongView){
  const changes=[],rises=[]
  for(const rep of reps){
   const start=lift.has(m)?rep.start:rep.t,end=lift.has(m)?rep.t:rep.end
   const base=at(start)
   const section=a.slice(round(start/step)+1,round(end/step)+1)
   const early=section.filter(f=>finite(f[key])&&finite(f.tilt)&&f[key]-base[key]<rep.rom*.8)
   if(early.length>=2)rises.push(Math.max(...early.map(f=>f.tilt-base.tilt)))
   const change=sustained(section.map(f=>finite(f[key])&&finite(f.tilt)&&f[key]-base[key]<rep.rom*.8?
    {t:f.t,score:f.tilt-base.tilt-10,from:base.tilt,to:f.tilt,start}:null),step)
   if(change)changes.push(change)
  }
  const x=maxBy(changes,f=>f.score)
  if(!x&&rises.length){
   const diff=round(Math.max(...rises))
   measured=diff<=0?'상승 초반에 상체가 시작점보다 더 숙여지는 모습은 보이지 않았습니다.':'상승 초반에 상체가 시작점보다 더 숙여진 폭은 최대 '+diff+'°입니다. 지속적으로 기울어지는 구간은 감지되지 않았습니다.'
   if(stand.has(m))practice='일어날 때 엉덩이만 먼저 올라가면 발바닥 전체로 바닥을 밀며 어깨와 골반을 동시에 올려 보세요.'
  }
  if(x)add('올라올 때 상체가 더 숙여집니다','상승 시작보다 상체가 더 기울었습니다. 수직 기준 '+round(x.from)+'°에서 '+round(x.to)+'°로 변했습니다.',
   (lift.has(m)||hips.has(m)?'중량을 몸 가까이 두고 발로 바닥을 밀어 보세요.':'발바닥 전체로 바닥을 밀어 보세요.')+' 엉덩이만 먼저 올라가지 않도록 어깨와 골반을 함께 올리세요.',x.t,11,{reference:x.start})
  if(lift.has(m)&&!x){
   for(const rep of reps){
    const start=at(rep.start),finish=at(rep.t)
    if(!finite(start.knee)||!finite(finish.knee)||finish.knee-start.knee<30)continue
    const b=sustained(a.slice(round(rep.start/step),round(rep.t/step)).map(f=>{
     const leg=(f.knee-start.knee)/(finish.knee-start.knee),hip=(f.hip-start.hip)/(finish.hip-start.hip)
     return finite(leg)&&finite(hip)&&leg>.78&&hip>=0&&hip<.42?{t:f.t,score:leg-hip,leg,hip}:null
    }),step)
    if(b){add('무릎이 고관절보다 먼저 펴집니다','이번 상승에서 무릎은 전체 변화의 '+round(b.leg*100)+'%, 고관절은 '+round(b.hip*100)+'% 진행했습니다.','가벼운 중량으로 바닥을 밀며 엉덩이와 어깨를 함께 올려 보세요. 무릎만 먼저 펴지는지 다시 확인하세요.',b.t,25,{reference:rep.start});break}
   }
  }
 }
 if((stable.has(m)||curls.has(m)||['hinge','swing'].includes(m))&&!wrongView){
  function changes(k,limit,title,what,how,joint){
   const measured=active.filter(f=>finite(f[k]))
   if(measured.length<active.length*.7)return
   const amount=span(measured,k)
   if(!(amount>limit))return
   const low=Q(measured.map(f=>f[k]),.08)
   const x=sustained(measured.map(f=>({t:f.t,score:f[k]-low-limit*.7,value:f[k]})),step)
   if(x)add(title,what+'의 변화 폭이 약 '+round(amount)+'°입니다. 표시한 순간은 '+round(x.value)+'°입니다.',how,x.t,joint)
  }
  if(curls.has(m))changes('shoulder',24,'위팔이 몸통에서 벌어지는 폭이 큽니다','몸통과 위팔 사이 각도','팔꿈치를 옆구리 가까이 두고 위팔은 최대한 고정하세요. 아래팔만 천천히 접었다 펴 보세요.',13)
  if(stable.has(m))changes('tilt',18,'몸통 기울기가 크게 바뀝니다','수직 기준 상체 기울기','중량을 줄이고 몸통 각도를 유지한 채 팔을 움직여 보세요. 시작할 때 반동이 줄었는지 비교하세요.',11)
  if(['hinge','swing'].includes(m)&&sideOn)changes('knee',46,'무릎을 굽히는 폭이 큽니다','무릎 각도','무릎을 살짝 풀고 엉덩이를 뒤로 보내며 고관절을 접어 보세요. 스쿼트처럼 아래로만 내려가는지 비교하세요.',25)
 }
 for(const n of notes.filter(n=>n.flag&&Object.hasOwn(instructions,n.title))){
  if(n.title==='양팔 움직임 확인'&&wrongView)continue
  add(n.title,n.msg,instructions[n.title],n.t,n.title==='로잉 당기기 순서'?13:focus[key]||15,{both:['양손 타이밍','양팔 움직임 확인'].includes(n.title)})
 }
 if(m==='wallSit'){
  const start=Q(active.slice(0,Math.ceil(.5/step)).map(x=>x.knee))
  const drift=sustained(active.map(f=>({t:f.t,score:Math.abs(f.knee-start)-15,sign:Math.sign(f.knee-start),knee:f.knee})),step)
  if(drift&&!wrongView)add('버티는 동안 무릎 각도가 바뀝니다','초반 '+round(start)+'°에서 '+round(drift.knee)+'°로 변했습니다.','발을 고정하고 벽에 등을 댄 채 편안한 높이를 유지하세요. 자세가 흔들리기 전에 버티는 시간을 줄여 보세요.',drift.t,25)
 }
 if(reps.length>=3){
  const base=Q(reps.slice(0,Math.ceil(reps.length/3)).map(x=>x.rom))
  const later=reps.slice(Math.ceil(reps.length/2))
  const short=maxBy(later,f=>-f.rom)
  if(base>0&&short.rom<base*.78)add('후반에 움직임 폭이 줄었습니다',labels[key]+' 변화 폭이 초반 '+base+d.unit+'에서 '+short.rom+d.unit+'로 약 '+round(100*(1-short.rom/base))+'% 줄었습니다.',
   '같은 범위를 목표로 했다면 잠시 쉬고 다시 시작하세요. '+d.cue,short.t,focus[key]||15,{reference:reps[0].t})
  const mid=Q(reps.map(f=>f.tilt)),odd=maxBy(reps.filter(x=>finite(x.tilt)),x=>Math.abs(x.tilt-mid))
  if(odd&&Math.abs(odd.tilt-mid)>14&&!points.some(f=>f.joint===11))add('반복마다 상체 기울기가 달라집니다','정점에서 상체 기울기는 '+odd.tilt+'°로 전체 중앙값 '+mid+'°와 차이가 납니다.','같은 쪽 동작끼리 비교하고 카메라가 고정됐는지 확인하세요. '+d.cue,odd.t,11)
 }
 if(!points.length){
  if(!measured&&(stand.has(m)||lift.has(m)||hips.has(m))&&!sideOn&&!wrongView)warn('상승 자세는 측면에서 확인하세요','어깨가 겹치는 측면 구도가 충분하지 않아 상체와 골반이 함께 올라오는지 판정하기 어렵습니다.','카메라를 몸 옆에 고정하고 어깨부터 발목까지 화면에 담으세요.')
  const manual=lift.has(m)?'봉이나 손잡이와 정강이 사이 간격을 보세요. 중량이 앞으로 멀어지면 몸 가까이 유지하며 바닥을 밀어 보세요.':d.cue
  add(warnings.length?'추적한 구간에서 확인한 값':reps.length===1?'한 번의 동작에서 확인한 값':'이번 영상에서 확인한 움직임',(measured?measured+' ':'')+summary(r,d)+(d.unit==='%'?' %는 화면 속 몸통 길이 기준입니다.':''),practice||manual,r.first,focus[key]||15,{neutral:true,line:align.has(m),reference:reps[0]?.start})
 }
 return points.concat(warnings)
}
