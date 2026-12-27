"""Look test, "Same Night" shot 1: the evening train through her eyes. Everything procedural, Cycles.
  ~/.venv-blender/bin/python blender/pov/train.py OUT.png [percent] [samples]"""
import bpy, bmesh, math, random, sys, pathlib
from mathutils import Vector, Euler, Matrix
OUT = sys.argv[1]; PCT = int(sys.argv[2]) if len(sys.argv) > 2 else 30; SPP = int(sys.argv[3]) if len(sys.argv) > 3 else 64
ROOT = pathlib.Path(__file__).resolve().parents[2]
rnd = random.Random(3)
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


# ---------------------------------------------------------------- materials
wall = M("laminate", "#E9E2D3", .38); wall.l(wall.ramp(wall.noise(3), [(.3, .3), (.7, .5)]), wall.b.inputs["Roughness"]); wall.bump(wall.noise(160), .12, .0006)
ceil = M("ceiling", "#F1ECE1", .55)
trim = M("trim", "#B9B2A4", .35, .2)
steel = M("steel", "#D9D6D0", .16, 1.); steel.l(steel.ramp(steel.noise(40, 3), [(.3, .1), (.8, .27)]), steel.b.inputs["Roughness"])
dark = M("rubber", "#26282A", .6)
wood = M("wood", "#B98A5C", .4); wood.l(wood.ramp(wood.noise(5, 8, .6, (9, 9, .7)), [(.3, "#8F6239"), (.55, "#BC8C5B"), (.75, "#D3A877")]), wood.b.inputs["Base Color"])
floor = M("floor", "#8D8A80", .3, Coat_Weight=.35, Coat_Roughness=.12)
floor.l(floor.ramp(floor.noise(420, 2), [(.34, "#6E716C"), (.5, "#858780"), (.68, "#A3A398")]), floor.b.inputs["Base Color"])
floor.l(floor.ramp(floor.noise(2.2, 8, .65), [(.3, .16), (.7, .5)]), floor.b.inputs["Roughness"]); floor.bump(floor.noise(300), .08, .0005)
seat = M("moquette", "#5F7F69", .92, Sheen_Weight=.7, Sheen_Roughness=.4)
seat.b.inputs["Sheen Tint"].default_value = lin("#DDE8CF")
seat.l(seat.ramp(seat.noise(230, 3, .7), [(.3, "#3F5C49"), (.52, "#64876F"), (.75, "#8CAA90")]), seat.b.inputs["Base Color"]); seat.bump(seat.noise(520, 2), .7, .0025)
prio = M("strap", "#EFE9DB", .32, Subsurface_Weight=.15); belt = M("belt", "#8C7A62", .75); belt.bump(belt.noise(600, 2), .5, .001)
glass = M("window", "#FFFFFF", .03)   # thin pane: lets the sun straight through, keeps a soft reflection
_t = glass.n("ShaderNodeBsdfTransparent"); _g = glass.n("ShaderNodeBsdfGlossy"); _g.inputs["Roughness"].default_value = .03; _x = glass.n("ShaderNodeMixShader"); _f = glass.n("ShaderNodeLayerWeight"); _f.inputs["Blend"].default_value = .5
_p = glass.n("ShaderNodeMath", operation="POWER"); _p.inputs[1].default_value = 3.5; glass.l(_f.outputs["Facing"], _p.inputs[0]); _q = glass.n("ShaderNodeMath", operation="MULTIPLY"); _q.inputs[1].default_value = .35; glass.l(_p.outputs[0], _q.inputs[0]); glass.l(_q.outputs[0], _x.inputs[0]); glass.l(_t.outputs[0], _x.inputs[1]); glass.l(_g.outputs[0], _x.inputs[2]); glass.l(_x.outputs[0], glass.nt.nodes["Material Output"].inputs["Surface"])
frost = M("screen", "#EAF0EA", .28, 0, Transmission_Weight=.9, IOR=1.3)
led = M("led", "#F4F6FF"); led.b.inputs["Emission Color"].default_value = lin("#EAF0FF"); led.b.inputs["Emission Strength"].default_value = 1.1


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


