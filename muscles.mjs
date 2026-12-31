import {anatomy} from './anatomy.mjs'

// These surface regions illustrate typical muscle groups. They are not EMG data.
export const groups={
 quad:['대퇴사두근','허벅지 앞쪽','굽힌 무릎을 펴며 일어날 때 힘을 냅니다.'],
 glute:['대둔근','엉덩이 뒤쪽','굽힌 고관절을 펴서 몸을 일으킵니다.'],
 add:['내전근','허벅지 안쪽','다리를 몸 중앙으로 모으고 고관절을 안정시키는 데 관여합니다.'],
 core:['몸통 안정근','복부와 허리','몸통이 흔들리지 않도록 지지합니다. 그림에는 복부와 허리의 대표 부위를 표시했습니다.'],
 pec:['대흉근','가슴 앞쪽','팔을 몸 앞쪽으로 모아 바닥을 밀어내는 데 힘을 냅니다.'],
 tri:['상완삼두근','위팔 뒤쪽','팔꿈치를 펴는 역할을 합니다.'],
 frontDelt:['전면 삼각근','어깨 앞쪽','위팔을 몸 앞쪽으로 움직이는 데 관여합니다.'],
 abs:['복부 근육','배 앞쪽과 옆쪽','골반이 처지지 않도록 몸통을 지지합니다.'],
 med:['중둔근','엉덩이 위·바깥쪽','한쪽 다리에 무게를 실을 때 골반을 안정시킵니다.'],
 ham:['햄스트링','허벅지 뒤쪽','고관절을 펴거나 무릎을 굽히는 데 관여합니다.'],
 back:['척추기립근','척추 양옆의 허리 부위','상체를 숙인 상태에서 척추를 지지합니다. 허리 쪽의 대표 위치를 표시했습니다.'],
 delt:['삼각근','어깨 앞쪽과 옆쪽','팔을 들어 올립니다. 어깨 앞쪽과 옆쪽을 중심으로 표시했습니다.'],
 trap:['승모근','목 뒤와 등 위쪽','팔을 머리 위로 올릴 때 견갑골의 회전을 돕습니다.'],
 serr:['전거근','겨드랑이 아래 옆구리','견갑골을 갈비뼈에 밀착시키고 위쪽으로 회전하도록 돕습니다.']
}
export const targets={
 squat:['quad','glute','add','core'],push:['pec','tri','frontDelt','abs'],
 lunge:['quad','glute','med','ham'],hinge:['glute','ham','back','add'],
 press:['delt','tri','trap','serr']
}
function key(view,part,i,m){
 if(part==='gluteal')return i%2?'glute':'med'
 if(part==='lower-back')return i===1||i===2?(m==='squat'?'core':'back'):null
 if(part==='obliques'&&m==='press')return [0,1,2,8,9,10].includes(i)?'serr':null
 if(part==='obliques'||part==='abs')return m==='squat'?'core':'abs'
 if(part==='deltoids')return view==='Front'?(m==='push'?'frontDelt':'delt'):null
 if(part==='hamstring'&&[0,7].includes(i))return null
 return {chest:'pec',adductors:'add',quadriceps:'quad',hamstring:'ham',trapezius:'trap',triceps:'tri'}[part]
}
function figure(view,m){
 const label=view==='Front'?'앞면':'뒷면',paths={}
 for(const [part,ds] of Object.entries(anatomy[view])){
 ds.forEach((d,i)=>{
 const id=key(view,part,i,m)
 const name=targets[m].includes(id)?id:'base'
 paths[name]=(paths[name]||'')+'<path d="'+d+'"/>'
 })
 }
 const content=Object.entries(paths).map(([k,p])=>k==='base'?'<g>'+p+'</g>':'<g data-region="'+k+'" class="'+(targets[m].indexOf(k)<2?'mainMuscle':'helperMuscle')+'"><title>'+groups[k][0]+'</title>'+p+'</g>').join('')
 const desc=Object.keys(paths).filter(k=>k!=='base').map(k=>groups[k][0]).join(', ')
 return '<figure><svg role="img" aria-label="'+label+' '+desc+'" viewBox="'+(view==='Front'?0:724)+' 76 724 1290">'+content+'</svg><figcaption>'+label+'</figcaption></figure>'
}
export function muscleMap(m,large=false){
 const list=targets[m]
 if(!list)return ''
 const body=figure('Front',m)+figure('Back',m)
 function legend(items,main){
 return '<div class="muscleList '+(main?'mainMuscle':'helperMuscle')+'"><h4>'+(main?'주동근':'보조·안정근')+'</h4>'+items.map(id=>'<button class="muscleKey" data-muscle="'+id+'" aria-pressed="false"><strong>'+groups[id][0]+'</strong><span>'+groups[id][1]+'</span></button>').join('')+'</div>'
 }
 return '<section class="muscleMap'+(large?' largeMap':'')+'" data-move="'+m+'">'+
 '<div class="row"><h3>운동 부위</h3>'+(large?'':'<button class="openMap flat"><svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" viewBox="0 0 20 20"><path d="M3 8V3H8M12 3H17V8M17 12V17H12M8 17H3V12"/></svg>크게 보기</button>')+'</div>'+
 '<div class="mapGrid"><div class="figures">'+body+'</div><div class="legend">'+legend(list.slice(0,2),true)+legend(list.slice(2),false)+'</div></div>'+
 '<div class="readout" aria-live="polite">'+instruction+'</div><p class="mapNotice">종목별 대표 근육입니다. 실제 근활성도는 측정하지 않습니다.</p></section>'
}
const instruction='그림의 색칠된 부위나 근육 이름을 누르면 위치와 역할을 볼 수 있어요.'
export function focusMuscle(map,id){
 if(!targets[map.dataset.move]?.includes(id))id=null
 const toggle=map.dataset.focus===id?null:id
 map.dataset.focus=toggle||''
 map.classList.toggle('focused',!!toggle)
 map.querySelectorAll('[data-muscle]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.muscle===toggle)))
 map.querySelectorAll('[data-region]').forEach(el=>el.classList.toggle('selected',el.dataset.region===toggle))
 const [name,area,role]=groups[toggle]||[]
 map.querySelector('.readout').innerHTML=toggle?'<div class="row"><strong>'+name+' · '+area+'</strong><button class="resetMap flat">전체 보기</button></div>'+role:instruction
}
