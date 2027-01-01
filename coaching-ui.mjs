import {review} from './coach.mjs?v=43'
import {spec} from './program.mjs?v=401'

const time=t=>t.toFixed(2)+'초'
export function coaching(root,r,frames,watch){
 const cards=review(r,frames)
 const issues=cards.filter(x=>!x.neutral&&!x.limited)
 const limited=cards.some(x=>x.limited)
 const label=issues.length?'교정 후보 '+issues.length+'개':limited?'판정 제한':'뚜렷한 교정 신호 없음'
 const intro=issues.length?'표시된 장면에서 추정한 관절 위치가 맞는지 먼저 확인하세요.':limited?'촬영 상태나 운동 선택을 확인하세요.':'확인할 수 있는 항목에서 뚜렷한 이상을 찾지 못했습니다. 모든 자세를 평가한 것은 아닙니다.'
 root.hidden=false
 root.innerHTML='<div class="coachHead"><h3>자세 피드백</h3><span class="'+(issues.length?'flag':limited?'limited':'')+'">'+label+'</span></div>'+
  '<p class="coachIntro">'+intro+'</p>'
 for(const [i,x] of cards.entries()){
  const item=document.createElement('article')
  item.className=x.limited?'limited':x.neutral?'neutral':'flag'
  const index=r.reps.findIndex(f=>f.start<=x.t&&f.end>=x.t)
  const at=index<0?'':(index+1)+'회차 · '
  const heading=x.limited?'다시 분석하려면':x.neutral?'다음 동작에서 확인할 점':'이렇게 바꿔 보세요'
  item.innerHTML='<h4>'+x.title+'</h4><p>'+x.why+'</p><div class="coachAction"><b>'+heading+'</b><p>'+x.how+'</p></div>'
  if(Number.isFinite(x.t)){
   const tools=document.createElement('div')
   tools.className='coachTools'
   const button=(title,t,reference=false)=>{
    const el=document.createElement('button')
    el.type='button';el.textContent=title
    el.onclick=()=>{
     root.querySelectorAll('.coachTools button').forEach(b=>b.setAttribute('aria-pressed',String(el===b)))
     watch({...x,t,reference,number:i+1})
    }
    tools.append(el)
   }
   button(at+time(x.t)+' 장면 보기',x.t)
   if(Number.isFinite(x.reference)&&x.reference!==x.t)button('기준 장면 '+time(x.reference),x.reference,true)
   item.append(tools)
  }else if(r.err){
   const button=document.createElement('button')
   button.className='flat';button.textContent='종목과 분석할 쪽 선택하기 ↓'
   button.onclick=()=>{document.querySelector('#type').scrollIntoView({block:'center'});document.querySelector('#type').focus({preventScroll:true})}
   item.append(button)
  }
  root.append(item)
 }
 if(!r.err){
  const foot=document.createElement('p')
  foot.className='coachNote'
  foot.textContent=spec[r.m].name+' · '+(r.side?'오른쪽':'왼쪽')+' 기준 · 2D 영상 추정입니다. 촬영 방향, 가림, 동작 변형에 따라 결과가 달라집니다.'
  root.append(foot)
 }
 return cards
}