# ---------------------------------------------------------------- the carriage (runs along +Y)
W, H, Y0, Y1 = 1.40, 2.28, -3.0, 16.0
L = Y1 - Y0; YM = (Y0 + Y1) / 2
box((2 * W, L, .05), (0, YM, -.025), floor, 0)
for x in (-.42, .42): box((.012, L, .004), (x, YM, .001), trim, 0)
box((1.7, L, .05), (0, YM, H + .02), ceil, 0)
for s in (-1, 1):   # coved ceiling corners
    for i in range(7):
        a = i / 6 * math.pi / 2
        box((.13, L, .03), (s * (W - .5 + .5 * math.sin(a)), YM, H - .5 + .5 * math.cos(a)), ceil, 0, rot=(0, s * a, 0))
    box((.10, L, .025), (s * .62, YM, H - .012), led, .008)
    box((.03, L, .05), (s * .70, YM, H - .02), trim, .008); box((.03, L, .05), (s * .54, YM, H - .02), trim, .008)
box((.30, L, .03), (0, YM, H - .02), trim, .01)
for i in range(int(L / .06)): box((.22, .018, .012), (0, Y0 + i * .06, H - .04), dark, 0)

DOORS = [(.55, 1.85), (5.05, 6.35), (9.55, 10.85), (14.05, 15.35)]
SEATS = [(-2.7, .45), (1.95, 4.95), (6.45, 9.45), (10.95, 13.95)]
WZ0, WZ1 = .92, 1.78
for s in (-1, 1):
    x = s * W
    for a, b in SEATS:
        m, d = (a + b) / 2, b - a
        box((.05, d + .1, WZ0), (x + s * .02, m, WZ0 / 2), wall, .004)
        box((.05, d + .1, H - WZ1), (x + s * .02, m, (H + WZ1) / 2), wall, .004)
        n = 2; ww = d / n
        for k in range(n + 1): box((.06, .13, WZ1 - WZ0 + .05), (x + s * .02, a + k * ww, (WZ0 + WZ1) / 2), wall, .02)
        for k in range(n):
            c = a + (k + .5) * ww
            box((.012, ww - .1, WZ1 - WZ0), (x + s * .03, c, (WZ0 + WZ1) / 2), glass, 0)
            for z in (WZ0 + .01, WZ1 - .01): box((.05, ww - .1, .035), (x, c, z), trim, .01)
            for q in (-1, 1): box((.05, .03, WZ1 - WZ0), (x, c + q * (ww / 2 - .075), (WZ0 + WZ1) / 2), trim, .01)
            box((.03, ww - .16, .018), (x - s * .005, c, 1.45), trim, .006)
        # bench: seven bucketed places, each a little different
        np_ = 6; pw = d / np_
        for k in range(np_):
            c = a + (k + .5) * pw; j = rnd.uniform(-.006, .006)
            box((.46, pw - .012, .13), (x - s * .27, c, .40 + j), seat, .05, 5, rot=(0, s * .06, 0))
            box((.11, pw - .012, .50), (x - s * .085, c, .70 + j), seat, .045, 5, rot=(0, -s * .13, 0))
        box((.40, d, .05), (x - s * .23, m, .30), trim, .015); box((.05, d, .26), (x - s * .10, m, .14), wall, .01)
        # end screens, wood cap, poles, luggage rack
        for q, yy in ((-1, a), (1, b)):
            box((.50, .025, .80), (x - s * .27, yy, .80), frost, .01); box((.54, .045, .05), (x - s * .27, yy, 1.22), wood, .018)
            box((.54, .045, .36), (x - s * .27, yy, .24), wood, .015)
            tube([(x - s * .55, yy, .08), (x - s * .55, yy, 1.3), (x - s * .55, yy, 1.75), (x - s * .42, yy, 2.0), (x - s * .30, yy, 2.16)], .0165, steel)
        for k in range(5): tube([(x - s * (.08 + k * .075), a, 1.90 + k * .006), (x - s * (.08 + k * .075), b, 1.90 + k * .006)], .007, steel, 3)
        tube([(x - s * .42, a, 1.93), (x - s * .42, b, 1.93)], .013, steel)
        # hanging straps on a rail
        tube([(x - s * .60, a - .1, 1.98), (x - s * .60, b + .1, 1.98)], .014, steel)
        ns = int(d / .34)
        for k in range(ns):
            yy = a + (k + .5) * d / ns; sw = .10 + rnd.uniform(-.05, .05)
            e = bpy.data.objects.new("s", None); sc.collection.objects.link(e); e.location = (x - s * .60, yy, 1.98); e.rotation_euler = (sw, rnd.uniform(-.03, .03), 0)
            for o in (box((.026, .005, .20), (0, 0, -.11), belt, .001, 1), box((.034, .022, .05), (0, 0, -.215), prio, .008)): o.parent = e
            bpy.ops.mesh.primitive_torus_add(major_radius=.052, minor_radius=.0085, major_segments=40, minor_segments=12, rotation=(0, math.pi / 2, 0) if False else (math.pi / 2, 0, math.pi / 2)); t = bpy.context.object
            t.location = (0, 0, -.285); t.data.materials.append(prio.m); t.parent = e; [setattr(p, "use_smooth", True) for p in t.data.polygons]
    for a, b in DOORS:
        m, d = (a + b) / 2, b - a
        box((.05, d, H - 1.9), (x + s * .02, m, (H + 1.9) / 2), wall, .004)
        for q in (-1, 1):
            c = m + q * d / 4; dw = d / 2 - .01
            box((.035, dw, .85), (x + s * .03, c, .425), wall, .006); box((.035, dw, .2), (x + s * .03, c, 1.80), wall, .006)
            for r in (-1, 1): box((.035, .10, .9), (x + s * .03, c + r * (dw / 2 - .05), 1.27), wall, .006)
            box((.01, dw - .18, .88), (x + s * .03, c, 1.27), glass, 0)
        box((.02, .016, 1.88), (x + s * .012, m, .95), dark, 0)
        box((.03, .55, .16), (x - s * .02, m, 2.04), dark, .01)
        scr = M("scr", "#0E1512", .15); scr.b.inputs["Emission Color"].default_value = lin("#9FC7AE"); scr.b.inputs["Emission Strength"].default_value = .7
        box((.004, .48, .11), (x - s * .037, m, 2.04), scr, 0)
