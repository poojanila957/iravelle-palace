import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import type { Mats } from './kit';

/** Scale factor for each light map, written by scripts/bake/bake.py */
let index:Promise<Record<string,number>>|null=null;
const lightIndex=()=> index ??= fetch('/world/light.json').then(r=>(r.ok?r.json():{}) as Promise<Record<string,number>>).catch(()=>({}) as Record<string,number>);

/** Swaps a procedurally built place for its baked model. On any failure the procedural one simply stays. */
export async function loadBaked(id:string,group:THREE.Group,mats:Mats){
  const scale=(await lightIndex())[id]; if(!scale) return;
  try{
    const [gltf,light]=await Promise.all([new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(`/world/${id}.glb`),new THREE.TextureLoader().loadAsync(`/world/${id}.jpg`)]);
    light.flipY=false; light.channel=1; light.colorSpace=THREE.SRGBColorSpace; light.anisotropy=4;
    const meshes:THREE.Mesh[]=[];
    gltf.scene.traverse(o=>{ const m=o as THREE.Mesh; if(!m.isMesh) return;
      const name=(m.material as THREE.Material).name.split('.')[0] as keyof Mats, live=mats[name]; if(!live) return;
      if(m.geometry.attributes.uv1){ m.material=new THREE.MeshBasicMaterial({map:live.map,color:live.color,lightMap:light,lightMapIntensity:scale*Math.PI}); }
      else { m.material=live; m.castShadow=false; m.receiveShadow=false; }
      meshes.push(m); });
    if(!meshes.length) return;
    group.clear(); group.add(gltf.scene);   // keep node transforms: compression stores scale and offset on them
  }catch(e){ console.warn('Baked model not loaded for',id,e); }
}
