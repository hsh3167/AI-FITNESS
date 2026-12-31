export const moves={
 squat:['스쿼트','측면','무릎','대퇴사두근 · 대둔근','내전근 · 몸통 안정근','허리 높이에 카메라를 고정하고 옆에서 찍으세요. 발뒤꿈치와 머리가 모두 보이게 서세요.','내려갈 때 발바닥 전체를 지지하고, 올라올 때 어깨와 골반이 함께 움직이는지 확인하세요.'],
 push:['푸시업','측면','팔꿈치','대흉근 · 상완삼두근','전면 삼각근 · 복부 근육','바닥 가까이에 카메라를 놓고 손목부터 발끝까지 한 화면에 담으세요.','가슴과 골반이 같은 속도로 움직이도록 몸통을 유지하세요.'],
 lunge:['런지','측면','무릎','대퇴사두근 · 대둔근','중둔근 · 햄스트링','옆에서 앞발과 뒷발이 겹치지 않게 찍으세요. 한 세트에서 같은 다리를 앞에 두면 비교하기 쉽습니다.','앞발을 안정적으로 지지하면서 내려가고 올라올 때 몸통이 흔들리는지 확인하세요.'],
 hinge:['데드리프트','측면','고관절','대둔근 · 햄스트링','척추기립근 · 내전근','무릎을 조금 굽힌 채 엉덩이를 뒤로 보내는 루마니안 데드리프트 기준입니다. 원판이 무릎을 가리지 않게 찍으세요.','무릎을 살짝 굽히고 엉덩이를 뒤로 보내세요. 중량이 몸에서 멀어지지 않는지 살펴보세요.'],
 press:['숄더프레스','정면','팔꿈치','삼각근 · 상완삼두근','승모근 · 전거근','정면에서 손을 최대로 올렸을 때도 양 손목이 화면 안에 들어오도록 찍으세요.','반동 없이 양손을 올리고 내리며 양쪽 팔의 속도가 비슷한지 확인하세요.']
}
const rad=180/Math.PI,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
export function angle(a,b,c){
 let u=dist(a,b)*dist(c,b)
 if(!u)return NaN
 return Math.acos(Math.min(1,Math.max(-1,((a.x-b.x)*(c.x-b.x)+(a.y-b.y)*(c.y-b.y))/u)))*rad
}
export const good=p=>p&&p.v>=.26&&p.x>=0&&p.y>=0
const Q=(arr,q=.5)=>{const a=arr.filter(Number.isFinite).sort((a,b)=>a-b);return a.length?a[Math.floor((a.length-1)*q)]:NaN}
const get=(a,k,q)=>Q(a.map(f=>f[k]),q),range=(a,k)=>get(a,k,.92)-get(a,k,.08)
export function feature(p,i){
 const [s,e,w,h,k,a]=[11,13,15,23,25,27].map(j=>p[j+i])
 const ang=(...ps)=>ps.every(good)?angle(...ps):NaN
 const len=[s,h].every(good)?dist(s,h):NaN
 return {knee:ang(h,k,a),hip:ang(s,h,k),elbow:ang(s,e,w),line:ang(s,h,a),
 overhead:good(w)?(s?.y-w.y)/len:NaN,tilt:Math.acos(Math.min(1,Math.abs(s?.y-h?.y)/len))*rad,
 stance:[p[27],p[28]].every(good)?Math.abs(p[27].x-p[28].x)/len:NaN,
 width:[p[11],p[12]].every(good)?Math.abs(p[11].x-p[12].x)/len:NaN}
}
export function identify(a){
 let kr=range(a,'knee'),hr=range(a,'hip'),er=range(a,'elbow'),tr=get(a,'tilt'),height=get(a,'overhead',.9)
 if(tr>49&&get(a,'line')>133&&er>30&&height<.4)return 'push'
 if(tr<32&&height>.54&&er>31&&range(a,'overhead')>.52&&!(kr>45))return 'press'
 if(get(a,'tilt',.88)>40&&hr>36&&kr<54&&hr>kr*1.23&&height<.36)return 'hinge'
 if(kr>35&&get(a,'knee',.13)<138&&tr<52&&height<.65&&Number.isFinite(get(a,'stance',.85))){
 if(get(a,'stance',.86)>.93&&get(a,'width')<.62)return 'lunge'
 if(hr>20&&get(a,'stance')<.92)return 'squat'
 }
 return ''
}
export function cycles(a,key){
 const low=get(a,key,.08),high=get(a,key,.92),span=high-low,reps=[]
 if(!(span>27))return reps
 const upper=high-span*.24,lower=low+span*.34
 let start=null,bottom=null,prev=-10
 for(let j=0;j<a.length;j++){
 const f=a[j],v=f[key]
 if(!Number.isFinite(v))continue
 if(f.t-prev>.46){start=null;bottom=null}
 prev=f.t
 if(v>=upper){
 if(bottom&&f.t-start.t>=.38&&f.t-start.t<=14){
 reps.push({start:start.t,t:bottom.t,end:f.t,min:Math.round(bottom[key]),rom:Math.round((start[key]+v)/2-bottom[key]),tilt:Math.round(bottom.tilt),line:Math.round(bottom.line),delta:Math.round(bottom.delta)})
 }
 if(!start||bottom||v>=start[key])start=f
 bottom=null
 }else if(start&&v<=lower&&(!bottom||v<bottom[key]))bottom=f
 if(start&&f.t-start.t>14){start=null;bottom=null}
 }
 return reps
}
export const metric=m=>m==='press'||m==='push'?'elbow':m==='hinge'?'hip':'knee'
export function analyze(frames,manual=''){
 const sides=[0,1].map(i=>frames.map(f=>({...feature(f.p,i),t:f.t})))
 const score=x=>x.reduce((s,f)=>s+['hip','knee','elbow','tilt'].filter(k=>Number.isFinite(f[k])).length,0)
 const side=score(sides[1])>score(sides[0])?1:0
 const a=sides[side],guess=identify(a),m=manual||guess,key=metric(m)
 for(let i=0;i<a.length;i++){
 const f=a[i],b=sides[1-side][i]
 f.delta=Math.abs(f.elbow-b.elbow)
 if(m==='lunge'&&Number.isFinite(b.knee)&&Number.isFinite(f.knee))f.knee=Math.min(b.knee,f.knee)
 if(m==='press'&&Number.isFinite(f.elbow)&&Number.isFinite(b.elbow))f.elbow=(b.elbow+f.elbow)/2
 }
 const valid=a.filter(f=>Number.isFinite(f[key])&&Number.isFinite(f.tilt))
 let coverage=valid.length/a.length
 let err=
 !m?'동작을 구분하기 어려워요. 종목을 선택하거나 전신이 보이는 영상을 사용하세요.':
 coverage<.63||valid.length<10?'주요 관절이 자주 가려져 있어요. 카메라를 고정하고 전신을 담아 주세요.':''
 const reps=err?[]:cycles(a,key)
 const notes=[]
 if(!err&&!reps.length)err='완전한 반복을 찾지 못했어요. 시작과 끝에 팔이나 다리를 편 자세가 보이도록 2회 이상 촬영해 보세요.'
 if(!err){
 const add=(r,title,msg)=>notes.push({t:r.t,title,msg})
 const base=Q(reps.slice(0,3).map(r=>r.min))
 if(m!=='press'&&get(a,'width')>.6)add(reps[0],'촬영 방향 확인','정면에 가까워 관절 각도가 왜곡될 수 있어요. 측면에서 다시 확인하세요.')
 if(m==='push'){
 const r=reps.find(r=>r.line<151)
 if(r)add(r,'몸통 정렬 확인','어깨·골반·발목의 투영 각도가 '+r.line+'°입니다. 골반이 먼저 들리거나 처지는지 옆에서 확인하세요.')
 }
 if(m==='press'&&get(a,'width')>.48){
 const r=reps.find(r=>r.delta>18)
 if(r)add(r,'양팔 움직임 확인','하단에서 좌우 팔꿈치 각도가 약 '+r.delta+'° 차이 납니다. 정면 촬영인지 확인하고 양손을 같은 속도로 움직여 보세요.')
 }
 if(reps.length>=3){
 const r=reps.slice(2).find(r=>r.min>base+13)
 if(r)add(r,'후반부 굽힘 감소',moves[m][2]+'가 초반보다 약 '+Math.round(r.min-base)+'° 덜 굽혀졌어요. 같은 범위를 편하게 유지할 수 있는 속도로 해 보세요.')
 const x=reps.find(r=>Number.isFinite(r.tilt)&&Math.abs(r.tilt-Q(reps.map(v=>v.tilt)))>14)
 if(x)add(x,'상체 기울기 변화','같은 구간의 다른 반복과 상체 기울기가 달라졌어요. 몸통이 먼저 움직이거나 카메라가 흔들렸는지 비교하세요.')
 }
 if(!notes.length&&reps.length>=2){
 const lo=Math.min(...reps.map(r=>r.min)),hi=Math.max(...reps.map(r=>r.min)),last=reps.at(-1)
 add(last,'반복별 굽힘 비교','가장 굽혔을 때의 '+moves[m][2]+' 각도는 '+lo+'~'+hi+'°였어요. '+(hi-lo>14?'편차가 큰 구간에서 가동 범위와 촬영 각도를 확인하세요.':'마지막 반복을 첫 동작과 비교해 보세요.'))
 }
 if(!notes.length)add(reps[0],'첫 반복 다시 보기',moves[m][6])
 else notes.push({t:reps[0].t,title:'다음 세트에서',msg:moves[m][6]})
 }
 return {m,guess,side,key,a,reps,notes,err,coverage:Math.round(coverage*100)}
}
