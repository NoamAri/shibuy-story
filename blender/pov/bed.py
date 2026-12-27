"""Left world: straight to bed. Still in her coat, mitten on, the bottle untouched on the nightstand."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
OUT, PCT, SPP = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); rnd = random.Random(8)
lin_ = M("linen", "#E4E2DC", .9, 0, Sheen_Weight=.3); lin_.bump(lin_.noise(900, 2), .25, .0006)
duv = M("duvet", "#A9B4B0", .92, 0, Sheen_Weight=.35); duv.bump(duv.noise(800, 2), .25, .0006)
# mattress sheet, pillow under her cheek, duvet pushed away on the right
sh = grid(220, 220, 1.3, 1.1, lambda x, y: .013 * ridges(x, y, 3.6, 2) , lin_); sh.location = (0, .42, .50)
def pil(x, y):
    u, v = x / .36, y / .22; e = max(0, 1 - abs(u) ** 4) ** .5 * max(0, 1 - abs(v) ** 4) ** .5
    return .085 * e + .006 * e * ridges(x, y, 5, 9) - .02
p = grid(260, 200, .72, .44, pil, lin_, "pillow"); p.location = (0, .045, .515); p.rotation_euler = (.0, 0, .10)
d = grid(240, 200, .7, .55, lambda x, y: .075 * min(1, max(0, (x + .33) * 5)) ** .6 * min(1, max(0, (.27 - abs(y)) * 9)) ** .6 * (.8 + .32 * ridges(x, y, 3.0, 4)) + .006 * ridges(x, y, 7, 1) * min(1, max(0, (x + .33) * 7)), duv, "duvet"); d.location = (.52, .60, .490); d.rotation_euler = (0, 0, .05)
box((1.35, 1.1, .34), (0, .42, .315), lin_, .05, 6)
# her arm, still in the coat, mitten on
w = Vector((.050, .315, .553)); el = Vector((.27, .120, .600)); fd = Vector((-.66, .56, -.13)).normalized(); M0 = w + fd * .100; m = mitten(M0, aim(fd, (.1, -.25, 1))); m.scale = (-1, 1, 1)  # right hand: thumb on the near side
sleeve(w + (w - el).normalized() * .012, el, .049, .074, coat, .0055)
# nightstand
wood = M("oak", "#A47B53", .5); wood.l(wood.ramp(wood.noise(5, 8, .6, (2, 14, 14)), [(.3, "#7A5636"), (.55, "#A67B50"), (.78, "#C29A6C")]), wood.b.inputs["Base Color"]); wood.bump(wood.noise(8, 6, .6, (1, 40, 40)), .2, .001)
box((.52, .34, .026), (.0, 1.02, .60), wood, .006); box((.48, .30, .5), (0, 1.03, .33), wood, .008)
bottle((-.085, .96, .613), 1.42, -.22); cup((.004, .945, .613), 1.42, 0)
# little clock, 11:08
ck = M("clock", "#E9E3D6", .45); fc = M("face", "#10130F", .2); c = box((.088, .040, .062), (.112, .95, .644), ck, .014, 6); f = box((.070, .002, .042), (.112, .9295, .645), fc, .003)
cu = bpy.data.curves.new("t", "FONT"); cu.body = "11:08"; cu.size = .0235; cu.align_x = "CENTER"; cu.align_y = "CENTER"; to = bpy.data.objects.new("t", cu); sc.collection.objects.link(to); to.location = (.112, .9280, .645); to.rotation_euler = (math.pi / 2, 0, 0)
g = M("glow", "#FFB870"); g.b.inputs["Emission Color"].default_value = lin("#FFB066"); g.b.inputs["Emission Strength"].default_value = 2.2; cu.materials.append(g.m)
# wall with a window, curtain, night outside with snow
pla = M("plaster", "#C9C6BD", .95); pla.bump(pla.noise(14, 9, .65), .35, .006); Yw = 1.42; wx0, wx1, wz0, wz1 = -.17, .42, 1.02, 1.98
box((2, .08, wz0), (0, Yw, wz0 / 2), pla, 0); box((2, .08, .6), (0, Yw, wz1 + .3), pla, 0); box((1 + wx0, .08, wz1 - wz0), ((-1 + wx0) / 2, Yw, (wz0 + wz1) / 2), pla, 0); box((1 - wx1, .08, wz1 - wz0), ((1 + wx1) / 2, Yw, (wz0 + wz1) / 2), pla, 0)
fr = M("frame", "#DAD5C9", .45)
for x in (wx0, (wx0 + wx1) / 2, wx1): box((.030, .05, wz1 - wz0 + .03), (x, Yw - .01, (wz0 + wz1) / 2), fr, .005)
for z in (wz0, 1.52, wz1): box((wx1 - wx0 + .03, .05, .030), ((wx0 + wx1) / 2, Yw - .014, z), fr, .005)
box((wx1 - wx0 + .12, .12, .028), ((wx0 + wx1) / 2, Yw - .06, wz0 - .02), fr, .006)
box((3, 2.4, .04), (0, .4, 2.46), pla, 0)
cur = M("curtain", "#B7BDB8", .9, 0, Transmission_Weight=.0, Subsurface_Weight=.2); cur.bump(cur.noise(700, 2), .3, .0006)
cg = grid(260, 60, .34, 1.75, lambda x, y: .022 * math.sin(x * 105 + 1.2 * math.sin(y * 2.2) + 2 * noise.noise(Vector((x * 5, y, 0)))) * (.8 + .3 * noise.noise(Vector((x * 9, y * 1.5, 3)))), cur, "curtain"); cg.rotation_euler = (math.pi / 2, 0, 0); cg.location = (-.215, Yw - .10, 1.50)
tube([(-.6, Yw - .10, 2.385), (.7, Yw - .10, 2.385)], .008, fr, 4)
sky = M("night", "#1B2A45", 1.); sky.b.inputs["Emission Strength"].default_value = 1.; tc = sky.n("ShaderNodeTexCoord"); sp = sky.n("ShaderNodeSeparateXYZ"); sky.l(tc.outputs["Object"], sp.inputs[0]); mr = sky.n("ShaderNodeMapRange"); mr.inputs["From Min"].default_value = -6; mr.inputs["From Max"].default_value = 26; sky.l(sp.outputs["Z"], mr.inputs[0]); sky.l(sky.ramp(mr.outputs[0], [(0, "#6E7FA3"), (.35, "#43588A"), (1, "#1C2C55")]), sky.b.inputs["Emission Color"])
box((90, .1, 90), (0, 60, 10), sky, 0)
hd = [M(f"nh{i}", c_, .9) for i, c_ in enumerate(("#39435C", "#2F3950", "#465069"))]; sn = M("snowroof", "#9FB0CF", .9); li = M("nlit", "#FFC98A"); li.b.inputs["Emission Color"].default_value = lin("#FFBE74"); li.b.inputs["Emission Strength"].default_value = 3.2
def nm(n, col, k): m_ = M(n, col, .9); m_.b.inputs["Emission Color"].default_value = lin(col); m_.b.inputs["Emission Strength"].default_value = k; return m_
for row, (yy, z0) in enumerate(((10, 1.9), (17, 5.0), (27, 9.6))):
    wa = nm(f"wall{row}", ("#1E2A48", "#2B3A60", "#3B4C78")[row], .8); rl = nm(f"rl{row}", ("#A9BCE6", "#7F95C6", "#6479AE")[row], .75); rr = nm(f"rr{row}", ("#7389BC", "#5F75A8", "#53689C")[row], .75)
    x = -6 - row * 4
    while x < 9 + row * 4:
        w_ = rnd.uniform(1.9, 2.8) * (1 + row * .25); zt = z0 + rnd.uniform(1.6, 2.6); pk = w_ * .42; X = x + w_ / 2
        bm = bmesh.new(); bm.faces.new([bm.verts.new(v_) for v_ in ((-w_ / 2, 0, -9), (w_ / 2, 0, -9), (w_ / 2, 0, 0), (0, 0, pk), (-w_ / 2, 0, 0))]); o = obj("gable", bm, wa, False); o.location = (X, yy, zt)
        for sx_, mt in ((-1, rl), (1, rr)):   # snow lying on both slopes
            bm = bmesh.new(); th = .17; e_ = w_ / 2 + .22; q = [(sx_ * e_, 0, -.22 * .84), (0, 0, pk), (0, 0, pk + th * 1.5), (sx_ * e_, 0, -.22 * .84 + th)]
            bm.faces.new([bm.verts.new(v_) for v_ in q]); o = obj("snow", bm, mt, False); o.location = (X, yy - .05, zt)
        for kx, kz in ((-.24, -.65), (.24, -.65), (0, .15)):
            if rnd.random() < .6: box((.34, .02, .44), (X + kx * w_, yy - .08, zt + kz), li, 0); box((.035, .02, .44), (X + kx * w_, yy - .10, zt + kz), wa, 0)
        x += w_ + rnd.uniform(.35, 1.0)
fl = M("flake", "#FFFFFF"); fl.b.inputs["Emission Color"].default_value = lin("#DCE6FF"); fl.b.inputs["Emission Strength"].default_value = .9; bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=1, radius=1); fp = obj("flake", bm, fl); fp.location = (0, -50, 0); FL = []
for k in range(420):
    y_ = rnd.uniform(1.8, 9); o = bpy.data.objects.new("fl", fp.data); sc.collection.objects.link(o); o.location = (rnd.uniform(-.5, .5) * y_, y_, .62 + rnd.uniform(.1, .95) * y_); r_ = rnd.uniform(.0025, .0065) * (y_ / 3) ** .6; o.scale = (r_, r_, r_ * 1.25); FL.append((o, o.location.copy(), y_, rnd.uniform(.35, .6), rnd.uniform(0, 6)))
# light: moon-blue from the window, faint clock glow, a sliver of hall light
area((.30, 1.00, 1.95), (-.05, .35, .55), .45, 8.5, "#8FB0FF"); area((-.7, .1, 1.7), (0, .8, .9), .7, 3.2, "#7E97D8"); area((.9, -.5, 1.0), (.0, .45, .58), .22, 1.3, "#FFB777")
world("#3A4F86", .10); cam = eyes((0, 0, .665), 11, 0, 5, .45, 14); R0 = cam.rotation_euler.copy()
def tick(s):
    for o, p0, y_, v, ph in FL:   # snow drifts down and wraps
        lo, sp_ = .62 + .1 * y_, .85 * y_; o.location = (p0.x + .05 * math.sin(s * 1.4 + ph), p0.y, lo + (p0.z - lo - v * s) % sp_)
    drop = math.exp(-5.2 * s) * math.cos(9 * s)   # she lands on the pillow, sinks, then slow breathing
    cam.location.z = .665 + .10 * abs(drop) + .0022 * math.sin(s * 1.9); cam.rotation_euler = (R0.x + math.radians(9 * drop + .35 * math.sin(s * 1.9)), R0.y + math.radians(-5 * drop), R0.z + math.radians(3 * drop))
shoot(OUT, 540, 1920, PCT, SPP, 1.15, tick)
