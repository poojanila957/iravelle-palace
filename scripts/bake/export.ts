/** Writes the triangles of every place to build/geo/, grouped by material, for Blender. */
import * as THREE from 'three';
import { writeFileSync, mkdirSync } from 'node:fs';
import { Kit, type Mats } from '../../src/three/kit';
import { zones, shells } from '../../src/three/zones';
const mats = new Proxy({} as Record<string,THREE.Material>, { get:(t,k:string)=> t[k] ??= Object.assign(new THREE.MeshStandardMaterial(), { name:k }) }) as unknown as Mats;
mkdirSync('build/geo', { recursive:true });
const all = [...Object.entries(zones), ...Object.entries(shells).map(([k,v]) => ['shell-'+k, v] as const)];
for (const [id, make] of all) {
  const kit = new Kit(mats); make(kit);
  const parts: { mat:string; count:number }[] = [], chunks: Buffer[] = [];
  for (const m of kit.finish().children as THREE.Mesh[]) {
    const g = m.geometry; parts.push({ mat:(m.material as THREE.Material).name, count:g.attributes.position.count });
    for (const a of ['position','uv']) { const x = g.attributes[a].array as Float32Array; chunks.push(Buffer.from(x.buffer, x.byteOffset, x.byteLength)); }
  }
  writeFileSync(`build/geo/${id}.bin`, Buffer.concat(chunks)); writeFileSync(`build/geo/${id}.json`, JSON.stringify(parts));
  console.log(id, parts.reduce((n,p)=>n+p.count/3,0), 'triangles');
}
