"""Shared look for the "Same Night" scenes: materials, geometry helpers, mitten, sleeve, bottle, cup, camera."""
import bpy, bmesh, math, random, pathlib, os
from mathutils import Vector, Euler, Matrix, noise
ROOT = pathlib.Path(__file__).resolve().parents[2]
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene


def lin(h, a=1.0):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [((x + .055) / 1.055) ** 2.4 if x > .04045 else x / 12.92 for x in c] + [a]


class M:
    """small node-material builder"""
    def __init__(s, name, col="#ffffff", rough=.5, metal=0., **kw):
        s.m = bpy.data.materials.new(name); s.m.use_nodes = True; s.nt = s.m.node_tree
        s.b = s.nt.nodes["Principled BSDF"]; s.b.inputs["Base Color"].default_value = lin(col)
        s.b.inputs["Roughness"].default_value = rough; s.b.inputs["Metallic"].default_value = metal
        for k, v in kw.items():
            s.b.inputs[k.replace("_", " ")].default_value = v

    def n(s, t, **props):
        x = s.nt.nodes.new(t)
        for k, v in props.items():
            setattr(x, k, v)
        return x

    def l(s, a, b): s.nt.links.new(a, b)

    def noise(s, scale, detail=6, rough=.55, stretch=None):
        tc = s.n("ShaderNodeTexCoord"); mp = s.n("ShaderNodeMapping")
        if stretch: mp.inputs["Scale"].default_value = stretch
        t = s.n("ShaderNodeTexNoise"); t.inputs["Scale"].default_value = scale; t.inputs["Detail"].default_value = detail; t.inputs["Roughness"].default_value = rough
        s.l(tc.outputs["Object"], mp.inputs[0]); s.l(mp.outputs[0], t.inputs["Vector"]); return t.outputs["Fac"]

    def ramp(s, fac, stops):
        r = s.n("ShaderNodeValToRGB"); e = r.color_ramp.elements
        while len(e) < len(stops): e.new(.5)
        for el, (p, c) in zip(e, stops):
            el.position = p; el.color = lin(c) if isinstance(c, str) else (c, c, c, 1)
        s.l(fac, r.inputs[0]); return r.outputs[0]

    def bump(s, fac, strength, dist=.002):
        b = s.n("ShaderNodeBump"); b.inputs["Strength"].default_value = strength; b.inputs["Distance"].default_value = dist
        s.l(fac, b.inputs["Height"]); s.l(b.outputs[0], s.b.inputs["Normal"]); return s


# ---------------------------------------------------------------- geometry helpers
def obj(name, bm, mat, smooth=True):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    if smooth:
        for p in me.polygons: p.use_smooth = True
    o = bpy.data.objects.new(name, me); sc.collection.objects.link(o)
    if mat: me.materials.append(mat.m)
    if smooth:
        w = o.modifiers.new("wn", "WEIGHTED_NORMAL"); w.keep_sharp = True
    return o


def box(size, loc, mat, bev=.01, seg=3, rot=None, name="box"):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=size, verts=bm.verts)
    if bev: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=min(bev, min(size) * .49), segments=seg, affect="EDGES", profile=.5)
    o = obj(name, bm, mat, bev > 0); o.location = loc
    if rot: o.rotation_euler = rot
    return o


