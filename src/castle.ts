import * as T from 'three'
import { steps } from './land'
import { outerGrounds } from './outer'
import { Masonry } from './architecture'
import { tau, type Palette, type XZ } from './geometry'

function south(b:Masonry) {
  b.greatHall()
  b.finish('hall')
  b.staircase()
  b.finish('stairs')
  b.box('floor',-31,74,36,72,5,76)
  b.box('green',-31,79,36,43,.23,41)
  b.at(-31,65,0,()=>b.hall(69,16,78,22,14,3,11))
  b.at(-60,36,Math.PI/2,()=>b.hall(68,16,78,28,13,3,10))
  b.at(-31,11,0,()=>b.hall(64,16,78,31,16,4,9))
  b.at(1,42,Math.PI/2,()=>b.hall(54,15,78,22,11,3,7))
  for(const a of [0,Math.PI])b.at(-30,38,a,()=>{
    b.at(0,17.1,0,()=>b.arcade(45,79,6,2,10,.69,3.1))
    b.at(19.3,0,Math.PI/2,()=>b.arcade(34,79,6,2,8,.69,3.1))
  })
  b.tower(-65,72,63,7.1,38,26,5,true)
  b.tower(-65,2,72,7.45,43,31,5,true)
  b.tower(-12,5,97,4.6,25,16,3)
  b.finish('quad')
  b.tower(2,14,72,10.6,48,31,5,true)
  for(let i=0;i<4;i++)b.at(2,14,i*tau/4,()=>b.turret(0,10,114,1.7,7,11))
  b.turret(2,14,146,1.66,10,9)
  b.finish('gryffindor')
  b.between([8,10],[30,-7],w=>{
    b.arcade(w,51,33,4.8,2,1.8,10)
    b.box('stone',0,84,0,w+2,1.74,4.86)
    b.gable(0,85.7,0,w+1,3.8,5.1)
  })
  b.finish('stonebridge')
  // The entrance courtyard sits on a small shelf of rock over the boathouse path.
  b.at(36,72,Math.PI/5.4,()=>{
    b.box('base',0,56,0,32,20,28)
    b.box('floor',0,76,0,33,1.8,29)
    for(const s of [-1,1])b.at(14.5*s,0,Math.PI/2,()=>{
      b.arcade(27,77.8,6.2,3.52,7,.84,3.64)
      b.gable(0,84.35,0,28,2.64,4.13)
    })
    b.at(-2,-12.85,0,()=>b.arcade(27,77.8,6.2,2.6,6,.9,3.64))
    b.tower(14.5,13,63,3.75,25,11,3)
    b.tower(14.5,-13,62,2.9,24,8.6,2)
  })
  b.finish('entrance')
  b.between([39,60],[57,-5],w=>{
    b.arcade(w,3,71,5.6,8,1.89,9.5,'base')
    b.arcade(w,74.4,3.43,5.55,24,.67,1.55)
    for(let j=0;j<=8;j++){
      const x=(j/8-.5)*w
      b.box('base',x,1,0,2.12,56,7.2)
      b.box('trim',x,57,0,2.27,1,7.44)
      b.box('stone',x,58,0,1.52,16,6.45)
      for(const s of [-1,1]){
        b.box('stone',x,78.1,2.62*s,.93,2,.94)
        b.box('lamp',x,80,2.62*s,.36,.64,.39)
      }
    }
    for(const s of [-1,1]){
      b.box('stone',0,78.1,2.59*s,w,1.01,.52)
      b.box('trim',0,79.12,2.59*s,w,.19,.64)
    }
  })
  b.finish('viaduct')
}

