import {classify,crops,hz,locate,names,predict,resample} from './tracking.mjs?v=42'
import {good} from './engine.mjs?v=401'
import {waitEvent} from './decode.mjs'

let loading
function model(){
 if(!loading)loading=tf.loadGraphModel(new URL('./gear.json',import.meta.url).href)
  .catch(e=>{loading=null;throw e})
 return loading
}
async function scan(src,frames,rate,c,kind,hand,signal,status){
 const clip=document.createElement('video')
 clip.muted=true;clip.playsInline=true;clip.preload='auto'
 const raw=document.createElement('canvas'),tile=document.createElement('canvas')
 const w=raw.width=c.width,h=raw.height=c.height
 tile.width=tile.height=224
 const ctx=raw.getContext('2d',{willReadFrequently:true}),crop=tile.getContext('2d',{willReadFrequently:true})
 const frame=i=>frames[Math.min(frames.length-1,Math.round(i*rate/hz))]
 async function read(i){
  signal.throwIfAborted()
  const t=i/hz||.001
  if(clip.currentTime!==t||clip.readyState<2)await waitEvent(clip,'seeked',signal,()=>{clip.currentTime=t})
  signal.throwIfAborted()
  if(clip.readyState<2)await waitEvent(clip,'loadeddata',signal,()=>{})
  signal.throwIfAborted()
  ctx.drawImage(clip,0,0,w,h)
 }
 try{
  await waitEvent(clip,'loadedmetadata',signal,()=>{clip.src=src;clip.load()})
  const n=Math.ceil(clip.duration*hz)
  if(!Number.isFinite(n)||n<1||n>1442)throw Error('decode')
  if(!kind){
   status(0,'인식 모델 준비 중')
   const net=await model(),samples=[]
   for(let j=0;j<7;j++){
    const i=Math.floor((j+.5)*n/7),regions=crops(frame(i).p,w,h)
    if(!regions.length)continue
    await read(i)
    const pair=[]
    for(const {x,y,s} of regions){
     crop.drawImage(raw,x,y,s,s,0,0,224,224)
     pair.push(predict(tf,net,()=>tf.browser.fromPixels(tile)))
    }
    samples.push(pair);status((j+1)/35,'기구 확인 중 · '+(j+1)+' / 7')
   }
   kind=classify(samples)
   if(!kind)return null
  }
  const confidence=[0,1].map(i=>frames.reduce((sum,{p})=>sum+(good(p[15+i])?p[15+i].v:0),0))
  const side=hand===''?Number(confidence[1]>confidence[0]):+hand,obs=[]
  for(let i=0;i<n;i++){
   const p=frame(i).p
   signal.throwIfAborted()
   if(!good(p[15+side]))obs.push(null)
   else{
    await read(i)
    obs.push(locate(ctx.getImageData(0,0,w,h),p,side,kind))
   }
   status(.2+.8*(i+1)/n,names[kind]+' 추적 중 · '+(i+1)+' / '+n)
  }
  return {kind,side,n,hits:obs.filter(Boolean).length,points:resample(obs,frames,kind,side)}
 }finally{clip.removeAttribute('src');clip.load()}
}
const template=`
 <div class="spaceHead"><h3>기구 궤적 <span>BETA</span></h3><button class="outline" id="track">기구 추적 시작</button></div>
 <div class="gearOptions">
 <select aria-label="추적 기구"><option value="">기구 자동 인식</option><option value="bb">바벨</option><option value="db">덤벨</option></select>
 <select aria-label="기구를 든 손"><option value="">손 자동 선택</option><option value="0">왼손</option><option value="1">오른손</option></select>
 </div>
 <div class="spaceHead" hidden><progress aria-label="기구 추적 진행률" max="1" value="0"></progress><button class="flat">취소</button></div>
 <p role="status">덤벨 또는 바벨을 든 손이 보여야 합니다. 자동 인식 시 모델 약 3.6 MB를 이 기기로 받습니다.</p>
 <div class="gearSummary" hidden><b></b><button class="flat">최고점</button><button class="flat">최저점</button></div>
 <p class="gearHelp" hidden>노란색은 한 손 근처의 추정 위치와 최근 2초 경로입니다. 가려진 구간에는 빈칸이 생길 수 있습니다. 3D 분석 후 ‘원본과 나란히’로 비교하세요.</p>`
export function setupEquipment(root,video,frames,rate,c,apply,jump){
 root.innerHTML=template;root.hidden=false
 const [kind,hand]=root.querySelectorAll('select'),[start,cancel,high,low]=root.querySelectorAll('button')
 const msg=root.querySelector('p'),meter=root.querySelector('progress'),summary=root.querySelector('.gearSummary')
 let job=null,dead=false
 const status=(value,label)=>{meter.value=value;msg.textContent=label}
 function busy(active){
  start.hidden=kind.disabled=hand.disabled=active
  meter.parentElement.hidden=!active
 }
 cancel.onclick=()=>job?.abort()
 start.onclick=async()=>{
  if(job||dead)return
  const controller=job=new AbortController()
  busy(true);video.pause();status(0,'영상 준비 중')
  try{
   const scanResult=await scan(video.currentSrc||video.src,frames,rate,c,kind.value,hand.value,controller.signal,status)
   controller.signal.throwIfAborted()
   if(!scanResult){msg.textContent='기구를 구분하기 어렵습니다. 덤벨이나 바벨이 보이면 종류를 선택하고 다시 시도하세요.';return}
   const {kind:k,side,points,hits,n}=scanResult
   if(hits<Math.max(3,n*.12)){msg.textContent=names[k]+' 위치를 충분히 찾지 못했습니다. 반대쪽 손을 선택하거나 운동역학에서 기구를 직접 지정하세요.';return}
   let hi=-1,lo=-1
   points.forEach((pt,j)=>{
    frames[j].equipment=pt
    if(pt&&(!points[hi]||pt.y<points[hi].y))hi=j
    if(pt&&(!points[lo]||pt.y>points[lo].y))lo=j
   })
   const go=j=>{apply();jump(frames[j].t)}
   high.onclick=()=>go(hi);low.onclick=()=>go(lo)
   summary.hidden=root.querySelector('.gearHelp').hidden=false
   summary.querySelector('b').textContent=names[k]+' · '+(side?'오른손':'왼손')+' · 높이 차 '+Math.round(points[lo].y-points[hi].y)+' px'
   msg.textContent=(kind.value?'직접 선택':'자동 추정')+' · '+(k==='bb'?'손 근처의 봉':'손 근처의 덤벨')+' 추적 '+hits+' / '+n+'프레임 · 8 fps'
   start.textContent='다시 추적'
   go(hi)
  }catch(e){
   if(dead)return
   msg.textContent=controller.signal.aborted?'추적을 취소했습니다.':e.message==='decode'?'영상을 읽지 못했습니다. 짧은 MP4로 시도하세요.':'모델을 준비하지 못했습니다. 기구를 직접 선택해 다시 시도하세요.'
   if(!controller.signal.aborted)console.warn('Equipment',e.message)
  }finally{job=null;if(!dead){busy(false);if(!summary.hidden&&!msg.textContent.includes('프레임'))msg.textContent+=' 이전 궤적을 유지합니다.'}}
 }
 return {run:()=>start.click(),dispose(){dead=true;job?.abort();root.hidden=true;root.replaceChildren()}}
}