# end wall with a glazed door
for q in (-1, 1): box((W - .42, .06, H), (q * (W + .42) / 2, Y1, H / 2), wall, .01)
box((.84, .06, .38), (0, Y1, H - .19), wall, .01); box((.80, .04, .9), (0, Y1 + .01, .45), wood, .01); box((.70, .012, .95), (0, Y1 + .01, 1.4), glass, 0)
back = M("next", "#C9B79A"); back.b.inputs["Emission Color"].default_value = lin("#FFD9A6"); back.b.inputs["Emission Strength"].default_value = .8
box((2, .02, 2.2), (0, Y1 + 1.2, 1.1), back, 0)
# hanging posters
mark = bpy.data.images.load(str(ROOT / "brand/icons/shibui-mark-wordmark.png"))
po = M("poster", "#F3EEE3", .7); it = po.n("ShaderNodeTexImage"); it.image = mark; po.l(it.outputs[0], po.b.inputs["Base Color"]); po.l(it.outputs[0], po.b.inputs["Emission Color"]); po.b.inputs["Emission Strength"].default_value = .22
for k, yy in enumerate((3.4, 7.9, 12.4)):
    for q in (-1, 1):
        bpy.ops.mesh.primitive_plane_add(size=1, location=(q * .19, yy, 2.02), rotation=(math.pi / 2, 0, 0)); p = bpy.context.object; p.scale = (.34, .34, 1); p.data.materials.append(po.m)
    tube([(-.4, yy, 2.2), (.4, yy, 2.2)], .006, steel, 3)

# ---------------------------------------------------------------- outside: hazy city at golden hour
AZ, EL = math.radians(58), math.radians(25)      # sun: ahead and to the left
sd = Vector((-math.sin(AZ) * math.cos(EL), math.cos(AZ) * math.cos(EL), math.sin(EL)))
for ring, (dist, col, em) in enumerate(((60, "#8E6F68", .10), (120, "#A98F95", .3), (230, "#C9A9A8", .6))):
    bm_ = M(f"city{ring}", col, .9); bm_.b.inputs["Emission Color"].default_value = lin(col); bm_.b.inputs["Emission Strength"].default_value = em
    for s in (-1, 1):
        y = -60
        while y < 420:
            w, h = rnd.uniform(6, 17), rnd.uniform(1, 4 + ring * 6) * (1.8 if rnd.random() < .12 else 1)
            box((10, w, h + 12), (s * (dist + rnd.uniform(-8, 8)), y, h / 2 - 9), bm_, 0); y += w + rnd.uniform(.5, 9)
