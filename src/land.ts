import * as T from 'three'
import { abs, clamp, cos, floor, hypot, max, min, random, sin, smooth, tau } from './geometry'
import type { Materials } from './materials'

const table=Float32Array.from({length:65536},random(713821))
function noise(x:number,z:number) {
  const i=floor(x),j=floor(z),a=i&255,b=(i+1)&255,c=(j&255)*256,d=((j+1)&255)*256
  const u=smooth(0,1,x-i),v=smooth(0,1,z-j)
  return ((1-u)*table[c+a]+u*table[c+b])*(1-v)+((1-u)*table[d+a]+u*table[d+b])*v
}
const n=(x:number,z:number,k:number)=>noise(x/k+76.34,z/k+9.67)-.5
function box(x:number,z:number,w:number,d:number,r:number) {
  const a=abs(x)-w+r,b=abs(z)-d+r
  return hypot(max(a,0),max(b,0))+min(max(a,b),0)-r
}
export const field=[-310,-140] as const
export const steps:[number,number,number][]=[[50,77,78],[57,66,97],[67,61,107],[83,52,109],[93,45,92],[87,39,80],[97,33,72],[115,23,78],[123,19,93],[145,4,99]]
export function height(x:number,z:number) {
  const dist=hypot(x,z)
  const hills=n(x,z,93)*41+n(x,z,43)*17+n(x,z,18)*7+n(x,z,6)*2.2
  const rough=n(x,z,23)*13+n(x,z,9)*6+n(x,z,4)*2.7+n(x,z,2)*1.2
  // Shores run out into the loch, with a saddle between the two castle masses.
  const mainland=min(x+216+.19*z+26*n(x,z,56),-(-z-182)+.23*x,box(x+75,z+161,96,71,56))
  let h= -12+smooth(45,-35,mainland+hills*.61)*(103+hills+rough)
  h+=max(0,dist-310)*.036*smooth(0,-90,mainland)
  const ridge=dist+64*sin(Math.atan2(z,x)*5)+hills*2.3
  h=max(h,-14+smooth(443,719,ridge)*(101+hills*2.6+rough+50*n(x,z,80)))
  if(dist>570)return h
  const flatten=(d:number,level:number,blend:number)=>{h+=(level-h)*smooth(blend,0,d)}
  flatten(box(x-field[0],z-field[1],69,109,65),92,37)
  flatten(hypot(x+220,z-37)-8,79.4,36)
  flatten(hypot(x+260,z-82)-13,72.5,35)
  flatten(hypot(x+249,z-187)-12,118,67)
  if(x<-195||x>230||z>240||z< -293)return h

  const shelf=(d:number,level:number,spread:number)=>{
    const warp=n(x,z,26)*18+n(x,z,14)*9+n(x,z,6)*5+n(x,z,3)*2.35
    const k=smooth(0,10,d)
    const t=clamp((d+warp*k)/spread)
    return level-(level+12)*(t*.52+smooth(.07,.86,t)*.48)+rough*(.09+(1-abs(2*t-1))*1.49)
  }
  const a=x-2,b=z-101,u=.835*a-.55*b,v=.55*a+.835*b
  const south=min(
    box(x+32,z-39,41,43,12),box(u,v,34,16,5),box(x-31,z-73,23,16,10),
    hypot(x-3,z-71)-22,box(x+88,z-37,18,21,6))
  h=max(h,shelf(south,76,58))
  h=max(h,shelf(box(x+117,z-37,24,20,6),81,28))
  const north=min(box(x-26,z+85,88,78,20),box(x-55,z+17,39,17,12),
    box(x+59,z+127,74,47,32),box(x+59,z+155,62,48,23),hypot(x+86,z+109)-36)
  h=max(h,shelf(north,77,57))
  // The rock below the switchbacks drops faster than the stairs.
  const spur=box(x-91,z-84,43,22,17)
  const ramp=(131-x)*.62+4+n(x,z,19)*17+rough
  h=max(h,ramp-max(0,spur)*1.62)
  if(z>-46&&z<132&&x>16&&x<150) {
    const line=58-(z+4)*.287
    const valley=smooth(0,23,z+14)*smooth(0,17,77-z)*smooth(0,26,48-abs(x-line))
    h=min(h,80-75*valley+rough*.7)
  }
  if(x>36&&x<160&&z>52&&z<127) {
    for(let i=1;i<steps.length;i++){
      const [a,y,b]=steps[i-1], [u,v,w]=steps[i]
      const t=clamp(((x-a)*(u-a)+(z-b)*(w-b))/((u-a)**2+(w-b)**2))
      const d=hypot(x-a-(u-a)*t,z-b-(w-b)*t)
      if(d<14)h=min(h,y+(v-y)*t-1.9+max(0,d-3.1)**1.56)
    }
  }
  if(x<0&&z< -109&&x> -164)h=min(h,78.4+max(0,-z-202)*.67+max(0,-x-139)*.88+rough*.14)
  return h
}