function north(b:Masonry) {
  b.box('floor',22,70,-71,134,8.65,140)
  b.box('green',11,78.7,-77,53,.26,53)
  b.at(22,-45,0,()=>b.hall(132,16,78,20,11,2,18))
  b.at(13,-116,0,()=>b.hall(75,18,78,27,13,3,10))
  b.at(-18,-80,Math.PI/2,()=>b.hall(72,15,78,28,13,3,11))
  b.at(41,-80,Math.PI/2,()=>b.hall(72,13,78,21,10,3,12))
  for(let i=0;i<4;i++)b.at(11,-79,i*Math.PI/2,()=>{
    b.at(0,21,0,()=>{b.arcade(43,79,6.6,3,10,1.05,3.6);b.gable(0,85.98,0,45,2.13,3.4)})
    b.box('floor',0,78.94,10.7,2.8,.13,19.8)
  })
  b.round('trim',11,79,-79,4.1,4.36,.94,20)
  b.round('glass',11,79.95,-79,3.97,4,.17,20)
  b.round('gold',11,80,-79,.73,.22,4,10)
  b.finish('transfiguration')

  b.at(55,-79,Math.PI/2,()=>b.hall(80,22,78,30,14,3,10))
  b.at(70,-79,Math.PI/2,()=>b.hall(72,10,78,18,10,2,11))
  b.at(56,-23,Math.PI/2,()=>b.hall(38,17,77,22,10,3,6))
  b.at(55,-16,0,()=>b.hall(58,17,77,21,12,2,9))
  for(const x of [26,84]){
    b.tower(x,-6,62,7.24,42,17.6,4,true)
    b.tower(x,-24,68,4.01,34,16,4)
  }
  b.at(55,-6,0,()=>{
    b.box('stone',0,77,1,15,25,9)
    b.gable(0,102,1,15.6,9,10,'roof','roof',7.66)
    b.window(0,78,5.53,8.8,12,3,0)
    b.window(0,91,5.58,6.4,9.4,2,.95)
    for(const s of [-1,1]){
      b.box('trim',s*6.6,77,5.6,1,25,1.1)
      b.pinnacle(s*6.6,101,5.6,1,8)
    }
  })
  b.finish('library')
  b.squareTower(55,-43,78,20,49,37)
  b.finish('central')
  for(const x of [42,69])b.squareTower(x,-119,78,16,44,30)
  b.at(55,-118,0,()=>b.hall(28,24,78,25,12,2,4))
  b.finish('bell')
  b.astronomy()
  b.finish('astronomy')

  b.box('base',93,63,-81,33,15.3,98)
  b.box('green',93,78.25,-84,33,.62,104)
  b.box('base',57,61,-133,104,17,28)
  b.box('green',57,78,-136,104,.7,24)
  const glasshouse=(length:number)=>{
    b.box('stone',0,78.5,0,length,1.4,8)
    b.box('glass',0,79.9,0,length,3.3,8)
    b.gable(0,83.2,0,length,2.66,8,'glass','glass',2.22)
    for(let j=0;j<=14;j++){
      const x=length*(j/14-.5)
      for(const s of [-1,1]){
        b.box('trim',x,79.4,4*s,.18,4,.18)
        b.beam('trim',[x,83.2,4*s],[x*.857,85.9,0],.18)
      }
    }
    for(const s of [-1,1])b.box('trim',0,83.1,4*s,length+.3,.22,.24)
  }
  for(const x of [86,99])for(const z of [-63,-100])b.at(x,z,Math.PI/2,()=>glasshouse(34))
  for(const x of [31,88])for(const z of [-131,-142])b.at(x,z,0,()=>glasshouse(36))
  b.round('stone',56,72,-147,7.5,7.5,9.4,12)
  b.round('glass',56,81.4,-147,7.4,6.7,4,12)
  b.round('glass',56,85.4,-147,6.7,1.8,4,12)
  b.round('gold',56,89.4,-147,1,.03,3,10)
  b.finish('greenhouses')

  b.at(-68,-106,-.29,()=>b.hall(66,16,78,24,11,3,9))
  b.at(-97,-116,.54,()=>b.hall(50,18,78,22,12,3,7))
  b.tower(-84,-90,73,7.5,34,20,4,true)
  b.tower(-65,-84,73,8.4,37,24,4,true)
  b.tower(-111,-96,71,5.4,31,14,3)
  b.tower(10,-44,90,6,17,18,2,true)
  b.finish('west')
  const corners:XZ[]=[[-118,-102],[-143,-122],[-101,-190],[-39,-207],[6,-159],[9,-121]]
  for(let i=1;i<corners.length;i++){
    const [x,z]=corners[i]
    b.between(corners[i-1],corners[i],len=>{
      b.box('stone',0,63,0,len,22,3.2)
      b.box('trim',0,84.82,0,len,.47,3.7)
      for(let x=-len/2;x<len/2;x+=3)b.box('stone',x,85.28,0,1.5,1.4,3.27)
    })
    b.tower(x,z,68,i===1?6:4,21,i===1?14:7,2)
  }
  b.finish('grounds')
}

