import {anatomy} from './anatomy.mjs?v=401'

// These surface regions illustrate typical muscle groups. They are not EMG data.
import {groups,targets} from './program.mjs?v=401'
export {groups,targets}
const extra={
 Front:{
  flex:['M281 636Q308 643 342 689L335 734Q299 707 281 636Z','M443 636Q416 643 382 689L389 734Q425 707 443 636Z'],
  brach:['M214 438Q207 485 181 496L201 514Q223 490 214 438Z','M510 438Q517 485 543 496L523 514Q501 490 510 438Z']},
 Back:{supra:['M979 322Q999 303 1054 302L1062 329L1010 347Z','M1193 322Q1173 303 1118 302L1110 329L1162 347Z']}
}
function key(view,part,i,m){
 const has=id=>targets[m].includes(id)
 if(part==='gluteal')return i%2?'glute':'med'
 if(part==='lower-back')return i===1||i===2?(has('back')?'back':'core'):null
 if(part==='obliques'&&has('serr')&&[0,1,2,8,9,10].includes(i))return 'serr'
 if(part==='obliques'&&has('oblique'))return 'oblique'
 if(part==='obliques'||part==='abs')return has('abs')?'abs':'core'
 if(part==='deltoids')return view==='Front'?(has('frontDelt')?'frontDelt':'delt'):null
 if(part==='hamstring'&&[0,7].includes(i))return null
 if(part==='upper-back')return [1,5].includes(i)?'lat':'upper'
 if(part==='calves')return view==='Back'&&[1,3,6,7].includes(i)?'soleus':'calf'
 return {chest:'pec',adductors:'add',quadriceps:'quad',hamstring:'ham',trapezius:'trap',triceps:'tri',biceps:'bi',forearm:'fore',tibialis:'tib'}[part]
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
 for(const [k,ds] of Object.entries(extra[view]))if(targets[m].includes(k))paths[k]=ds.map(d=>'<path d="'+d+'"/>').join('')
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
