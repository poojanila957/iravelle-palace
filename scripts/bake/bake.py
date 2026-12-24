"""Bakes soft light and shadow for each place with Blender and writes public/world/<id>.glb + <id>.jpg.
Run export.ts first (see docs/TECHNICAL.md). Usage: python3 scripts/bake/bake.py [id ...]"""
import bpy, bmesh, json, math, os, sys, time
import numpy as np, cv2

LIVE = {'leaf','leaf2','trunk','flower','glow','water','brass'}   # lit in the browser, but still cast shadows here
ALBEDO = {'stone':'cbab80','shade':'a98660','plaster':'eee5d2','floor':'d8c5a2','marble':'ece4d4','teak':'7a5434','dark':'5a3d29','brass':'b79455',
  'green':'355e4a','silk':'5f8a73','terra':'b56f4c','linen':'f3ecdd','leaf':'4d7a52','leaf2':'56784a','trunk':'5a4330','lawn':'6d8a52','hedge':'35573a',
  'earth':'b59a73','water':'3f7a70','glow':'ffd9a0','flower':'d9774f'}
ROOMS = {'hall':(22,26,10,1.0),'teak':(9,7,3.6,1.0),'champa':(14,9,3.8,1.0),'tamarind':(17,11,4.2,1.0),'cardamom':(18,18,6,.8),'amber':(12,14,4.6,.65)}
def lin(h): return [(int(h[i:i+2],16)/255)**2.2 for i in (0,2,4)]
def B(x,y,z): return (x,-z,y)     # three.js (y up) to Blender (z up)

def material(name):
    m = bpy.data.materials.new(name); m.use_nodes = True
    n = m.node_tree.nodes['Principled BSDF']; n.inputs['Base Color'].default_value = (*lin(ALBEDO[name]),1); n.inputs['Roughness'].default_value = .9
    if name == 'glow': n.inputs['Emission Color'].default_value = (*lin('ffb658'),1); n.inputs['Emission Strength'].default_value = 8
    return m

def obj(label, parts, mats):
    verts, faces, uvs, slots, me = [], [], [], [], bpy.data.meshes.new(label)
    bm = bmesh.new(); uvl = bm.loops.layers.uv.new('map')
    for i,(name,pos,uv) in enumerate(parts):
        me.materials.append(mats.setdefault(name, material(name)))
        vs = [bm.verts.new(B(*p)) for p in pos.tolist()]
        for t in range(0,len(vs),3):
            try: f = bm.faces.new(vs[t:t+3])
            except ValueError: continue
            f.material_index = i; f.smooth = True
            for k,l in enumerate(f.loops): l[uvl].uv = uv[t+k].tolist()
        bmesh.ops.remove_doubles(bm, verts=vs, dist=.0005)
    bm.to_mesh(me); bm.free(); me.set_sharp_from_angle(angle=math.radians(35))
    o = bpy.data.objects.new(label, me); bpy.context.collection.objects.link(o); return o

def light(kind, energy, color, loc=(0,0,0), **kw):
    l = bpy.data.lights.new(kind, kind); l.energy = energy; l.color = lin(color)
    for k,v in kw.items(): setattr(l,k,v)
    o = bpy.data.objects.new(kind, l); o.location = loc; bpy.context.collection.objects.link(o); return o

def bake(zone):
    t0 = time.time(); bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
    info = json.load(open(f'build/geo/{zone}.json')); raw = np.fromfile(f'build/geo/{zone}.bin', np.float32); at = 0; parts = []
    for p in info:
        n = p['count']; pos = raw[at:at+n*3].reshape(n,3); at += n*3; uv = raw[at:at+n*2].reshape(n,2); at += n*2; parts.append((p['mat'],pos,uv))
    mats = {}; still = obj('baked', [p for p in parts if p[0] not in LIVE], mats); live = [p for p in parts if p[0] in LIVE]
    live = obj('live', live, mats) if live else None
    size = 512 if zone.startswith('shell') else 1536

    w = bpy.data.worlds.new('sky'); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']
    bg.inputs['Color'].default_value = (*lin('e6dccb'),1); bg.inputs['Strength'].default_value = 1.0
    sun = light('SUN', 3.4, 'ffdcaa', angle=math.radians(4)); 
    from mathutils import Vector
    sun.rotation_euler = Vector(B(-28,40,30)).to_track_quat('Z','Y').to_euler()
    if zone in ROOMS:
        W,D,H,k = ROOMS[zone]
        a = light('AREA', W*D*1.1*k, 'ffe2b8', (0,0,H-.5), shape='RECTANGLE', size=W*.6, size_y=D*.6)
        for f in (-.28,.28): light('POINT', 70*k*H/4, 'ffc27a', B(W*f,H*.72,0), shadow_soft_size=.6)
    else:
        bpy.ops.mesh.primitive_plane_add(size=400, location=(0,0,-.47)); bpy.context.object.data.materials.append(material('earth'))

    # second UV set for the light map
    for o in bpy.context.selected_objects: o.select_set(False)
    still.select_set(True); bpy.context.view_layer.objects.active = still
    still.data.uv_layers.new(name='light'); still.data.uv_layers.active = still.data.uv_layers['light']
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0.0)
    bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale(); bpy.ops.uv.pack_islands(margin=2.5/size, margin_method='FRACTION', shape_method='AABB')
    bpy.ops.object.mode_set(mode='OBJECT')

    img = bpy.data.images.new('lm', size, size, alpha=True, float_buffer=True)
    for m in still.data.materials:
        node = m.node_tree.nodes.new('ShaderNodeTexImage'); node.image = img; m.node_tree.nodes.active = node
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 48; sc.cycles.max_bounces = 4; sc.cycles.sample_clamp_indirect = 4; sc.cycles.use_adaptive_sampling = False
    sc.render.threads_mode = 'AUTO'
    bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT','INDIRECT'}, margin=4, use_clear=True)

    px = np.empty(size*size*4, np.float32); img.pixels.foreach_get(px); px = px.reshape(size,size,4)
    rgb = np.clip(px[:,:,:3],0,None); used = rgb[px[:,:,3] > .5]
    scale = float(np.clip(np.percentile(used.max(1), 99), 1.0, 4.0))
    enc = (np.clip(rgb/scale,0,1)**(1/2.2)*255+.5).astype(np.uint8)
    enc = cv2.fastNlMeansDenoisingColored(enc[::-1,:,::-1].copy(), None, 4, 4, 5, 11)[::-1]   # OpenCV wants BGR, top row first
    os.makedirs('public/world', exist_ok=True)
    # glTF texture coordinates count from the top, so the image is saved top row first
    out = enc[::-1]
    if size > 1280: out = cv2.resize(out, (1280,1280), interpolation=cv2.INTER_AREA)   # keeps the download inside budget
    cv2.imwrite(f'public/world/{zone}.jpg', out, [cv2.IMWRITE_JPEG_QUALITY, 76])

    for o in bpy.context.scene.objects: o.select_set(o in (still,live))
    bpy.ops.export_scene.gltf(filepath=f'build/{zone}.glb', use_selection=True, export_materials='EXPORT', export_yup=True, export_animations=False)
    meta = 'public/world/light.json'; d = json.load(open(meta)) if os.path.exists(meta) else {}
    d[zone] = round(scale,3); json.dump(d, open(meta,'w'))
    print('BAKED', zone, round(scale,2), f'{time.time()-t0:.0f}s', flush=True)

for z in sys.argv[1:] or sorted(f[:-5] for f in os.listdir('build/geo') if f.endswith('.json')): bake(z)
