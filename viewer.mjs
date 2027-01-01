import {angles3,csv3,filter3,infer3,joints3,region} from './space.mjs'
import {drawRig} from './rig.mjs?v=42'

const rad=Math.PI/180, hz=8
let modelLoading
function load3(){
 if(!modelLoading)modelLoading=tf.loadGraphModel(new URL('./pose3d.json',import.meta.url).href)
  .catch(err=>{modelLoading=null;throw err})
 return modelLoading
}
import {waitEvent} from './decode.mjs'
async function calculate(source,frames,rate,w,h,signal,onProgress){
 const model=await load3()
 if(signal.aborted)return []
 const clip=document.createElement('video')
 clip.muted=true;clip.playsInline=true;clip.preload='auto'
 const canvas=document.createElement('canvas');canvas.width=canvas.height=256
 const ctx=canvas.getContext('2d',{willReadFrequently:true}),raw=[]
 try{
  await waitEvent(clip,'loadedmetadata',signal,()=>{clip.src=source;clip.load()})
  const n=Math.ceil(clip.duration*hz)
  if(!Number.isFinite(n)||n<1||n>1442)throw Error('decode')
  for(let j=0;j<n;j++){
   if(signal.aborted)return []
   const t=j/hz,frame=frames[Math.min(frames.length-1,Math.round(t*rate))]
   const roi=region(frame.p)
   if(!roi)raw.push(null)
   else{
    if(j||clip.readyState<2)await waitEvent(clip,'seeked',signal,()=>{clip.currentTime=t||.001})
    if(signal.aborted)return []
    if(clip.readyState<2)await waitEvent(clip,'loadeddata',signal,()=>{})
    if(signal.aborted)return []
    ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='black';ctx.fillRect(0,0,256,256)
    ctx.translate(128,128);ctx.scale(256/roi.size,256/roi.size);ctx.rotate(-roi.rot)
    ctx.drawImage(clip,-roi.x,-roi.y,w,h)
    raw.push(infer3(tf,model,()=>tf.browser.fromPixels(canvas),roi))
   }
   onProgress(j+1,n)
   if(j%5===4)await new Promise(resolve=>setTimeout(resolve,0))
  }
  return filter3(raw)
 }finally{clip.removeAttribute('src');clip.load()}
}
const template=`
 <div class="spaceHead"><div><h3>3D 자세 분석 <span>BETA</span></h3>
 <p class="intro">골격을 회전하며 좌우 관절 각도를 비교하세요.</p></div>
 <button class="outline" id="start3">3D 분석 시작</button></div>
 <div id="spaceProgress" hidden><progress aria-label="3D 분석 진행률" max="1" value="0"></progress><button class="flat" id="cancel3">취소</button></div>
 <p id="spaceStatus" role="status">이 기기에서 처리 · 첫 실행 시 모델 약 2.9 MB</p>
 <div id="viewer3" hidden>
 <div class="layout3"><button aria-pressed="true">3D만 보기</button><button aria-pressed="false">원본과 나란히</button></div>
 <div class="stage3">
 <canvas class="source3" aria-label="동기화된 원본 영상" hidden></canvas>
 <canvas class="rig3" aria-label="회전 가능한 3D 골격. 방향키 또는 드래그로 시점 변경" tabindex="0"></canvas>
 <div class="sides3"><b>● 왼쪽</b><b>● 오른쪽</b></div>
 <span class="camera3"></span><span class="drag3">드래그로 회전</span>
 <div class="scale3"><button aria-label="골격 확대">+</button><button aria-label="골격 축소">−</button></div>
 </div>
 <div class="anglesView"><button>촬영 방향</button><button>90° 회전</button><button>위에서</button><button>초기화</button></div>
 <div class="time3"><button aria-label="3D 재생 전환">재생</button><input aria-label="3D 재생 위치" type="range" min="0" step="1"><output></output></div>
 <div class="steps3"><button>이전 프레임</button><button>다음 프레임</button><button class="export3">3D CSV 저장</button></div>
 <div class="table3"><div><span>관절 각도</span><span>왼쪽</span><span>오른쪽</span><span>절대 차이</span></div>`+
 joints3.map(([name])=>'<button aria-pressed="false"><span>'+name+'</span><span></span><span></span><span></span></button>').join('')+`</div>
 <p class="help3">기구 추적 시 노란 고리는 해당 손의 3D 손목 추정 위치입니다. 기구 경로는 원본 화면에 표시합니다. 관절을 누르면 고리로 표시합니다. 좌우 차이는 표시된 각도 기준입니다. 회색 점선과 — 기호는 추정이 불확실한 부위입니다.</p>
 <p class="help3">골반 중심 기준의 상대 좌표입니다. 단일 영상에서 깊이를 추정하므로 가림이나 카메라 각도에 따라 오차가 생깁니다. 기존 자세 피드백과 반복 횟수는 2D 기준입니다.</p>
 </div>`
