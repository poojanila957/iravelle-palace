import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { Kit, makeMats, type Solid } from './kit';
import { zones, shells } from './zones';
import { places, byId, origin, type Place } from './places';
import { loadBaked } from './baked';

type Built = { group:THREE.Group; solids:Solid[] };
const originOf=(p:Place):[number,number,number]=> p.id==='canopy' ? [origin(byId.hall)[0],11.4,origin(byId.hall)[2]] : origin(p);

function useWorld(){
  return useMemo(()=>{ const mats=makeMats(); const cache:Record<string,Built>={}, shell:Record<string,THREE.Group>={};
    const build=(id:string)=> cache[id] ??= (()=>{ const k=new Kit(mats); zones[id](k); const group=k.finish(); group.position.set(...originOf(byId[id])); loadBaked(id,group,mats); return { group, solids:k.solids }; })();
    const outer=(id:string)=> shell[id] ??= (()=>{ const k=new Kit(mats); shells[id](k); const g=k.finish(); g.position.set(...origin(byId[id])); loadBaked('shell-'+id,g,mats); return g; })();
    const g=new Kit(mats); g.floor('earth',0,-10,520,520,-.45);
    for(const p of places) for(const to of p.links){ if(p.id>to||p.id==='canopy'||to==='canopy') continue; const a=origin(p), b=origin(byId[to]), len=Math.hypot(b[0]-a[0],b[2]-a[2]); g.box('floor',(a[0]+b[0])/2,-.46,(a[2]+b[2])/2,3,.06,len,Math.atan2(b[0]-a[0],b[2]-a[2])); }
    let s=3; const r=()=>(s=(s*16807)%2147483647)/2147483647;
    for(let i=0;i<260;i++){ const x=(r()-.5)*460, z=(r()-.5)*460-10; if(places.every(p=>{const o=origin(p); return Math.abs(x-o[0])>p.w/2+10||Math.abs(z-o[2])>p.d/2+10;})) g.tree(x,z,1.2+r(),false,true); }
    return { build, outer, ground:g.finish() }; },[]);
}

export interface View { pos:[number,number,number]; yaw:number; pitch:number }
function startView(p:Place,v=0):View{ const o=originOf(p);
  const cam=new URLSearchParams(location.search).get('cam')?.split(',').map(Number);
  if(cam) return {pos:[o[0]+cam[0],o[1]+cam[1],o[2]+cam[2]],yaw:cam[3],pitch:cam[4]};
  if(p.views){ const w=p.views[v]; return {pos:[o[0]+w.x,o[1]+w.y,o[2]+w.z],yaw:w.yaw,pitch:w.pitch}; }
  return {pos:[o[0]+p.start.x,o[1]+1.65,o[2]+p.start.z],yaw:p.start.yaw,pitch:.04}; }

