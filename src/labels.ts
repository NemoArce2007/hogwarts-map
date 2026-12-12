import * as T from 'three'
import { icon } from './interface'
import { places, symbols, type Place, type PlaceID } from './places'
import { rad } from './geometry'

type Bounds={x:number,y:number,w:number,h:number}
const special:Partial<Record<PlaceID,[number,number]>>={
  hall:[-100,-43],stairs:[-109,-37],astronomy:[46,-62],boathouse:[92,-22],viaduct:[64,57],
  greenhouses:[105,-52],owlery:[0,-54],pitch:[-27,-56],clock:[-82,-43],central:[62,-52],
  lake:[-66,-33]
}
export function labels(camera:T.PerspectiveCamera,onSelect:(p:Place)=>void){
  const container=document.querySelector<HTMLElement>('.labels')!
  const items=places.map(p=>{
    const wrap=document.createElement('div')
    wrap.className='spot'
    wrap.hidden=true
    const button=document.createElement('button')
    button.innerHTML=icon(symbols[p.id],16)+'<span>'+p.title+'</span>'
    button.onclick=()=>onSelect(p)
    wrap.innerHTML='<i></i><b></b>'
    wrap.append(button)
    container.append(wrap)
    return {p,anchor:new T.Vector3(...p.pin),wrap,line:wrap.querySelector('i')!,btn:button}
  })
  const pos=new T.Vector3(),direction=new T.Vector3()
  const front= new Set(['hall','stairs','astronomy','boathouse','viaduct','greenhouses','owlery'])
  const side= new Set(['hall','clock','woodbridge','pitch','owlery','hut','stairs','astronomy','lake'])
  const back= new Set(['pitch','bell','central','astronomy','west','greenhouses','clock','hut','forest','grounds'])
  return function update(top:boolean,az:number,d:number,current?:Place){
    const w=innerWidth,h=innerHeight,mobile=w<760,limit=mobile?(top?8:4):(top?16:7)
    const occupied:Bounds[]=[]
    const hit=(a:Bounds,b:Bounds)=>Math.abs(a.x-b.x)*2<a.w+b.w+(mobile?10:26)&&Math.abs(a.y-b.y)*2<a.h+b.h+24
    camera.getWorldDirection(direction)
    const overview=d>385&&!top&&direction.y>-.48
    const allowed=az>5*rad&&az<110*rad?front:Math.abs(az)>115*rad?back:side
    const list=items.map(o=>{
      const {p,anchor}=o
      pos.copy(anchor).project(camera)
      const x=(pos.x+1)*w/2,y=(1-pos.y)*h/2
      const dz=anchor.distanceTo(camera.position)
      const rank=p.rank+(d<360?dz*.09:0)+(mobile&&p.id==='stairs'?7:0)
      return {o,x,y,z:pos.z,dz,rank}
    }).sort((a,b)=>a.rank-b.rank)
    for(const {o,x,y,z,dz} of list) {
      const {wrap,line,btn,p}=o
      let rect:Bounds|undefined
      if(!current&&occupied.length<limit&&z>0&&z<1&&x>12&&x<w-15&&y>(mobile?64:69)&&y<h-28
        &&(!overview||allowed.has(p.id))&&(d>355||dz<d*1.37+8)&&(p.id!=='study'||d<160)) {
        const width=(mobile?39:47)+p.title.length*(mobile?12.5:14.8)
        const side=x>w/2?1:-1
        const offsets=top?[[0,-34],[side*67,-14],[-side*65,23],[0,35]]:
          [special[p.id]??[0,-53],[0,-46],[side*(width*.5+26),-29],[-side*(width*.5+22),-34],[0,43]]
        for(const [dx,dy] of offsets){
          const r={x:x+dx*(mobile?.58:1),y:y+dy*(mobile?.8:1),w:width,h:mobile?26:31}
          if(r.x<width/2+14||r.y<(mobile?88:114)||r.x>w-width/2-15||r.y>h-(mobile?89:100)||
            (r.x+width/2>w-(mobile?65:96)&&r.y>h-365)||occupied.some(b=>hit(b,r)))continue
          rect=r;break
        }
      }
      wrap.hidden=!rect
      if(!rect)continue
      occupied.push(rect)
      wrap.style.transform='translate3d('+Math.round(x)+'px,'+Math.round(y)+'px,0)'
      const dx=rect.x-x,dy=rect.y-y
      line.style.width=Math.hypot(dx,dy)+'px'
      line.style.transform='rotate('+Math.atan2(dy,dx)+'rad)'
      btn.style.transform='translate('+dx+'px,'+dy+'px) translate(-50%,-50%)'
    }
  }
}
