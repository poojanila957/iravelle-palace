import { useEffect, useRef, useState } from 'react';
import { places, byId } from './places';

// Each place is one wide photograph wrapped around the viewer (cylindrical look-around).
const VERT = '#version 300 es\nout vec2 q;void main(){q=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.;gl_Position=vec4(q,0,1);}';
const FRAG = `#version 300 es
precision highp float;in vec2 q;out vec4 o;uniform sampler2D t;uniform vec4 v;uniform float k,hz;
void main(){float cp=cos(v.y),sp=sin(v.y);vec3 d=vec3(q.x*v.z,q.y*v.w,1.);d.yz=vec2(d.y*cp+d.z*sp,d.z*cp-d.y*sp);
float u=(atan(d.x,d.z)+v.x)/6.2831853+.5;float h=d.y/length(d.xz);
o=textureGrad(t,vec2(u,hz-h*k),vec2(v.z/3000.,0),vec2(0,v.w/1000.));}`;

function Pano({ id, name }: { id: string; name: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'flat'>('loading');
  useEffect(() => {
    const c = ref.current!;
    const g = c.getContext('webgl2');
    if (!g) { setStatus('flat'); return; }
    const sh = (type: number, src: string) => { const s = g.createShader(type)!; g.shaderSource(s, src); g.compileShader(s); return s; };
    const prog = g.createProgram()!;
    g.attachShader(prog, sh(g.VERTEX_SHADER, VERT)); g.attachShader(prog, sh(g.FRAGMENT_SHADER, FRAG));
    g.linkProgram(prog); g.useProgram(prog);
    const U = (n: string) => g.getUniformLocation(prog, n);
    let yaw = 0, pitch = .05, vmax = 1.3, ready = false, raf = 0, down: [number, number] | null = null;
    let drift = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    const draw = () => {
      if (!ready) return;
      const w = c.clientWidth, h = c.clientHeight, r = Math.min(devicePixelRatio, 2);
      if (c.width !== Math.round(w * r) || c.height !== Math.round(h * r)) { c.width = Math.round(w * r); c.height = Math.round(h * r); }
      g.viewport(0, 0, c.width, c.height);
      const ty = Math.min(Math.tan(.68), Math.tan(.83) * h / w), tx = ty * w / h;
      const e = Math.atan(ty * 1.04), up = Math.atan(vmax * 1.15) - e, dn = Math.atan(vmax * .85) - e;
      pitch = Math.max(Math.min(-dn, 0), Math.min(Math.max(up, 0), pitch));
      g.uniform4f(U('v'), yaw, pitch, tx, ty); g.drawArrays(g.TRIANGLES, 0, 3);
    };
    const spin = () => { if (!drift) return; yaw += .0006; draw(); raf = requestAnimationFrame(spin); };
    const stop = () => { drift = false; cancelAnimationFrame(raf); };
    const tex = g.createTexture();
    const img = new Image();
    let gone = false;
    img.onload = () => {
      if (gone) return;
      g.bindTexture(g.TEXTURE_2D, tex); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, img);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.REPEAT); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
      g.generateMipmap(g.TEXTURE_2D);
      g.uniform1f(U('k'), img.width / img.height / 6.2831853 * 1.2); g.uniform1f(U('hz'), id === 'sal' ? .575 : .54);
      vmax = 3.14159 * img.height / img.width / 1.2; ready = true; setStatus('ready'); draw(); spin();
    };
    img.onerror = () => setStatus('flat');
    img.src = `/pano/${id}.jpg`;
    c.onpointerdown = (e) => { stop(); down = [e.clientX, e.clientY]; c.setPointerCapture(e.pointerId); };
    c.onpointerup = c.onpointercancel = () => { down = null; };
    c.onpointermove = (e) => { if (!down) return; yaw -= (e.clientX - down[0]) * .004; pitch += (e.clientY - down[1]) * .003; down = [e.clientX, e.clientY]; draw(); };
    c.onkeydown = (e) => {
      const k = ({ ArrowLeft: [-.1, 0], ArrowRight: [.1, 0], ArrowUp: [0, .05], ArrowDown: [0, -.05] } as Record<string, number[]>)[e.key];
      if (k) { e.preventDefault(); stop(); yaw += k[0]; pitch += k[1]; draw(); }
    };
    const ro = new ResizeObserver(draw); ro.observe(c);
    return () => { gone = true; stop(); ro.disconnect(); g.deleteTexture(tex); };
  }, [id]);
  return <>
    {status === 'flat'
      ? <img className="x-flat" src={`/pano/${id}.jpg`} alt={`Wide view of ${name}`} />
      : <canvas ref={ref} tabIndex={0} aria-label={`360 degree view of ${name}. Drag or use arrow keys to look around.`} />}
    {status === 'loading' && <p className="x-help">Loading the view…</p>}
  </>;
}