function Rig({place,view,solids}:{place:Place;view:number;solids:Solid[]}){
  const {camera,gl,size}=useThree(); const look=useRef({yaw:0,pitch:0}), target=useRef<THREE.Vector3|null>(null), keys=useRef(new Set<string>());
  useEffect(()=>{ const s=startView(place,view); camera.position.set(...s.pos); look.current={yaw:s.yaw,pitch:s.pitch}; target.current=null; },[place,view,camera]);
  useEffect(()=>{ const c=camera as THREE.PerspectiveCamera; c.fov=size.width<size.height?78:58; c.updateProjectionMatrix(); },[size,camera]);
  const free=(x:number,z:number)=>{ const o=originOf(place); const lx=x-o[0], lz=z-o[2];
    if(Math.abs(lx)>place.w/2-.4||Math.abs(lz)>place.d/2-.4) return false;
    return !solids.some(s=>Math.abs(lx-s.x)<s.w/2+.3&&Math.abs(lz-s.z)<s.d/2+.3); };
  useEffect(()=>{ const el=gl.domElement; let down:{x:number;y:number;moved:number}|null=null;
    const pd=(e:PointerEvent)=>{ down={x:e.clientX,y:e.clientY,moved:0}; el.setPointerCapture(e.pointerId); };
    const pm=(e:PointerEvent)=>{ if(!down) return; const dx=e.clientX-down.x, dy=e.clientY-down.y; down.x=e.clientX; down.y=e.clientY; down.moved+=Math.abs(dx)+Math.abs(dy);
      look.current.yaw+=dx*.004; look.current.pitch=THREE.MathUtils.clamp(look.current.pitch+dy*.003,-.8,.8); };
    const pu=(e:PointerEvent)=>{ if(down&&down.moved<8&&place.kind==='walk'){ const b=el.getBoundingClientRect(), ray=new THREE.Raycaster();
        ray.setFromCamera(new THREE.Vector2((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1),camera);
        const hit=ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),-originOf(place)[1]),new THREE.Vector3()); if(hit) target.current=hit; } down=null; };
    const kd=(e:KeyboardEvent)=>{ if(e.key.startsWith('Arrow')) e.preventDefault(); keys.current.add(e.key.toLowerCase()); };
    const ku=(e:KeyboardEvent)=>keys.current.delete(e.key.toLowerCase()); const blur=()=>keys.current.clear();
    el.addEventListener('pointerdown',pd); el.addEventListener('pointermove',pm); el.addEventListener('pointerup',pu); addEventListener('keydown',kd); addEventListener('keyup',ku); addEventListener('blur',blur);
    return ()=>{ el.removeEventListener('pointerdown',pd); el.removeEventListener('pointermove',pm); el.removeEventListener('pointerup',pu); removeEventListener('keydown',kd); removeEventListener('keyup',ku); removeEventListener('blur',blur); }; },[gl,camera,place,solids]);
  useFrame((_,dt)=>{ dt=Math.min(dt,.05); const k=keys.current, l=look.current;
    if(k.has('q')) l.yaw+=dt*1.6; if(k.has('e')) l.yaw-=dt*1.6;
    if(place.kind==='walk'){ const f=+(k.has('w')||k.has('arrowup'))-+(k.has('s')||k.has('arrowdown')), r=+(k.has('d'))-+(k.has('a'));
      l.yaw+=(+k.has('arrowleft')-+k.has('arrowright'))*dt*1.6;
      let mx=(-Math.sin(l.yaw)*f+Math.cos(l.yaw)*r), mz=(-Math.cos(l.yaw)*f-Math.sin(l.yaw)*r);
      if(f||r) target.current=null; else if(target.current){ const dx=target.current.x-camera.position.x, dz=target.current.z-camera.position.z, d=Math.hypot(dx,dz); if(d<.2) target.current=null; else { mx=dx/d; mz=dz/d; } }
      const step=4.2*dt, p=camera.position; if(mx||mz){ if(free(p.x+mx*step,p.z)) p.x+=mx*step; if(free(p.x,p.z+mz*step)) p.z+=mz*step; } }
    camera.rotation.set(l.pitch,l.yaw,0,'YXZ'); });
  return null;
}

function Sun({place,shadows}:{place:Place;shadows:boolean}){ const ref=useRef<THREE.DirectionalLight>(null!); const o=originOf(place);
  useEffect(()=>{ const l=ref.current; l.target.position.set(...o); l.target.updateMatrixWorld(); },[place]);
  return <directionalLight ref={ref} position={[o[0]-28,o[1]+40,o[2]+30]} intensity={place.interior?0:2.6} color="#ffdcaa" castShadow={shadows&&!place.interior}
    shadow-mapSize={[2048,2048]} shadow-camera-left={-34} shadow-camera-right={34} shadow-camera-top={34} shadow-camera-bottom={-34} shadow-camera-far={120} shadow-bias={-.0004} shadow-normalBias={.04}/>; }

