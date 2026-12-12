import {Builder,tau,max,min,type Point,type Surface} from './geometry'

export class Masonry extends Builder {
  pinnacle(x:number,y:number,z:number,r:number,h:number) {
    this.round('stone',x,y,z,r,r,h*.33,6)
    this.round('trim',x,y+h*.31,z,r,r*1.3,h*.05,6)
    this.round('roof',x,y+h*.36,z,r*1.26,0,h*.64,6)
  }
  turret(x:number,z:number,y:number,r:number,h:number,cap:number) {
    const n=r>2?12:8
    this.round('trim',x,y-r*1.9,z,r*.23,r,r*2,n)
    this.round('stone',x,y,z,r,r,h,n)
    this.round('trim',x,y+h-.6,z,r,r+.27,.68,n)
    this.round('roof',x,y+h,z,r+.32,0,cap,n)
    for(let i=0;i<6;i++)this.at(x,z,tau*i/6,()=>{
      this.window(0,y+h*.38,r+.015,r*.56,min(r*1.6,h*.56),0,.47)
    })
  }
  drumWindows(x:number,z:number,r:number,y:number,n:number,w:number,h:number,col=0,chance=.55,phase=0) {
    for(let i=0;i<n;i++)this.at(x,z,tau*i/n+phase,()=>{
      this.window(0,y,r+.04,w,h,col,chance)
    })
  }
  tower(x:number,z:number,y:number,r:number,h:number,spire:number,count=4,corbels=false) {
    const n=r<6?16:24,t=y+h
    this.round('base',x,y-11,z,r*1.15,r,13,n)
    this.round('stone',x,y,z,r,r,h,n)
    this.round('trim',x,y+1,z,r+.5,r+.25,.74,n)
    this.round('trim',x,t-2,z,r,r+.56,.68,n)
    if(corbels) {
      this.round('base',x,t-8,z,r,r+.95,2,n)
      this.round('stone',x,t-6,z,r+.82,r+.82,6,n)
      this.round('trim',x,t-6.5,z,r+1.05,r+1.05,.55,n)
      for(let i=0;i<n*1.5;i++)this.at(x,z,tau*i/(n*1.5),()=>this.box('trim',0,t-9,r+.4,.74,2.6,1.18,.72))
      this.drumWindows(x,z,r+.86,t-5.6,n/2,1.15,3.6,0,.69)
    }
    const levels=max(1,count)
    for(let i=0;i<count;i++){
      const f=(h-(corbels?10:3))/levels, b=y+i*f
      this.drumWindows(x,z,r,b+f*.23,n/2,min(2,r*.24),min(f*.62,4.8),i===count-1?1:0,.56,i%2*tau/n)
      if(i===count-1||i===1)this.round('trim',x,b,z,r+.24,r+.24,.32,n,.8)
    }
    const e=r+(corbels?1.6:.82)
    this.round('trim',x,t-.98,z,e-.82,e,.98,n)
    this.round('roof',x,t,z,e,e*.86,spire*.11,n)
    this.round('roof',x,t+spire*.11,z,e*.865,0,spire*.89,n)
    this.round('gold',x,t+spire-.6,z,.24,.045,2.65,6)
    if(spire>16){
      for(let i=0;i<8;i++)this.at(x,z,tau*i/8,()=>{
        this.dormer(0,t+spire*.11,e*.82,min(1.48,r/4),2.65)
      })
    }
  }
  dormer(x:number,y:number,z:number,w:number,h:number) {
    this.box('wood',x,y,z-.69,w,h*.64,1.52)
    this.gable(x,y+h*.64,z-.7,w+.25,h*.4,1.65,'roof','roof',w*.45)
    this.window(x,y+.08,z+.083,w*.74,h*.63,0,.53)
  }
  // Tower on the Great Hall promontory, with the three corbelled turrets of the headmaster's study.
  staircase() {
    const x=4,z=71
    this.at(x,z,0,()=>{
      this.round('base',0,35,0,20,16,42,48)
      this.round('stone',0,76,0,16,16,51,48)
      this.round('trim',0,95,0,16.35,16.35,.52,48)
      this.round('trim',0,124.5,0,16,18,3.5,48)
      this.round('stone',0,128,0,18,18,13.1,48)
      for(let i=0;i<64;i++)this.at(0,0,i*tau/64,()=>{
        this.box('base',0,124.3,16.69,.83,3.8,2.54)
        this.box('trim',0,126.7,17.35,.98,1.08,1.85)
      })
      for(let i=0;i<5;i++)this.drumWindows(0,0,16,87+7*i,16,1.18,3,0,.53,i*.08)
      this.drumWindows(0,0,18,130,24,1.65,5.4,1,.84)
      this.round('trim',0,128,0,18.15,18.27,.49,48)
      this.round('trim',0,139.8,0,18.12,19.52,1.45,48)
      // The silhouette flares slightly at the eaves.
      for(const [lo,r,hi,r2] of [[141,19.9,146,17.6],[146,17.6,183,6.9],[183,6.9,203,1.18],[203,1.18,210,0]])this.round('roof',0,lo,0,r,r2,hi-lo,48)
      this.round('gold',0,202.7,0,1.38,1.36,.65,24)
      this.round('gold',0,209,0,.25,.07,4.7,8)
      this.round('gold',0,211,0,.75,.54,1.1,10)
      for(let i=0;i<12;i++)this.at(0,0,i*tau/12,()=>{
        for(let j=0;j<8;j++){
          const y=146+j*5.16
          this.dormer(0,y,17.7-j*1.5,1.42-j*.049,2.21)
        }
      })
      this.at(0,0,.99,()=>{
        this.round('stone',0,146,13,3.85,3.75,28,14)
        this.round('trim',0,171,13,3.84,4.45,1.15,14)
        for(const [x,z,y,h] of [[-3.2,14.2,168,12],[.2,16.4,170,15],[3.38,13.8,165,12]])this.turret(x,z,y,2.34,h,10.3)
      })
    })
  }
  hall(w:number,d:number,y:number,h:number,roof:number,floors:number,bays:number,buttress=true,hip=0) {
    const t=y+h
    this.box('base',0,y-10,0,w+.6,11,d+.6)
    this.box('stone',0,y,0,w,h,d)
    this.box('trim',0,y+.25,0,w+.74,.8,d+.74)
    this.box('base',0,t-1.15,0,w+.64,.86,d+.64)
    this.box('trim',0,t-.45,0,w+1.1,.54,d+1.1)
    if(roof>0)this.gable(0,t,0,w+1.5,roof,d+1.78,'roof',hip?'roof':'stone',hip)
    for(const side of [0,Math.PI])this.at(0,0,side,()=>{
      const step=w/bays
      for(let j=0;j<bays;j++){
        const x=-w/2+(j+.5)*step
        for(let i=0;i<floors;i++){
          const fh=(h-2)/floors
          this.window(x,y+fh*(i+.24),d/2+.058,min(3.25,step*.55),min(fh*.65,8.2),fh>6.5?1:0,.64)
        }
        if(j%2===0&&roof>8)this.dormer(x,t+roof*.19,d*.404,min(step*.4,2.2),3.4)
      }
      if(buttress)for(let i=0;i<=bays;i++){
        const x=-w/2+step*i
        this.box('stone',x,y,d/2,.94,h,1.44)
        this.box('base',x,y-1,d/2,1.37,h*.38,2.48)
        this.box('trim',x,y-1+h*.38,d/2,1.44,.53,2.56)
        this.box('trim',x,t-2,d/2,1.1,.54,1.69)
      }
      for(let i=1;i<floors;i++)this.box('trim',0,y+(h-2)*i/floors,d/2,w+.1,.28,.62,.76)
      this.at(w/2,0,Math.PI/2,()=>{
        for(let i=0;i<floors;i++)for(let j=-1;j<=1;j++)
          this.window(j*d*.219,y+((h-2)/floors)*(i+.21),.065,min(2.8,d*.17),min((h-2)/floors*.7,8),1)
        if(!hip&&roof>7)this.window(0,t+.92,.78,3.24,roof*.45,1)
      })
    })
    if(w>24&&roof>7)for(const x of [-w*.29,w*.29]){
      this.box('stone',x,t+roof*.51,-1.9,1.8,roof*.58,1.87)
      this.box('trim',x,t+roof*1.09,-1.9,2.2,.68,2.17)
    }
  }
  greatHall() {
    this.at(2,101,Math.PI/5.4,()=>{
      this.box('base',0,44,0,57,34,23)
      this.box('trim',0,76.3,0,60,1,26)
      this.box('floor',0,77.3,0,62,1.15,28)
      this.box('stone',0,78,0,52,24,19)
      this.gable(0,102,0,52.6,17.2,20.4)
      for(const a of [0,Math.PI])this.at(0,0,a,()=>{
        this.box('trim',0,101.3,9.65,53,.79,1.12)
        this.box('trim',0,82.6,9.65,53,.72,.97)
        this.box('stone',0,78.4,13.49,61,1.28,.66)
        this.box('trim',0,79.67,13.49,61,.25,.91)
        for(let i=0;i<=9;i++) {
          const x=-26+52*i/9
          this.box('stone',x,78.4,10.22,1.24,23.8,1.83)
          this.box('base',x,78.4,11,1.52,8.4,1.7)
          this.box('trim',x,86.8,11,1.62,.73,1.87)
          this.box('trim',x,99,10.25,1.55,.69,2.12)
          this.pinnacle(x,101,10.4,.85,6.6)
          this.beam('trim',[x,87.4,11.6],[x,93.7,10.86],.89)
          this.beam('base',[x,72.65,11.1],[x,77.61,13.66],1.27)
          if(i===9)break
          this.window(x+2.88,83.6,9.53,4.41,16.1,2,.97)
          this.window(x+2.88,79,9.53,1.86,3.1,1)
          this.dormer(x+2.88,105,8.47,1.74,3.22)
          this.window(x+2.88,66,11.59,1.12,4.22,0,.41)
        }
        this.at(26,0,Math.PI/2,()=>{
          this.window(0,84,.39,12.28,25.52,2,1)
          for(const j of [-1,1]){
            this.box('stone',7.48*j,78,.4,1.73,26,2.1)
            this.pinnacle(7.48*j,104,.4,1.17,7.2)
            this.beam('trim',[0,119.48,.48],[10*j,102.6,.48],.61)
          }
          this.pinnacle(0,118,0,.79,5.5)
        })
      })
      this.turret(4,0,114,2.09,7.23,14.85)
      this.turret(-22,0,114,1.1,7,7.1)
      this.tower(22,11,70,4.35,20,8.5,2)
      this.tower(-27,-9,70,4.6,30,17,3,true)
      this.at(35,0,Math.PI/2,()=>{
        this.hall(24,16,77,16,10,2,4)
        this.box('wood',0,78,-8.25,6.8,8.8,1)
        this.at(0,0,Math.PI,()=>this.window(0,79,8.83,5.6,10.4,3,0))
      })
    })
  }
  pyramidal(x:number,z:number,y:number,w:number,h:number,m:Surface='roof') {
    const q=w/2,top:Point=[x,y+h,z]
    this.face(m,[x-q,y,z+q],[x+q,y,z+q],top)
    this.face(m,[x+q,y,z+q],[x+q,y,z-q],top)
    this.face(m,[x+q,y,z-q],[x-q,y,z-q],top)
    this.face(m,[x-q,y,z-q],[x-q,y,z+q],top)
  }
  squareTower(x:number,z:number,y:number,w:number,h:number,cap:number) {
    this.at(x,z,0,()=>{
      const t=y+h,r=w/2
      this.box('stone',0,y-7,0,w,h+7,w)
      for(const dh of [0,-2,-13,-15,-26])this.box('trim',0,t+dh,0,w+1.8,.73,w+1.8)
      this.pyramidal(0,0,t+.71,w+2,cap)
      for(let i=0;i<4;i++)this.at(0,0,i*tau/4,()=>{
        this.turret(r-.43,r-.43,t-15,1.64,16.5,8)
        this.box('base',-r+.8,y,r,1.93,h-13,1.53)
        for(let j=-1;j<=1;j++) {
          this.window(j*w*.232,t-11.8,r+.055,w*.195,8.98,1,.62)
          for(let k=0;k<(h-18)/8;k++)this.window(j*w*.232,t-21-k*8,r+.055,1.49,4.32,0,.53)
        }
        this.dormer(0,t+cap*.24,r*.81,w*.243,cap*.29)
      })
      this.round('gold',0,t+cap,0,.29,0,3.15,6)
    })
  }
  astronomy() {
    this.at(-28,-35,.08,()=>{
      this.box('base',0,61,0,26,48,24)
      this.box('stone',0,79,0,25,69,23)
      this.round('stone',0,90,5,13,13,57,32)
      for(let i=0;i<6;i++)this.drumWindows(0,5,13,96+i*8,12,1.4,4,0,.49)
      this.round('trim',0,144,5,13,14.65,3,32)
      this.round('base',0,147,5,14.7,14.7,1.2,32)
      this.box('trim',0,147,0,29,1.5,26)
      // Open observatory, a high gable and two secondary stair turrets.
      for(let i=0;i<=12;i++)this.at(0,5,(i-6)*Math.PI/12,()=>{
        this.box('wood',0,148,14,.61,11,.72)
        this.box('gold',0,148,14,3.85,.84,.35)
        this.box('wood',0,150,14,3.8,.36,.38)
      })
      this.round('wood',0,158,5,15,15,1.5,32)
      this.round('roof',0,159,5,15.4,0,31.2,32)
      this.box('stone',0,144,-4,26,19,16)
      this.gable(0,163,-4,28,29,18,'roof','stone')
      for(const s of [-1,1]){
        this.tower(12.25*s,-9,91,4.28,67,17,7,true)
        this.turret(12.66*s,5,142,2.48,24,11.5)
        this.turret(13.33*s,-4,157,1.31,33,5.6)
        this.beam('trim',[13.89*s,162.8,5],[13.89*s,192,-4],.75)
      }
      this.beam('gold',[-14.2,192,-4],[14.2,192,-4],.64)
      this.beam('gold',[0,150,17],[0,154,22],.83)
      for(let i=0;i<4;i++)this.at(0,0,i*Math.PI/2,()=>{
        for(let j=-1;j<=1;j++)for(let k=0;k<7;k++)this.window(j*5,89+k*8,12.56,2,4.9,1)
      })
    })
  }
}