# near rows of small houses with pitched roofs, a few lit windows, and trees
hs = [M(f"h{i}", c, .85) for i, c in enumerate(("#B79C88", "#A48B86", "#C9B49C", "#8F8A8C"))]; rf = [M(f"r{i}", c, .8) for i, c in enumerate(("#5F4A48", "#4C5560", "#7A5548"))]
lit = M("lit", "#FFD9A0"); lit.b.inputs["Emission Color"].default_value = lin("#FFC983"); lit.b.inputs["Emission Strength"].default_value = 2.5
tr = M("tree", "#4E5B42", .95); tr.bump(tr.noise(3, 5), 1.0, .3)
for s in (-1, 1):
    for dist in (17, 26, 38, 50):
        y = -15
        while y < 150:
            w, h, X = rnd.uniform(5, 9), rnd.uniform(3.4, 5.6), s * (dist + rnd.uniform(-2, 2))
            if rnd.random() < .22:
                bmt = bmesh.new(); bmesh.ops.create_icosphere(bmt, subdivisions=3, radius=rnd.uniform(1.6, 2.8))
                for v in bmt.verts: v.co *= 1 + .16 * math.sin(v.co.x * 4 + y) * math.sin(v.co.y * 5) * math.cos(v.co.z * 4)
                t_ = obj("tree", bmt, tr); t_.location = (X, y + 2, -2.4)
            else:
                box((7, w, h), (X, y + w / 2, -5 + h / 2), rnd.choice(hs), 0)
                bmr = bmesh.new(); q = [bmr.verts.new(p) for p in ((-4, -w / 2 - .4, 0), (4, -w / 2 - .4, 0), (0, -w / 2 - .4, 1.9), (-4, w / 2 + .4, 0), (4, w / 2 + .4, 0), (0, w / 2 + .4, 1.9))]
                for f in ((0, 1, 2), (3, 5, 4), (0, 2, 5, 3), (1, 4, 5, 2), (0, 3, 4, 1)): bmr.faces.new([q[i] for i in f])
                ro = obj("roof", bmr, rnd.choice(rf), False); ro.location = (X, y + w / 2, -5 + h)
                for k in range(2):
                    if rnd.random() < .6: box((.05, 1.0, .9), (X - s * 3.52, y + w * (.3 + .4 * k), -5 + h * .62), lit if rnd.random() < .5 else dark, 0)
            y += w + rnd.uniform(.6, 2.5)
gr = M("ground", "#6B6F66", .95); box((900, 900, .1), (0, 150, -5), gr, 0)
for s in (-1, 1):
    for y in range(-20, 200, 22): tube([(s * 5.5, y, -5), (s * 5.5, y, 6)], .11, dark, 3)
    for z in (4.6, 5.3): tube([(s * 5.4, -30, z), (s * 5.4, 200, z)], .018, dark, 2)

w = bpy.data.worlds.new("sky"); sc.world = w; w.use_nodes = True; N, LK = w.node_tree.nodes, w.node_tree.links
tc = N.new("ShaderNodeTexCoord"); sx = N.new("ShaderNodeSeparateXYZ"); LK.new(tc.outputs["Generated"], sx.inputs[0])
cr = N.new("ShaderNodeValToRGB"); e = cr.color_ramp.elements
for _ in range(3): e.new(.5)
for el, (p, c) in zip(e, ((0, "#F5B07C"), (.06, "#FBD0A0"), (.17, "#E9CBC6"), (.34, "#9FB4D6"), (1, "#4F7CBA"))): el.position = p; el.color = lin(c)
LK.new(sx.outputs["Z"], cr.inputs[0])
cl = N.new("ShaderNodeTexNoise"); cl.inputs["Scale"].default_value = 2.4; cl.inputs["Detail"].default_value = 9; mp = N.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (1, 1, 5)
LK.new(tc.outputs["Generated"], mp.inputs[0]); LK.new(mp.outputs[0], cl.inputs["Vector"])
c2 = N.new("ShaderNodeValToRGB"); c2.color_ramp.elements[0].position = .5; c2.color_ramp.elements[1].position = .72; LK.new(cl.outputs["Fac"], c2.inputs[0])
mx = N.new("ShaderNodeMix"); mx.data_type = "RGBA"; LK.new(c2.outputs[0], mx.inputs["Factor"]); LK.new(cr.outputs[0], mx.inputs[6]); mx.inputs[7].default_value = lin("#FFE3C4")
LK.new(mx.outputs[2], N["Background"].inputs[0]); N["Background"].inputs[1].default_value = 1.7
su = bpy.data.lights.new("sun", "SUN"); su.energy = 26; su.angle = math.radians(.9); su.color = lin("#FFBE80")[:3]
so = bpy.data.objects.new("sun", su); sc.collection.objects.link(so); so.rotation_euler = (-sd).to_track_quat("-Z", "Y").to_euler()

