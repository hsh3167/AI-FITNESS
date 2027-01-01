import {project3,joints3,usable} from './space.mjs'
const lime='#c0fa53',blue='#53d1ff',ice='#dce9fa'
const mid=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2,z:(a.z+b.z)/2,v:Math.min(a.v,b.v)})
export function drawRig(canvas,pts,yaw,pitch,zoom,selected,gear){
 const w=canvas.width,h=canvas.height,ctx=canvas.getContext('2d')
 const bg=ctx.createRadialGradient(w/2,h*.45,0,w/2,h*.5,w*.7)
 bg.addColorStop(0,'#1e2b38');bg.addColorStop(1,'#080d13')
 ctx.fillStyle=bg;ctx.fillRect(0,0,w,h)
 if(!pts){
  ctx.fillStyle=ice;ctx.textAlign='center';ctx.font='bold '+Math.min(w/23,h/14)+'px sans-serif'
  ctx.fillText('이 시점은 골격 추적이 어렵습니다',w/2,h/2);return
 }
 const rotated=pts.map(q=>({...project3(q,yaw,pitch),v:q.v}))
 const main=rotated.filter(usable)
 const radius=Math.max(.72,...main.map(p=>Math.hypot(p.x,p.y)))
 const mx=Math.max(.57,...main.map(p=>Math.abs(p.x))),my=Math.max(.57,...main.map(p=>Math.abs(p.y)))
 const scale=Math.min(Math.min(w,h)*.465/Math.max(.84,radius), w*.44/mx, h*.44/my)*zoom
 const screen=p=>({x:w/2+p.x*scale,y:h/2+p.y*scale,z:p.z,v:p.v})
 const proj=q=>screen(project3(q,yaw,pitch))
 const drawLine=(a,b,color,thickness)=>{
  ctx.lineWidth=thickness;ctx.strokeStyle=color;ctx.beginPath()
  ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()
 }
 ctx.save();ctx.lineCap='round';ctx.lineJoin='round'
 // A hip-centred reference plane, not a measured ground surface.
 if(Math.abs(Math.sin(pitch))>.05)for(let i=-8;i<=8;i++){
  const n=i*.15,col=i===0?'#5b7d924f':'#6797b322'
  drawLine(proj({x:n,y:0,z:-1.2}),proj({x:n,y:0,z:1.2}),col,Math.max(1,w/740))
  drawLine(proj({x:-1.2,y:0,z:n}),proj({x:1.2,y:0,z:n}),col,Math.max(1,w/740))
 }
 const p=rotated.map(screen)
 const queue=[]
 function sphere(q,color,r,ring=false){
  queue.push([q.z-(ring ? .24 : .135),()=>{
   const size=r*scale
   if(ring){ctx.beginPath();ctx.arc(q.x,q.y,size*1.75,0,Math.PI*2)
    ctx.strokeStyle=color;ctx.lineWidth=scale*.009;ctx.stroke()}
   const gradient=ctx.createRadialGradient(q.x-size*.28,q.y-size*.4,0,q.x,q.y,size)
   gradient.addColorStop(0,'#ffffff');gradient.addColorStop(.46,color);gradient.addColorStop(1,'#354555')
   ctx.beginPath();ctx.arc(q.x,q.y,size,0,Math.PI*2)
   ctx.fillStyle=gradient;ctx.fill();ctx.strokeStyle='#081018b0';ctx.lineWidth=scale*.006;ctx.stroke()
  }])
 }
 function bone(a,b,col,r){
  if(!a||!b||a.v<.22||b.v<.22)return
  const muted=Math.min(a.v,b.v)<.5
  queue.push([(a.z+b.z)/2,()=>{
   if(muted){ctx.setLineDash([scale*.03,scale*.035]);drawLine(a,b,'#b1c0d084',scale*.018);ctx.setLineDash([]);return}
   const dx=b.x-a.x,dy=b.y-a.y,dist=Math.hypot(dx,dy)
   if(dist<1)return
   const u=-dy/dist*r*scale,v=dx/dist*r*scale
   const grad=ctx.createLinearGradient(a.x-u,a.y-v,a.x+u,a.y+v)
   grad.addColorStop(0,'#293844');grad.addColorStop(.35,col);grad.addColorStop(.6,col);grad.addColorStop(1,'#263648')
   drawLine(a,b,'#060d14',2*r*scale+scale*.01);drawLine(a,b,grad,2*r*scale)
  }])
 }
 const neck=mid(p[11],p[12]),hip=mid(p[23],p[24]),head=mid(p[7],p[8])
 if([11,12,23,24].every(i=>usable(p[i]))){
  queue.push([(neck.z+hip.z)*.5+.025,()=>{
   ctx.beginPath();ctx.moveTo(p[11].x,p[11].y)
   for(const i of [12,24,23])ctx.lineTo(p[i].x,p[i].y)
   ctx.closePath();ctx.fillStyle='#90b2cd26';ctx.fill()
  }])
 }
 bone(neck,hip,ice,.025);bone(p[11],p[12],ice,.021);bone(p[23],p[24],ice,.024)
 if(usable(head)){
  bone(neck,head,ice,.022);sphere(head,'#abbfce',.094)
  if(usable(p[0])&&p[0].z<head.z+.04){
   // A short marker on the face shows direction. Raw nose coordinates stay in the CSV.
   const dx=p[0].x-head.x,dy=p[0].y-head.y
   const factor=Math.min(.8,scale*.084/Math.max(1,Math.hypot(dx,dy)))
   sphere({x:head.x+dx*factor,y:head.y+dy*factor,z:head.z-.055},'#e7efff',.02)
  }
 }
 for(let i=0;i<2;i++){
  const col=i===0?lime:blue
  for(const [a,b,r] of [[11,23,.011],[11,13,.031],[13,15,.024],[15,19,.016],[15,17,.012],[17,19,.009],[23,25,.043],[25,27,.031],[27,29,.014],[29,31,.018],[27,31,.012]])bone(p[a+i],p[b+i],col,r)
  for(const j of [11,13,15,23,25,27]){
   const point=p[j+i]
   if(usable(point))sphere(point,col,(j===23||j===25) ? .05 : .039,joints3[selected][2]===j)
  }
 }
 queue.sort(([a],[b])=>b-a).forEach(([,fn])=>fn())
 if(gear&&usable(p[15+gear.side])){
  const q=p[15+gear.side]
  ctx.beginPath();ctx.arc(q.x,q.y,.077*scale,0,7)
  ctx.lineWidth=.015*scale;ctx.strokeStyle='#ffbe43';ctx.stroke()
 }
 ctx.restore()
}
