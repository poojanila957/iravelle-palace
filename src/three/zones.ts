import { Kit } from './kit';
const PI=Math.PI;
/** room shell: floor, walls, ceiling. North wall gets arched openings on to the garden. */
function room(k:Kit,w:number,d:number,h:number,wall:'plaster'|'stone'|'dark'='plaster',north=3){
  k.floor('marble',0,0,w+1,d+1);
  k.wall(wall,-w/2-.25,0,.5,d+1,h); k.wall(wall,w/2+.25,0,.5,d+1,h); k.wall(wall,0,d/2+.25,w,.5,h);
  if(north){ k.arches(wall,0,-d/2,w,h,north,0,.45,.6,.82); k.wall('stone',0,-d/2+.1,w,.15,.02); k.solid(0,-d/2,w,.5);
    k.floor('floor',0,-d/2-3,w,6); k.box('hedge',0,0,-d/2-5.5,w,1.1,.8); for(let x=-w/2+1.5;x<w/2;x+=3.2) k.tree(x,-d/2-7,.8); }
  else k.wall(wall,0,-d/2-.25,w,.5,h);
  k.box('teak',0,h,0,w+1,.3,d+1); for(let z=-d/2+1.5;z<d/2;z+=2.4) k.box('dark',0,h-.22,z,w,.22,.22);
}
const facade=(k:Kit,w:number,d:number,h:number,n:number)=>{ // exterior of an interior space, seen from outside
  k.box('stone',0,0,0,w,h,d); k.box('shade',0,h,0,w+.8,.4,d+.8);
  for(let i=0;i<n;i++){ const x=-w/2+w/n*(i+.5); k.box('shade',x,.2,d/2+.05,w/n*.5,h*.55,.1); k.add('shade',new (THREE.CircleGeometry)(w/n*.25,16,0,PI),x,h*.55+.2,d/2+.11); }
  for(const a of [-1,1]) for(const b of [-1,1]) k.chhatri(a*(w/2-1.2),h+.4,b*(d/2-1.2),1);
};
import * as THREE from 'three';
export const shells:Record<string,(k:Kit)=>void>={
  hall:k=>{ facade(k,26,24,11,5); k.dome('plaster',0,17.5,0,2.2); },
  teak:k=>facade(k,14,10,5,3), champa:k=>facade(k,18,12,5.5,3), tamarind:k=>facade(k,20,13,6,4),
  cardamom:k=>facade(k,19,19,7,4), amber:k=>facade(k,13,15,6,3),
};
export const zones:Record<string,(k:Kit)=>void>={
  sal(k){ k.floor('floor',0,0,18,32);
    k.arches('stone',0,-9,8,12,1,0,2,.64,.82); for(const s of [-1,1]){ k.arches('stone',s*9.5,-9,11,7.5,3,0,1.4,.66,.76); k.box('shade',s*5,0,-9,2,13.5,2.4); k.chhatri(s*5,13.5,-9,1.3); k.chhatri(s*13.5,7.8,-9,1); }
    k.box('stone',0,12.3,-9,8,1.6,2); k.chhatri(0,13.9,-9,2); k.pool(-0,3,5,9);
    for(let z=-4;z<=14;z+=4.5) for(const s of [-1,1]){ k.tree(s*12.5,z,1,true); k.lamp(s*3.8,z); } },
  hall(k){ k.floor('marble',0,0,22,26); k.wall('stone',-11.3,0,.6,26,10); k.wall('stone',11.3,0,.6,26,10);
    k.arches('stone',0,13,22,10,3,0,.6,.6,.8); k.arches('stone',0,-13,22,10,3,0,.6,.6,.8);
    for(const x of [-7,7]) for(let z=-9;z<=9;z+=4.5) k.column(x,z,8.4,.4);
    for(const x of [-7,7]) k.box('shade',x,8.4,0,1,.5,26); k.box('plaster',0,10,0,23,.3,27);
    for(let z=-9;z<=9;z+=4.5) for(let s=0;s<5;s++){ const x=-5.6+s*2.8; k.box('silk',x,7.6-Math.sin((s+.5)/5*PI)*1.1,z,2.85,.06,2.4); }
    for(const x of [-4.5,4.5]){ k.sofa(x,4,2.6,x<0?PI/2:-PI/2,'silk'); k.table(x*.6,4,1,1.8,.42,'brass'); k.cyl('flower',x*.6,.5,4,.22,.3,.3); }
    k.pool(0,-3,3,3,'marble'); for(const x of [-9,9]) for(const z of [-10,0,10]) k.lamp(x,z); },
  neem(k){ k.floor('floor',0,0,34,34);
    for(const s of [-1,1]){ k.arches('stone',0,s*15,30,6,7); k.arches('stone',s*15,0,30,6,7,PI/2); k.arches('plaster',0,s*18,34,7.5,7,0,.5); k.arches('plaster',s*18,0,34,7.5,7,PI/2,.5); }
    for(const a of [-1,1]) for(const b of [-1,1]){ k.box('stone',a*16.5,0,b*16.5,4,7.5,4); k.chhatri(a*16.5,7.5,b*16.5,1.6); k.tree(a*8.5,b*8.5,1.5); for(const [x,z] of [[3,3],[12,3],[3,12]]) k.lamp(a*x,b*z); }
    k.pool(0,0,5,5,'marble'); for(const s of [-1,1]){ k.pool(0,s*7.3,1.2,8,'marble'); k.pool(s*7.3,0,8,1.2,'marble'); } k.cyl('marble',0,0,0,.8,.7,.5); k.dome('brass',0,.7,0,.3); },
  teak(k){ room(k,9,7,3.6,'plaster',2); k.bed(-2,-1.3); k.box('teak',4.1,0,-.5,.8,.55,2.6); k.box('silk',4.1,.55,-.5,.75,.15,2.5); k.solid(4.1,-.5,.9,2.7);
    k.wall('plaster',-1.9,1.4,.2,2.6,2.6); k.table(-3.6,2.2,.8,1.6,.75); k.table(1.6,1.4,.9,.9,.45,'brass'); k.chair(1.6,2.3,0); k.chair(.7,1.4,-PI/2); k.box('terra',0,.005,.2,4,.02,3); k.lamp(-3.9,-2.9); k.lamp(.1,-2.9); },
  champa(k){ room(k,14,9,3.8,'plaster',4); k.bed(4,-1.6,2.3); k.wall('plaster',1.2,-1.8,.2,3.4,3); k.sofa(-3,1.9,3,PI,'terra'); k.sofa(-5.6,-.4,2.2,PI/2,'terra'); k.table(-3,-.2,1.4,.9,.4); k.box('terra',-3,.005,.2,5,.02,3.6);
    k.cyl('linen',5.4,0,2.8,.6,.65,.85); k.solid(5.4,2.8,1.8,1.8); for(let a=0;a<8;a++) k.add('flower',new THREE.CircleGeometry(.18,8),-3+Math.cos(a*PI/4)*.45,.02,3.4+Math.sin(a*PI/4)*.45,0,-PI/2); k.lamp(-6.4,3.9); k.lamp(6.4,-3.9); },
  tamarind(k){ room(k,17,11,4.2,'plaster',5); k.table(-6,-2.6,2,1,.76,'dark'); k.chair(-6,-1.7,0); k.wall('dark',-4,-3.4,.25,4,3); k.box('dark',-8,0,0,.5,2.6,4); k.solid(-8,0,.5,4);
    k.sofa(0,2,3.2,PI,'silk'); k.sofa(-2.4,-.2,2.2,PI/2,'silk'); k.sofa(2.4,-.2,2.2,-PI/2,'silk'); k.table(0,0,1.6,1,.4,'brass'); k.box('green',0,.005,.3,6,.02,4.6); k.wall('dark',3.6,-2.6,.25,5.4,3.2); k.bed(5.8,-2.2,2.3);
    k.cyl('linen',7,0,3.6,.6,.65,.85); k.solid(7,3.6,1.8,1.8); k.table(-5.5,4.2,3,.8,.9,'dark'); k.lamp(-8,-5); k.lamp(8,-5); },
  vana(k){ k.floor('floor',0,0,32,26); for(const s of [-1,1]) k.wall('stone',s*15.5,0,.8,25,3.6); k.wall('stone',0,-12.5,31,.8,3.6); k.wall('stone',-10,12.5,11,.8,3.6); k.wall('stone',10,12.5,11,.8,3.6);
    for(const x of [-12,-8,-4]) for(const z of [-9,-3]) k.column(x,z,4,.28); k.box('stone',-8,4,-6,9.6,.35,7.6); k.chhatri(-8,4.35,-6,1.8); k.sofa(-8,-8,3.4,0,'silk'); k.sofa(-10.4,-5.6,2.4,PI/2,'silk'); k.table(-8,-5.8,1.6,1.2,.4,'brass');
    k.pool(5,-3,9,6,'marble'); for(const z of [-5,-1]){ k.box('teak',12,0,z,1,.4,2.2); k.box('linen',12,.4,z,.9,.12,2.1); k.solid(12,z,1,2.2); }
    k.box('plaster',9,0,-10.5,12,4.2,3); k.arches('stone',9,-8.8,12,4.2,4,0,.4); k.chhatri(4,4.5,-10.5,1); k.chhatri(14,4.5,-10.5,1);
    k.floor('lawn',8,7,13,9,.02); for(const [x,z] of [[4,9],[13,9],[13,4],[-13,8]]) k.tree(x,z,1.1); k.table(-6,5,3.6,1.3,.76); for(const x of [-7.2,-6,-4.8]){ k.chair(x,6.1,0); k.chair(x,3.9,PI); }
    for(const x of [-3,3]) k.lamp(x,11); for(const x of [0,10]) k.lamp(x,1); },
  cardamom(k){ room(k,18,18,6,'stone',0); for(const x of [-5.5,5.5]) for(const z of [-5,1,7]) k.column(x,z,6,.32);
    k.arches('shade',0,-8.6,12,4.5,3,0,.5,.62,.74,false); for(const x of [-4,0,4]) k.box('glow',x,.4,-8.9,1.4,1.2,.1);
    k.table(0,0,2,9,.76,'dark'); for(let z=-3.6;z<=3.6;z+=1.2){ k.chair(-1.5,z,-PI/2,'terra'); k.chair(1.5,z,PI/2,'terra'); k.cyl('brass',.0,.84,z,.14,.1,.18); }
    for(const x of [-7,7]) for(const z of [-4,2]){ k.table(x,z,1.3,1.3,.76); k.chair(x,z+1.1,0,'terra'); k.chair(x,z-1.1,PI,'terra'); k.lamp(x,z,.8); }
    for(const x of [-2.6,2.6]) for(const z of [-4,4]){ k.cyl('brass',x,4.2,z,.45,.25,.2); k.add('glow',new THREE.SphereGeometry(.18,10,8),x,4.15,z); k.cyl('dark',x,4.4,z,.02,1.6); } },
  amber(k){ room(k,12,14,4.6,'dark',0); for(const s of [-1,1]) for(let z=-5;z<=5;z+=2.5){ k.box('shade',s*5.9,1.3,z,.2,1.7,1.1); k.box('glow',s*5.75,1.5,z,.06,.35,.2); }
    k.table(0,-1,1.8,4.4,.76,'dark'); k.box('linen',0,.84,-1,.6,.01,4.2); for(let z=-2.6;z<=.7;z+=1.1){ k.chair(-1.4,z,-PI/2); k.chair(1.4,z,PI/2); k.cyl('linen',-.55,.85,z,.17,.02); k.cyl('linen',.55,.85,z,.17,.02); k.cyl('brass',0,.85,z,.05,.35); k.add('glow',new THREE.SphereGeometry(.05,8,6),0,1.26,z); }
    k.box('green',0,.005,-1,5,.02,8); k.arches('shade',0,-6.6,10,3.8,3,0,.3,.6,.76,false); for(const x of [-4.6,4.6]) k.lamp(x,5.8); },
  lotus(k){ k.floor('earth',0,0,30,26,-.3); k.box('water',0,-.2,0,28,.2,23);
    k.floor('marble',0,-1,12,12,.02); k.floor('floor',0,8,4,8,.02); for(const s of [-1,1]) k.floor('floor',s*10,-1,8,3,.02);
    for(const x of [-5,5]) for(const z of [-6,4]) k.column(x,z,4.2,.3,'plaster'); k.box('stone',0,4.2,-1,12,.35,12); k.dome('plaster',0,4.55,-1,3.2); for(const x of [-5,5]) for(const z of [-6,4]) k.chhatri(x,4.55,z,.6);
    for(const x of [-2.8,2.8]) for(const z of [-3.4,1]){ k.table(x,z,1.5,1.5,.74); k.box('linen',x,.82,z,1.55,.02,1.55); k.chair(x,z+1.2,0); k.chair(x,z-1.2,PI); k.lamp(x,z,.82); }
    for(const [x,z] of [[-9,5],[8,4],[10,-8],[-8,-8],[-11,-4],[6,8]]){ k.cyl('leaf2',x,.02,z,.7,.04,.7); k.add('glow',new THREE.SphereGeometry(.1,8,6),x,.18,z); } },
  longwater(k){ k.floor('floor',0,0,30,42); k.pool(0,-1,12,30,'marble');
    for(const s of [-1,1]){ for(let z=-12;z<=12;z+=6){ k.box('teak',s*9,0,z,2.2,.4,1); k.box('linen',s*9,.4,z,2.1,.12,.9); k.solid(s*9,z,2.2,1); k.cyl('brass',s*9,0,z+1.7,.05,2.5); k.cyl('green',s*9,2.4,z+1.7,1.4,.5,.05,8); }
      for(let z=-18;z<=18;z+=6) k.tree(s*13.6,z,.95,true); }
    k.arches('plaster',0,-19,18,5,5); for(const x of [-9,9]) k.chhatri(x,5.3,-19,1.2); },
  vanam(k){ k.floor('lawn',0,0,28,26,-.02); k.floor('floor',0,0,12,22,.01); k.pool(0,0,6,4,'stone');
    for(const [x,z] of [[-7,-5],[7,-5],[0,-9]]){ k.floor('teak',x,z,5,4,.08); for(const a of [-1,1]) for(const b of [-1,1]) k.column(x+a*2.2,z+b*1.7,3,.14,'plaster'); k.box('plaster',x,3,z,5,.25,4); k.dome('green',x,3.25,z,1.6); k.box('linen',x,.08,z,1,.7,2); k.solid(x,z,1,2); }
    for(let a=0;a<18;a++){ const t=a/18*PI*2, x=Math.cos(t)*13, z=Math.sin(t)*12; if(z<8) k.tree(x,z,1.2+(a%3)*.25); }
    for(const s of [-1,1]) for(const z of [-2,3,8]) k.lamp(s*3.8,z); },
  charbagh(k){ k.floor('floor',0,0,42,42,-.02); for(const a of [-1,1]) for(const b of [-1,1]){ k.floor('lawn',a*11,b*11,17,17,.01); k.box('hedge',a*11,0,b*2.9,17,.6,.6); k.box('hedge',a*2.9,0,b*11,.6,.6,17);
      for(const x of [6,11,16]) for(const z of [6,11,16]) (x===11&&z===11)?k.tree(a*x,b*z,1.3):k.add('flower',new THREE.IcosahedronGeometry(.5,0),a*x,.35,b*z); }
    k.pool(0,0,4,4,'marble'); for(const s of [-1,1]){ k.pool(0,s*12,1.6,18,'marble'); k.pool(s*12,0,18,1.6,'marble'); } k.chhatri(0,0,-20,2.2); },
  gulmohar(k){ k.floor('lawn',0,4,34,24); k.floor('marble',0,-11,30,10,.05);
    k.arches('stone',0,-7,28,6.5,7); k.wall('plaster',0,-15.5,30,.6,6.8); k.box('stone',0,6.8,-11,30,.4,10); for(const x of [-12,0,12]) k.chhatri(x,7.2,-11,1.3);
    k.table(0,-11,14,1.4,.8,'dark'); for(let x=-6;x<=6;x+=1.5){ k.chair(x,-12.1,PI); k.box('flower',x,.9,-11,.3,.2,.3); }
    for(const x of [-9,0,9]) for(const z of [1,8]){ k.cyl('linen',x,0,z,1.2,.78,1.2,24); k.lamp(x,z,.78); for(let a=0;a<6;a++) k.chair(x+Math.sin(a*PI/3)*1.8,z+Math.cos(a*PI/3)*1.8,a*PI/3); }
    for(const s of [-1,1]) for(let z=-4;z<=14;z+=6){ k.tree(s*15.5,z,1.3); } },
  ektara(k){ k.floor('floor',0,0,26,26); k.cyl('marble',0,0,0,5,.5,5,32); for(let a=0;a<8;a++){ const t=a*PI/4+PI/8; k.column(Math.cos(t)*4.6,Math.sin(t)*4.6,4.6,.26,'plaster'); }
    k.cyl('stone',0,4.6,0,5.4,.4,5.4,8); k.dome('plaster',0,5,0,3.4); for(const x of [-1,1]){ k.cyl('terra',x,.5,-1,.35,.5,.3); k.box('silk',x,.5,.3,1.2,.18,1); }
    for(let r=0;r<2;r++) for(let a=-3;a<=3;a++){ const t=a*.22; k.box('silk',Math.sin(t)*(7.6+r*1.6),0,Math.cos(t)*(7.6+r*1.6),1,.4,1,t); }
    for(const s of [-1,1]) for(const z of [-9,-2,6]){ k.tree(s*11,z,1.2); k.lamp(s*7,z); } },
  canopy(k){ k.floor('floor',0,0,22,18); for(const s of [-1,1]){ k.arches('stone',0,s*9,22,1.3,11,0,.3,.6,.7); k.arches('stone',s*11,0,18,1.3,9,PI/2,.3,.6,.7); }
    for(const a of [-1,1]) for(const b of [-1,1]) k.chhatri(a*9.6,0,b*7.6,1.5);
    for(const x of [-5,0,5]){ for(const a of [-1.6,1.6]) for(const b of [-1.6,1.6]) k.cyl('brass',x+a,0,b,.05,2.9); k.box('silk',x,2.9,0,3.5,.08,3.5);
      k.table(x,0,1.3,1.3,.7,'brass'); k.chair(x,1.2,0,'terra'); k.chair(x,-1.2,PI,'terra'); k.cyl('linen',x,.78,0,.2,.25,.1); }
    for(const x of [-8,8]) k.lamp(x,6); },
};
