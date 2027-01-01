import {good,dist} from './engine.mjs?v=401'
import {pair,mix,matchTime} from './physics.mjs?v=42'
import {targets,groups,labels} from './program.mjs?v=401'
export function render(c,frames,r,data,j,opts){
 const ctx=c.getContext('2d'),p=frames[j].p,mode=opts.mode,u=Math.max(c.width,c.height)/465
 const lime='#bbfa55',blue='#5edaff',gold='#ffbe43',coral='#ff806c',white='#fff'
 ctx.clearRect(0,0,c.width,c.height)
 if(mode==='raw')return
 ctx.save();ctx.lineCap='round';ctx.lineJoin='round';ctx.shadowColor='#071018b0';ctx.shadowBlur=2*u
 function line(a,b,color,w=1.7,dash=false){
 if(!a||!b)return
 ctx.strokeStyle=color;ctx.lineWidth=w*u;ctx.setLineDash(dash?[4*u,4*u]:[])
 ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();ctx.setLineDash([])
 }
 function dot(a,color,radius=3){
 if(!a)return
 ctx.fillStyle=color;ctx.strokeStyle='#0a1018';ctx.lineWidth=u;ctx.beginPath();ctx.arc(a.x,a.y,radius*u,0,7);ctx.fill();ctx.stroke()
 }
 const tags=[]
 function tag(a,msg,col,side=1){
 if(!a)return
 ctx.font='bold '+(11*u)+'px sans-serif'
 const w=ctx.measureText(msg).width+10*u,h=18*u
 let x=side>0?a.x+17*u:a.x-17*u-w
 if(x+w>c.width||x<0)x=side>0?a.x-17*u-w:a.x+17*u
 x=Math.max(0,Math.min(c.width-w,x))
 let y=Math.max(0,Math.min(c.height-h,a.y-h*.7))
 for(let k=0;k<6&&tags.some(v=>Math.abs(v.x-x)<w&&Math.abs(v.y-y)<h);k++)y+=h+1
 if(y+h>c.height)y=c.height-h
 tags.push({x,y})
 line(a,{x:x>a.x?x:x+w,y:y+h/2},col,1)
 ctx.fillStyle='#080e14e8';ctx.beginPath();ctx.roundRect(x,y,w,h,4*u);ctx.fill()
 ctx.fillStyle=col;ctx.fillText(msg,x+5*u,y+h*.7)
 }
 const skel=(pts,col,dashed=false)=>{
 for(const [a,b] of [[11,12],[11,13],[13,15],[12,14],[14,16],[11,23],[12,24],[23,24],[23,25],[25,27],[24,26],[26,28]]){
 if(good(pts[a])&&good(pts[b]))line(pts[a],pts[b],col,dashed?2.1:1.6,dashed)
 }
 if(!dashed)for(const i of [11,12,13,14,15,16,23,24,25,26,27,28])if(good(pts[i]))dot(pts[i],white,2.6)
 }
 const side=r?.side||0
 if(mode==='muscle'&&r?.m){
 const s=pair(p,11),h=pair(p,23),k=pair(p,25)
 if(s&&h){
 const len=dist(s,h),dir=k?Math.sign(k.x-h.x)||1:1
 const parts={
 quad:[23,25,.47,.38,.117,1],ham:[23,25,.49,.36,.114,-1],add:[23,25,.32,.28,.076,0],
 glute:[23,25,.05,.165,.155,-1],med:[23,25,-.03,.095,.109,1],
 calf:[25,27,.37,.29,.09,-1],soleus:[25,27,.63,.23,.069,-1],tib:[25,27,.49,.31,.061,1],
 delt:[11,13,.09,.16,.13,0],frontDelt:[11,13,.09,.14,.11,1],tri:[11,13,.53,.33,.084,-1],bi:[11,13,.5,.3,.081,1],
 brach:[11,13,.74,.14,.07,1],fore:[13,15,.36,.32,.07,0],
 pec:[11,23,.17,.15,.16,1],lat:[11,23,.36,.2,.112,-1],abs:[11,23,.59,.24,.105,1],
 oblique:[11,23,.58,.18,.08,0],flex:[23,25,.09,.13,.1,1],core:[11,23,.6,.205,.136,0],
 back:[11,23,.61,.23,.088,-1],trap:[11,23,.09,.14,.111,-1],upper:[11,23,.24,.155,.11,-1],
 supra:[11,23,.046,.083,.104,-1],serr:[11,23,.34,.115,.084,1]
 }
 const pins=[]
 for(const [ix,id] of targets[r.m].entries()){
 if(opts.focus&&opts.focus!==id)continue
 const [b,e,t,half,width,off]=parts[id],color=ix<2?lime:blue
 const both=Math.abs(p[11]?.x-p[12]?.x)>len*.46
 for(const i of (both?[0,1]:[side])){
 const l=p[b+i],z=p[e+i]
 if(!good(l)||!good(z))continue
 const center=mix(l,z,t),ang=Math.atan2(z.y-l.y,z.x-l.x),rad=width*len
 const perp=both?(id==='add'?(l.x>h.x?1:-1):0):off*dir
 center.x+=Math.sin(ang)*perp*rad*.61;center.y-=Math.cos(ang)*perp*rad*.61
 if(both&&b===11&&e===23)center.x+=(mix(s,h,t).x-center.x)*.46
 ctx.save();ctx.translate(center.x,center.y);ctx.rotate(ang)
 ctx.beginPath();ctx.ellipse(0,0,Math.max(half*dist(l,z),rad*.75),rad,0,0,Math.PI*2)
 ctx.fillStyle=color+'80';ctx.fill();ctx.strokeStyle=color;ctx.lineWidth=u;ctx.stroke();ctx.restore()
 if(i===side)pins.push([center,groups[id][0],color,ix%2?1:-1])
 }
 }
 pins.forEach(a=>tag(...a))
 }
 }else if(mode==='motion'){
 skel(p,'#ffffff50')
 for(const [field,col] of [['mass',lime],['gear',gold]]){
 for(let k=Math.max(1,j-Math.round(2/r.step));k<=j;k++)line(data[k-1][field],data[k][field],col,2)
 const point=data[j][field];dot(point,col,4)
 if(point)tag(point,field==='mass'?'COM':opts.gear==='tracked'?(point.kind==='bb'?'바벨':'덤벨'):opts.gear==='manual'?'지정점':'손목',col,field==='mass'?1:-1)
 }
 const g=data[j].gear,anchor=p[opts.pivot+side]
 if(g&&opts.gear!=='tracked'&&good(anchor)){
 line({x:g.x,y:0},{x:g.x,y:c.height},gold,1,true)
 line(anchor,{x:g.x,y:anchor.y},gold,1.7,true);dot(anchor,gold)
 }
 }else{
 if(mode==='compare'&&r){
 const t=r.hold?r.first:matchTime(frames[j].t,r.reps)
 const base=t===null?[]:frames[Math.min(frames.length-1,Math.round(t/r.step))].p
 const a=pair(base,23),b=pair(p,23)
 if(a&&b)skel(base.map(z=>({...z,x:z.x+b.x-a.x,y:z.y+b.y-a.y})),blue,true)
 }
 skel(p,lime)
 if(r&&mode==='compare'){
 if(['push','side','plank','inclinePush','declinePush','diamond','handPush','trxPress','renegade','tapPlank'].includes(r.m)&&good(p[11+side])&&good(p[27+side]))line(p[11+side],p[27+side],gold,2,true)
 const warn=r.checks?.some(x=>!x.limited&&!x.neutral&&Math.abs(x.t-frames[j].t)<r.step*.55)
 const angles=[['shoulder',11],['elbow',13],['hip',23],['knee',25]]
 for(const [name,id] of angles){
 const a=p[id+side],value=r.a[j][name]
 if(!opts.review&&good(a)&&Number.isFinite(value))tag(a,labels[name]+' '+Math.round(value)+'°',warn?coral:white,id===13||id===25?-1:1)
 }
 }
 }
 if(mode==='compare'&&opts.review){
 const item=opts.review,col=item.neutral||item.reference?blue:coral
 const names={11:'어깨',13:'팔꿈치',15:'손목',23:'골반',25:'무릎',27:'발목'}
 const key={11:'shoulder',13:'elbow',23:'hip',25:'knee'}[item.joint]
 for(const i of item.both?[0,1]:[side]){
 const q=p[item.joint+i]
 if(!good(q))continue
 ctx.beginPath();ctx.arc(q.x,q.y,u*11,0,7);ctx.strokeStyle=col;ctx.lineWidth=2.6*u;ctx.stroke()
 const value=(i===side?r.a:r.other)[j][item.line?'line':key]
 tag(q,(item.line?'몸통 정렬':names[item.joint])+(Number.isFinite(value)&&item.joint!==11?' '+Math.round(value)+'°':''),col,i===side?1:-1)
 }
 }
 if(mode==='motion'&&opts.points?.length){
 line(...[opts.points[0],opts.points[1]],white,1.8,true)
 opts.points.forEach(pt=>dot(pt,white))
 }
 if(mode==='motion'&&opts.action){
 const msg=opts.action==='gear'?'기구 중심을 누르세요':opts.points.length?'기준선 끝점을 누르세요':'기준선 시작점을 누르세요'
 ctx.font='bold '+(12*u)+'px sans-serif';ctx.textAlign='center'
 ctx.fillStyle='#111820e0';ctx.fillRect(0,0,c.width,26*u)
 ctx.fillStyle=lime;ctx.fillText(msg,c.width/2,17*u,c.width)
 }
 ctx.restore()
}
