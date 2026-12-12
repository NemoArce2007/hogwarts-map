import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { byId, panorama, overhead, type View, type Place } from './places'
import { clamp, rad, smooth } from './geometry'
import { height } from './land'
import { roofHeight } from './collision'
import type { createRenderer } from './render'

type Engine=Awaited<ReturnType<typeof createRenderer>>
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const wrap=(a:number)=>Math.atan2(Math.sin(a),Math.cos(a))
export function navigation(engine:Engine,onPick:(p?:Place)=>void,onFrame:(top:boolean,angle:number,distance:number)=>void){
  const {canvas,camera,locations}=engine
  const controls=new OrbitControls(camera,canvas)
  const roof=roofHeight(locations)
  controls.enableDamping=false
  controls.minDistance=29
  controls.minPolarAngle=.0007
  controls.maxPolarAngle=Math.PI*.5-.009
  controls.rotateSpeed=.65
  controls.zoomSpeed=1.14
  controls.panSpeed=.88
  controls.screenSpacePanning=false
  let dirty=true,lastDraw=0
  let flight: {from:View,to:View,start:number,duration:number,rise:number}|undefined
  let mode:'home'|'above'|'place'|'free'='home'
  let site:Place|undefined
  let previousPointer:{x:number,y:number,id:number}|undefined
  const mouse=new T.Vector2(), ray=new T.Raycaster()

  function view():View{
    return [controls.getAzimuthalAngle()/rad,90-controls.getPolarAngle()/rad,controls.getDistance(),...controls.target.toArray()]
  }
  function set(v:View){
    const [a,e,d,x,y,z]=v
    controls.target.set(x,y,z)
    camera.position.setFromSphericalCoords(d,(90-e)*rad,a*rad).add(controls.target)
    controls.update()
    dirty=true
  }
  function fly(to:View,ms=1300){
    const from=view()
    const len=Math.hypot(from[3]-to[3],from[5]-to[5])
    to=[...to]
    to[0]=from[0]+wrap((to[0]-from[0])*rad)/rad
    const rise=len>70?Math.min(180,len*.49):0
    if(reduced.matches||!ms){flight=undefined;set(to);return}
    flight={from,to,start:performance.now(),duration:ms,rise}
  }
  function move(step:number){
    if(!flight)return
    const {from,to,start,duration,rise}=flight
    const t=smooth(0,1,(step-start)/duration),s=Math.sin(t*Math.PI)
    const v=from.map((value,i)=>value+(to[i]-value)*t) as View
    v[2]+=s*rise*.68
    v[4]+=s*rise*.65
    v[1]=Math.min(v[1]+s*rise*.061,89.95)
    set(v)
    if(t>=1)flight=undefined
  }
  function preset(ms:number) {
    const a=camera.aspect
    const frameScale=Math.tan(17*rad)/Math.tan(camera.fov*.5*rad)
    if(mode==='home'){
      const v:View=[...panorama]
      // A higher, more oblique angle keeps both wings in view in portrait orientation.
      if(a<1.15){
        v[0]=53;v[1]=6;v[2]=Math.max(638,464/a);v[3]=19;v[4]=82;v[5]=6
      }else v[2]=Math.max(v[2],752/a)
      v[2]*=frameScale
      fly(v,ms)
    }else if(mode==='above'){
      const v:View=[...overhead]
      v[2]=Math.max(v[2],1104/a)
      v[2]*=frameScale
      fly(v,ms)
    }else if(mode==='place'&&site){
      const v:View=[...site.view]
      if(a<1.1){
        v[2]*=Math.min(2.16,1.19/a)
        v[4]=Math.max(11,v[4]-v[2]*.076)
        v[1]=Math.max(8,v[1])
      }
      v[2]*=frameScale
      fly(v,ms)
    }
  }
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight
    camera.fov=34+10*(1-smooth(.45,.98,w/h))
    engine.resize(w,h)
    controls.maxDistance=Math.max(1210,1150/camera.aspect)
    preset(0)
    dirty=true
  }
  function free(){mode='free';flight=undefined}
  controls.addEventListener('start',()=>{free()})
  controls.addEventListener('end',()=>{dirty=true})
  controls.addEventListener('change',()=>{dirty=true})
  const down=new Set<number>()
  canvas.addEventListener('pointerdown',e=>{
    down.add(e.pointerId)
    previousPointer=e.button===0&&down.size===1?{x:e.clientX,y:e.clientY,id:e.pointerId}:undefined
  })
  canvas.addEventListener('pointermove',e=>{
    if(previousPointer&&Math.hypot(previousPointer.x-e.clientX,previousPointer.y-e.clientY)>6)previousPointer=undefined
  })
  canvas.addEventListener('pointercancel',e=>{down.delete(e.pointerId);previousPointer=undefined})
  canvas.addEventListener('pointerup',e=>{
    down.delete(e.pointerId)
    if(previousPointer?.id!==e.pointerId)return
    previousPointer=undefined
    mouse.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2)
    ray.setFromCamera(mouse,camera)
    const pick=ray.intersectObject(locations)[0]
    const ground=ray.intersectObject(engine.terrain.children[0],false)[0]
    const water=ray.ray.direction.y<0?-camera.position.y/ray.ray.direction.y:Infinity
    if(pick&&(!ground||ground.distance>=pick.distance-1.8)&&pick.distance<water+1){
      const hit=pick.object.name
      onPick(byId.get(hit==='stairs'&&pick.point.y>164?'study':hit))
      return
    }
    if(ground&&ground.distance<water){
      const {x,z}=ground.point
      if(((x+310)/46)**2+((z+140)/91)**2<1)return onPick(byId.get('pitch'))
      if(x< -344&&x> -582&&z> -55&&z<216)return onPick(byId.get('forest'))
      if(x<0&&x> -140&&z< -130&&z> -195)return onPick(byId.get('grounds'))
    }else if(water<1350){
      const hit=ray.ray.at(water,new T.Vector3())
      if(hit.x>85&&hit.z>112&&hit.z<403&&hit.x<425)return onPick(byId.get('lake'))
    }
    onPick()
  })
  function tick(time:number) {
    requestAnimationFrame(tick)
    if(document.hidden)return
    move(time)
    if(!dirty&&(reduced.matches||time-lastDraw<115))return
    controls.target.x=clamp(controls.target.x,-482,268)
    controls.target.z=clamp(controls.target.z,-322,336)
    const p=camera.position
    const y=Math.max(height(p.x,p.z),roof(p.x,p.z))+6.2
    if(p.y<y&&Math.hypot(p.x,p.z)<1060)p.y=y
    controls.update()
    const elevation=90-controls.getPolarAngle()/rad
    engine.draw(time*.001,controls.getDistance())
    if(dirty)onFrame(elevation>78,controls.getAzimuthalAngle(),controls.getDistance())
    dirty=false
    lastDraw=time
  }
  window.addEventListener('resize',resize)
  resize()
  requestAnimationFrame(tick)
  return {
    update(){dirty=true},
    select(p:Place,immediate=false){mode='place';site=p;preset(immediate?0:1350)},
    clear(){if(mode==='place')mode='free';site=undefined},
    reset(){mode='home';site=undefined;preset(1250)},
    top(){mode='above';site=undefined;preset(1250)},
    north(){free();const next=view();next[0]=0;fly(next,750)},
    zoom(factor:number){
      free()
      const next=view()
      next[2]=clamp(next[2]*factor,controls.minDistance,controls.maxDistance)
      fly(next,300)
    },
    nudge(a:number,e:number) {
      free()
      const next=view()
      next[0]+=a;next[1]=clamp(next[1]+e,1,89.93)
      fly(next,220)
    }
  }
}