export default function Tour() {
  const [id, setId] = useState('sal'), [map, setMap] = useState(false), [about, setAbout] = useState(false), [full, setFull] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const place = byId[id], idx = places.indexOf(place), n = places.length;
  useEffect(() => {
    const p = new URLSearchParams(location.search).get('place'); if (p && byId[p]) setId(p);
    const f = () => setFull(!!document.fullscreenElement); document.addEventListener('fullscreenchange', f);
    return () => document.removeEventListener('fullscreenchange', f);
  }, []);
  const go = (to: string) => { setId(to); setMap(false); setAbout(false); history.replaceState(null, '', `?place=${to}`); };
  const toggleFull = () => {
    const el = wrap.current!;
    if (document.fullscreenElement) return void document.exitFullscreen();
    if (el.requestFullscreen) return void el.requestFullscreen();
    setFull((v) => !v);
  };
  return <div ref={wrap} className={`explorer ${full ? 'is-full' : ''}`}>
    <Pano key={id} id={id} name={place.name} />
    <div className="x-label"><small>{place.n} of {n} · {place.facility}</small><strong>{place.name}</strong></div>
    {about && <div className="x-info" role="status">{place.info.map((i) => <p key={i.title}><strong>{i.title}.</strong> {i.text}</p>)}<button onClick={() => setAbout(false)}>Close</button></div>}
    <div className="x-foot">
      <nav className="x-ways" aria-label="Walk on to">{place.links.map((l) => <button key={l} className="way" onClick={() => go(l)}><span aria-hidden>➜</span> {byId[l].name}</button>)}</nav>
      <div className="x-bar">
        <button onClick={() => go(places[(idx + n - 1) % n].id)}>Previous</button>
        <button onClick={() => go(places[(idx + 1) % n].id)}>Next</button>
        <button aria-expanded={about} onClick={() => setAbout(!about)}>About</button>
        <button aria-expanded={map} onClick={() => setMap(!map)}>Estate map</button>
        <button onClick={toggleFull}>{full ? 'Exit full screen' : 'Full screen'}</button>
        <a href="/">Return to website</a>
      </div>
    </div>
    {map && <div className="x-map" role="dialog" aria-label="Estate map"><svg viewBox="100 -40 600 610">
      {places.flatMap((p) => p.links.filter((l) => p.id < l).map((l) => <line key={p.id + l} x1={p.map[0]} y1={p.map[1]} x2={byId[l].map[0]} y2={byId[l].map[1]} />))}
      {places.map((p) => <g key={p.id} tabIndex={0} role="button" aria-label={p.name} className={p.id === id ? 'here' : ''} onClick={() => go(p.id)} onKeyDown={(e) => e.key === 'Enter' && go(p.id)}>
        <circle cx={p.map[0]} cy={p.map[1]} r="17" /><text x={p.map[0]} y={p.map[1] + 5}>{p.n}</text><text className="nm" x={p.map[0]} y={p.map[1] + 31}>{p.name}</text></g>)}
    </svg><button onClick={() => setMap(false)}>Close map</button></div>}
  </div>;
}
