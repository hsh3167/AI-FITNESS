import {rateUnit} from './stations.mjs?v=401'
import {spec,labels} from './program.mjs?v=401'
import {render} from './layers.mjs?v=43'
import {segments,series,scaleOf,phases} from './physics.mjs?v=42'
import {dist} from './engine.mjs?v=401'
const $=s=>document.querySelector(s),finite=Number.isFinite,fmt=(x,n=1)=>finite(x)?x.toFixed(n):'—'
const joints=['shoulder','elbow','hip','knee'],ids=[11,13,23,25]
const name=i=>labels[joints[i]]
const showTime=t=>Math.floor(t/60)+':'+(t%60).toFixed(2).padStart(5,'0')
const escNum=(sel,limit=1000)=>{const n=Number($(sel).value);return n>0&&n<=limit?n:null}
function intervals(r){
 if(!r.windows)return ''
 const {early,late}=r.windows
 const unit=spec[r.m].unit
 const row=(x,label)=>'<tr><td><button class="windowLink" data-t="'+x.t+'">'+label+' ↗</button></td><td>'+fmt(x.rate)+'</td><td>'+fmt(x.rom)+unit+'</td><td>'+fmt(x.tilt)+'°</td></tr>'
 return '<h3 class="intervalTitle">첫 10초와 마지막 10초</h3><table><thead><tr><th>구간</th><th>'+rateUnit(r.m)+'</th><th>동작 폭</th><th>상체 기울기</th></tr></thead><tbody>'+row(early,'처음')+row(late,'마지막')+'</tbody></table><p>각 구간의 정점 사이 시간으로 속도를 계산합니다. 기울기는 정점에서의 평균입니다. 휴식과 화면 변화도 수치에 영향을 줍니다.</p>'
}
function compare(r){
 if(r.hold)return '<p>영상에서 주요 관절을 추적할 수 있었던 시간입니다. 쉬는 구간도 포함될 수 있습니다.</p>'
 if(r.reps.length<2)return '<p>완전한 반복이 두 번 이상이면 초반과 후반을 비교합니다.</p>'
 const [a,b]=phases(r)
 return '<h3>초반과 후반 비교</h3><p>처음과 마지막 '+a.n+'회씩의 평균입니다. 경계는 동작 범위에 따라 추정합니다.</p><table><thead><tr><th>구간</th><th>움직임 폭</th><th>시작 → 정점</th><th>정점 → 복귀</th></tr></thead><tbody>'+[a,b].map((z,i)=>'<tr><td>'+(i?'후반':'초반')+'</td><td>'+fmt(z.rom)+spec[r.m].unit+'</td><td>'+fmt(z.inward,2)+'초</td><td>'+fmt(z.outward,2)+'초</td></tr>').join('')+'</tbody></table>'
}
const options=joints.map((k,i)=>'<option value="'+k+'">'+name(i)+'</option>').join('')
export function createStudio(frames,r,jump,v,c){
 let review=null,j=0,mode='muscle',focus='',points=[],marks=[],action='',data=[],scale=null,kg=null
 const root=$('#studio')
 const supported=r.m&&!r.err
 if(!supported)mode='bones'
 root.hidden=false
 root.innerHTML='<div class="layers">'+[['raw','원본'],['bones','골격'],['muscle','근육'],['compare','자세 비교'],['motion','운동역학']].map(([k,n])=>'<button data-mode="'+k+'" '+(!supported&&['muscle','compare'].includes(k)?'disabled':'')+'>'+n+'</button>').join('')+'</div><div class="caption" id="legend"></div><div id="angles"></div>'+
 '<div id="mech" hidden><div class="row"><h3>운동역학</h3><button class="flat" id="csv">CSV 저장</button></div>'+
 '<div class="controlGrid"><label>분석 관절<select id="joint">'+options+'</select></label><label>중량 위치<select id="gear"><option value="wrist">한쪽 손목</option><option value="bar">두 손목 중점</option><option value="tracked" disabled>기구 추적점</option><option value="manual">기구 직접 지정</option></select></label></div>'+
 '<div class="controlGrid"><label>기준 길이 (cm)<input id="ruler" type="number" placeholder="예) 45" min="0.1" max="1000" step="any"></label><label>외부 중량 (kg)<input type="number" id="loadKg" min="0.1" step="any" max="1000" placeholder="예) 10"></label></div>'+
 '<div class="marktools"><button class="outline" id="measure">기준선 찍기</button><button class="outline" id="mark" hidden>기구 중심 찍기</button><button class="flat" id="undo">마지막 점 취소</button><button class="flat" id="resetPts">초기화</button></div><p class="callout" id="steps" aria-live="polite"></p>'+
 '<div id="values"></div><h4>외부 중량의 중력 모멘트 · N·m</h4><div id="moments"></div><p>중량 × 9.80665 × 수평거리(m)의 절댓값입니다. 선택한 쪽 관절을 기준으로 한 외부 중량의 효과만 표시합니다. 인체 자체의 무게, 관성, 지면반력, 근육 힘을 포함한 순관절 모멘트는 계산하지 않습니다.</p>'+
 '<details><summary>계산 조건과 분절별 질량</summary><p>고정한 수평 카메라에서 운동 평면과 평행하게 찍으세요. 같은 평면의 알려진 길이를 입력하고 영상에서 양 끝을 찍으세요. 손목은 기구 중심의 대리점입니다. 한 손에 든 덤벨은 한 개의 무게를, 두 손 중점에는 기구 총중량을 입력하세요. 양손 중량은 각 팔에 배분되지 않습니다. 직접 지정은 2초 이내의 표시 지점만 직선으로 연결합니다.</p><label>체중 (kg)<input type="number" id="bodyKg" placeholder="선택 입력" max="500" min="1" step="any"></label><div id="segments"></div><p>Winter 표 4.1의 평균 분절 비율을 적용한 2D 신체 무게중심입니다. 외부 중량은 제외하며, 한쪽만 보이면 반대쪽이 같다고 가정합니다. 속도와 가속도는 약 0.4~0.5초 구간의 2차 회귀로 구한 화면상 각도의 변화량입니다. 가림과 빠른 동작에서 오차가 커집니다. 높이는 화면 아래쪽이 기준입니다. CSV 좌표는 분석 화면의 왼쪽 위가 원점이고 오른쪽과 아래쪽이 양의 방향입니다.</p></details></div>'+
 '<div class="trace"><div class="row"><h3>시간별 변화</h3><select id="curve" aria-label="궤적 그래프 항목">'+options+'<option value="omega">각속도</option><option value="alpha">각가속도</option><option value="mass">무게중심 높이</option><option value="gear">중량 위치 높이</option><option value="torque">중력 모멘트</option></select></div><svg id="graph" viewBox="0 0 480 108" preserveAspectRatio="none" aria-label="시간에 따른 측정값"></svg><div class="row muted"><span id="range"></span><span id="sampleTime"></span></div></div>'
 $('#timing').innerHTML=supported?compare(r)+intervals(r):''
 const main=joints.includes(r.key)?r.key:r.key==='line'?'hip':'shoulder'
 $('#joint').value=$('#curve').value=main
 if(supported&&!joints.includes(r.key)){
 const signal=new Option(labels[r.key],'signal')
 $('#curve').add(signal,0);$('#curve').value='signal'
 }
 if(supported&&spec[r.m].gear.some(k=>['bike','sled','erg','trx','rope','band','skip'].includes(k))){
 $('#mech h4').insertAdjacentHTML('afterend','<p class="callout">기구의 저항, 탄성, 줄의 장력은 계산할 수 없습니다. 기구 설정 무게를 외부 중량에 입력하지 마세요.</p>')
 }
 const opt=()=>({scale,kg,marks,mode:$('#gear').value,joint:$('#joint').value})
 const index=()=>joints.indexOf($('#joint').value)
 const setMode=(k,target=null)=>{
 review=target
 $('#reviewLabel').hidden=true
 mode=k;action=''
 root.querySelectorAll('[data-mode]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.mode===mode))
 $('#mech').hidden=mode!=='motion'
 $('#legend').innerHTML=({raw:'선택한 원본 영상',bones:'관절 추정 위치 · 아래 각도는 선택한 쪽 기준',muscle:'<em>● 주동근</em>　<b>● 보조·안정근</b>　관절을 따라 표시한 예상 위치입니다. 근육 지도에서 부위를 선택해 보세요.',compare:'<em>실선 · 현재</em>　<b>점선 · '+(r.hold?'처음 추적 자세':'첫 반복의 같은 단계')+'</b>　골반을 맞춰 비교합니다. 점선은 본인의 참고 자세입니다.'+(['push','side','plank','inclinePush','declinePush','diamond','handPush','trxPress','renegade','tapPlank'].includes(r.m)?' 노란 점선은 어깨와 발목을 이은 정렬 참고선입니다.':''),motion:'<em>● 신체 무게중심</em>　<strong>● 중량 위치</strong>　최근 2초의 궤적입니다.'})[mode]
 c.style.pointerEvents='none'
 update(j)
 }
 function calculate(){
 scale=scaleOf(points,escNum('#ruler'));kg=escNum('#loadKg')
 data=series(frames,r,opt())
 plot();update(j)
 }
 function value(i){
 const k=$('#curve').value,f=data[i]
 if(k==='signal')return r.a[i][r.key]
 if(k==='torque')return f.torques[index()]
 if(k==='gear'||k==='mass')return f[k]?(c.height-f[k].y)*(scale?scale*100:1):null
 return joints.includes(k)?r.a[i][k]:f[k]
 }
 function plot(){
 const k=$('#curve').value,vals=data.map((_,i)=>value(i)),all=vals.filter(finite)
 const unit=({signal:spec[r.m]?.unit,torque:' N·m',gear:scale?' cm':' px',mass:scale?' cm':' px',omega:'°/s',alpha:'°/s²'})[k]||'°'
 const min=Math.min(...all),max=Math.max(...all)
 let path='',pen=false
 vals.forEach((v,i)=>{if(!finite(v)){pen=false;return}
 path+=(pen?'L':'M')+(480*i/(vals.length-1)).toFixed(2)+' '+(max===min?54:97-86*(v-min)/(max-min)).toFixed(2)+' ';pen=true})
 const sel=['omega','alpha','torque'].includes(k)?name(index())+' · ':''
 $('#range').textContent=all.length?sel+fmt(min)+' ~ '+fmt(max)+unit:'표시할 값이 없습니다. 추적 상태나 기준 길이와 중량을 확인하세요.'
 $('#graph').innerHTML='<path stroke="#39404a" d="M0 10H480M0 54H480M0 98H480"/><path stroke="#bdf75a" stroke-width="2" fill="none" d="'+path+'"/><path id="cursor" stroke="#fff" stroke-width="1.6" d="M0 0V108"/>'
 }
 function update(frame){
 j=Math.min(frames.length-1,Math.max(0,frame))
 const d=data[j]
 if(!d)return
 const f=r.a[j]
  const active=review&&Math.abs(review.t-frames[j].t)<r.step*.55?review:null
 const caption=$('#reviewLabel')
 caption.hidden=!active
 if(active)caption.innerHTML='<b>'+(active.reference?'기준 장면':'확인 장면')+' · '+showTime(active.t)+'</b>　'+active.title+'<br>'+active.how
 render(c,frames,r,data,j,{mode,review:active,focus,points,gear:$('#gear').value,pivot:ids[index()],action})
 $('#angles').innerHTML=joints.map((k,i)=>'<div>'+name(i)+'<b>'+fmt(f[k],0)+'°</b></div>').join('')
 $('#sampleTime').textContent=showTime(d.t)
 $('#cursor').setAttribute('transform','translate('+(480*j/(data.length-1))+',0)')
 if(mode!=='motion')return
 const modeM=$('#gear').value==='manual'
 $('#mark').hidden=!modeM
 const at=d.mass?'무게중심 '+(d.mass.mirror?'한쪽 대칭 추정':'양쪽 추정'):'무게중심 추적 불가'
 const hint=action==='ruler'?'영상에서 기준 길이의 '+(points.length?'끝':'시작')+'점을 누르세요.':action==='gear'?'현재 프레임에서 기구의 중심을 누르세요.':
 (scale?'눈금 '+fmt(scale*1000,2)+' mm/px':'기준 길이 입력 후 기준선 양 끝을 찍으세요. 최소 15픽셀입니다.')+(modeM?' · 기구 표시 '+marks.length+'개 (2초 이내만 연결)':'')+(!kg?' · 모멘트는 중량 입력이 필요합니다.':'')
 $('#steps').textContent=$('#gear').value==='tracked'&&!action?'기구 추적점은 손 주변의 영상 좌표입니다. 중력 모멘트 계산에는 기구 중심을 직접 지정하세요.':hint
 $('#values').innerHTML='<p>'+at+' · '+name(index())+'</p><div class="readings"><b>'+fmt(d.omega)+' °/s</b><b>'+fmt(d.alpha,0)+' °/s²</b></div>'
 $('#moments').innerHTML=d.torques.map((v,i)=>'<div>'+name(i)+'<b>'+fmt(v)+'</b></div>').join('')
 }
 function massTable(){
 const weight=escNum('#bodyKg',500)
 $('#segments').innerHTML=segments.map(([title,m],i)=>'<div class="row"><span>'+title+(i?' (한쪽)':'')+'</span><b>'+fmt(100*m)+'%'+(weight?' · '+fmt(weight*m,2)+' kg':'')+'</b></div>').join('')
 }
 function marking(k){
 v.pause();v.currentTime=frames[j].t;action=k;if(k==='ruler')points=[]
 c.style.pointerEvents='auto';c.scrollIntoView({block:'center'});calculate()
 }
 c.onclick=e=>{
 if(!action)return
 const box=c.getBoundingClientRect(),s=Math.min(box.width/c.width,box.height/c.height)
 const x=(e.clientX-box.left-box.width/2)/s+c.width/2,y=(e.clientY-box.top-box.height/2)/s+c.height/2
 if(x<0||y<0||x>c.width||y>c.height)return
 if(action==='ruler'){
 points.push({x,y})
 if(points.length===2&&dist(...points)<15)points.pop()
 }else{
 const t=frames[j].t
 marks=marks.filter(a=>a.t!==t);marks.push({t,x,y});marks.sort((a,b)=>a.t-b.t)
 }
 if(action==='gear'||points.length===2){action='';c.style.pointerEvents='none'}
 calculate()
 }
 $('#measure').onclick=()=>marking('ruler')
 $('#mark').onclick=()=>marking('gear')
 $('#resetPts').onclick=()=>{points=[];marks=[];action='';c.style.pointerEvents='none';calculate()}
 $('#undo').onclick=()=>{if(action==='ruler'||!marks.length||$('#gear').value!=='manual')points.pop();else marks.pop();action='';c.style.pointerEvents='none';calculate()}
 $('#graph').onclick=e=>{const b=e.currentTarget.getBoundingClientRect();jump((e.clientX-b.left)/b.width*frames.at(-1).t)}
 $('#bodyKg').oninput=massTable
 $('#gear').onchange=()=>{action='';c.style.pointerEvents='none';calculate()}
 $('#ruler').oninput=$('#loadKg').oninput=calculate
 $('#joint').onchange=()=>{if(joints.includes($('#curve').value))$('#curve').value=$('#joint').value;calculate()}
 $('#curve').onchange=()=>{if($('#curve').value!=='signal'&&!joints.includes($('#curve').value))setMode('motion');plot();update(j)}
 root.querySelectorAll('[data-mode]').forEach(el=>el.onclick=()=>setMode(el.dataset.mode))
 $('#csv').onclick=()=>{
 const header='time_s,model_side,shoulder_deg,elbow_deg,hip_deg,knee_deg,com_x_px,com_y_px,mirrored,load_x_px,load_y_px,load_source,load_kg,m_per_px,shoulder_Nm,elbow_Nm,hip_Nm,knee_Nm,selected_joint,omega_deg_s,alpha_deg_s,frame_width,frame_height,exercise,signal,signal_unit,signal_value,tracked_type,tracked_hand,tracked_x_px,tracked_y_px,tracked_sample'
 const rows=data.map((d,i)=>[d.t,r.side?'right':'left',...joints.map(k=>r.a[i][k]),d.mass?.x,d.mass?.y,d.mass?+d.mass.mirror:null,d.gear?.x,d.gear?.y,$('#gear').value,kg,scale,...d.torques,$('#joint').value,d.omega,d.alpha,c.width,c.height,r.m,r.m?r.key:'',r.m?(spec[r.m].unit==='%'?'pct_torso':'deg'):'',r.m?r.a[i][r.key]:null,
 frames[i].equipment?.kind,frames[i].equipment?(frames[i].equipment.side?'right':'left'):'',frames[i].equipment?.x,frames[i].equipment?.y,frames[i].equipment?(frames[i].equipment.interpolated?'linear':'observed'):''].map(x=>typeof x==='number'?finite(x)?+x.toFixed(7):'':x).join(','))
 const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([[header,...rows].join('\r\n')],{type:'text/csv'}));link.download='Formfit-motion.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
 }
 function applyTrack(){
  $('#gear').querySelector('[value="tracked"]').disabled=false
  $('#gear').value='tracked';$('#curve').value='gear';action=''
  calculate();setMode('motion')
 }
 massTable();calculate();setMode(mode)
 if(frames.some(f=>f.equipment))applyTrack()
 return {update,setMode,applyTrack,review(target){setMode('compare',target)},highlight(id){focus=id||'';setMode('muscle')}}
}
