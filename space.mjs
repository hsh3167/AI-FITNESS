// BlazePose GHUM Lite on a square person crop. x right, y down, z away from camera.
const ok2=p=>p?.v>=.26&&Number.isFinite(p.x+p.y)&&p.x>=0&&p.y>=0
const midpoint=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2})
const center=(p,i)=>ok2(p[i])&&ok2(p[i+1])?midpoint(p[i],p[i+1]):ok2(p[i])?p[i]:ok2(p[i+1])?p[i+1]:null
const sigmoid=x=>1/(1+Math.exp(-x))
export function region(p) {
 const h=center(p,23),s=center(p,11)
 if(!h||!s)return null
 const dx=s.x-h.x,dy=s.y-h.y,torso=Math.hypot(dx,dy)
 if(torso<8)return null
 const max=Math.max(torso*1.55,...p.filter(ok2).map(q=>Math.hypot(q.x-h.x,q.y-h.y)))
 if(max>torso*4.5)return null
 return {x:h.x,y:h.y,size:2.42*max,rot:Math.atan2(dx,-dy)}
}
export const joints3=[
 ['어깨',23,11,13],['팔꿈치',11,13,15],['고관절',11,23,25],['무릎',23,25,27]
]
export const usable=p=>!!p&&p.v>=.5&&Number.isFinite(p.x+p.y+p.z)
export function angle3(a,b,c){
 if(![a,b,c].every(usable))return null
 const u=[a.x-b.x,a.y-b.y,a.z-b.z],v=[c.x-b.x,c.y-b.y,c.z-b.z]
 const len=Math.hypot(...u)*Math.hypot(...v)
 if(len<.0001)return null
 return Math.acos(Math.min(1,Math.max(-1,u.reduce((s,x,i)=>s+x*v[i],0)/len)))*180/Math.PI
}
export function angles3(points){
 return joints3.map(([,a,b,c])=>[0,1].map(i=>angle3(points?.[a+i],points?.[b+i],points?.[c+i])))
}
export function infer3(tf,model,rgb,roi){
 // Only the three landmark heads are needed; mask and heatmap stay out of memory.
 const [image,flag,world]=tf.tidy(()=>model.execute(rgb().toFloat().div(255).expandDims(0),
  ['Identity_2','Identity_3','Identity_4']).map(t=>t.dataSync()))
 if(!(flag[0]>=.55))return null
 const cos=Math.cos(roi.rot),sin=Math.sin(roi.rot)
 const pts=Array.from({length:33},(_,i)=>{
  const x=world[3*i],y=world[3*i+1],z=world[3*i+2]
  const v=Math.min(sigmoid(image[5*i+3]),sigmoid(image[5*i+4]))
  return {x:x*cos-y*sin,y:x*sin+y*cos,z,v}
 })
 if(![23,24].every(i=>usable(pts[i]))||![11,12].some(i=>usable(pts[i])))return null
 const root=midpoint(pts[23],pts[24]),z0=(pts[23].z+pts[24].z)/2
 return pts.map(p=>({x:p.x-root.x,y:p.y-root.y,z:p.z-z0,v:p.v}))
}
export function filter3(raw){
 // Three-frame smoothing never bridges a missing joint or missing frame.
 return raw.map((sample,i)=>sample?.map((p,j)=>{
  const prev=raw[i-1]?.[j],next=raw[i+1]?.[j]
  if(![prev,p,next].every(usable))return p
  const q={v:p.v}
  for(const key of ['x','y','z'])q[key]=p[key]*.6+(prev[key]+next[key])*.2
  return q
 })??null)
}
export function project3(p,yaw,pitch){
 const x=p.x*Math.cos(yaw)+p.z*Math.sin(yaw),z=p.z*Math.cos(yaw)-p.x*Math.sin(yaw)
 return {x,y:p.y*Math.cos(pitch)-z*Math.sin(pitch),z:p.y*Math.sin(pitch)+z*Math.cos(pitch)}
}
export function csv3(series,hz){
 const head=['time_s','point_id','x_m_est','y_m_est','z_m_est','visibility','left_shoulder_deg','right_shoulder_deg','left_elbow_deg','right_elbow_deg','left_hip_deg','right_hip_deg','left_knee_deg','right_knee_deg']
 const out=[head.join(',')]
 const fmt=x=>Number.isFinite(x)?x.toFixed(5):''
 series.forEach((pts,i)=>{
  const values=angles3(pts).flat().map(fmt)
  for(let j=0;j<33;j++){
   const q=pts?.[j]
   out.push([fmt(i/hz),j,...(usable(q)?[q.x,q.y,q.z].map(fmt):['','','']),fmt(q?.v),...values].join(','))
  }
 })
 return out.join('\r\n')
}
