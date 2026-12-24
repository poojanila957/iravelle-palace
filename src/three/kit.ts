import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

function tex(draw:(c:CanvasRenderingContext2D,s:number)=>void){ const cv=document.createElement('canvas'); cv.width=cv.height=256; const c=cv.getContext('2d')!; draw(c,256);
  const t=new THREE.CanvasTexture(cv); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=4; return t; }
let seed=7; const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
function speckle(c:CanvasRenderingContext2D,s:number,n:number,a:number){ for(let k=0;k<n;k++){ c.fillStyle=`rgba(${rnd()<.5?'60,40,20':'255,245,225'},${rnd()*a})`; c.fillRect(rnd()*s,rnd()*s,1+rnd()*3,1+rnd()*3);} }
const blocks=(base:string,rows:number)=>tex((c,s)=>{ c.fillStyle=base; c.fillRect(0,0,s,s); speckle(c,s,3500,.14); c.strokeStyle='rgba(90,62,35,.28)'; c.lineWidth=2;
  for(let r=0;r<rows;r++){ const y=r*s/rows; c.beginPath(); c.moveTo(0,y+1); c.lineTo(s,y+1); c.stroke(); for(let x=(r%2)*s/4;x<s;x+=s/2){ c.beginPath(); c.moveTo(x+1,y); c.lineTo(x+1,y+s/rows); c.stroke(); } } });
const tiles=(a:string,b:string)=>tex((c,s)=>{ c.fillStyle=a; c.fillRect(0,0,s,s); speckle(c,s,2500,.1); c.strokeStyle=b; c.lineWidth=2; c.strokeRect(1,1,s-2,s-2);
  c.beginPath(); c.moveTo(s/2,s*.38); c.lineTo(s*.62,s/2); c.lineTo(s/2,s*.62); c.lineTo(s*.38,s/2); c.closePath(); c.stroke(); });
const grain=(base:string)=>tex((c,s)=>{ c.fillStyle=base; c.fillRect(0,0,s,s); for(let k=0;k<140;k++){ c.fillStyle=`rgba(${rnd()<.5?'30,18,8':'255,225,180'},${rnd()*.12})`; c.fillRect(rnd()*s,0,1+rnd()*4,s);} });

export type Mats = ReturnType<typeof makeMats>;
export function makeMats(){
  const m=(color:string,o:THREE.MeshStandardMaterialParameters={})=>new THREE.MeshStandardMaterial({color,roughness:.88,...o});
  const map=(t:THREE.Texture,o:THREE.MeshStandardMaterialParameters={})=>new THREE.MeshStandardMaterial({map:t,roughness:.85,...o});
  return {
    stone:map(blocks('#cbab80',4)), shade:map(blocks('#a98660',6)), plaster:map(blocks('#eee5d2',1)), floor:map(tiles('#d8c5a2','#a98660'),{roughness:.55}),
    marble:map(tiles('#ece4d4','#a8884e'),{roughness:.3}), teak:map(grain('#7a5434')), dark:map(grain('#5a3d29'),{roughness:.6}),
    brass:m('#b79455',{metalness:.75,roughness:.35}), green:m('#355e4a'), silk:m('#5f8a73',{roughness:.6,emissive:'#1c2e25'}), terra:m('#b56f4c'), linen:m('#f3ecdd'),
    leaf:m('#4d7a52',{flatShading:true}), leaf2:m('#56784a',{flatShading:true}), trunk:m('#5a4330'), lawn:m('#6d8a52'), hedge:m('#35573a'), earth:m('#b59a73'),
    water:m('#3f7a70',{roughness:.08,metalness:.35,transparent:true,opacity:.92}),
    glow:m('#ffd9a0',{emissive:'#ffb658',emissiveIntensity:2.2}), flower:m('#d9774f'),
  };
}
type Key = keyof Mats;
export interface Solid { x:number; z:number; w:number; d:number }