function west(b:Masonry) {
  b.at(-94,37,-Math.PI/2,()=>{
    b.hall(35,19,80,46,17,5,6,true)
    b.box('stone',0,82,10,23,47,7)
    b.pyramidal(0,13,128,23,16)
    b.box('base',0,92,13.61,8.2,12,.56)
    b.window(0,94,14,7.3,9,2,.9)
    b.face('clock',[-10,106,14],[10,106,14],[10,126,14],[-10,126,14],1,[0,0,1,1])
    for(let i=0;i<48;i++){
      const a=i*tau/48,c=(i+1)*tau/48
      b.beam('trim',[9.88*Math.sin(a),116+9.88*Math.cos(a),13.85],[9.88*Math.sin(c),116+9.88*Math.cos(c),13.85],.58)
    }
    for(const s of [-1,1]) {
      b.box('stone',10.7*s,82,13.55,1.71,46,1.5)
      b.pinnacle(10.7*s,127,13.55,1.12,9)
      b.box('trim',10.7*s,105.2,13.53,2.14,.76,2.1)
      b.window(7.54*s,93,13.61,2.58,9.62,1,.91)
    }
    b.box('trim',0,127.35,13.53,23.9,.57,1.6)
    b.window(0,82.55,13.82,5.92,8.9,3,0)
    b.pinnacle(0,141,13,1.48,14)
    for(const x of [-15.8,15.8]) b.turret(x,8.6,99,2.9,29,17)
  })
  b.between([-86,37],[-61,37],w=>{
    b.arcade(w,72,32,8,1,3,10)
    b.hall(w,8,104,8,5,1,7,false)
  })
  b.box('floor',-121,73,37,36,9.34,37)
  for(let i=-1;i<=1;i++)b.at(-121,37,i*Math.PI/2-Math.PI/2,()=>{
    b.at(0,16.5,0,()=>{
      b.arcade(34,82.34,7,3,8,.97,4)
      b.gable(0,89.7,0,35,2.3,4.4)
    })
  })
  for(const z of [20,54])b.tower(-138,z,72,3.2,19,9.6,2)
  b.round('trim',-120,82.33,37,4,4.4,1.1,8)
  b.round('glass',-120,83.45,37,3.87,3.89,.1,8)
  for(let j=0;j<4;j++)b.at(-120,37,j*Math.PI/2,()=>b.turret(0,2.18,83.6,.71,1.9,2.49))
  b.finish('clock')
  const h=(x:number)=>83-.048*(-x-137)+Math.sin((x+137)*.17)*.92
  for(let i=0;i<24;i++){
    const x=-137-3.5*i, x2=x-3.5, y=h(x),y2=h(x2)
    for(const s of [-1,1]) {
      const z=37+s*2.48
      b.beam('wood',[x,y-.45,z],[x2,y2-.45,z],.74)
      b.beam('wood',[x,y-.4,z],[x,y+4.7,z],.31)
      b.beam('wood',[x,y+1.2,z],[x2,y2+1.2,z],.32)
      b.beam('wood',[x,y,z],[x2,y2+3.89,z],.21)
      b.beam('wood',[x,y+4.55,z],[x2,y2+4.55,z],.35)
      const brace=Math.abs((i%12)-6)*3.3
      b.beam('wood',[x,y,z],[x,y-brace,z],.26)
      b.beam('wood',[x,y-brace,z],[x2,y2-Math.abs(((i+1)%12)-6)*3.3,z],.27)
      b.beam('wood',[x,y-brace,z],[x2,y2,z],.21)
      b.face('roof',[x,y+6.2,37],[x2,y2+6.2,37],[x2,y2+4.36,37+s*3],[x,y+4.36,37+s*3])
    }
    b.face('wood',[x,y,34.42],[x2,y2,34.42],[x2,y2,39.58],[x,y,39.58])
  }
  b.finish('woodbridge')
}