def tube(pts, r, mat, res=6, name="tube"):
    cu = bpy.data.curves.new(name, "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = r; cu.bevel_resolution = res; cu.use_fill_caps = True
    sp = cu.splines.new("NURBS"); sp.points.add(len(pts) - 1)
    for p, q in zip(sp.points, pts): p.co = (*q, 1)
    sp.use_endpoint_u = True; sp.order_u = 3
    o = bpy.data.objects.new(name, cu); sc.collection.objects.link(o); cu.materials.append(mat.m); return o


knit = M("knit", "#DCC9A6", .95, Sheen_Weight=.6, Sheen_Roughness=.5)
tc_ = knit.n("ShaderNodeTexCoord"); sp_ = knit.n("ShaderNodeSeparateXYZ"); knit.l(tc_.outputs["Object"], sp_.inputs[0])
def _m(op, a, b=None):
    x = knit.n("ShaderNodeMath", operation=op)
    for i, v in enumerate((a, b)):
        if v is None: continue
        if isinstance(v, (int, float)): x.inputs[i].default_value = v
        else: knit.l(v, x.inputs[i])
    return x.outputs[0]
_ang = _m("ARCTAN2", sp_.outputs["X"], sp_.outputs["Y"]); _u = _m("MULTIPLY", _ang, 17.0)
_col = _m("ABSOLUTE", _m("SINE", _u)); _v = _m("ADD", _m("MULTIPLY", sp_.outputs["Z"], 900.0), _m("MULTIPLY", _col, 2.6))
_st = _m("MULTIPLY", _m("POWER", _col, .6), _m("ADD", _m("MULTIPLY", _m("SINE", _v), .5), .6))
knit.bump(_st, 1.0, .004); knit.l(knit.ramp(_st, [(0, "#8E7A58"), (.5, "#CDB88F"), (1, "#EBDCBC")]), knit.b.inputs["Base Color"])
coat = M("coat", "#33453F", .95, Sheen_Weight=.5, Sheen_Roughness=.45); coat.l(coat.ramp(coat.noise(260, 4, .75), [(.3, "#1E2C28"), (.55, "#3B5049"), (.8, "#6B8077")]), coat.b.inputs["Base Color"]); coat.bump(coat.noise(420, 3), .8, .002)
def sleeve(p0, p1, r0, r1, mat, wr=.0, n=70, name="sleeve"):
    p0, p1 = Vector(p0), Vector(p1); ax = (p1 - p0); Ln = ax.length; bm = bmesh.new(); rows = []
    for i in range(n + 1):
        k = i / n; row = []
        for j in range(64):
            a = j / 64 * math.tau
            r = r0 + (r1 - r0) * k + wr * (math.sin(k * 26 + 1.6 * math.sin(a + k * 3)) * .6 + .5 * math.sin(k * 47 + 2.2 * math.sin(a * 2 + 1))) * min(1, k * 6)
            row.append(bm.verts.new((r * math.cos(a), r * math.sin(a), k * Ln)))
        rows.append(row)
    for i in range(n):
        for j in range(64): bm.faces.new((rows[i][j], rows[i][(j + 1) % 64], rows[i + 1][(j + 1) % 64], rows[i + 1][j]))
    o = obj(name, bm, mat); o.location = p0; o.rotation_euler = ax.to_track_quat("Z", "Y").to_euler(); return o


def grid(nx, ny, sx, sy, fn, mat, name="cloth"):
    """cloth-like sheet: fn(x, y) -> z, in object space"""
    bm = bmesh.new(); v = [[bm.verts.new((sx * (i / nx - .5), sy * (j / ny - .5), fn(sx * (i / nx - .5), sy * (j / ny - .5)))) for j in range(ny + 1)] for i in range(nx + 1)]
    for i in range(nx):
        for j in range(ny): bm.faces.new((v[i][j], v[i + 1][j], v[i + 1][j + 1], v[i][j + 1]))
    return obj(name, bm, mat)


def lathe(prof, mat, seg=96, name="lathe"):
    bm = bmesh.new(); rows = [[bm.verts.new((r * math.cos(j / seg * math.tau), r * math.sin(j / seg * math.tau), z)) for j in range(seg)] for r, z in prof]
    for a, b in zip(rows, rows[1:]):
        for j in range(seg): bm.faces.new((a[j], a[(j + 1) % seg], b[(j + 1) % seg], b[j]))
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return obj(name, bm, mat)


def clear_glass(name="cupglass", ior=1.45, tint="#FFFFFF"):
    """glass that still lets light through to the table (no caustics needed)"""
    g = M(name, tint, .0, 0, Transmission_Weight=1., IOR=ior); lp = g.n("ShaderNodeLightPath"); t = g.n("ShaderNodeBsdfTransparent"); x = g.n("ShaderNodeMixShader")
    t.inputs[0].default_value = (.93, .95, .93, 1); g.l(lp.outputs["Is Shadow Ray"], x.inputs[0]); g.l(g.b.outputs[0], x.inputs[1]); g.l(t.outputs[0], x.inputs[2]); g.l(x.outputs[0], g.nt.nodes["Material Output"].inputs["Surface"]); return g


def ridges(x, y, f=1., seed=0.):
    """soft fabric folds"""
    p = Vector((x * f, y * f, seed)); w = noise.noise_vector(p * 1.3) * .55
    n1 = 1 - abs(noise.noise(p * 2.1 + w)); n2 = 1 - abs(noise.noise(p * 4.7 + w * 2 + Vector((5, 1, 2))))
    return .7 * n1 ** 5 + .3 * n2 ** 4 + .35 * noise.noise(p * .8)


def aim(fingers, up):
    """rotation for a mitten: fingertips along `fingers`, back of the hand facing `up`"""
    z = Vector(fingers).normalized(); y = Vector(up); y = (y - z * y.dot(z)).normalized(); x = y.cross(z)
    return Matrix((x, y, z)).transposed().to_euler()


def mitten(loc, rot, curl=True):
    mb = bpy.data.metaballs.new("mit"); mb.resolution = .006; mb.render_resolution = .0035; mb.threshold = .3
    def ell(p, r, sz, q=(0, 0, 0)):
        e = mb.elements.new(type="ELLIPSOID"); e.co = p; e.radius = r; e.size_x, e.size_y, e.size_z = sz; e.rotation = Euler(q).to_quaternion()
    # open, relaxed hand: palm, finger mass, thumb. +Z points to the fingertips
    ell((0, 0, .000), .064, (1.02, .56, .98)); ell((.003, -.003, .042), .061, (.96, .52, .98)); ell((.004, -.014 if curl else -.004, .082), .052, (.92, .52, .82))
    ell((-.056, -.008, .020), .040, (.60, .60, 1.30), (0, -.62, 0)); ell((-.036, -.004, -.010), .044, (.85, .6, .95)); ell((0, 0, -.045), .046, (.85, .68, .9))
    mo = bpy.data.objects.new("mit", mb); sc.collection.objects.link(mo); bpy.context.view_layer.update()
    me = bpy.data.meshes.new_from_object(mo.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(mo)
    o = bpy.data.objects.new("mitten", me); sc.collection.objects.link(o); me.materials.clear(); me.materials.append(knit.m)
    for p in me.polygons: p.use_smooth = True
    sm = o.modifiers.new("s", "SMOOTH"); sm.iterations = 8; o.location = loc; o.rotation_euler = rot
    cu = sleeve((0, 0, -.022), (0, 0, -.118), .027, .034, knit, .0012, 24, "cuff"); cu.parent = o; return o


def bottle(loc, s=1.0, turn=0.):
    """the approved Shibui bottle: frosted glass fading white to sage, tall white pump"""
    e = bpy.data.objects.new("bottle", None); sc.collection.objects.link(e); e.location = loc; e.scale = (s,) * 3; e.rotation_euler = (0, 0, turn)
    R, Hb = .0245, .098
    g = M("frost", "#AFC3AE", .34, 0, Subsurface_Weight=.25, Coat_Weight=.35, Coat_Roughness=.22)
    tc = g.n("ShaderNodeTexCoord"); sp = g.n("ShaderNodeSeparateXYZ"); g.l(tc.outputs["Object"], sp.inputs[0]); mr = g.n("ShaderNodeMapRange"); mr.inputs["From Max"].default_value = Hb; g.l(sp.outputs["Z"], mr.inputs[0])
    base = g.ramp(mr.outputs[0], [(0, "#5E7D67"), (.10, "#7E9C86"), (.14, "#8FAA95"), (.52, "#DDE4D9"), (.86, "#EDEEE7"), (.90, "#7F9C86"), (1, "#6E8C76")])
    def mth(op, a, b):
        x = g.n("ShaderNodeMath", operation=op)
        for i, v in enumerate((a, b)):
            if isinstance(v, (int, float)): x.inputs[i].default_value = v
            else: g.l(v, x.inputs[i])
        return x.outputs[0]
    ang = mth("ARCTAN2", sp.outputs["X"], mth("MULTIPLY", sp.outputs["Y"], -1)); W_ = .150
    uu = mth("ADD", mth("MULTIPLY", ang, R / W_), .5); vv = mth("ADD", mth("DIVIDE", mth("SUBTRACT", sp.outputs["Z"], .054), W_ / 2), .5)
    co = g.n("ShaderNodeCombineXYZ"); g.l(uu, co.inputs[0]); g.l(vv, co.inputs[1]); im = g.n("ShaderNodeTexImage"); im.image = bpy.data.images.load(str(ROOT / "blender/label.png")); im.extension = "CLIP"; g.l(co.outputs[0], im.inputs["Vector"])
    mx = g.n("ShaderNodeMix", data_type="RGBA"); g.l(im.outputs["Alpha"], mx.inputs["Factor"]); g.l(base, mx.inputs[6]); g.l(im.outputs["Color"], mx.inputs[7]); g.l(mx.outputs[2], g.b.inputs["Base Color"])
    pw = M("pumpwhite", "#F3F1EA", .3, 0, Coat_Weight=.2)
    parts = [lathe([(0, 0), (R - .003, 0), (R - .0008, .0008), (R, .003), (R, Hb - .003), (R - .0008, Hb - .0008), (R - .003, Hb), (0, Hb)], g),
             lathe([(0, Hb), (.0158, Hb), (.0162, Hb + .0006), (.0162, Hb + .034), (.0156, Hb + .0348), (0, Hb + .0348)], pw),
             lathe([(0, Hb + .034), (.0114, Hb + .034), (.0114, Hb + .0530), (.0106, Hb + .0540), (0, Hb + .0545)], pw), box((.014, .010, .0045), (-.0125, 0, Hb + .0505), pw, .0016)]
    for p in parts: p.parent = e
    return e


def cup(loc, s=1.0, fill=.0):
    e = bpy.data.objects.new("cup", None); sc.collection.objects.link(e); e.location = loc; e.scale = (s,) * 3
    g = clear_glass(); prof = [(0, 0), (.0170, 0), (.0178, .0010), (.0225, .052), (.0221, .0528), (.0214, .052), (.0172, .0085), (.016, .0068), (0, .0062)]
    lathe(prof, g, 96, "cup").parent = e
    if fill:
        w = clear_glass("rinse", 1.33, "#DCEFE4"); r = .0172 + (.0214 - .0172) * (fill * .0435) / .0435 - .0002
        lathe([(0, .0064), (.0158, .0070), (.0170, .0088), (r, .0085 + fill * .0435), (0, .0085 + fill * .0435)], w, 96, "rinse").parent = e
    return e


def eyes(loc, pitch, yaw=0, roll=0, focus=.5, f=18, lens=17.5):
    cd = bpy.data.cameras.new("eyes"); cam = bpy.data.objects.new("eyes", cd); sc.collection.objects.link(cam); sc.camera = cam
    cam.location = loc; cam.rotation_euler = Euler((math.radians(90 + pitch), math.radians(roll), math.radians(yaw)))
    cd.type = "PANO"; t = cd if hasattr(cd, "panorama_type") else cd.cycles
    t.panorama_type = "FISHEYE_EQUISOLID"; t.fisheye_lens = lens; t.fisheye_fov = math.pi
    cd.sensor_fit = "VERTICAL"; cd.sensor_height = 36; cd.sensor_width = 36; cd.clip_start = .005; cd.clip_end = 2000
    cd.dof.use_dof = True; cd.dof.focus_distance = focus; cd.dof.aperture_fstop = f; return cam


def area(loc, tgt, size, power, col, name="area"):
    l = bpy.data.lights.new(name, "AREA"); l.size = size; l.energy = power; l.color = lin(col)[:3]; o = bpy.data.objects.new(name, l); sc.collection.objects.link(o)
    o.location = loc; o.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat("-Z", "Y").to_euler(); o.visible_camera = False; return o


def world(col, k):
    w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; b = w.node_tree.nodes["Background"]; b.inputs[0].default_value = lin(col); b.inputs[1].default_value = k


def shoot(out, w, h, pct, spp, exposure=0., tick=None):
    """one still, or with ANIM=first,last,step a run of frames; tick(seconds) poses the scene, 24 fps"""
    sc.render.engine = "CYCLES"; c = sc.cycles; c.device = "CPU"; c.samples = spp; c.use_adaptive_sampling = True; c.adaptive_threshold = .02
    c.use_denoising = True; c.max_bounces = 12; c.transmission_bounces = 10; c.transparent_max_bounces = 16; c.sample_clamp_indirect = 6; c.caustics_refractive = False; c.caustics_reflective = False
    sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = w, h, pct
    sc.view_settings.view_transform = "AgX"; sc.view_settings.look = "AgX - Medium High Contrast"; sc.view_settings.exposure = exposure
    if tick and os.environ.get("ANIM"):
        a, b, st = map(int, os.environ["ANIM"].split(",")); sc.render.use_persistent_data = True
        for f in range(a, b, st):
            p = out % f
            if os.path.exists(p): continue
            tick(f / 24); sc.render.filepath = p; bpy.ops.render.render(write_still=True)
        return
    sc.render.filepath = out; bpy.ops.render.render(write_still=True)