function terrainMaterial({grass,rock}:Materials) {
  const mat=new T.MeshLambertMaterial({vertexColors:true})
  mat.onBeforeCompile=shader=>{
    shader.uniforms.cliff={value:rock}
    shader.uniforms.grass={value:grass}
    shader.vertexShader='varying vec3 pLand, nLand;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npLand = position; nLand=normal;')
    shader.fragmentShader=`
      varying vec3 pLand, nLand;
      uniform sampler2D cliff, grass;
    `+shader.fragmentShader.replace('#include <map_fragment>',`
      vec3 v=pow(abs(nLand),vec3(4.));
      v/=max(.001,v.x+v.y+v.z);
      vec3 p=pLand*.044;
      vec3 stone=texture2D(cliff,p.zy).rgb*v.x+texture2D(cliff,p.xz).rgb*v.y+texture2D(cliff,p.xy).rgb*v.z;
      vec3 coarse=texture2D(cliff,p.xz*.267+p.y*.096).rgb;
      vec3 moss=texture2D(grass,p.xz*.7).rgb;
      float f=smoothstep(.53,.94,nLand.y+stone.r*.22-coarse.g*.28)*smoothstep(1.,16.,pLand.y);
      vec3 rockCol=stone*vec3(.64,.67,.72)*(.54+coarse.r*2.35);
      vec3 grassCol=(moss*.77+vec3(.01,.032,.023))*vec3(.7,.98,1.25);
      diffuseColor.rgb*=mix(rockCol,grassCol,f)*(.74+.26*smoothstep(1.,10.,pLand.y));
    `)
  }
  return mat
}