function boats(b:Masonry) {
  // The turns on the cliff are separate stair flights with level landings.
  const route=steps
  for(let i=1;i<route.length;i++){
    const [ax,ay,az]=route[i-1], [x,y,z]=route[i]
    b.between([ax,az],[x,z],w=>{
      const n=Math.ceil((ay-y)/.38)
      for(let j=0;j<n;j++)b.box('trim',w*((j+.5)/n-.5),ay-(ay-y)*j/n-.55,0,w/n+.03,.55,4.6,.82)
      for(const s of [-1,1]){
        const d=2.3*s
        b.beam('trim',[-w/2,ay+1.24,d],[w/2,y+1.24,d],.64)
        b.beam('base',[-w/2,ay-.27,d],[w/2,y-.27,d],1.4)
        const a=-w/2,q=w/2
        b.face('stone',[a,-1,d],[q,-1,d],[q,y+1.2,d],[a,ay+1.2,d])
        b.face('stone',[q,-1,d],[a,-1,d],[a,ay+1.2,d],[q,y+1.2,d])
      }
    })
    b.round('base',x,-1,z,3.73,3.1,y+1,9)
    b.round('trim',x,y-.12,z,3.19,3.2,.29,9)
    if(i%2===0)b.round('lamp',x,y+1.55,z+2,.36,.36,.74,6)
  }
  b.at(155,100,-.16,()=>{
    b.box('base',0,-2,0,24,3.93,25)
    for(const s of [-1,1]){
      b.box('stone',0,1.9,9.5*s,22,9,1.56)
      b.at(0,0,s===1?0:Math.PI,()=>{for(let i=-2;i<=2;i++)b.window(i*4,4,10.32,1.77,5.4,1,.88)})
      b.at(10.5*s,0,Math.PI/2,()=>b.arcade(18,1.97,9,1.52,2,1.78,5.96))
      b.box('wood',21,.88,s*8,21,.52,2)
      for(let j=0;j<5;j++)b.box('wood',13+j*4,-.5,s*8,.51,2.9,.53)
    }
    b.gable(0,11,0,24,9.4,22)
    b.turret(4,0,17,2.53,6.6,11)
    b.box('wood',14,1,0,6,.66,20)
  })
  b.finish('boathouse')
  for(const [x,z,a] of [[174,124,-.9],[202,113,.22],[193,147,-.59],[117,168,1],[98,197,-.8],[122,219,-1.2]])b.at(x,z,a,()=>{
    b.box('wood',0,.19,0,5.5,.54,2.16)
    for(const s of [-1,1]){
      b.beam('wood',[-2.7,.84,s*1.03],[2.7,.84,s*1.03],.47)
      for(const k of [-1,1])b.beam('wood',[k*2.7,.84,s*1.03],[k*4.5,1.25,0],.43)
    }
    b.box('iron',2.4,.31,0,.13,2.24,.13)
    b.box('lamp',2.4,2,0,.58,.68,.58)
    b.pyramidal(2.4,0,2.7,.8,.41,'iron')
  })
  b.finish('lake')
}
export function castle(palette:Palette) {
  const root=new T.Group()
  const b=new Masonry(root,palette)
  south(b)
  north(b)
  west(b)
  boats(b)
  outerGrounds(b)
  return root
}