# light haze in the carriage so the sun has a body
vm = bpy.data.materials.new("haze"); vm.use_nodes = True; vn = vm.node_tree.nodes; vn.remove(vn["Principled BSDF"])
vs = vn.new("ShaderNodeVolumeScatter"); vs.inputs["Density"].default_value = .011; vs.inputs["Anisotropy"].default_value = .55; vs.inputs["Color"].default_value = lin("#FFF0DC")
vm.node_tree.links.new(vs.outputs[0], vn["Material Output"].inputs["Volume"])
hz = box((2 * W - .02, L - .1, H - .04), (0, YM, H / 2), None, 0, name="haze"); hz.data.materials.append(vm)

# ---------------------------------------------------------------- her hand on the strap: knitted mitten, wool sleeve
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
RX, RY, RZ = .235, 1.0, 1.60
tube([(-.8, RY, 1.98), (.8, RY, 1.98)], .014, steel)
for sx_ in (-.8, .8): tube([(sx_, RY, 1.98), (sx_, RY, 2.2)], .012, steel)
for xx in (RX, -.12, -.52):
    box((.026, .005, .26), (xx, RY, 1.845), belt, .001, 1); box((.034, .022, .05), (xx, RY, 1.71), prio, .008)
    bpy.ops.mesh.primitive_torus_add(major_radius=.052, minor_radius=.0085, major_segments=64, minor_segments=16, location=(xx, RY, 1.645), rotation=(math.pi / 2, 0, .25)); t = bpy.context.object; t.data.materials.append(prio.m); [setattr(p, "use_smooth", True) for p in t.data.polygons]
mb = bpy.data.metaballs.new("mit"); mb.resolution = .006; mb.render_resolution = .004; mb.threshold = .3
def ell(p, r, sz, rot=(0, 0, 0)):
    e = mb.elements.new(type="ELLIPSOID"); e.co = p; e.radius = r; e.size_x, e.size_y, e.size_z = sz; e.rotation = Euler(rot).to_quaternion()
ell((0, -.012, -.022), .062, (1.05, .75, .95)); ell((0, .022, -.004), .05, (1.1, .62, .72)); ell((0, -.004, .016), .044, (1.15, .85, .5))
ell((-.040, -.012, -.010), .030, (.75, .8, 1.35), (0, .5, 0)); ell((.004, -.03, -.062), .05, (.92, .8, .9))
mo = bpy.data.objects.new("mit", mb); sc.collection.objects.link(mo); bpy.context.view_layer.update()
me = bpy.data.meshes.new_from_object(mo.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(mo)
mit = bpy.data.objects.new("mitten", me); sc.collection.objects.link(mit); mit.location = (RX, RY, RZ); mit.rotation_euler = (math.radians(-18), 0, math.radians(8)); me.materials.clear(); me.materials.append(knit.m); [setattr(p, "use_smooth", True) for p in me.polygons]
sm = mit.modifiers.new("s", "SMOOTH"); sm.iterations = 6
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
WR = (RX + .008, RY - .055, RZ - .085); EL_ = (RX + .12, RY - .44, RZ - .52)
wv = Vector(EL_) - Vector(WR)
sleeve(Vector(WR) - wv * .05, Vector(WR) + wv * .10, .036, .040, knit, .0015, 30, "cuff")
sleeve(Vector(WR) + wv * .07, EL_, .050, .078, coat, .0045)

# ---------------------------------------------------------------- her eyes
cd = bpy.data.cameras.new("eyes"); cam = bpy.data.objects.new("eyes", cd); sc.collection.objects.link(cam); sc.camera = cam
cam.location = (.10, .55, 1.50); cam.rotation_euler = Euler((math.radians(85), math.radians(1.6), math.radians(3)))
cd.type = "PANO"; tgt = cd if hasattr(cd, "panorama_type") else cd.cycles
tgt.panorama_type = "FISHEYE_EQUISOLID"; tgt.fisheye_lens = 17.5; tgt.fisheye_fov = math.pi
cd.sensor_fit = "VERTICAL"; cd.sensor_height = 36; cd.sensor_width = 36; cd.clip_end = 2000
cd.dof.use_dof = True; cd.dof.focus_distance = .56; cd.dof.aperture_fstop = 20

sc.render.engine = "CYCLES"; c = sc.cycles; c.device = "CPU"; c.samples = SPP; c.use_adaptive_sampling = True; c.adaptive_threshold = .02
c.use_denoising = True; c.max_bounces = 10; c.transmission_bounces = 8; c.sample_clamp_indirect = 6; c.volume_bounces = 1; c.caustics_refractive = False
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 1080, 1920, PCT
sc.view_settings.view_transform = "AgX"; sc.view_settings.look = "AgX - Medium High Contrast"; sc.view_settings.exposure = .62
sc.render.filepath = OUT; bpy.ops.render.render(write_still=True)
