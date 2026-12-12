import type { Masonry } from './architecture'
import {cos,sin,tau,random,type Surface,type XZ,type Point} from './geometry'
import {height,field} from './land'

function quidditch(b:Masonry) {
  b.at(field[0],field[1],0,()=>{
    const teams:Surface[]=['scarlet','ochre','azure','emerald']
    const y=92.26
    function ring(w:number,d:number,top:number,color:Surface,thickness:number) {
      for(let i=0;i<84;i++){
        const p=(k:number):Point=>[w*sin(tau*k/84),top,d*cos(tau*k/84)]
        b.beam(color,p(i),p(i+1),thickness)
      }
    }
    ring(38,80,y,'flags',.56)
    ring(10,10,y,'flags',.53)
    b.box('flags',0,y,0,76,.15,.42)
    for(const s of [-1,1]){
      b.box('flags',0,y,s*56,54,.15,.42)
      for(const k of [-1,0,1]) {
        const x=k*8,z=s*64,h=y+(k===0?19:k===1?13:15)
        b.round('gold',x,y,z,.34,.19,h-y,8)
        for(let j=0;j<22;j++){
          const p=(j:number):Point=>[x+2.36*sin(tau*j/22),h+2.36-2.36*cos(tau*j/22),z]
          b.beam('gold',p(j),p(j+1),.29)
        }
      }
    }
    for(let j=0;j<56;j++){
      const p=(i:number):XZ=>[sin(tau*i/56)*48,cos(tau*i/56)*89]
      b.between(p(j),p(j+1),w=>{
        for(let k=0;k<4;k++)b.box('wood',0,91,k*1.26,w+.47,3.4+k*1.72,1.63,.76+k*.13)
        b.box(teams[(j/14)|0],0,94,4.98,w+.48,7.6,.75)
        b.box('flags',0,100,5.39,w+.48,.68,.35)
      })
    }
    for(let i=0;i<16;i++){
      const a=tau*(i+.5)/16
      b.at(53*sin(a),94*cos(a),Math.atan2(94*sin(a),53*cos(a)),()=>{
        const m=teams[i%4],t=120+(i%2)*3
        b.box(m,0,92,0,10,t-92,10)
        for(let j=0;j<4;j++)b.at(0,0,j*Math.PI/2,()=>{
          for(let k=0;k<9;k++)for(let l=0;l<4;l++)if((l+k)%2===0)b.box('flags',(l-1.5)*2.5,95+k*2.6,5,2.51,2.62,.08)
          b.box('wood',4.7,t,4.7,.44,5,.44)
          b.box('gold',0,t,5,10.7,.46,.42)
          b.box('wood',0,t+1.63,5,10.4,.39,.4)
        })
        b.pyramidal(0,0,t+4.85,11.7,10,m)
        b.round('gold',0,t+14,0,.17,.12,6,6)
        b.face(m,[0,t+16.7,0],[7,t+18,1],[0,t+19.5,0])
        b.face(m,[0,t+19.5,0],[7,t+18,1],[0,t+16.7,0])
      })
    }
  })
  b.finish('pitch')
}
function groundskeeper(b:Masonry) {
  const y=72.5,rnd=random(906)
  b.at(-260,82,.89,()=>{
    for(const [x,z,r,h] of [[-4,0,6.4,6],[4.5,-1.6,4.7,5]]){
      b.round('stone',x,y-2,z,r,r,h+2,8,1,-tau/16)
      b.round('roof',x,y+h,z,r+.65,r*.34,h*.88,8,1,-tau/16)
      b.round('roof',x,y+h*1.88,z,r*.34,0,h*.49,8,1,-tau/16)
      for(let i=1;i<8;i++)b.at(x,z,i*tau/8,()=>b.window(0,y+1,r*.926,r*.35,2.65,1,1))
    }
    b.box('wood',-4,y,5.94,2.6,3.95,.38)
    b.gable(-4,y+3.95,6,4.2,1.7,3.24,'roof','wood',2.08)
    b.box('lamp',-2.17,y+2.49,6,.52,.89,.52)
    b.box('stone',-2,y+7,1,1.39,8.2,1.62)
    b.box('trim',-2,y+15.2,1,1.63,.57,1.86)
    b.box('wood',4.5,y,2.72,2.45,3.42,.49)
    for(let j=0;j<24;j++) {
      const x=rnd()*9+1,z=5+rnd()*5,r=.32+rnd()*.59
      b.round('pumpkin',x,y,z,r*.69,r,r*.75,10)
      b.round('pumpkin',x,y+r*.75,z,r,r*.6,r*.57,10)
      b.round('green',x,y+r*1.31,z,.12,.09,.25,5)
    }
    for(let i=0;i<8;i++)b.box('wood',i*2-2,y,11,.26,1.92,.3)
    for(const h of [.55,1.35])b.box('wood',5,y+h,11,14.8,.25,.17)
  })
  b.finish('hut')
  b.tower(-249,187,116,9.8,38,19,5,true)
  for(const j of [0,1,2,3])b.at(-249,187,j*tau/4,()=>{
    b.turret(0,9.6,138,2.16,10.8,9.77)
    b.box('wood',0,143,10,7.1,.63,4.25)
  })
  b.finish('owlery')
  for(let i=0;i<9;i++){
    const a=tau*i/10+.12
    const x=-229+9*cos(a),z=37+8*sin(a)
    b.round('base',x,height(x,z)-1,z,1.3,.83,4+rnd()*2.3,6)
  }
  b.finish('circle')
  const path=(nodes:XZ[],w:number)=>{
    for(let i=1;i<nodes.length;i++){
      const [x,z]=nodes[i-1],dx=nodes[i][0]-x,dz=nodes[i][1]-z,len=Math.hypot(dx,dz)
      const pos=(a:number,side:number):Point=>{
        const u=x+dx*a+dz/len*w*side,v=z+dz*a-dx/len*w*side
        return [u,height(u,v)+.29,v]
      }
      const n=Math.ceil(len/1.52)
      for(let j=0;j<n;j++)b.face('trim',pos(j/n,-1),pos((j+1)/n,-1),pos((j+1)/n,1),pos(j/n,1),.56)
    }
  }
  path([[-220,37],[-231,37],[-249,54],[-250,75],[-257,88]],1.56)
  path([[-231,37],[-257,16],[-272,-17],[-309,-41]],1.84)
  b.finish('grounds')
}
export function outerGrounds(b:Masonry) {
  quidditch(b)
  groundskeeper(b)
}
