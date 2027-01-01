import {coaching} from './coaching-ui.mjs?v=43'
import {setupEquipment} from './equipment.mjs?v=421'
import {setupViewer} from './viewer.mjs?v=42'
import {kit,matches,featured} from './catalog.mjs?v=401'
import {countLabel} from './stations.mjs?v=401'
import {spec,categories,labels,autoIds} from './program.mjs?v=401'
import {createStudio} from './studio.mjs?v=43'
import {render} from './layers.mjs?v=43'
import {muscleMap,focusMuscle} from './muscles.mjs?v=401'
import {moves,analyze,good} from './engine.mjs?v=401'
const $=s=>document.querySelector(s),v=$('video'),c=$('canvas'),ctx=c.getContext('2d')
const paths={cloud:'M6 19a5 5 0 0 1-1-10 7 7 0 0 1 14 1 4.5 4.5 0 0 1-.5 9H6Z',upload:'M12 16V3m-5 5 5-5 5 5M4 14v6h16v-6',play:'M6 4l13 8-13 8Z',pause:'M8 5v14m8-14v14',lock:'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3m-4 4v3',video:'M3 6h12v12H3zM15 10l6-3v10l-6-3',next:'M9 6l6 6-6 6'}
const icon=k=>'<svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" fill="none"><path d="'+paths[k]+'"/></svg>'
document.querySelectorAll('[data-i]').forEach(i=>i.innerHTML=icon(i.dataset.i))
const art={
squat:[[47,11],'M52 23L37 35 31 18 M64 51L40 48 50 76H40','M53 23L71 52 42 51 58 77H47 M55 25L40 38 31 18','M69 52L42 51'],
push:[[21,38],'M36 43L55 60 38 77 M70 53L100 73','M35 45L67 56 99 71 97 77H105 M35 45L49 61 33 77H24','M35 45L49 61 M35 45L49 50'],
lunge:[[52,10],'M58 49L73 74 103 70 105 77','M52 22L58 49 28 49 25 77H15 M52 24L39 38 31 23','M58 49L28 49 M58 49L73 74'],
hinge:[[36,23],'M71 49L58 60 66 77H55 M46 29V65','M47 29L76 47 63 61 75 77H63 M48 30L49 64 M40 64H57','M75 47L63 61 M66 42L75 47'],
press:[[60,17],'M55 49L47 76H39 M65 49L74 76H82','M60 28V50 M53 50H67 M60 30L39 29 35 9 M60 30L81 29 85 9 M27 8H43 M77 8H93','M49 30H40L38 22 M71 30H80L82 22']}
function pose(m){
 const [[x,y],far,near,tint]=art[m]
 return '<svg class="pose" viewBox="0 0 120 90" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="6" aria-hidden="true"><path stroke="#44494f" stroke-width="1.2" d="M9 81H111"/><path stroke="#727881" d="'+far+'"/><circle cx="'+x+'" cy="'+y+'" r="8.4" fill="#e3e6e9"/><path stroke="#e3e6e9" d="'+near+'"/><path stroke="#bdf75a" stroke-width="7" d="'+tint+'"/></svg>'
}
const dialog=$('dialog')
function modal(title,html){$('#dtitle').textContent=title;$('#body').innerHTML=html;dialog.showModal();dialog.scrollTop=0}
$('#close').onclick=()=>dialog.close()
let toastTimeout
function toast(t){$('#toast').hidden=false;$('#toast').textContent=t;clearTimeout(toastTimeout);toastTimeout=setTimeout(()=>$('#toast').hidden=true,4400)}
const type=$('#type')
type.add(new Option('종목 선택',''))
const filters=$('#filters'),cards=$('#cards')
const list=[...Object.keys(moves)]
function menuOptions(select){
 for(const [cat,title] of categories.entries()){
 const g=document.createElement('optgroup');g.label=title
 for(const m of list.filter(k=>spec[k].cat===cat))g.append(new Option(spec[m].name,m))
 select.append(g)
 }
}
menuOptions(type)
function guide(m){
 const d=moves[m]
 modal(d[0],'<h3>'+d[1]+' 촬영 · '+spec[m].gear.map(k=>kit[k]).join(' / ')+' · '+(spec[m].auto?'자동 판별 후보':'직접 선택')+'</h3><p>'+d[5]+'</p><p>'+countLabel(m)+' · '+(spec[m].hold?'추적 가능한 구간':d[2]+'의 변화')+'</p><button class="lime" id="manual">이 종목으로 영상 선택</button><button class="outline capture" id="film">바로 촬영</button>'+muscleMap(m,true)+'<h3>동작 포인트</h3><p>'+d[6]+'</p>')
 $('#manual').onclick=()=>choose(m);$('#film').onclick=()=>choose(m,true)
}
const query=$('#search'),equipment=$('#equipment'),count=$('#found')
for(const [k,name] of Object.entries(kit))equipment.add(new Option(name,k))
const tabs=['기본 5','F45 추천',...categories,'전체 '+list.length]
let activeTab=0
const allTab=tabs.length-1
function menu(i=activeTab){
 activeTab=i
 const basic=i===0,short=i===1,gear=equipment.value
 const entries=(short?featured:list).filter(m=>(basic?!!art[m]:short||i===allTab||spec[m].cat===i-2)&&matches(spec[m],query.value,gear))
 cards.innerHTML=''
 cards.className=basic?'':'library'
 filters.querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
 count.textContent=(short?'F45 수업용 추천 · ':'')+entries.length+'종'+(basic?' · 영상 선택 시 '+autoIds.size+'종 자동 추정':' · 종목을 눌러 촬영 방향과 운동 부위를 확인하세요.')
 if(!entries.length){
 const clear=document.createElement('button')
 clear.className='outline';clear.textContent='조건 지우고 전체 보기';clear.onclick=()=>{query.value='';equipment.value='';menu(allTab)}
 cards.append(clear);return
 }
 for(const m of entries){
 const d=moves[m],btn=document.createElement('button')
 btn.className=basic?'card':'tile'
 btn.innerHTML=(basic?pose(m):'')+'<strong>'+d[0]+'</strong><span>'+d[1]+' 촬영'+(basic?'':' · '+(spec[m].auto?'자동 후보':'직접 선택'))+'</span><i>'+icon('next')+'</i>'
 btn.onclick=()=>guide(m);cards.append(btn)
 }
}
tabs.forEach((n,i)=>{const b=document.createElement('button');b.textContent=n;b.onclick=()=>{query.value='';equipment.value='';menu(i)};filters.append(b)})
query.oninput=equipment.onchange=()=>menu(allTab)
menu()
$('#mobileQR').onclick=()=>modal('휴대폰에서 열기','<img class="mobileLink" src="mobile.png" alt="Formfit 모바일 주소 QR 코드"><p>휴대폰 카메라로 QR 코드를 스캔하고 링크를 여세요. 영상 선택에서 갤러리의 운동 영상을 고르거나 바로 촬영을 누르세요.</p><p>영상과 기록은 기기 간에 자동으로 이동하지 않습니다.</p>')
$('#guide').onclick=()=>modal('촬영 가이드','<h3>한 사람 · 한 종목</h3><p>휴대폰에서는 영상 선택으로 갤러리를 열거나 바로 촬영을 누르세요. 브라우저에 따라 파일 선택 화면이 열릴 수 있습니다. 카메라를 고정하고 전신과 기구를 담아 주세요. 운동 선택에서 종목을 누르면 권장 방향이 보입니다. 정지 동작은 실제 버티는 구간만, 반복 동작은 처음 자세로 돌아오기까지 찍으세요.</p><h3>분석 속도</h3><p>초당 8·15·30번 영상에서 표본을 뽑습니다. 원본보다 높은 설정은 새 정보를 만들 수 없고 처리 시간이 길어집니다. 최대 3분, MP4(H.264) 권장입니다.</p><h3>중량 분석</h3><p>측면 또는 정면에서 운동 방향과 나란한 기준 길이를 준비하세요. 운동역학에서 영상 위 양 끝점을 지정하고 실제 길이와 중량을 입력합니다.</p>')
$('#info').onclick=()=>modal('분석 기준 및 한계','<p>2D 분석은 MoveNet 단일 인물 모델로 추정한 2D 관절과 운동 규칙을 사용합니다. 150종 중 '+autoIds.size+'가지가 자동 판별 후보이며 변형 동작은 직접 선택하세요. 기구 추적은 MobileNet V2로 영상 속 기구를 추정하고 손 주변의 윤곽을 찾습니다. 배경의 운동기구와 혼동할 수 있습니다. 기구 종류는 운동 종목 판정에 사용하지 않습니다. F45 추천은 수업에 활용할 수 있는 자체 선정 목록입니다. F45와 제휴한 서비스가 아닙니다. 여러 사람, 거울, 가림, 카메라 이동은 큰 오차를 만듭니다.</p><p>3D 분석 시작을 누르면 BlazePose GHUM Lite가 이 기기에서 골반 기준의 3차원 관절 위치를 추정합니다. 단일 카메라로 추정한 깊이는 실제 거리와 다를 수 있습니다. 3D 표에서 좌우는 모델이 추정한 신체 방향입니다. 반전 영상에서는 바뀔 수 있습니다.</p><p>팔꿈치와 무릎은 펴면 약 180°입니다. 몸통과 위팔 사이 각도를 어깨 각도로 표시합니다. 비교 점선은 자신의 첫 반복입니다. 버티기와 일부 이동 운동은 추적 가능 시간, 좌우 교대 동작은 선택한 쪽의 주기입니다. 백분율 변위는 화면상 몸통 길이 기준입니다.</p><p>근육은 운동별 대표 위치를 겹쳐 그립니다. 자세 피드백은 2D 관절의 위치와 각도 변화를 기준으로 재확인이 필요한 장면을 찾습니다. 반복 간 차이는 본인 영상 내 비교이며 정상 범위나 부상 위험을 판정하지 않습니다. 종목별 검사 항목은 다릅니다. 통증이 있으면 동작을 멈추세요.</p><p><a href="https://www.kinovea.org/tools/references/2009%20-%20Winter%20-%20Table%204.1%20-%20Anthropometric%20data.pdf" target="_blank" rel="noopener">Winter 분절 자료</a> · <a href="https://www.acefitness.org/resources/everyone/exercise-library/" target="_blank" rel="noopener">ACE 운동 가이드</a> · <a href="./LICENSE-TensorFlow.txt">TensorFlow</a> · <a href="./LICENSE-Anatomy.txt">근육 지도</a></p>')
let tracker,viewer,studio,rate=8,chosen='',frameIndex=0
let session=0,url,frames=[],result,manual='',demo=false,running=false,localId,model
const time=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
function clearVideo(){
 $('#coach').hidden=true;$('#coach').replaceChildren();$('#reviewLabel').hidden=true
 session++;tracker?.dispose();tracker=null;viewer?.dispose();viewer=null;running=false;studio=null;c.onclick=null;c.style.pointerEvents='none';$('#studio').hidden=true;$('#studio').innerHTML='';$('#timing').hidden=true;v.pause();v.removeAttribute('src');v.load()
 if(url)URL.revokeObjectURL(url)
 url=null;result=null;frames=[];ctx.clearRect(0,0,c.width,c.height)
}
function show(id){for(let el of ['landing','analysis','records'])$('#'+el).hidden=id!==el;$('#home').classList.toggle('on',id!=='records');$('#history').classList.toggle('on',id==='records');window.scrollTo(0,0)}
$('#home').onclick=$('#cancel').onclick=()=>{clearVideo();show('landing')}
function choose(m='',camera=false){
 dialog.close();manual=m
 const input=$(camera?'#camera':'#file');input.value='';input.click()
}
$('#shoot').onclick=()=>choose('',true)
const refine=$('#refine'),suggest=$('#suggest')
function closeSuggestions(){suggest.innerHTML='';suggest.hidden=true;refine.value=''}
refine.oninput=()=>{
 suggest.innerHTML='';suggest.hidden=!refine.value.trim()
 if(suggest.hidden)return
 const found=list.filter(m=>matches(spec[m],refine.value))
 if(!found.length)suggest.textContent='일치하는 종목이 없어요. 기구 이름으로 찾아보세요.'
 for(const m of found){
 const b=document.createElement('button')
 b.textContent=spec[m].name+' · '+spec[m].view
 b.onclick=()=>{closeSuggestions();report(m)}
 suggest.append(b)
 }
}
refine.onkeydown=e=>{if(e.key==='Escape')closeSuggestions()}
$('#choose').onclick=$('#new').onclick=()=>choose()
$('#camera').onchange=$('#file').onchange=e=>{if(e.target.files[0])start(e.target.files[0],manual)}
const squatCredit=$('#credit').innerHTML
$('#liftDemo').onclick=()=>start(null,'deadlift',true)
$('#demo').onclick=()=>start(null,'')
$('#hero').ondragover=e=>e.preventDefault()
$('#hero').ondrop=e=>{e.preventDefault();if(e.dataTransfer.files[0])start(e.dataTransfer.files[0],'')}
function waitFor(name,action){
 return new Promise((ok,fail)=>{
 const stop=()=>{clearTimeout(timer);v.removeEventListener(name,yes);v.removeEventListener('error',no);v.removeEventListener('emptied',no)}
 const yes=()=>{stop();ok()},no=()=>{stop();fail(Error('영상을 읽지 못했어요. MP4(H.264) 파일로 다시 시도하세요.'))}
 const timer=setTimeout(no,18000);v.addEventListener(name,yes);v.addEventListener('error',no);if(name!=='loadedmetadata'&&name!=='loadeddata')v.addEventListener('emptied',no);action()
 })
}
async function loadModel(){
 if(model)return model
 try{
 tf.wasm.setWasmPaths(new URL('./',location.href).href)
 if(!await tf.setBackend('wasm'))await tf.setBackend('cpu')
 }catch{await tf.setBackend('cpu')}
 await tf.ready()
 const graph=await tf.loadGraphModel(new URL('./model.json',location.href).href)
 const input=document.createElement('canvas');input.width=input.height=192
 const g=input.getContext('2d',{willReadFrequently:true})
 return model=buf=>{
 const sc=192/Math.max(buf.width,buf.height),w=buf.width*sc,h=buf.height*sc,x=(192-w)/2,y=(192-h)/2
 g.fillStyle='black';g.fillRect(0,0,192,192);g.drawImage(buf,x,y,w,h)
 const data=tf.tidy(()=>graph.predict(tf.browser.fromPixels(input).expandDims(0)).dataSync())
 const p=[]
 ;[0,2,5,7,8,11,12,13,14,15,16,23,24,25,26,27,28].forEach((idx,i)=>{
 const px=(data[i*3+1]*192-x)/sc,py=(data[i*3]*192-y)/sc
 p[idx]={x:px,y:py,v:px>buf.width||py>buf.height?0:data[i*3+2]}
 })
 return p
 }
}
const controls=['#play','#speed','#seek']
async function start(file,m,lift=false){
 clearVideo();const id=session;running=true;rate=+$('#fps').value;$('#side').value='auto';$('#sample').textContent=rate+' fps';localId=crypto.randomUUID();demo=!file
 show('analysis');$('#details').innerHTML='';$('#progress').hidden=false;$('#result').hidden=true;$('#credit').hidden=!demo
 $('#credit').innerHTML=lift?'예시 · FitnessScape, <a href="https://www.youtube.com/watch?v=0I6q9NqK9tM">Half Rack Workout</a> · <a href="https://commons.wikimedia.org/wiki/File:Deadlift_-_exercise_demonstration_video.webm">데드리프트 발췌</a> · 축소, 무음 MP4 변환 · <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>':squatCredit
 $('#current').textContent=demo?'예시 영상 분석':'영상 분석';$('#progress p').textContent='분석하는 동안 화면을 열어 두세요. 긴 영상은 8 fps를 권장합니다.';$('#status').textContent='영상 준비 중';$('#progress progress').value=0
 controls.forEach(k=>$(k).disabled=true);$('#seek').value=0;$('#time').textContent='0:00';$('#live').textContent='';v.playbackRate=1;$('#speed').textContent='1×'
 try{
 if(file)url=URL.createObjectURL(file)
 await waitFor('loadedmetadata',()=>{v.src=url||(lift?'./lift.mp4':'./sample.mp4');v.load()})
 if(id!==session)return
 if(!v.videoWidth||!(v.duration>=1&&v.duration<=180.1))throw Error('길이가 1초~3분인 영상을 선택하세요.')
 $('#seek').max=v.duration
 const scale=Math.min(1,768/Math.max(v.videoWidth,v.videoHeight))
 c.width=Math.round(v.videoWidth*scale);c.height=Math.round(v.videoHeight*scale)
 const buf=document.createElement('canvas');buf.width=c.width;buf.height=c.height;const b=buf.getContext('2d')
 $('#status').textContent='관절 추적 모델 준비 중'
 const net=await loadModel()
 if(id!==session)return

 const n=Math.ceil(v.duration*rate)
 for(let j=0;j<n;j++){
 const t=j/rate
 if(j||v.readyState<2)await waitFor('seeked',()=>v.currentTime=j?t:Math.min(.001,v.duration/2))
 if(id!==session)return
 if(v.readyState<2)await waitFor('loadeddata',()=>{})
 if(id!==session)return
 b.drawImage(v,0,0,c.width,c.height)
 const p=net(buf)
 frames.push({t,p})
 render(c,frames,null,[],j,{mode:"bones"});$('#progress progress').value=(j+1)*100/n;$('#status').textContent='동작 분석 중 · '+Math.round((j+1)*100/n)+'%'
 }
 running=false;controls.forEach(k=>$(k).disabled=false)
 $('#progress').hidden=true;$('#result').hidden=false;report(m)
 if(typeof ResizeObserver!=='undefined')viewer=setupViewer($('#space'),v,frames,rate,c,t=>{v.pause();v.currentTime=t;sync()})
 tracker=setupEquipment($('#tracker'),v,frames,rate,c,()=>{studio.applyTrack();viewer?.refresh()},jump)
 if(lift)tracker.run()
 }catch(e){
 if(id!==session)return
 running=false;console.warn(e.stack);$('#status').textContent=/영상|길이/.test(e.message)?e.message:'분석 모델을 시작하지 못했어요. 최신 Chrome 또는 Safari에서 다시 열어 주세요.';$('#progress p').textContent='휴대폰에서 재생되지 않으면 H.264 방식의 MP4 파일로 다시 시도하세요.'
 }
}
function sync(){
 if(!v.src)return
 $('#seek').value=v.currentTime;$('#time').textContent=time(v.currentTime)
 if(!running&&frames.length){
 viewer?.sync()
 const j=Math.min(frames.length-1,Math.round(v.currentTime*rate))
 if(j!==frameIndex){studio?.update(j);frameIndex=j}
 const val=result?.a[j]?.[result.key]
 $('#live').textContent=result?.m&&Number.isFinite(val)?moves[result.m][2]+' '+val.toFixed(1)+spec[result.m].unit:''
 }
}
v.ontimeupdate=sync;v.onseeked=sync
function tick(){sync();if(!v.paused)requestAnimationFrame(tick)}
v.onplay=()=>{$('#play').innerHTML=icon('pause');tick()};v.onpause=()=>$('#play').innerHTML=icon('play')
$('#play').onclick=()=>v.paused?v.play():v.pause()
$('#speed').onclick=()=>{v.playbackRate=v.playbackRate===1?.5:v.playbackRate===.5?.25:1;$('#speed').textContent=v.playbackRate+'×'}
$('#seek').oninput=e=>v.currentTime=+e.target.value
function jump(t){v.pause();v.currentTime=t;sync();if(innerWidth<950)$('#screen').scrollIntoView({block:'center'})}
type.onchange=()=>report(type.value)
$('#side').onchange=()=>report(chosen)
function report(m){
 closeSuggestions();chosen=m;v.pause()
 result=analyze(frames,m,$('#side').value)
 const r=result,d=moves[r.m],a=r.reps,sp=spec[r.m]
 type.value=r.m;type.options[0].textContent='자동 판별'
 $('#hint').textContent=(r.err||(m?'직접 선택':'자동 추정 · 종목을 확인하세요'))+' · '+(r.side?'오른쪽':'왼쪽')+(d?' 주요 관절':' 몸통')+' 추적 '+r.coverage+'%'
 $('#current').textContent=(demo?'예시 · ':'')+(r.err?'분석 확인':d[0]+' 분석 결과')
 $('#details').innerHTML='';$('#stats').innerHTML=''
 $('#timing').hidden=!!r.err
 frameIndex=-1;studio=createStudio(frames,r,jump,v,c)
 const cards=coaching($('#coach'),r,frames,focus=>{
  studio.review(focus);jump(focus.t)
  $('#screen').scrollIntoView({block:'center'})
 })
 r.checks=cards
 const extra=r.notes.filter(n=>!n.flag&&['평균 리듬','빠른 동작 촬영','양손 타이밍'].includes(n.title))
 if(r.err){if(d)$('#stats').innerHTML=muscleMap(r.m);if(!demo&&read().some(x=>x.id===localId))write(read().filter(x=>x.id!==localId));jump(0);return}
 const row={id:localId,date:new Date().toISOString(),m:r.m,reps:a.map(x=>({t:x.t,min:x.min})),coverage:r.coverage,seconds:Math.min(r.seconds,v.duration),side:r.side,peak:r.peak}
 $('#stats').innerHTML=stats(row)+'<p class="measureTip">'+(r.hold?'추적 가능한 시간입니다. 휴식이 포함될 수 있어요.':d[2]+' 기준'+(sp.unit==='%'?' · 화면 속 몸통 길이 대비 %':'')+' · '+sp.view+' 촬영 권장')+'</p>'+muscleMap(r.m)+(extra.length?'<div class="notes"><h3>추가 정보</h3>'+extra.map(n=>'<button data-t="'+n.t+'"><b>'+time(n.t)+'</b>'+n.title+'<p>'+n.msg+'</p></button>').join('')+'</div>':'')
 $('#details').innerHTML='<div class="panel">'+(r.hold?'':'<h3>반복별 '+d[2]+'</h3><p>'+(r.peak?'최댓값':'최솟값')+'을 누르면 해당 순간으로 이동합니다. '+sp.tip+'</p><div class="rep">'+a.map((x,i)=>'<button data-t="'+x.t+'">'+(i+1)+'회<b>'+x.min+sp.unit+'</b><span>'+time(x.t)+'</span></button>').join('')+'</div>')+'<p>'+(demo?'예시 영상은 기록에 저장되지 않습니다.':'원본 영상은 저장하지 않습니다. 촬영 방향이 같은 기록끼리 비교하세요.')+'</p><div class="save"><button id="export" class="outline">분석 기록 저장</button><button id="print" class="outline">보고서 인쇄 / PDF</button></div></div>'
 document.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{studio.setMode('compare');jump(+b.dataset.t)})
 $('#print').onclick=()=>print()
 $('#export').onclick=()=>output({...row,demo})
 if(!demo){save(row);autoSave(row)}
 const top=cards[0]
 if(!top.limited&&!top.neutral){studio.review(top);jump(top.t)}
 else jump(r.first)
}
const key='formfitHistoryV1'
function valid(r){
 return r&&Object.hasOwn(moves,r.m)&&typeof r.m==='string'&&typeof r.id==='string'&&/^[\da-f-]{36}$/i.test(r.id)&&typeof r.date==='string'&&Number.isFinite(Date.parse(r.date))&&Array.isArray(r.reps)&&(spec[r.m].hold?Number.isFinite(r.seconds)&&r.seconds>0&&r.seconds<=181:r.reps.length>0)&&r.reps.length<=900&&r.reps.every(x=>x&&Number.isFinite(x.t)&&x.t>=0&&x.t<=181&&Number.isInteger(x.min)&&Math.abs(x.min)<=5000)
}
function read(){try{return JSON.parse(localStorage.getItem(key)||'[]').filter(valid)}catch{return []}}
function write(list){try{localStorage.setItem(key,JSON.stringify(list.slice(0,100)));return true}catch{toast('기기 저장 공간을 확인하세요. 분석 기록을 파일로 저장할 수 있어요.');return false}}
function save(r){return write([r,...read().filter(x=>x.id!==r.id)].sort((x,y)=>Date.parse(y.date)-Date.parse(x.date)))}
const avg=r=>Math.round(r.reps.reduce((s,x)=>s+x.min,0)/r.reps.length)
function stats(r){
 const d=spec[r.m]
 if(d.hold)return '<div class="metrics"><div><span>추적 시간</span><b>'+r.seconds.toFixed(1)+'초</b></div></div>'
 const value=(r.peak?Math.max:Math.min)(...r.reps.map(x=>x.min))
 return '<div class="metrics"><div><span>'+countLabel(r.m)+'</span><b>'+r.reps.length+'회</b></div><div><span>정점 평균</span><b>'+avg(r)+d.unit+'</b></div><div><span>'+(r.peak?'최댓값':'최솟값')+'</span><b>'+value+d.unit+'</b></div></div>'
}
function records(){
 const list=read();$('#log').innerHTML=list.length?'':'<div class="panel">저장된 기록이 없습니다. 영상을 분석하면 여기에 표시됩니다.</div>'
 list.forEach((r,i)=>{
 const d=moves[r.m],prev=list.slice(i+1).find(x=>x.m===r.m&&!!x.peak===!!r.peak&&x.side===r.side),card=document.createElement('div')
 card.className='panel'
 const delta=prev?(spec[r.m].hold?+(r.seconds-prev.seconds).toFixed(1):avg(r)-avg(prev)):0
 card.innerHTML='<div class="row"><h3>'+d[0]+'</h3><span class="muted">'+new Date(r.date).toLocaleString('ko-KR')+'</span></div>'+stats(r)+'<p>'+d[2]+' · '+(prev?'직전 기록 대비 '+(delta>0?'+':'')+delta+(spec[r.m].hold?'초':spec[r.m].unit):'이전 비교 기록 없음')+'</p><div class="save"><button class="outline">파일 저장</button><button class="flat">기기 기록 삭제</button><button class="flat openHistoryMap">근육 지도</button></div>'
 const [out,del,map]=card.querySelectorAll('button');map.onclick=()=>openMuscles(r.m)
 out.onclick=()=>output(r)
 del.onclick=()=>{if(confirm('이 브라우저에서만 해당 기록을 지울까요?')){write(read().filter(x=>x.id!==r.id));records()}}
 $('#log').append(card)
 })
}
$('#history').onclick=()=>{clearVideo();show('records');records()}
$('#load').onclick=()=>{$('#json').value='';$('#json').click()}
$('#json').onchange=async e=>{
 let n=0
 for(const file of [...e.target.files].slice(0,100)){
 try{if(file.size>500000)continue;const raw=JSON.parse(await file.text());if(valid(raw)&&!raw.demo&&!read().some(r=>r.id===raw.id)){
 const {id,date,m,reps}=raw;if(save({id,date,m,peak:!!raw.peak,side:raw.side===1?1:0,seconds:spec[m].hold?raw.seconds:0,reps:reps.map(({t,min})=>({t,min}))}))n++
 }}catch{}
 }
 records();toast(n+'건 추가 · 중복, 예시 및 잘못된 파일 제외')
}
let folder=null
function asFile(r){return new File([JSON.stringify(r,null,2)],'Formfit-'+r.m+'-'+new Date(r.date).toISOString().slice(0,10)+'-'+r.id+'.json',{type:'application/json'})}
async function output(r){
 const f=asFile(r)
 try{if(navigator.canShare?.({files:[f]})){await navigator.share({files:[f],title:'Formfit 운동 기록'});return}}catch(e){if(e.name==='AbortError')return}
 const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
async function autoSave(r){
 if(!folder)return
 try{
 const fh=await folder.getFileHandle(asFile(r).name,{create:true})
 const stream=await fh.createWritable();await stream.write(asFile(r));await stream.close();toast('선택한 폴더에 분석 기록을 저장했어요.')
 }catch{toast('폴더 저장 실패 · 저장 설정에서 권한을 확인하세요.')}
}
$('#storage').onclick=()=>{
 modal('저장 설정','<h3>기기 기록</h3><p>분석한 종목, 날짜, 횟수와 각도를 이 브라우저에 저장합니다. 원본 영상과 관절 좌표는 저장하지 않아요.</p><h3>Google Drive로 옮기기</h3><p>분석 후 ‘분석 기록 저장’을 누르고 공유 메뉴에서 Drive를 선택하거나 내려받은 JSON 파일을 Drive에 올리세요. 다른 기기에서는 ‘운동 기록’의 ‘기록 불러오기’로 열 수 있어요.</p>'+(window.showDirectoryPicker?'<h3>PC 폴더 자동 저장</h3><p>데스크톱용 Google Drive의 동기화 폴더를 선택하면 이 페이지가 열려 있는 동안 새 분석 기록을 거기에도 저장합니다.</p><button class="lime" id="connect">'+(folder?'자동 저장 해제':'폴더 선택')+'</button><p id="fname"></p>':'<p>폴더 자동 저장은 PC용 Chrome 또는 Edge에서 이용하세요.</p>'))
 if($('#connect')){
 $('#fname').textContent=folder?'선택한 폴더 · '+folder.name:'자동 저장 꺼짐'
 $('#connect').onclick=async()=>{try{if(folder)folder=null;else folder=await showDirectoryPicker({mode:'readwrite'});dialog.close();toast(folder?'이 탭에서 폴더 자동 저장을 시작합니다.':'폴더 연결을 해제했어요.')}catch(e){if(e.name!=='AbortError')$('#fname').textContent='폴더에 접근할 수 없어요. 개별 파일 저장을 이용하세요.'}}
 }
}

function openMuscles(m){
 modal('근육 지도','<select id="mapType" aria-label="근육 지도 운동 종목"></select><div id="mapView"></div>')
 const select=$('#mapType')
 menuOptions(select)
 select.value=m
 select.onchange=()=>{$('#mapView').innerHTML=muscleMap(select.value,true)}
 select.onchange()
}
$('#anatomy').onclick=()=>openMuscles('squat')
document.addEventListener('click',e=>{
 const map=e.target.closest('.muscleMap')
 if(!map)return
 if(e.target.closest('.openMap')){openMuscles(map.dataset.move);return}
 const choice=e.target.closest('[data-muscle],[data-region],.resetMap')
 if(choice){focusMuscle(map,choice.dataset.muscle||choice.dataset.region);if(map.closest('#stats')&&!result?.err){studio?.highlight(map.dataset.focus);if(innerWidth<950)$('#screen').scrollIntoView({block:'center'})}}
})
