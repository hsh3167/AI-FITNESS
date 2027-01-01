import {minRange,stationNotes,intervalReview} from './stations.mjs?v=401'
import {spec,moves,labels} from './program.mjs?v=401'
export {moves}
const rad=180/Math.PI,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
export function angle(a,b,c){
 let u=dist(a,b)*dist(c,b)
 if(!u)return NaN
 return Math.acos(Math.min(1,Math.max(-1,((a.x-b.x)*(c.x-b.x)+(a.y-b.y)*(c.y-b.y))/u)))*rad
}
export const good=p=>p&&p.v>=.26&&p.x>=0&&p.y>=0
const Q=(arr,q=.5)=>{const a=arr.filter(Number.isFinite).sort((a,b)=>a-b);return a.length?a[Math.floor((a.length-1)*q)]:NaN}
const get=(a,k,q)=>Q(a.map(f=>f[k]),q),range=(a,k)=>get(a,k,.92)-get(a,k,.08)
export {Q,dist}
const finite=Number.isFinite
export function feature(p,i){
 const [s,e,w,h,k,a]=[11,13,15,23,25,27].map(j=>p[j+i])
 const ang=(...ps)=>ps.every(good)?angle(...ps):NaN
 const len=[s,h].every(good)&&dist(s,h)>6?dist(s,h):NaN
 const pair=(j,axis)=>[p[j],p[j+1]].every(good)?Math.abs(p[j][axis]-p[j+1][axis])/len:NaN
 return {knee:ang(h,k,a),hip:ang(s,h,k),elbow:ang(s,e,w),shoulder:ang(h,s,e),line:ang(s,h,a),
 hand:good(w)&&good(s)?100*(s.y-w.y)/len:NaN,
 hands:pair(15,'x')*100,feet:pair(27,'x')*100,
 sidestep:good(a)&&good(h)?100*Math.abs(a.x-h.x)/len:NaN,
 tap:good(w)&&good(p[12-i])?100*dist(w,p[12-i])/len:NaN,
 reach:good(w)&&good(s)?100*Math.abs(w.x-s.x)/len:NaN,
 wristY:good(w)?w.y:NaN,overhead:good(w)?(s?.y-w.y)/len:NaN,tilt:Math.acos(Math.min(1,Math.abs(s?.y-h?.y)/len))*rad,
 rise:good(a)?-a.y:NaN,len,stance:pair(27,'x'),width:pair(11,'x'),pelvis:pair(23,'y'),
 sweep:[p[15],p[16],p[23],p[24]].every(good)?50*(p[15].x+p[16].x-p[23].x-p[24].x)/len:NaN}
}
export function identify(a){
 const kr=range(a,'knee'),hr=range(a,'hip'),er=range(a,'elbow'),tr=get(a,'tilt'),height=get(a,'overhead',.9)
 const sr=range(a,'shoulder'),legs=range(a,'stance'),ar=range(a,'rise'),vr=range(a,'tilt'),w=get(a,'width')
 // Decline automatic identification on poor torso tracking or apparent camera cuts.
 if(a.length<7||a.filter(f=>finite(f.tilt)).length<a.length*.55)return ''
 if(get(a,'len',.9)>get(a,'len',.1)*2.05&&range(a,'width')>.55)return ''
 if(vr>51&&get(a,'tilt',.1)<29&&get(a,'tilt',.9)>63&&kr>43)return 'burpee'
 if(tr>56){
  const supportedHands=range(a,'wristY')<get(a,'len')*.22&&get(a,'hip')>150&&height<0
  if((get(a,'line')>133||supportedHands)&&er>30&&height<.4)return 'push'
  if(hr>36&&kr>42&&height<-.2)return 'climb'
  if(hr>31&&get(a,'knee')>139&&height>-.4)return 'leg'
  if(hr>21&&get(a,'knee')<122&&get(a,'hip',.92)>144&&height>-.45)return 'thrust'
  if(get(a,'line')>150&&er<22&&hr<19&&kr<22&&height<-.16)return 'plank'
 }
 if(tr<32&&sr>64&&legs>.56&&height>.33&&w>.42&&a.filter(f=>finite(f.stance)).length>a.length*.50)return 'jack'
 if(tr<32&&kr>43&&height>.64&&er>33)return 'thruster'
 if(tr<32&&height>.54&&er>31&&!(kr>45)){
  if(get(a,'overhead',.1)>.29&&range(a,'wristY')<get(a,'len')*.3)return 'pull'
  if(range(a,'overhead')>.52)return 'press'
 }
 if(tr<30&&sr>42&&w>.45&&get(a,'elbow')>124&&!(kr>40)&&height<.54)return 'raise'
 if(tr<26&&er>44&&height<.46&&!(kr>40)&&get(a,'shoulder')<44)return 'curl'
 if(tr>29&&tr<79&&er>37&&height<-.18&&vr<27&&get(a,'hip')<139)return 'row'
 if(get(a,'tilt',.88)>38&&hr>35&&kr<56&&hr>kr*1.22&&height<.45){
  if(sr>44&&range(a,'overhead')>.65&&height>-.33)return 'swing'
  return 'hinge'
 }
 if(kr>35&&get(a,'knee',.13)<138&&tr<52&&height<.65&&finite(get(a,'stance',.85))){
  if(get(a,'stance',.86)>.93&&w<.62)return 'lunge'
  if(ar>33&&tr<18&&hr>44)return 'high'
  if(ar>15&&get(a.filter(f=>f.knee>148&&f.hip>145),'rise',.94)>20&&hr>34&&get(a,'stance')<.8)return 'jump'
  if(hr>20&&get(a,'stance')<.92)return 'squat'
 }
 return ''
}
export function cycles(a,key,peak=false,threshold=25){
 const low=get(a,key,.08),high=get(a,key,.92),span=high-low,reps=[]
 if(!(span>threshold))return reps
 const sign=peak?-1:1,highN=peak?-low:high
 const upper=highN-span*.22,lower=highN-span*.68
 let start=null,bottom=null,prev=-10
 for(const f of a){
 const v=f[key]*sign
 if(!finite(v))continue
 if(f.t-prev>.36){start=null;bottom=null}
 prev=f.t
 if(v>=upper){
 if(bottom&&f.t-start.t>=.23&&f.t-start.t<=16){
 reps.push({start:start.t,t:bottom.t,end:f.t,min:Math.round(bottom[key]),rom:Math.round(Math.abs(start[key]-bottom[key])),tilt:Math.round(bottom.tilt),line:Math.round(bottom.line),delta:Math.round(bottom.delta)})
 }
 if(!start||bottom||v>=start[key]*sign||f.t-start.t>1.5)start=f
 bottom=null
 }else if(start&&v<=lower&&(!bottom||v<bottom[key]*sign))bottom=f
 if(start&&f.t-start.t>16){start=null;bottom=null}
 }
 return reps
}
function prep(frames,side){
 const a=frames.map(f=>({...feature(f.p,side),t:f.t}))
 const base=get(a,'rise',.05),scale=get(a,'len')
 for(const f of a)f.rise=(f.rise-base)*100/scale
 // Short time window preserves actual sample timestamps and never fills a missing detection.
 const size=Math.max(1,Math.round(.068/(frames[1]?.t||.125)))
 return a.map((f,j)=>{
 const row={...f}
 for(const k of ['knee','hip','line','elbow','shoulder','tilt','sweep','rise','reach','hand','hands','feet','sidestep','tap']){
 if(!finite(f[k]))continue
 const win=a.slice(Math.max(0,j-size),j+size+1).map(x=>x[k]).filter(finite)
 row[k]=win.length<3?f[k]:(Q(win)+f[k])/2
 }
 return row
 })
}
export function metric(m){return spec[m]?.key||'knee'}
export function analyze(frames,manual='',pick='auto'){
 const sides=[prep(frames,0),prep(frames,1)]
 const score=i=>frames.reduce((sum,f)=>sum+[11,13,15,23,25,27].reduce((s,k)=>s+(good(f.p[k+i])?f.p[k+i].v:0),0),0)
 const side=pick==='auto'?+(score(1)>score(0)):+pick
 const a=sides[side],other=sides[1-side],guess=identify(a),m=manual||guess,key=metric(m),d=spec[m]
 const valid=a.filter(f=>finite(f[key])&&finite(f.tilt)),coverage=(d?valid:a.filter(f=>finite(f.tilt))).length/a.length||0
 for(const [j,f] of a.entries())f.delta=Math.abs(f[key]-other[j][key])
 let err=!d&&coverage<.55?'몸통 추적이 불안정합니다. 한 사람의 전신이 보이도록 촬영해 주세요.':!d?'종목을 구분하기 어려워요. 촬영한 운동을 직접 선택하세요.':
 coverage<.55||valid.length<7?'주요 관절이 자주 가려졌어요. 분석할 쪽을 바꾸거나 전신을 담아 주세요.':''
 let peak=d?.peak
 if(['press','bench','dumbbell','thrust','bug','bird'].includes(m)&&valid.length)peak=get(valid.slice(0,Math.min(3,valid.length)),key)<get(valid,key)
 const hold=d?.hold
 const reps=err||hold?[]:cycles(a.map(f=>finite(f.tilt)?f:{...f,[key]:NaN}),key,peak,minRange(m))
 const notes=[],step=frames[1]?.t||.125
 const seconds=hold?valid.length*step:0
 if(!err&&!hold&&!reps.length)err='확인된 완전한 반복이 없어요. 시작 자세로 돌아오는 동작을 담거나 분석할 쪽을 바꿔 보세요.'
 const add=(r,title,msg,flag=true)=>notes.push({t:r.t,title,msg,flag})
 const first=hold?valid[0]:reps[0]
 const windows=intervalReview(a,reps,step,key)
 if(!err){
 stationNotes(m,a,other,reps,step,add)
 const width=get(a,'width')
 if(m==='push'&&a.filter(f=>finite(f.line)).length<a.length*.55)add(first,'발목 위치 확인 불가','팔꿈치로 횟수를 셌습니다. 몸통 정렬을 확인하려면 발목까지 담아 주세요.',false)
 if(['squat','goblet','split','lunge','hinge','frontSquat','backSquat','sumo','zercher','heelSquat','walkLunge','bagSquat','bagLunge','splitStatic','reverse','bagReverse','trxSquat','oneRdl','boxSquat'].includes(m)&&width<.58){
 const rising=reps.map(rep=>{
 const start=a.find(f=>f.t===rep.t)
 const mid=a.find(f=>f.t>rep.t&&f.t<rep.end&&f[key]>rep.min+rep.rom*.35)
 return mid?{t:mid.t,change:mid.tilt-start.tilt}:null
 }).filter(x=>x&&x.change>10).sort((x,y)=>y.change-x.change)[0]
 if(rising)add(rising,'일어설 때 상체 기울기','가장 낮은 지점보다 상체가 '+Math.round(rising.change)+'° 더 숙여졌어요. 골반이 어깨보다 먼저 올라가는지 이 장면을 확인해 보세요.')
 }
 if((d.view==='측면'&&width>.65)||(d.view==='정면'&&width<.33))add(first,'촬영 방향 확인',d.view+' 촬영을 권장합니다. 각도와 좌우 비교가 부정확할 수 있어요.',false)
 if(['push','plank','side','inclinePush','declinePush','diamond','handPush','trxPress','renegade','tapPlank'].includes(m)){
 const bad=(hold?valid:reps).filter(x=>x.line<151).sort((a,b)=>a.line-b.line)[0]
 if(bad)add(bad,'몸통 정렬 확인','어깨·골반·발목 각도 '+Math.round(bad.line)+'°. 골반이 처지거나 먼저 들리는지 점선과 비교하세요.')
 }
 if(['press','raise','pull','jack','zpress','arnold','chin','trxHigh'].includes(m)&&width>.48){
 const r=reps.find(x=>x.delta>18)
 if(r)add(r,'양팔 움직임 확인',labels[key]+' 각도가 좌우 약 '+r.delta+'° 차이 납니다. 카메라가 정면인지 확인하고 양팔의 속도를 맞춰 보세요.')
 }
 if(['curl','hammer','trxCurl'].includes(m)&&range(a,'shoulder')>24)add(valid.reduce((p,x)=>x.shoulder>p.shoulder?x:p),'위팔 움직임','어깨 각도 변화가 큽니다. 팔꿈치가 앞으로 따라 나오는지 확인하세요.')
 if(['hinge','swing'].includes(m)&&range(a,'knee')>46)add(first,'무릎 굽힘 확인','무릎 변화 폭이 큽니다. 엉덩이가 뒤로 이동하는지 확인하세요.')
 if(['row','raise','curl','press','bbRow','bagRow','frontRaise','hammer','upright','arnold','zpress'].includes(m)&&range(a,'tilt')>18)add(valid.reduce((p,x)=>x.tilt>p.tilt?x:p),'몸통 반동 확인','동작 중 몸통의 기울기가 변합니다. 몸통을 고정한 상태에서도 같은 범위가 나오는지 비교하세요.')
 if(reps.length>=3){
 const base=Q(reps.slice(0,Math.ceil(reps.length/3)).map(r=>r.rom))
 const r=reps.slice(Math.ceil(reps.length/2)).find(r=>r.rom<base*.78)
 if(r&&base>0)add(r,'후반 가동 범위 감소','초반보다 움직임 폭이 약 '+Math.round((1-r.rom/base)*100)+'% 줄었습니다. 속도를 조절하고 같은 범위가 유지되는지 확인하세요.')
 const x=reps.find(r=>finite(r.tilt)&&Math.abs(r.tilt-Q(reps.map(v=>v.tilt)))>14)
 if(x)add(x,'상체 기울기 변화','같은 단계의 다른 반복과 기울기가 다릅니다. 카메라 흔들림과 몸통 움직임을 비교하세요.')
 }
 if(!notes.length&&reps.length>=2){
 const values=reps.map(x=>x.min)
 add(reps.at(-1),'첫 반복과 비교',labels[key]+' 측정값은 '+(Math.min(...values)===Math.max(...values)?values[0]:Math.min(...values)+'~'+Math.max(...values))+d.unit+'입니다. 비교 화면의 점선은 첫 반복의 같은 단계입니다.',false)
 }
 add(first,'동작 포인트',d.cue,false)
 }
 return {m,guess,side,key,a,other,reps,windows,notes,err,coverage:Math.round(coverage*100),seconds,hold,peak,step,first:first?.t||0}
}
