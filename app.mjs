import {muscleMap,focusMuscle} from './muscles.mjs'
import {moves,analyze,good} from './engine.mjs'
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
for(const [m,d] of Object.entries(moves)){
 const btn=document.createElement('button');btn.className='card';btn.innerHTML=pose(m)+'<strong>'+d[0]+'</strong><span>'+d[1]+' 촬영</span><i>'+icon('next')+'</i>'
 btn.onclick=()=>{modal(d[0],'<h3>'+d[1]+' 촬영</h3><p>'+d[5]+'</p><button class="lime" id="manual">이 종목으로 영상 선택</button>'+muscleMap(m,true)+'<h3>동작 포인트</h3><p>'+d[6]+'</p>');$('#manual').onclick=()=>choose(m)}
 $('#cards').append(btn);type.add(new Option(d[0],m))
}
$('#guide').onclick=()=>modal('촬영 가이드','<h3>한 영상에 한 사람, 한 종목</h3><p>가로와 세로 모두 가능합니다. 전신이 잘 보이도록 고정한 상태에서 같은 동작을 2~10회 촬영하세요. 시작과 끝에 잠시 기본 자세를 유지해 주세요.</p><h3>촬영 방향</h3><p>스쿼트, 런지, 루마니안 데드리프트, 푸시업은 측면에서, 숄더프레스는 정면에서 찍으세요.</p><h3>영상 형식</h3><p>최대 3분, MP4(H.264) 권장. 이 브라우저에서 재생 가능한 영상을 사용하세요. 주변 사람과 거울 속 인물이 겹치지 않도록 해 주세요.</p>')
$('#info').onclick=()=>modal('분석 기준 및 한계','<p>MoveNet으로 초당 약 8번 관절 위치를 추정합니다. 화면에 투영된 두 신체 분절 사이의 각도로 움직임을 비교합니다. 관절을 펼 때 약 180°이며 화면 각도와 가림에 따라 오차가 생깁니다.</p><p>다섯 종목의 움직임 규칙으로 분류합니다. 다른 운동이나 유사 변형을 잘못 분류할 수 있으니 결과에서 종목을 확인하세요. 기구와 중량은 인식하지 않습니다.</p><p>편 자세에서 시작해 굽힌 뒤 다시 편 구간을 셉니다. 한쪽 관절을 기준으로 하며 런지는 더 굽힌 무릎, 숄더프레스는 보이는 양팔의 평균을 사용합니다.</p><p>표시한 부위는 운동별 일반적인 주동근과 보조근입니다. 실제 근활성도나 부상 여부를 판단할 수 없습니다. 비교 기준은 시험용이며 통증이 있으면 동작을 중단하세요.</p><p><a href="https://www.acefitness.org/resources/everyone/exercise-library/" target="_blank" rel="noopener">ACE 운동 가이드</a> · <a href="./LICENSE-TensorFlow.txt">TensorFlow 라이선스</a> · <a href="./LICENSE-Anatomy.txt">근육 지도 라이선스</a></p>')
let session=0,url,frames=[],result,manual='',demo=false,running=false,localId,model
const time=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
function clearVideo(){
 session++;running=false;v.pause();v.removeAttribute('src');v.load()
 if(url)URL.revokeObjectURL(url)
 url=null;result=null;frames=[];ctx.clearRect(0,0,c.width,c.height)
}
function show(id){for(let el of ['landing','analysis','records'])$('#'+el).hidden=id!==el;$('#home').classList.toggle('on',id!=='records');$('#history').classList.toggle('on',id==='records');window.scrollTo(0,0)}
$('#home').onclick=$('#cancel').onclick=()=>{clearVideo();show('landing')}
function choose(m=''){dialog.close();manual=m;$('#file').value='';$('#file').click()}
$('#choose').onclick=$('#new').onclick=()=>choose()
$('#file').onchange=e=>{if(e.target.files[0])start(e.target.files[0],manual)}
$('#demo').onclick=()=>start(null,'')
$('#hero').ondragover=e=>e.preventDefault()
$('#hero').ondrop=e=>{e.preventDefault();if(e.dataTransfer.files[0])start(e.dataTransfer.files[0],'')}
function waitFor(name,action){
 return new Promise((ok,fail)=>{
 const stop=()=>{clearTimeout(timer);v.removeEventListener(name,yes);v.removeEventListener('error',no);v.removeEventListener('emptied',no)}
 const yes=()=>{stop();ok()},no=()=>{stop();fail(Error('영상을 읽지 못했어요. MP4(H.264) 파일로 다시 시도하세요.'))}
 const timer=setTimeout(no,18000);v.addEventListener(name,yes);v.addEventListener('error',no);if(name!=='loadeddata')v.addEventListener('emptied',no);action()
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
async function start(file,m){
 clearVideo();const id=session;running=true;$('#bones').checked=true;localId=crypto.randomUUID();demo=!file
 show('analysis');$('#details').innerHTML='';$('#progress').hidden=false;$('#result').hidden=true;$('#credit').hidden=!demo
 $('#current').textContent=demo?'예시 영상 분석':'영상 분석';$('#progress p').textContent='분석하는 동안 화면을 열어 두세요.';$('#status').textContent='영상 준비 중';$('progress').value=0
 controls.forEach(k=>$(k).disabled=true);$('#seek').value=0;$('#time').textContent='0:00';$('#live').textContent='';v.playbackRate=1;$('#speed').textContent='1×'
 try{
 if(file)url=URL.createObjectURL(file)
 await waitFor('loadeddata',()=>{v.src=url||'./sample.mp4';v.load()})
 if(id!==session)return
 if(!v.videoWidth||!(v.duration>=1&&v.duration<=180.1))throw Error('길이가 1초~3분인 영상을 선택하세요.')
 $('#seek').max=v.duration
 const scale=Math.min(1,768/Math.max(v.videoWidth,v.videoHeight))
 c.width=Math.round(v.videoWidth*scale);c.height=Math.round(v.videoHeight*scale)
 const buf=document.createElement('canvas');buf.width=c.width;buf.height=c.height;const b=buf.getContext('2d')
 $('#status').textContent='관절 추적 모델 준비 중'
 const net=await loadModel()
 if(id!==session)return

 const n=Math.ceil(v.duration*8)
 for(let j=0;j<n;j++){
 const t=j/8
 if(j)await waitFor('seeked',()=>v.currentTime=t)
 if(id!==session)return
 b.drawImage(v,0,0,c.width,c.height)
 const p=net(buf)
 frames.push({t,p})
 draw(p);$('progress').value=(j+1)*100/n;$('#status').textContent='동작 분석 중 · '+Math.round((j+1)*100/n)+'%'
 }
 running=false;controls.forEach(k=>$(k).disabled=false)
 $('#progress').hidden=true;$('#result').hidden=false;report(m)
 }catch(e){
 if(id!==session)return
 running=false;console.warn(e);$('#status').textContent=/영상|길이/.test(e.message)?e.message:'분석 모델을 시작하지 못했어요. 최신 Chrome 또는 Safari에서 다시 열어 주세요.';$('#progress p').textContent='다른 영상을 선택하거나 처음으로 돌아가세요.'
 }
}
function draw(p){
 ctx.clearRect(0,0,c.width,c.height)
 if(!$('#bones').checked||!p.length)return
 const u=Math.max(1,Math.max(c.width,c.height)/420)
 ctx.lineWidth=1.7*u;ctx.shadowColor='#000';ctx.shadowBlur=3;ctx.strokeStyle='#baff44'
 for(const [a,b] of [[11,12],[11,13],[13,15],[12,14],[14,16],[11,23],[12,24],[23,24],[23,25],[25,27],[24,26],[26,28],[27,31],[28,32]]){
 if(good(p[a])&&good(p[b])){ctx.beginPath();ctx.moveTo(p[a].x,p[a].y);ctx.lineTo(p[b].x,p[b].y);ctx.stroke()}
 }
 for(const j of [11,12,13,14,15,16,23,24,25,26,27,28,31,32])if(good(p[j])){
 ctx.fillStyle='white';ctx.beginPath();ctx.arc(p[j].x,p[j].y,u*2.4,0,Math.PI*2);ctx.fill();ctx.stroke()
 }
}
function sync(){
 if(!v.src)return
 $('#seek').value=v.currentTime;$('#time').textContent=time(v.currentTime)
 if(!running&&frames.length){
 const j=Math.min(frames.length-1,Math.round(v.currentTime*8));draw(frames[j].p)
 const val=result?.a[j]?.[result.key]
 $('#live').textContent=result?.m&&Number.isFinite(val)?moves[result.m][2]+' '+Math.round(val)+'°':''
 }
}
v.ontimeupdate=sync;v.onseeked=sync;$('#bones').onchange=sync
function tick(){sync();if(!v.paused)requestAnimationFrame(tick)}
v.onplay=()=>{$('#play').innerHTML=icon('pause');tick()};v.onpause=()=>$('#play').innerHTML=icon('play')
$('#play').onclick=()=>v.paused?v.play():v.pause()
$('#speed').onclick=()=>{v.playbackRate=v.playbackRate===1?.5:v.playbackRate===.5?.25:1;$('#speed').textContent=v.playbackRate+'×'}
$('#seek').oninput=e=>v.currentTime=+e.target.value
function jump(t){v.pause();v.currentTime=t;sync();if(innerWidth<950)$('#screen').scrollIntoView({block:'center'})}
type.onchange=()=>report(type.value)
function report(m){
 result=analyze(frames,m)
 const r=result,d=moves[r.m],a=r.reps
 type.value=r.m;type.options[0].textContent='자동 판별'
 $('#hint').textContent=r.err||(m?'직접 선택':'자동 판별')+' · 주요 관절 추적률 '+r.coverage+'%'
 $('#current').textContent=(demo?'예시 · ':'')+(r.err?'분석 확인':d[0]+' 분석 결과')
 $('#details').innerHTML='';$('#stats').innerHTML=''
 if(r.err){if(!demo&&read().some(x=>x.id===localId))write(read().filter(x=>x.id!==localId));jump(0);return}
 const row={id:localId,date:new Date().toISOString(),m:r.m,reps:a.map(x=>({t:x.t,min:x.min})),coverage:r.coverage}
 $('#stats').innerHTML=stats(row)+muscleMap(r.m)+'<div class="notes"><h3>자세 체크</h3>'+r.notes.map(n=>'<button data-t="'+n.t+'"><b>'+time(n.t)+'</b>'+n.title+'<p>'+n.msg+'</p></button>').join('')+'</div>'
 $('#details').innerHTML='<div class="panel"><h3>반복별 '+d[2]+' 각도</h3><p>가장 굽힌 순간의 화면상 각도입니다. 반복을 선택하면 해당 장면으로 이동합니다.</p><div class="rep">'+a.map((x,i)=>'<button data-t="'+x.t+'">'+(i+1)+'회<b>'+x.min+'°</b><span>'+time(x.t)+'</span></button>').join('')+'</div><p>'+(demo?'같은 동작을 3번 반복한 예시입니다. 개인 운동 기록에는 저장하지 않습니다.':'원본 영상은 저장하지 않습니다. 촬영 방향이 같은 기록끼리 비교해 주세요.')+'</p><div class="save"><button id="export" class="outline">분석 기록 저장</button><button id="print" class="outline">보고서 인쇄 / PDF</button></div></div>'
 document.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>jump(+b.dataset.t))
 $('#print').onclick=()=>print()
 $('#export').onclick=()=>output({...row,demo})
 if(!demo){save(row);autoSave(row)}
 jump(a[0].t)
}
const key='formfitHistoryV1'
function valid(r){
 return r&&Object.hasOwn(moves,r.m)&&typeof r.m==='string'&&typeof r.id==='string'&&/^[\da-f-]{36}$/i.test(r.id)&&typeof r.date==='string'&&Number.isFinite(Date.parse(r.date))&&Array.isArray(r.reps)&&r.reps.length>0&&r.reps.length<=450&&r.reps.every(x=>x&&Number.isFinite(x.t)&&x.t>=0&&x.t<=181&&Number.isInteger(x.min)&&x.min>=0&&x.min<=180)
}
function read(){try{return JSON.parse(localStorage.getItem(key)||'[]').filter(valid)}catch{return []}}
function write(list){try{localStorage.setItem(key,JSON.stringify(list.slice(0,100)));return true}catch{toast('기기 저장 공간을 확인하세요. 분석 기록을 파일로 저장할 수 있어요.');return false}}
function save(r){return write([r,...read().filter(x=>x.id!==r.id)].sort((x,y)=>Date.parse(y.date)-Date.parse(x.date)))}
const avg=r=>Math.round(r.reps.reduce((s,x)=>s+x.min,0)/r.reps.length)
function stats(r){
 return '<div class="metrics"><div><span>반복 횟수</span><b>'+r.reps.length+'회</b></div><div><span>평균 굽힘각</span><b>'+avg(r)+'°</b></div><div><span>최소 각도</span><b>'+Math.min(...r.reps.map(x=>x.min))+'°</b></div></div>'
}
function records(){
 const list=read();$('#log').innerHTML=list.length?'':'<div class="panel">저장된 기록이 없습니다. 영상을 분석하면 여기에 표시됩니다.</div>'
 list.forEach((r,i)=>{
 const d=moves[r.m],prev=list.slice(i+1).find(x=>x.m===r.m),card=document.createElement('div')
 card.className='panel'
 const delta=prev?avg(r)-avg(prev):0
 card.innerHTML='<div class="row"><h3>'+d[0]+'</h3><span class="muted">'+new Date(r.date).toLocaleString('ko-KR')+'</span></div>'+stats(r)+'<p>'+d[2]+' · '+(prev?'직전 평균 굽힘각 대비 '+(delta>0?'+':'')+delta+'°':'이전 비교 기록 없음')+'</p><div class="save"><button class="outline">파일 저장</button><button class="flat">기기 기록 삭제</button><button class="flat openHistoryMap">근육 지도</button></div>'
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
 const {id,date,m,reps}=raw;if(save({id,date,m,reps:reps.map(({t,min})=>({t,min}))}))n++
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
 for(const [id,d] of Object.entries(moves))select.add(new Option(id==='hinge'?'루마니안 데드리프트':d[0],id))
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
 if(choice)focusMuscle(map,choice.dataset.muscle||choice.dataset.region)
})