export class Kit {
  private parts = new Map<Key,THREE.BufferGeometry[]>();
  solids:Solid[]=[];
  constructor(private mats:Mats){}
  add(k:Key,g:THREE.BufferGeometry,x=0,y=0,z=0,ry=0,rx=0){ if(rx) g.rotateX(rx); if(ry) g.rotateY(ry); g.translate(x,y,z);
    const n=g.index?g.toNonIndexed():g; let a=this.parts.get(k); if(!a) this.parts.set(k,a=[]); a.push(n); }
  solid(x:number,z:number,w:number,d:number){ this.solids.push({x,z,w,d}); }
  /** y is the base of the box */
  box(k:Key,x:number,y:number,z:number,w:number,h:number,d:number,ry=0){ this.add(k,new THREE.BoxGeometry(w,h,d),x,y+h/2,z,ry); }
  cyl(k:Key,x:number,y:number,z:number,r:number,h:number,r2=r,seg=16){ this.add(k,new THREE.CylinderGeometry(r2,r,h,seg),x,y+h/2,z); }
  dome(k:Key,x:number,y:number,z:number,r:number){
    const pts=[[1,0],[1.08,.25],[1.05,.55],[.85,.85],[.5,1.08],[.2,1.22],[.06,1.38],[0,1.42]].map(([a,b])=>new THREE.Vector2(a*r,b*r));
    this.add(k,new THREE.LatheGeometry(pts,24),x,y,z); this.cyl('brass',x,y+r*1.38,z,r*.05,r*.45,r*.01,8); }
  column(x:number,z:number,h:number,r=.35,k:Key='stone'){ this.box(k,x,0,z,r*2.8,.35,r*2.8); this.cyl(k,x,.35,z,r,h-.8,r*.82,12); this.box(k,x,h-.45,z,r*3,.45,r*3); this.solid(x,z,r*2.6,r*2.6); }
  chhatri(x:number,y:number,z:number,s:number){ for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1]]) this.cyl('stone',x+a*s*.75,y,z+b*s*.75,s*.1,s*1.4,s*.09,8);
    this.box('stone',x,y+s*1.4,z,s*2.1,s*.18,s*2.1); this.dome('plaster',x,y+s*1.58,z,s*.8); }
  /** wall along x (ry=0) or z (ry=PI/2) with `n` cusped openings */
  arches(k:Key,x:number,z:number,len:number,h:number,n:number,ry=0,thick=.6,openW=.68,openH=.74,solidWall=true){
    const s=new THREE.Shape(); s.moveTo(-len/2,0); s.lineTo(len/2,0); s.lineTo(len/2,h); s.lineTo(-len/2,h); s.closePath();
    const bay=len/n;
    for(let i=0;i<n;i++){ const cx=-len/2+bay*(i+.5), w=bay*openW/2, top=h*openH, sp=top*.64, p=new THREE.Path();
      p.moveTo(cx-w,.02); p.lineTo(cx-w,sp);
      p.quadraticCurveTo(cx-w*1.04,sp+(top-sp)*.42,cx-w*.66,sp+(top-sp)*.55); p.quadraticCurveTo(cx-w*.58,sp+(top-sp)*.9,cx,top);
      p.quadraticCurveTo(cx+w*.58,sp+(top-sp)*.9,cx+w*.66,sp+(top-sp)*.55); p.quadraticCurveTo(cx+w*1.04,sp+(top-sp)*.42,cx+w,sp);
      p.lineTo(cx+w,.02); p.closePath(); s.holes.push(p); }
    const g=new THREE.ExtrudeGeometry(s,{depth:thick,bevelEnabled:false,curveSegments:8}); g.translate(0,0,-thick/2); this.add(k,g,x,0,z,ry);
    this.box('shade',x,h,z,ry?thick+.3:len+.3,.3,ry?len+.3:thick+.3);
    if(solidWall) for(let i=0;i<=n;i++){ const o=-len/2+bay*i, pw=bay*(1-openW)*(i===0||i===n?.5:1)+.1; ry?this.solid(x,z-o,thick,pw):this.solid(x+o,z,pw,thick); }
  }
  wall(k:Key,x:number,z:number,w:number,d:number,h:number){ this.box(k,x,0,z,w,h,d); this.solid(x,z,w,d); }
  floor(k:Key,x:number,z:number,w:number,d:number,y=0){ this.box(k,x,y-.2,z,w,.2,d); }
  pool(x:number,z:number,w:number,d:number,edge:Key='stone'){ this.box('water',x,.02,z,w,.06,d);
    for(const s of [-1,1]){ this.box(edge,x,0,z+s*(d/2+.2),w+.8,.22,.4); this.box(edge,x+s*(w/2+.2),0,z,.4,.22,d); } this.solid(x,z,w+.6,d+.6); }
  tree(x:number,z:number,s=1,tall=false){ this.cyl('trunk',x,0,z,.22*s,2.6*s*(tall?1.8:1),.16*s,8); const top=2.8*s*(tall?1.8:1);
    for(const [a,b,c,r,k] of [[0,.4,0,1.5,'leaf'],[.8,0,.3,1,'leaf2'],[-.8,-.1,-.2,1.1,'leaf'],[0,1.2,0,.9,'leaf2']] as const){ const g=new THREE.IcosahedronGeometry(r*s,1); if(tall) g.scale(.75,1.4,.75); this.add(k,g,x+a*s,top+b*s*(tall?2:1),z+c*s); }
    this.solid(x,z,.7*s,.7*s); }
  lamp(x:number,z:number,y=0){ this.cyl('brass',x,y,z,.16,.9,.05,10); this.add('glow',new THREE.SphereGeometry(.13,10,8),x,y+1,z); }
  table(x:number,z:number,w:number,d:number,y=.74,k:Key='teak'){ this.box(k,x,y,z,w,.08,d); for(const a of [-1,1]) for(const b of [-1,1]) this.box(k,x+a*(w/2-.1),0,z+b*(d/2-.1),.09,y,.09); this.solid(x,z,w,d); }
  chair(x:number,z:number,ry:number,k:Key='silk'){ this.box(k,x,.36,z,.55,.14,.55,ry); this.box('dark',x,0,z,.45,.36,.45,ry); this.box(k,x+Math.sin(ry)*.25,.5,z+Math.cos(ry)*.25,.55,.6,.1,ry); }
  sofa(x:number,z:number,w:number,ry=0,k:Key='terra'){ const c=Math.cos(ry), s=Math.sin(ry); this.box(k,x,.15,z,w,.35,.95,ry); this.box(k,x-s*.4,.45,z-c*.4,w,.55,.2,ry);
    for(const a of [-1,1]) this.box(k,x+c*a*(w/2-.1),.45,z-s*a*(w/2-.1),.2,.25,.95,ry); this.solid(x,z,Math.abs(c)*w+Math.abs(s)*.95,Math.abs(s)*w+Math.abs(c)*.95); }
  bed(x:number,z:number,w=2.1){ this.box('teak',x,0,z,w+.2,.4,2.3); this.box('linen',x,.4,z,w,.25,2.2); this.box('silk',x,.66,z+.55,w+.02,.04,.8);
    for(const a of [-1,1]) this.box('linen',x+a*w/4,.65,z-.8,w/2.6,.18,.45); this.box('teak',x,0,z-1.25,w+.5,1.5,.14); this.solid(x,z,w+.3,2.4); }
  finish():THREE.Group{ const g=new THREE.Group();
    for(const [k,list] of this.parts){
      for(const geo of list){ const p=geo.attributes.position, n=geo.attributes.normal, uv=new Float32Array(p.count*2);
        for(let i=0;i<p.count;i++){ const ax=Math.abs(n.getX(i)), ay=Math.abs(n.getY(i)), az=Math.abs(n.getZ(i));
          uv[i*2]=(ax>ay&&ax>az?p.getZ(i):p.getX(i))/2.4; uv[i*2+1]=(ay>=ax&&ay>=az?p.getZ(i):p.getY(i))/2.4; }
        geo.setAttribute('uv',new THREE.BufferAttribute(uv,2)); }
      const mesh=new THREE.Mesh(mergeGeometries(list,false)!,this.mats[k]); mesh.castShadow=!['water','lawn','earth','floor','marble','glow'].includes(k); mesh.receiveShadow=true; g.add(mesh);
      list.forEach(x=>x.dispose()); }
    this.parts.clear(); return g; }
}