function ground(maps:Materials) {
  const coords:number[]=[0]
  let a=0
  while(a<1050){a+=a<190?1.62:a<380?4.25:a<620?8.7:16;coords.push(a);coords.unshift(-a)}
  const m=coords.length,geo=new T.BufferGeometry()
  const p=[],indices=[],colors=[],rnd=random(8751)
  for(let j=0;j<m;j++)for(let i=0;i<m;i++) {
    const id=j*m+i
    const x=coords[i]+(rnd()-.5)*1.32,z=coords[j]+(rnd()-.5)*1.32,y=height(x,z)
    p.push(x,y,z)
    let ao=0
    if(y>=-3){
      for(const s of [4,13,36]){
        ao+=max(0,(height(x-s,z)+height(x+s,z)+height(x,z-s)+height(x,z+s)-y*4)/s)*.11
      }
    }
    const t=clamp(1-ao,.28,1)*(1+.39*n(x,z,35))
    colors.push(t,t,t)
    if(i&&j)indices.push(id-m-1,id-1,id,id,id-m,id-m-1)
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  const mesh=new T.Mesh(geo,terrainMaterial(maps))
  mesh.receiveShadow=mesh.castShadow=true
  return mesh
}

function mountains() {
  const geo=new T.BufferGeometry(),p=[],col=[],idx=[]
  const steps=1056
  for(let j=0;j<=56;j++) for(let i=0;i<=steps;i++){
    const a=i*tau/steps,r=534+j*44
    const x=cos(a)*r,z=sin(a)*r
    const h=abs(n(x,z,530))*1.5+abs(n(x,z,270))*.7+abs(n(x,z,110))*.32+abs(n(x,z,56))*.22
    const height=-54+(1.24-h)*(93+j*4.3)*smooth(0,8,j)+j*2.6+n(x,z,31)*20
    const snow=smooth(229,382,height+n(x,z,49)*132)
    p.push(x,height,z)
    col.push(.082+snow*.2,.111+snow*.234,.162+snow*.27)
    const id=j*(steps+1)+i
    if(i&&j)idx.push(id-steps-2,id-1,id,id,id-steps-1,id-steps-2)
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(col,3))
  geo.setIndex(idx)
  geo.computeVertexNormals()
  const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true})
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 mnt;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n mnt=position;')
    shader.fragmentShader='varying vec3 mnt;\n'+shader.fragmentShader.replace('#include <fog_fragment>',`
      float haze=smoothstep(250.,3400.,vFogDepth);
      float ridge=smoothstep(100.,390.,mnt.y);
      vec3 farTone=mix(fogColor*.79,fogColor*vec3(1.27,1.12,1.04),haze);
      float veil=.33+.4*haze+.19*(1.-ridge);
      gl_FragColor.rgb=mix(gl_FragColor.rgb,farTone,veil);
    `)
  }
  return new T.Mesh(geo,mat)
}

// A cutout for crossed, independently scaled spruce crowns. Branch and needle directions
// are seeded so that silhouettes and the forest floor stay fixed between sessions.
function pine() {
  const canvas=document.createElement('canvas')
  canvas.width=256;canvas.height=512
  const c=canvas.getContext('2d')!,rnd=random(79)
  c.fillStyle='#392e22'
  c.fillRect(124,90,8,422)
  for(let k=0;k<195;k++) {
    const f=1-k/195,y=7+f*436,w=(.38+rnd()*.68)*(104*f**.79+4),s=(k%2?1:-1)
    const d=7+f*37*rnd()
    const l=(17+10*rnd()+14*(1-f))|0
    c.strokeStyle='hsl('+(127+rnd()*36)+',24%,'+l+'%)'
    c.lineCap='round'
    c.beginPath()
    c.moveTo(128,y)
    c.quadraticCurveTo(128+w*.58*s,y+d,128+w*s,y+d*.61)
    c.lineWidth=3+f*4;c.stroke()
    for(let j=0;j<28;j++){
      const t=rnd(),x=128+w*t*s,py=y+d*t*(1.81-t*1.2)
      c.lineWidth=1+rnd()*2.2
      c.beginPath();c.moveTo(x,py);c.lineTo(x+s*(2+rnd()*9),py+(rnd()-.6)*(8+f*19));c.stroke()
    }
  }
  const tex=new T.CanvasTexture(canvas)
  tex.colorSpace=T.SRGBColorSpace
  return tex
}