export function setupViewer(root,video,frames,rate,c,jump){
 root.innerHTML=template;root.hidden=false
 const $=s=>root.querySelector(s),all=s=>Array.from(root.querySelectorAll(s))
 const start=$('#start3'),progress=$('#spaceProgress'),message=$('#spaceStatus'),body=$('#viewer3')
 const canvas=$('.rig3'),seek=$('.time3 input'),play=$('.time3 button'),stamp=$('output')
 let job=null,series=null,selected=3,index=-1,drag=null,dead=false
 let yaw=-30,pitch=10,zoom=1
 const preview=$('.source3'),g=preview.getContext('2d')
 preview.width=c.width;preview.height=c.height
 const paintSource=()=>{
  if(dead||preview.hidden||body.hidden||video.readyState<2||video.seeking)return
  g.drawImage(video,0,0,preview.width,preview.height)
  const j=Math.min(frames.length-1,Math.round(video.currentTime*rate))
  g.save();g.lineWidth=Math.max(2,c.width/160);g.strokeStyle=g.fillStyle='#ffbe43'
  g.beginPath()
  for(let i=Math.max(1,j-rate*2);i<=j;i++){
   const a=frames[i-1].equipment,b=frames[i].equipment
   if(a&&b){g.moveTo(a.x,a.y);g.lineTo(b.x,b.y)}
  }
  g.stroke()
  const pt=frames[j].equipment
  if(pt){g.beginPath();g.arc(pt.x,pt.y,2*g.lineWidth,0,7);g.fill();g.strokeStyle='#171810';g.lineWidth=1.5;g.stroke()}
  g.restore()
 }
 all('.layout3 button').forEach((button,i)=>button.onclick=()=>{
  preview.hidden=i===0
  $('.stage3').classList.toggle('split3',i===1)
  all('.layout3 button').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
  paintSource();redraw()
 })
 const count=()=>series.filter(Boolean).length
 const redraw=()=>{
  if(dead||!series||body.hidden||index<0)return
  const ratio=Math.min(2,window.devicePixelRatio||1)
  const w=Math.round(canvas.clientWidth*ratio),h=Math.round(canvas.clientHeight*ratio)
  if(!w||!h)return
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  drawRig(canvas,series[index],yaw*rad,pitch*rad,zoom,selected,frames[Math.min(frames.length-1,Math.round(index*rate/hz))].equipment)
  $('.camera3').textContent=Math.round(yaw)+'° / '+Math.round(pitch)+'°'
 }
 const format=x=>Number.isFinite(x)?Math.round(x)+'°':'—'
 const highlight=()=>{
  if(!series||index<0)return
  const values=angles3(series[index])
  all('.table3 button').forEach((b,j)=>{
   b.setAttribute('aria-pressed',String(j===selected))
   const [l,r]=values[j]
   b.children[1].textContent=format(l);b.children[2].textContent=format(r)
   b.children[3].textContent=l===null||r===null?'—':format(Math.abs(Math.round(l)-Math.round(r)))
  })
  redraw()
 }
 const sync=()=>{
  if(!series||dead||body.hidden)return
  paintSource()
  play.textContent=video.paused?'재생':'정지'
  const i=Math.max(0,Math.min(series.length-1,Math.round(video.currentTime*hz)))
  if(i===index)return
  index=i;seek.value=i;stamp.textContent=(i/hz).toFixed(2)+'초'
  highlight()
 }
 const show=()=>{
  body.hidden=false;start.textContent='접기';index=-1
  message.textContent='골격 추적 '+count()+' / '+series.length+'프레임 · 8 fps · 원본과 동기화'
  sync()
 }
 function reset(msg){
  progress.hidden=true;start.hidden=false;start.textContent='3D 분석 시작'
  message.textContent=msg
 }
 $('#cancel3').onclick=()=>{
  job?.abort();job=null;reset('3D 분석을 취소했습니다. 2D 결과는 유지됩니다.')
 }
 start.onclick=async()=>{
  if(series){
   if(body.hidden)show()
   else{body.hidden=true;start.textContent='다시 보기';message.textContent='이 영상의 3D 분석이 완료됐습니다.'}
   return
  }
  if(job||dead)return
  video.pause()
  const controller=job=new AbortController()
  start.hidden=true;progress.hidden=false;$('progress').value=0
  message.textContent='3D 모델 준비 중 · 화면을 열어 두세요.'
  try{
   const data=await calculate(video.currentSrc||video.src,frames,rate,c.width,c.height,controller.signal,(n,total)=>{
    if(controller.signal.aborted)return
    $('progress').value=n/total;message.textContent='3D 골격 분석 중 · '+Math.round(n/total*100)+'%'
   })
   if(dead||controller.signal.aborted)return
   if(!data.some(Boolean)){reset('인물을 찾지 못했습니다. 어깨부터 발끝까지 한 사람이 보이는 영상으로 시도하세요.');return}
   series=data;seek.max=data.length-1;progress.hidden=true;start.hidden=false
   show()
  }catch(err){
   if(controller.signal.aborted||dead)return
   reset(err.message==='decode'?'영상을 다시 읽지 못했습니다. 짧은 H.264 MP4로 시도하세요.':'3D 분석을 준비하지 못했습니다. 연결 상태를 확인하고 다시 시도하세요. 2D 분석은 계속 사용할 수 있습니다.')
   console.warn('3D analysis',err.message)
  }finally{if(job===controller)job=null}
 }
 function orient(y,p,z=zoom){
  yaw=((y+540)%360+360)%360-180;pitch=Math.max(-90,Math.min(90,p));zoom=Math.min(1.9,Math.max(.7,z));redraw()
 }
 const presets=[[0,0],[90,0],[0,90],[-30,10,1]]
 all('.anglesView button').forEach((b,i)=>b.onclick=()=>orient(...presets[i]))
 all('.scale3 button').forEach((b,i)=>b.onclick=()=>orient(yaw,pitch,zoom*(i?1/1.17:1.17)))
 all('.table3 button').forEach((b,i)=>b.onclick=()=>{selected=i;highlight()})
 canvas.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY,yaw,pitch,id:e.pointerId};canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{if(drag&&e.pointerId===drag.id)orient(drag.yaw-(e.clientX-drag.x)*.6,drag.pitch-(e.clientY-drag.y)*.45)}
 canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=()=>{drag=null}
 canvas.onkeydown=e=>{
  const dir={ArrowRight:[-10,0],ArrowLeft:[10,0],ArrowUp:[0,10],ArrowDown:[0,-10]}[e.key]
  if(dir){e.preventDefault();orient(yaw+dir[0],pitch+dir[1])}
 }
 const go=i=>{if(!series)return;jump(Math.min(series.length-1,Math.max(0,i))/hz);sync()}
 seek.oninput=()=>go(+seek.value)
 const [prev,next]=all('.steps3 button')
 prev.onclick=()=>go(index-1);next.onclick=()=>go(index+1)
 play.onclick=()=>video.paused?video.play().catch(()=>{message.textContent='원본 영상에서 재생을 눌러 주세요.'}):video.pause()
 $('.export3').onclick=()=>{
  const url=URL.createObjectURL(new Blob([csv3(series,hz)],{type:'text/csv'}))
  const link=document.createElement('a');link.download='Formfit-3D.csv';link.href=url;link.click()
  setTimeout(()=>URL.revokeObjectURL(url),30000)
 }
 const observer=new ResizeObserver(redraw);observer.observe(canvas)
 video.addEventListener('pause',sync);video.addEventListener('play',sync)
 return {sync,refresh(){index=-1;sync()},dispose(){
  dead=true;job?.abort();series=null;observer.disconnect()
  video.removeEventListener('pause',sync);video.removeEventListener('play',sync)
  root.hidden=true;root.replaceChildren()
 }}
}
