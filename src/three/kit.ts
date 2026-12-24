import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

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
  /** soft-edged box for cushions and linen */
  soft(k:Key,x:number,y:number,z:number,w:number,h:number,d:number,ry=0){ this.add(k,new RoundedBoxGeometry(w,h,d,2,Math.min(w,h,d)*.3),x,y+h/2,z,ry); }
  /** turned profile: [radius, height] pairs */
  turn(k:Key,x:number,y:number,z:number,pts:number[][],seg=20){ this.add(k,new THREE.LatheGeometry(pts.map(([r,h])=>new THREE.Vector2(r,h)),seg),x,y,z); }
  cyl(k:Key,x:number,y:number,z:number,r:number,h:number,r2=r,seg=16){ this.add(k,new THREE.CylinderGeometry(r2,r,h,seg),x,y+h/2,z); }
  dome(k:Key,x:number,y:number,z:number,r:number){
    this.turn(k,x,y,z,[[1,0],[1.08,.25],[1.05,.55],[.85,.85],[.5,1.08],[.2,1.22],[.06,1.38],[0,1.42]].map(([a,b])=>[a*r,b*r]),32);
    this.turn('shade',x,y,z,[[1.02,-.04],[1.13,.02],[1.1,.1],[1.04,.12]].map(([a,b])=>[a*r,b*r]),32);
    const n=r>1?24:12; for(let i=0;i<n;i++){ const t=i/n*Math.PI*2, g=new THREE.ConeGeometry(r*.09,r*.2,4); this.add(k,g,x+Math.cos(t)*r*1.07,y+r*.2,z+Math.sin(t)*r*1.07,-t); }
    this.turn('brass',x,y+r*1.38,z,[[.09,0],[.035,.08],[.08,.17],[.02,.26],[.045,.32],[.008,.42],[0,.5]].map(([a,b])=>[a*r,b*r]),10); }
  column(x:number,z:number,h:number,r=.35,k:Key='stone'){
    this.box(k,x,0,z,r*2.8,.22,r*2.8); this.turn(k,x,.22,z,[[r*1.32,0],[r*1.36,.07],[r*1.12,.13],[r*1.24,.2],[r*1.02,.3]]);
    this.cyl(k,x,.52,z,r,h-1.4,r*.82,20); for(const y of [.78,h-1.2]) this.turn(k,x,y,z,[[r*.9,0],[r*1.1,.05],[r*.9,.1]]);
    this.turn(k,x,h-.88,z,[[r*.82,0],[r*.98,.06],[r*.86,.12],[r*1.05,.2],[r*1.4,.4],[r*1.45,.43]]);
    this.box(k,x,h-.45,z,r*3,.2,r*3); this.box('shade',x,h-.25,z,r*3.3,.25,r*3.3); this.solid(x,z,r*2.6,r*2.6); }
  chhatri(x:number,y:number,z:number,s:number){
    this.box('shade',x,y,z,s*1.9,s*.1,s*1.9);
    for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1]]) this.turn('stone',x+a*s*.75,y+s*.1,z+b*s*.75,[[s*.15,0],[s*.15,s*.08],[s*.085,s*.14],[s*.08,s*1.08],[s*.11,s*1.14],[s*.15,s*1.3]],12);
    for(const a of [-1,1]){ this.box('stone',x,y+s*1.24,z+a*s*.75,s*1.5,s*.16,s*.1); this.box('stone',x+a*s*.75,y+s*1.24,z,s*.1,s*.16,s*1.5); }
    this.add('shade',new THREE.CylinderGeometry(s*1.12,s*1.62,s*.16,4,1),x,y+s*1.48,z,Math.PI/4);
    this.box('stone',x,y+s*1.54,z,s*1.55,s*.12,s*1.55); this.dome('plaster',x,y+s*1.66,z,s*.72); }
  /** wall along x (ry=0) or z (ry=PI/2) with `n` cusped openings */
  arches(k:Key,x:number,z:number,len:number,h:number,n:number,ry=0,thick=.6,openW=.68,openH=.74,solidWall=true){
    const s=new THREE.Shape(); s.moveTo(-len/2,0); s.lineTo(len/2,0); s.lineTo(len/2,h); s.lineTo(-len/2,h); s.closePath();
    const bay=len/n, trims:THREE.BufferGeometry[]=[];
    for(let i=0;i<n;i++){ const cx=-len/2+bay*(i+.5), w=bay*openW/2, top=h*openH, sp=top*.64, p=new THREE.Path();
      p.moveTo(cx-w,.02); p.lineTo(cx-w,sp);
      p.quadraticCurveTo(cx-w*1.04,sp+(top-sp)*.42,cx-w*.66,sp+(top-sp)*.55); p.quadraticCurveTo(cx-w*.58,sp+(top-sp)*.9,cx,top);
      p.quadraticCurveTo(cx+w*.58,sp+(top-sp)*.9,cx+w*.66,sp+(top-sp)*.55); p.quadraticCurveTo(cx+w*1.04,sp+(top-sp)*.42,cx+w,sp);
      p.lineTo(cx+w,.02); p.closePath(); s.holes.push(p);
      // raised band following the arch, on both faces
      const line=p.getPoints(10).slice(0,-1).map(v=>new THREE.Vector3(v.x,v.y,0)), rail=new THREE.CatmullRomCurve3(line,false,'catmullrom',0);
      for(const f of [-1,1]){ const t=new THREE.TubeGeometry(rail,line.length,Math.min(.09,w*.07),4,false); t.translate(0,0,f*thick/2); trims.push(t); }
      if(h>3) for(const f of [-1,1]){ const boss=new THREE.CylinderGeometry(w*.13,w*.13,.07,8); boss.rotateX(Math.PI/2); boss.translate(cx,(top+h)/2,f*thick/2); trims.push(boss); } }
    const g=new THREE.ExtrudeGeometry(s,{depth:thick,bevelEnabled:false,curveSegments:8}); g.translate(0,0,-thick/2); this.add(k,g,x,0,z,ry);
    for(const t of trims) this.add('shade',t,x,0,z,ry);
    this.box('shade',x,h,z,ry?thick+.3:len+.3,.14,ry?len+.3:thick+.3); this.box('stone',x,h+.14,z,ry?thick+.55:len+.55,.16,ry?len+.55:thick+.55);
    if(solidWall) for(let i=0;i<=n;i++){ const o=-len/2+bay*i, pw=bay*(1-openW)*(i===0||i===n?.5:1)+.1; ry?this.solid(x,z-o,thick,pw):this.solid(x+o,z,pw,thick); }
  }
  wall(k:Key,x:number,z:number,w:number,d:number,h:number){ this.box(k,x,0,z,w,h,d); this.solid(x,z,w,d);
    if(h>2){ const edge=k==='dark'?'teak':'shade'; this.box(edge,x,0,z,w+.1,.28,d+.1); this.box(edge,x,h-.3,z,w+.14,.14,d+.14); this.box(edge,x,h-.62,z,w+.06,.05,d+.06); } }
  floor(k:Key,x:number,z:number,w:number,d:number,y=0){ this.box(k,x,y-.2,z,w,.2,d); }
  pool(x:number,z:number,w:number,d:number,edge:Key='stone'){ this.box('water',x,.02,z,w,.06,d);
    for(const s of [-1,1]){ this.box(edge,x,0,z+s*(d/2+.2),w+.8,.22,.4); this.box(edge,x+s*(w/2+.2),0,z,.4,.22,d); } this.solid(x,z,w+.6,d+.6); }
  tree(x:number,z:number,s=1,tall=false,far=false){
    if(far){ this.cyl('trunk',x,0,z,.22*s,2.8*s,.16*s,6); for(const [a,b,r] of [[0,.4,1.6],[.8,0,1.1],[-.7,.1,1.2]]){ const g=new THREE.IcosahedronGeometry(r*s,0); this.add('leaf',g,x+a*s,2.8*s+b*s,z,x); } return; }
    const hk=tall?1.8:1, top=2.8*s*hk;
    this.cyl('trunk',x,0,z,.24*s,2.3*s*hk,.13*s,9);
    for(let i=0;i<3;i++){ const t=i*2.1+x, g=new THREE.CylinderGeometry(.05*s,.09*s,1.3*s,5); g.translate(0,.65*s,0); g.rotateZ(.65); this.add('trunk',g,x,2.1*s*hk,z,t); }
    for(let i=0;i<(s<.9?10:15);i++){ const t=i*2.399+z, v=1-2*((i+.5)/(s<.9?10:15)), q=Math.sqrt(1-v*v), R=(tall?1.05:1.45)*s;
      const g=new THREE.IcosahedronGeometry((.54+((i*37)%10)*.03)*s,1); g.scale(1,.78,1);
      this.add(i%3?'leaf':'leaf2',g,x+Math.cos(t)*q*R,top+.5*s+v*s*(tall?2.6:1.15),z+Math.sin(t)*q*R,t); }
    this.solid(x,z,.7*s,.7*s); }
  lamp(x:number,z:number,y=0){ this.turn('brass',x,y,z,[[.17,0],[.16,.04],[.07,.14],[.035,.5],[.06,.6],[.035,.7],[.11,.9]],12); this.add('glow',new THREE.SphereGeometry(.13,10,8),x,y+1,z); }
  table(x:number,z:number,w:number,d:number,y=.74,k:Key='teak'){ this.box(k,x,y,z,w,.08,d); for(const a of [-1,1]) for(const b of [-1,1]) this.box(k,x+a*(w/2-.1),0,z+b*(d/2-.1),.09,y,.09); this.solid(x,z,w,d); }
  chair(x:number,z:number,ry:number,k:Key='silk'){ const c=Math.cos(ry), s=Math.sin(ry); this.soft(k,x,.38,z,.55,.14,.55,ry); this.box('dark',x,.32,z,.5,.07,.5,ry);
    for(const a of [-.21,.21]) for(const b of [-.21,.21]) this.cyl('dark',x+c*a+s*b,0,z-s*a+c*b,.022,.34,.035,8); this.soft(k,x+s*.25,.55,z+c*.25,.55,.55,.1,ry); }
  sofa(x:number,z:number,w:number,ry=0,k:Key='terra'){ const c=Math.cos(ry), s=Math.sin(ry); this.box('dark',x,.1,z,w,.1,.95,ry); this.soft(k,x,.2,z,w,.3,.95,ry); this.soft(k,x-s*.4,.45,z-c*.4,w,.55,.22,ry);
    for(const a of [-1,1]) this.soft(k,x+c*a*(w/2-.1),.45,z-s*a*(w/2-.1),.22,.28,.95,ry);
    const n=Math.max(2,Math.round(w/1.1)); for(let i=0;i<n;i++){ const o=(i+.5)*(w-.44)/n-(w-.44)/2; this.soft(k,x+c*o+s*.08,.48,z-s*o+c*.08,(w-.44)/n-.03,.13,.66,ry); } this.solid(x,z,Math.abs(c)*w+Math.abs(s)*.95,Math.abs(s)*w+Math.abs(c)*.95); }
  bed(x:number,z:number,w=2.1){ this.box('teak',x,0,z,w+.2,.4,2.3); this.soft('linen',x,.38,z,w,.3,2.2); this.soft('silk',x,.63,z+.55,w+.05,.1,.8);
    for(const a of [-1,1]) this.soft('linen',x+a*w/4,.66,z-.8,w/2.5,.2,.48); this.box('teak',x,0,z-1.25,w+.5,1.5,.14); this.solid(x,z,w+.3,2.4); }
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