function forest() {
  const rnd=random(995),root=new T.Group()
  const plane=new T.BufferGeometry()
  plane.setAttribute('position',new T.Float32BufferAttribute([-.28,0,0,.28,0,0,.28,1,0,-.28,1,0,0,0,-.28,0,0,.28,0,1,.28,0,1,-.28],3))
  plane.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1,0,0,1,0,1,1,0,1],2))
  plane.setIndex([0,1,2,0,2,3,4,5,6,4,6,7])
  plane.computeVertexNormals()
  const mat=new T.MeshLambertMaterial({map:pine(),side:T.DoubleSide,alphaTest:.35})
  const o=new T.Object3D(),col=new T.Color()
  for(let j=-3;j<=2;j++)for(let k=-3;k<=2;k++){
    const trees=[]
    for(let i=0;i<2470;i++){
      const x=(j+rnd())*264,z=(k+rnd())*264,d=hypot(x,z)
      if(d>830)continue
      if(x>-151&&z<136&&z>-221&&x<121&&height(x,z)>68)continue
      if(box(x-field[0],z-field[1],74,114,68)<0||hypot(x+260,z-82)<20||hypot(x+220,z-37)<16||hypot(x+249,z-187)<19)continue
      if(x< -213&&x>-325&&z>-32&&z<100&&abs(z-37+(x+220)*.92)<6)continue
      const y=height(x,z)
      if(y<1.6||y>245||abs(y-height(x+2,z+1))>3.3||abs(y-height(x-1,z-2))>3.4)continue
      const cluster=n(x,z,52)+n(x,z,17)*.46
      if(cluster<-.22&&rnd()<.85)continue
      const scale=d>435?1.72:d<196?.81:1
      const size=(5+rnd()*9+cluster*4)*scale
      trees.push([x,y-1.2,z,size])
    }
    if(!trees.length)continue
    const group=new T.InstancedMesh(plane,mat,trees.length)
    trees.forEach(([x,y,z,h],i)=>{
      o.position.set(x,y,z)
      o.rotation.set(0,rnd()*tau,(rnd()-.5)*.13)
      o.scale.set(h*(1.02+rnd()*.53),h,h)
      o.updateMatrix()
      group.setMatrixAt(i,o.matrix)
      const v=.48+rnd()*.86
      group.setColorAt(i,col.setRGB(v*1.12,v*.98,v*.77))
    })
    group.castShadow=group.receiveShadow=true
    root.add(group)
  }
  return root
}

export function landscape(m:Materials) {
  const root=new T.Group()
  root.add(ground(m),mountains(),forest(),scree(m))
  return root
}
// Scatter weathered schist blocks in outcrops along the lower ledges and the waterline.
function scree(maps:Materials){
  const rng=random(33909)
  const proto=new T.DodecahedronGeometry(1,0).getAttribute('position')
  const positions:number[]=[],tints:number[]=[]
  const v=new T.Vector3(),m=new T.Matrix4(),q=new T.Quaternion()
  const addRock=(x:number,y:number,z:number,size:number,wall:boolean)=>{
    q.setFromEuler(new T.Euler((rng()-.5)*.73, .5*rng()+.5,(rng()-.68)*.64))
    m.compose(new T.Vector3(x,y,z),q,new T.Vector3(size*(.61+rng()*.6),size*(wall?1.84:.46+rng()*.39),size*.85))
    const tint=(.65+rng()*.58)*(wall?1:.78)
    for(let i=0;i<proto.count;i++){
      v.fromBufferAttribute(proto,i)
      v.x+=v.y*.185
      v.multiplyScalar(1+n(v.x+x,v.z+z,1.6)*.59)
      v.applyMatrix4(m)
      positions.push(v.x,v.y,v.z)
      const f=tint*(.66+smooth(y-size,y+size,v.y)*.46)
      tints.push(f*.9,f*.98,f)
    }
  }
  for(let i=0;i<6200;i++){
    const x=rng()*430-239,z=rng()*433-240
    const h=height(x,z),onWall=h>7
    if(h< -5||h>55||x>41&&x<168&&z>61&&z<124)continue
    if(onWall&&rng()<.82)continue
    const scale=onWall?2.25+rng()*5:1.35+rng()*4
    addRock(x,h-1,z,scale,onWall)
    for(let k=0;k<3;k++){
      const X=x+(rng()-.5)*scale*3,Z=z+(rng()-.5)*scale*3,Y=height(X,Z)
      if(Y>-3&&Y<63)addRock(X,Y-.45,Z,scale*(.14+rng()*.61),onWall)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(tints,3))
  geo.computeVertexNormals()
  const mtl=terrainMaterial(maps)
  const rocks=new T.Mesh(geo,mtl)
  rocks.castShadow=rocks.receiveShadow=true
  return rocks
}
