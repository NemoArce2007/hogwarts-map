import type * as T from 'three'

// Rasterize the roof triangles into a one-metre height field once. The flight and orbit
// controls can then clear a roof without casting through the full castle on each frame.
export function roofHeight(locations:T.Group){
  const size=640,map=new Float32Array(size*size)
  locations.traverse(mesh=>{
    const geo=(mesh as T.Mesh).geometry
    if(!geo?.index)return
    const pos=geo.getAttribute('position').array,idx=geo.index.array
    for(let k=0;k<idx.length;k+=3){
      const a=idx[k]*3,b=idx[k+1]*3,c=idx[k+2]*3
      const x=pos[a]+400,z=pos[a+2]+320
      const dx=pos[b]-pos[a],dz=pos[b+2]-pos[a+2],ex=pos[c]-pos[a],ez=pos[c+2]-pos[a+2]
      const det=dx*ez-ex*dz
      if(det>-.01)continue
      const loX=Math.ceil(x+Math.min(0,dx,ex)),hiX=Math.floor(x+Math.max(0,dx,ex))
      const loZ=Math.ceil(z+Math.min(0,dz,ez)),hiZ=Math.floor(z+Math.max(0,dz,ez))
      for(let j=loZ;j<=hiZ;j++)for(let i=loX;i<=hiX;i++){
        const u=((i-x)*ez-(j-z)*ex)/det,v=(dx*(j-z)-dz*(i-x))/det
        if(u<0||v<0||u+v>1)continue
        const id=j*size+i
        map[id]=Math.max(map[id],(1-u-v)*pos[a+1]+u*pos[b+1]+v*pos[c+1])
      }
    }
  })
  return (x:number,z:number)=>{
    const i=Math.round(x+400),j=Math.round(z+320)
    if(i<8||i>=size-8||j<8||j>=size-8)return 0
    let y=0
    for(let a=-5;a<=5;a++)for(let b=-5;b<=5;b++){
      const roof=map[(j+a)*size+i+b]
      y=Math.max(y,roof-Math.max(0,a*a+b*b-2)*1.3)
    }
    return y
  }
}
