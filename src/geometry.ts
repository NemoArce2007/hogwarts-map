import * as T from 'three'

export type Point = [number, number, number]
export type XZ = [number, number]
export const tau = Math.PI*2
export const rad = Math.PI/180
export const {sin,cos,hypot,abs,max,min,floor} = Math
export const clamp = (x:number, a=0, b=1) => max(a,min(x,b))
export function smooth(a:number,b:number,v:number) {
  const t=clamp((v-a)/(b-a))
  return t*t*(3-2*t)
}
export function random(seed:number) {
  return () => ((seed = Math.imul(1664525,seed)+1013904223|0)>>>0) / 4294967296
}

// Compile the masonry into indexed buffers. Coordinates are metres, +Y is up and -Z north.
// All of a site's batches retain its name for picking, even after merging the little details.
class Batch {
  p:number[]=[]
  n:number[]=[]
  uv:number[]=[]
  c:number[]=[]
  indices:number[]=[]
  finish(material:T.Material) {
    const geo=new T.BufferGeometry()
    for(const [name,array,size] of [['position',this.p,3],['normal',this.n,3],['uv',this.uv,2],['color',this.c,3]] as const)
      geo.setAttribute(name,new T.Float32BufferAttribute(array,size))
    geo.setIndex(this.indices)
    geo.computeBoundingSphere()
    const obj=new T.Mesh(geo,material)
    obj.receiveShadow=true
    obj.castShadow=!(material instanceof T.MeshBasicMaterial)
    obj.matrixAutoUpdate=false
    return obj
  }
}
export type Surface = 'stone'|'trim'|'base'|'roof'|'wood'|'gold'|'iron'|'green'|'glass'|'windows'|'lamp'|'scarlet'|'azure'|'emerald'|'ochre'|'pumpkin'|'flags'|'floor'|'clock'
export type Palette = Record<Surface, T.Material>
const repeat:Partial<Record<Surface,number>>={stone:6.3,base:7.5,roof:6,wood:4,flags:4,floor:5,green:20,trim:3}
export class Builder {
  private geo=new Map<Surface,Batch>()
  private x=0
  private z=0
  private c=1
  private s=0
  private rand=random(573)
  constructor(readonly root:T.Group, readonly palette:Palette){}
  finish(id:string) {
    const site=new T.Group()
    site.name=id
    for(const [name,b] of this.geo) {
      const m=b.finish(this.palette[name])
      m.name=id
      m.userData.surface=name
      site.add(m)
    }
    this.root.add(site)
    this.geo.clear()
  }
  at(x:number,z:number,angle:number,fn:()=>void) {
    const ox=this.x, oz=this.z, c=this.c, s=this.s
    this.x+=x*c+z*s
    this.z+=z*c-x*s
    this.c=c*cos(angle)-s*sin(angle)
    this.s=s*cos(angle)+c*sin(angle)
    fn()
    this.x=ox; this.z=oz; this.c=c; this.s=s
  }
  between(a:XZ,b:XZ,fn:(l:number)=>void) {
    const dx=b[0]-a[0], dz=b[1]-a[1]
    this.at((b[0]+a[0])/2,(b[1]+a[1])/2, Math.atan2(-dz,dx),()=>fn(hypot(dx,dz)))
  }
  // A triangle or quad with local texture axes, or an explicit portion of an atlas.
  face(m:Surface,a:Point,b:Point,c:Point,d?:Point,shade=1,uv?:[number,number,number,number],normals?:Point[]) {
    let g=this.geo.get(m)
    if(!g) {g=new Batch();this.geo.set(m,g)}
    const start=g.p.length/3
    const ex=b[0]-a[0],ey=b[1]-a[1],ez=b[2]-a[2]
    const f=d||c, fx=f[0]-a[0],fy=f[1]-a[1],fz=f[2]-a[2]
    const nx=ey*fz-ez*fy, ny=ez*fx-ex*fz, nz=ex*fy-ey*fx
    const l=hypot(nx,ny,nz)||1, scale=repeat[m]||1
    const u=uv?.[0]??this.rand(),v=uv?.[1]??this.rand()
    const w=uv?.[2]??hypot(ex,ey,ez)/scale, h=uv?.[3]??hypot(fx,fy,fz)/scale
    const p=d?[a,b,c,d]:[a,b,c]
    for(let i=0;i<p.length;i++) {
      const [x,y,z]=p[i], n=normals?.[i]
      g.p.push(this.x+x*this.c+z*this.s,y,this.z+z*this.c-x*this.s)
      const xx=n?.[0]??nx/l, yy=n?.[1]??ny/l, zz=n?.[2]??nz/l
      g.n.push(xx*this.c+zz*this.s,yy,zz*this.c-xx*this.s)
      g.uv.push(u+(i===1||i===2?(d||i===1?w:w*.5):0),v+(i>=2?h:0))
      const t=shade*((m==='stone'||m==='base')&&i<2?.85:1)
      g.c.push(t,t,t)
    }
    g.indices.push(start,start+1,start+2)
    if(d)g.indices.push(start,start+2,start+3)
  }
  // y is the base of the solid.
  box(m:Surface,x:number,y:number,z:number,w:number,h:number,d:number,shade=1) {
    const l=x-w/2,r=x+w/2,t=y+h,f=z+d/2,k=z-d/2
    this.face(m,[l,y,f],[r,y,f],[r,t,f],[l,t,f],shade)
    this.face(m,[r,y,k],[l,y,k],[l,t,k],[r,t,k],shade)
    this.face(m,[r,y,f],[r,y,k],[r,t,k],[r,t,f],shade)
    this.face(m,[l,y,k],[l,y,f],[l,t,f],[l,t,k],shade)
    this.face(m,[l,t,f],[r,t,f],[r,t,k],[l,t,k],shade)
    this.face(m,[r,y,f],[l,y,f],[l,y,k],[r,y,k],shade*.65)
  }
  round(m:Surface,x:number,y:number,z:number,r:number,top:number,h:number,n=16,shade=1,phase=0) {
    const slope=(r-top)/h, norm=hypot(1,slope)
    const point=(a:number,r:number,y:number):Point=>[x+r*sin(a),y,z+r*cos(a)]
    const normal=(a:number):Point=>[sin(a)/norm,slope/norm,cos(a)/norm]
    const w=Math.max(1,Math.round(r*tau/(repeat[m]||1)))/n
    const t=y+h
    for(let i=0;i<n;i++) {
      const a=phase+tau*i/n, b=a+tau/n
      const A=point(a,r,y),B=point(b,r,y),C=point(b,top,t),D=point(a,top,t)
      this.face(m,A,B,C,top>0?D:undefined,shade,[i*w,0,w,h/(repeat[m]||1)],n>=12?[normal(a),normal(b),normal(b),normal(a)]:undefined)
      if(top>0)this.face(m,D,C,[x,t,z],undefined,shade)
      if(r>top||m==='trim')this.face(m,B,A,[x,y,z],undefined,shade*.7)
    }
  }
  beam(m:Surface,a:Point,b:Point,w:number,shade=1) {
    const u=new T.Vector3(...a),v=new T.Vector3(...b),dir=v.clone().sub(u).normalize()
    const side=dir.clone().cross(Math.abs(dir.y)<.98?new T.Vector3(0,1,0):new T.Vector3(1,0,0)).normalize().multiplyScalar(w*.5)
    const up=dir.clone().cross(side)
    const corners=(pt:T.Vector3)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>pt.clone().addScaledVector(side,i).addScaledVector(up,j).toArray() as Point)
    const A=corners(u),B=corners(v)
    for(let i=0;i<4;i++){const j=(i+1)%4;this.face(m,A[i],A[j],B[j],B[i],shade)}
    this.face(m,...(B as [Point,Point,Point,Point]),shade)
  }
  // Atlas columns hold different lancets. Each row is a different pattern of lit panes.
  window(x:number,y:number,z:number,w:number,h:number,col=0,bright=.64) {
    const row=this.rand()<bright?1+floor(this.rand()*3):0
    this.face('windows',[x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z],.82+.32*this.rand(),[col/4+.001,row/4+.001,.248,.248])
  }
  gable(x:number,y:number,z:number,w:number,h:number,d:number,roof:Surface='roof',end:Surface='stone',hip=0) {
    const l=x-w/2,r=x+w/2,t=y+h,f=z+d/2,k=z-d/2
    const L:Point=[l+hip,t,z],R:Point=[r-hip,t,z]
    this.face(roof,[l,y,f],[r,y,f],R,L)
    this.face(roof,[r,y,k],[l,y,k],L,R)
    this.face(end,[l,y,k],[l,y,f],L)
    this.face(end,[r,y,f],[r,y,k],R)
    this.box(roof,x,t-.08,z,w-2*hip+.24,.32,.43,1.25)
  }
  // Open arcade with true reveals. Each bay has a pointed arch and projecting voussoirs.
  arcade(width:number,y:number,h:number,depth:number,count:number,pier:number,archHeight:number,material:Surface='stone') {
    const step=width/count,r=(step-pier)*.5,t=y+h
    for(let i=0;i<=count;i++) {
      const x=-width/2+i*step
      this.box(material,x,y,0,pier,h,depth)
      this.box('trim',x,t-archHeight-.3,0,pier+.3,.36,depth+.3)
      if(i===count)break
      const mid=x+step*.5
      for(let j=0;j<10;j++) {
        const height=(v:number)=>t-archHeight+Math.sqrt(1-Math.pow(abs(v),1.35))*(archHeight-.45)
        const u=j/5-1,v=(j+1)/5-1, a=mid+u*r,b=mid+v*r,lo=height(u),hi=height(v),d=depth/2
        this.face(material,[a,lo,d],[b,hi,d],[b,t,d],[a,t,d])
        this.face(material,[b,hi,-d],[a,lo,-d],[a,t,-d],[b,t,-d])
        this.face('base',[a,lo,-d],[b,hi,-d],[b,hi,d],[a,lo,d],.72)
        this.face('trim',[a,lo,d+.025],[b,hi,d+.025],[b,hi+.28,d+.025],[a,lo+.28,d+.025])
        this.face('trim',[b,hi,-d-.025],[a,lo,-d-.025],[a,lo+.28,-d-.025],[b,hi+.28,-d-.025])
      }
    }
    this.box('trim',0,t,0,width+pier+.15,.42,depth+.52)
  }
}