const camHeight=()=>Number(new URLSearchParams(location.search).get('cam')?.split(',')[1]??0);
function Scene({place,view,go,info,setInfo,markers,overlay}:{overlay:React.RefObject<HTMLDivElement>;place:Place;view:number;go:(id:string)=>void;info:number|null;setInfo:(n:number|null)=>void;markers:boolean}){
  const world=useWorld(); const built=world.build(place.id); const o=originOf(place);
  const phone=typeof matchMedia!=='undefined'&&matchMedia('(pointer:coarse)').matches;
  const exterior=places.filter(p=>!p.interior&&p.id!=='canopy');
  return <>
    <color attach="background" args={[place.id==='amber'?'#1a130e':'#e9d9bd']}/>
    <fog attach="fog" args={['#e9d9bd',...(o[1]+90<camHeight()?[300,900]:[90,320]) as [number,number]]}/>
    <hemisphereLight args={['#fff4e0',place.interior?'#b39870':'#8a7452',place.interior?(place.id==='amber'?1:1.8):1.3]}/>
    <Sun place={place} shadows={!phone}/>
    {place.interior && [-.25,.25].map(f=><pointLight key={f} position={[o[0]+place.w*f,3.2,o[2]]} intensity={place.id==='amber'?28:26} distance={24} color="#ffc27a"/>)}
    <primitive object={world.ground}/>
    {exterior.map(p=><primitive key={p.id} object={world.build(p.id).group}/>)}
    {Object.keys(shells).filter(id=>id!==place.id&&!(id==='hall'&&place.id==='canopy')).map(id=><primitive key={'s'+id} object={world.outer(id)}/>)}
    {place.id==='canopy'&&<mesh position={[o[0],5.6,o[2]]}><boxGeometry args={[24,11,20]}/><meshStandardMaterial color="#cbab80"/></mesh>}
    {(place.interior||place.id==='canopy')&&<primitive object={built.group}/>}
    {markers&&place.info.map((n,i)=><Html portal={overlay} key={place.id+i} position={[o[0]+n.at[0],o[1]+n.at[1],o[2]+n.at[2]]} center zIndexRange={[20,10]}>
      <button className="pin" aria-expanded={info===i} aria-label={n.title} onClick={()=>setInfo(info===i?null:i)}>i</button></Html>)}
    {markers&&place.links.map(id=>{ const to=byId[id], a=originOf(place), b=originOf(to); let dx=b[0]-a[0], dz=b[2]-a[2]; if(!dx&&!dz) dz=1; const len=Math.hypot(dx,dz);
      const r=Math.min((place.w/2-1.2)/Math.abs(dx/len||1e-6),(place.d/2-1.2)/Math.abs(dz/len||1e-6));
      return <Html portal={overlay} key={place.id+id} position={[a[0]+dx/len*r,a[1]+1.3,a[2]+dz/len*r]} center zIndexRange={[20,10]}><button className="way" onClick={()=>go(id)}><span aria-hidden>➜</span> {to.name}</button></Html>; })}
    <Rig place={place} view={view} solids={built.solids}/>
  </>;
}

const still=(id:string)=>`/stills/${id}.jpg`;
export default function Explorer(){
  const [id,setId]=useState('sal'), [view,setView]=useState(0), [entered,setEntered]=useState(false), [tour,setTour]=useState(false), [map,setMap]=useState(false),
    [info,setInfo]=useState<number|null>(null), [fade,setFade]=useState(false), [full,setFull]=useState(false), [shot,setShot]=useState(false);
  const wrap=useRef<HTMLDivElement>(null), overlay=useRef<HTMLDivElement>(null!); const place=byId[id];
  useEffect(()=>{ const q=new URLSearchParams(location.search); const p=q.get('place'); if(p&&byId[p]) setId(p); if(q.has('shot')){ setShot(true); setEntered(true); } setView(Number(q.get('view')||0));
    const c=document.createElement('canvas'); if(!c.getContext('webgl2')) setTour(true);
    const f=()=>setFull(!!document.fullscreenElement); document.addEventListener('fullscreenchange',f); return ()=>document.removeEventListener('fullscreenchange',f); },[]);
  const go=(to:string)=>{ setFade(true); setMap(false); setInfo(null); setTimeout(()=>{ setId(to); setView(0); history.replaceState(null,'',`?place=${to}`); setTimeout(()=>setFade(false),250); },300); };
  const toggleFull=()=>{ const el=wrap.current!; if(document.fullscreenElement) return void document.exitFullscreen(); if(el.requestFullscreen) return void el.requestFullscreen(); setFull(v=>!v); };
  const idx=places.indexOf(place);
  return <div ref={wrap} className={`explorer ${full?'is-full':''}`}>
    {!entered ? <div className="x-entry" style={{backgroundImage:`url(${still(id)})`}}><div>
        <p className="eyebrow">Explore in 3D</p><h1>{place.name}</h1><p>Walk through sixteen places of a fictional palace. No large download: the estate is drawn on your device.</p>
        <p><button className="btn" onClick={()=>setEntered(true)}>Enter the palace</button> <button className="btn ghost" onClick={()=>{setTour(true);setEntered(true);}}>Still-image tour</button></p></div></div>
    : tour ? <div className="x-entry" style={{backgroundImage:`url(${still(id)})`}}><div><h1>{place.name}</h1><p>{place.info[0].text}</p>
        <p><button className="btn ghost" onClick={()=>go(places[(idx+15)%16].id)}>Previous</button> <button className="btn" onClick={()=>go(places[(idx+1)%16].id)}>Next place</button></p></div></div>
    : <Canvas shadows dpr={[1,1.6]} camera={{fov:58,near:.1,far:600}} gl={{antialias:true,preserveDrawingBuffer:shot}} tabIndex={0} aria-label={`3D view of ${place.name}`} style={{touchAction:'none'}}>
        <Scene place={place} view={view} go={go} info={info} setInfo={setInfo} markers={!shot} overlay={overlay}/></Canvas>}
    <div ref={overlay} className="x-overlay"/>
    <div className={`x-fade ${fade?'on':''}`}/>
    {entered&&!shot&&<>
      <div className="x-label"><small>{place.n} of 16 · {place.facility}</small><strong>{place.name}</strong></div>
      {info!==null&&<div className="x-info" role="status"><strong>{place.info[info].title}</strong><p>{place.info[info].text}</p><button onClick={()=>setInfo(null)}>Close</button></div>}
      <div className="x-bar">
        {!tour&&place.views?.map((v,i)=><button key={v.label} aria-pressed={view===i} onClick={()=>setView(i)}>{v.label}</button>)}
        <button aria-expanded={map} onClick={()=>setMap(!map)}>Estate map</button><button onClick={toggleFull}>{full?'Exit full screen':'Full screen'}</button><a href="/">Return to website</a></div>
      {!tour&&place.kind==='walk'&&<p className="x-help">Drag to look · tap or click the floor to move · WASD or arrow keys</p>}
      {map&&<div className="x-map" role="dialog" aria-label="Estate map"><svg viewBox="100 -40 600 610">
        {places.flatMap(p=>p.links.filter(l=>p.id<l).map(l=><line key={p.id+l} x1={p.map[0]} y1={p.map[1]} x2={byId[l].map[0]} y2={byId[l].map[1]}/>))}
        {places.map(p=><g key={p.id} tabIndex={0} role="button" aria-label={p.name} className={p.id===id?'here':''} onClick={()=>go(p.id)} onKeyDown={e=>e.key==='Enter'&&go(p.id)}>
          <circle cx={p.map[0]} cy={p.map[1]} r="17"/><text x={p.map[0]} y={p.map[1]+5}>{p.n}</text><text className="nm" x={p.map[0]} y={p.map[1]+31}>{p.name}</text></g>)}
        </svg><button onClick={()=>setMap(false)}>Close map</button></div>}
    </>}
  </div>;
}
