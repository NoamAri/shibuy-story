"""Same Night, the split: the girl in both worlds.  night.py bed|rinse OUT PCT SPP   (ANIM=first,last,step for a run)"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from woman import *
SIDE, OUT, PCT, SPP = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); rnd = random.Random(8)


def camera(loc, tgt, lens, focus, f=4.):
    cd = bpy.data.cameras.new("cam"); c = bpy.data.objects.new("cam", cd); sc.collection.objects.link(c); sc.camera = c; c.location = loc
    c.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat("-Z", "Y").to_euler(); cd.lens = lens; cd.sensor_fit = "VERTICAL"; cd.sensor_height = 36; cd.dof.use_dof = True; cd.dof.focus_distance = focus; cd.dof.aperture_fstop = f; return c


if SIDE == "bed":
    # she fell asleep sitting up: coat, scarf and mittens still on. The bottle waits on the windowsill, unnoticed.
    g_ = woman((0, 0, 1.0), 4, head=(-9, 6, 11), looks=[dict(o=o_, sm=-.05, brow=b_, tired=1.) for o_, b_ in ((.46, .55), (.30, .60), (.15, .60), (.05, .40), (0., .20))] if os.environ.get("ANIM") else [dict(o=0., sm=.15, brow=.2)], scarf=True, look=(-3, -8),
               hands={"L": ((.085, -.165, -.262), (.21, .06, -.27), (-.70, -.68, -.12), (.1, -.2, 1)), "R": ((-.080, -.172, -.256), (-.21, .06, -.27), (.72, -.66, -.12), (-.1, -.2, 1))})
    linen = M("linen", "#DAD8D2", .9, 0, Sheen_Weight=.3); linen.bump(linen.noise(900, 2), .25, .0006); duv = M("duvet", "#8FA097", .92, 0, Sheen_Weight=.4); duv.bump(duv.noise(700, 2), .35, .0008)
    for sx, rz in ((-.17, .10), (.19, -.08)):   # plump pillows behind her
        def pil(x, y):
            e = max(0, 1 - abs(x / .27) ** 3.2) ** .5 * max(0, 1 - abs(y / .21) ** 3.2) ** .5; return .085 * e + .010 * e * ridges(x, y, 6, 9 + sx)
        p = grid(200, 160, .54, .42, pil, linen, "pillow"); p.location = (sx, .20, .885); p.rotation_euler = (math.radians(78), rz, 0)
    def dv(x, y):   # duvet over her legs
        k = min(1, max(0, (.48 - y) * 6)); legs = .080 * math.exp(-((abs(x) - .085) / .075) ** 2) * min(1, max(0, (.50 - y) * 5)); return .03 + legs * k + .020 * ridges(x, y, 2.6, 3) + .003 * ridges(x, y, 8, 5)
    d = grid(300, 300, 1.3, 1.2, dv, duv, "duvet"); d.location = (0, -.62, .53); d.rotation_euler = (math.radians(4), 0, 0)
    hem = grid(260, 60, 1.3, .20, lambda x, y: .052 + .062 * math.exp(-((abs(x) - .085) / .085) ** 2) + .007 * ridges(x, y, 5, 8) - .05 * (abs(y) / .10) ** 4, linen, "hem"); hem.location = (0, -.155, .545)
    box((1.4, 1.5, .3), (0, -.55, .38), linen, .05, 6)
    wood = M("oak", "#7E5A3C", .5); wood.l(wood.ramp(wood.noise(5, 8, .6, (2, 14, 14)), [(.3, "#4E3523"), (.55, "#7A573A"), (.78, "#9A7450")]), wood.b.inputs["Base Color"]); wood.bump(wood.noise(8, 6, .6, (1, 40, 40)), .2, .001)
    for i in range(-8, 9): box((.096, .035, .86), (i * .1, .275, .74), wood, .008)
    box((1.8, .055, .05), (0, .27, 1.185), wood, .010)
    # wall, window, sill, curtain, snow
    pla = M("plaster", "#A9ABA8", .95); pla.bump(pla.noise(14, 9, .65), .35, .006); Yw = .42; wx0, wx1, wz0, wz1 = -.17, .42, 1.475, 2.20
    box((2.4, .08, wz0), (0, Yw, wz0 / 2), pla, 0); box((2.4, .08, .8), (0, Yw, wz1 + .4), pla, 0); box((1.2 + wx0, .08, wz1 - wz0), ((-1.2 + wx0) / 2, Yw, (wz0 + wz1) / 2), pla, 0); box((1.2 - wx1, .08, wz1 - wz0), ((1.2 + wx1) / 2, Yw, (wz0 + wz1) / 2), pla, 0)
    fr = M("frame", "#DAD5C9", .45)
    for x in (wx0, .08, wx1): box((.026, .05, wz1 - wz0 + .03), (x, Yw - .010, (wz0 + wz1) / 2), fr, .005)
    for z in (wz0, 1.86, wz1): box((wx1 - wx0 + .03, .05, .026), ((wx0 + wx1) / 2, Yw - .014, z), fr, .005)
    box((.86, .17, .026), (.10, Yw - .10, wz0 - .012), fr, .007)
    bottle((.045, Yw - .115, wz0 + .001), 1.30, .06)
    ck = M("clock", "#E9E3D6", .45); fc = M("face", "#10130F", .2); box((.088, .040, .062), (.172, Yw - .115, wz0 + .032), ck, .014, 6); box((.070, .002, .042), (.172, Yw - .1355, wz0 + .033), fc, .003)
    cu = bpy.data.curves.new("t", "FONT"); cu.body = "11:08"; cu.size = .0235; cu.align_x = "CENTER"; cu.align_y = "CENTER"; to = bpy.data.objects.new("t", cu); sc.collection.objects.link(to); to.location = (.172, Yw - .137, wz0 + .033); to.rotation_euler = (math.pi / 2, 0, 0)
    g = M("glow", "#FFB870"); g.b.inputs["Emission Color"].default_value = lin("#FFB066"); g.b.inputs["Emission Strength"].default_value = 2.2; cu.materials.append(g.m)
    cur = M("curtain", "#8F9FA0", .9, 0, Subsurface_Weight=.2); cur.bump(cur.noise(700, 2), .3, .0006)
    cg = grid(260, 60, .26, 1.5, lambda x, y: .020 * math.sin(x * 118 + 1.2 * math.sin(y * 2.2)) * (.8 + .3 * noise.noise(Vector((x * 9, y * 1.5, 3)))), cur, "curtain"); cg.rotation_euler = (math.pi / 2, 0, 0); cg.location = (-.235, Yw - .09, 1.98)
    sky = M("night", "#1B2A45", 1.); sky.b.inputs["Emission Strength"].default_value = 1.; tc = sky.n("ShaderNodeTexCoord"); sp = sky.n("ShaderNodeSeparateXYZ"); sky.l(tc.outputs["Object"], sp.inputs[0]); mr = sky.n("ShaderNodeMapRange"); mr.inputs["From Min"].default_value = -6; mr.inputs["From Max"].default_value = 26; sky.l(sp.outputs["Z"], mr.inputs[0]); sky.l(sky.ramp(mr.outputs[0], [(0, "#6E7FA3"), (.35, "#43588A"), (1, "#1C2C55")]), sky.b.inputs["Emission Color"])
    box((90, .1, 90), (0, 60, 10), sky, 0)
    li = M("nlit", "#FFC98A"); li.b.inputs["Emission Color"].default_value = lin("#FFBE74"); li.b.inputs["Emission Strength"].default_value = 3.2
    def nm(n, col, k): m_ = M(n, col, .9); m_.b.inputs["Emission Color"].default_value = lin(col); m_.b.inputs["Emission Strength"].default_value = k; return m_
    for row, (yy, z0) in enumerate(((21, 1.7), (32, 3.2), (46, 5.2))):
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
        y_ = rnd.uniform(.9, 9); q_ = (y_ + 2.9) / 3.3; o = bpy.data.objects.new("fl", fp.data); sc.collection.objects.link(o); o.location = (rnd.uniform(-.45, .55) * q_, y_, 1.3 + rnd.uniform(.05, 1.0) * q_); r_ = rnd.uniform(.0025, .006) * q_ ** .7; o.scale = (r_, r_, r_ * 1.25); FL.append((o, o.location.copy()))
    area((.62, -.95, 2.05), (-.02, -.05, 1.08), .45, 22, "#BCCBFF"); area((-.75, -1.3, 1.05), (0, -.05, 1.12), .25, 6.5, "#FFB680"); area((-1.0, -.6, 1.3), (0, 0, 1.0), .7, 4, "#6F8AD6"); area((.42, .10, 1.42), (0, -.02, 1.15), .10, .9, "#FFB777"); area((.1, .2, 2.4), (.05, .3, 1.5), .3, 2.0, "#9DB8FF")
    world("#33477C", .22); camera((0, -2.9, 1.46), (.0, 0, 1.41), 54, 2.85); nk = bpy.data.objects[g_["neck"]]
    def ease(a, b, s): x = min(1, max(0, (s - a) / (b - a))); return x * x * (3 - 2 * x)
    def tick(s):   # fights to keep her eyes open, nods, jerks awake, and then she's gone
        o_ = .46 - .32 * ease(.35, .95, s) * (1 - ease(1.22, 1.38, s)) - .46 * ease(1.75, 2.35, s); show(min(range(5), key=lambda k: abs((.46, .30, .15, .05, 0.)[k] - o_)))
        n1 = ease(.55, 1.18, s) * (1 - ease(1.20, 1.42, s)); wake = math.exp(-7 * max(0, s - 1.42)) * math.sin(15 * max(0, s - 1.42)); n2 = ease(1.85, 2.75, s) ** 1.3; dip = math.exp(-4.5 * max(0, s - 2.75)) * math.sin(9 * max(0, s - 2.75)); br = math.sin(s * 1.9)
        nk.rotation_euler = Euler((math.radians(1 + 7 * n1 - 2 * wake + 9 * n2 + 1.3 * dip + .5 * br), math.radians(1 + 3 * n1 + 11 * n2 + .9 * dip), math.radians(1 + 5 * n2 + .5 * math.sin(s * 1.1)))); g_.scale = (1, 1 + .008 * br, 1 + .004 * br)
        for k, (o, p0) in enumerate(FL): q_ = (p0.y + 2.9) / 3.3; lo = 1.3 + .05 * q_; o.location = (p0.x + .03 * math.sin(s * 1.6 + k), p0.y, lo + (p0.z - lo - (.16 + .05 * (k % 5)) * q_ * s) % (.95 * q_))
    shoot(OUT, 540, 1920, PCT, SPP, .95, tick)
else:
    # she rinses: sweater on, mittens off, head tipped back, bubbles rising to the lantern
    rt = woman((.0, 0, 1.0), -10, head=(17, 12, -5), looks=[dict(o=.86, sm=1.1, squint=.7, brow=.6), dict(o=.42, sm=1.1, squint=.7, brow=.6), dict(o=0., sm=1.1, brow=.6), dict(o=0., sm=.6, op=.45, brow=.8), dict(o=0., sm=.4, op=.85, brow=1.), dict(o=0., sm=.45, op=.66, brow=.9)] if os.environ.get("ANIM") else [dict(o=0., sm=.4, op=.85, brow=1.)], home=True, look=(-2, 0),
               hands={"L": ((.082, -.165, -.200), (.19, .02, -.34), (-.62, -.50, .25), (0, 0, 1), "cup"), "R": ((-.150, -.090, -.440), (-.20, .06, -.26), (0, -.3, -1), (-1, 0, 0))})
    bpy.context.view_layer.update(); cc = rt.matrix_world @ Vector(rt["cup"]); cup(cc, 1.42, .55)
    tile = M("tile", "#A9BCA8", .12, 0, Coat_Weight=.6, Coat_Roughness=.05)
    oi = tile.n("ShaderNodeObjectInfo"); tile.l(tile.ramp(oi.outputs["Random"], [(0, "#7F9A84"), (.35, "#9BB29E"), (.7, "#B4C6B3"), (1, "#CBD6C6")]), tile.b.inputs["Base Color"]); tile.bump(tile.noise(38, 3), .35, .004)
    grout = M("grout", "#D9D2C3", .9); Yt = .40; box((2.4, .02, 2.6), (0, Yt + .014, 1.5), grout, 0); proto = box((.0262, .012, .146), (0, 0, -5), tile, .0032, 4)
    for i in range(-20, 21):
        for j in range(12):
            o = bpy.data.objects.new("t", proto.data); sc.collection.objects.link(o); o.location = (i * .0288, Yt + rnd.uniform(-.0012, .0012), .50 + j * .1495); o.rotation_euler = (rnd.gauss(0, .010), rnd.gauss(0, .003), rnd.gauss(0, .014))
    trav = M("trav", "#D9CBB4", .5); n_ = trav.noise(9, 10, .62, (1, 1, 5)); trav.l(trav.ramp(n_, [(.3, "#B49E80"), (.48, "#D5C6AD"), (.7, "#E9DFCC")]), trav.b.inputs["Base Color"]); trav.bump(trav.ramp(trav.noise(70, 6, .7, (1, 1, 3)), [(.36, 0.), (.44, 1.)]), .6, .002)
    Z = .640; box((1.6, .34, .045), (0, -.42, Z - .0225), trav, .008)
    bottle((-.118, -.42, Z), 1.42, -.06)
    m1 = mitten((.100, -.470, Z + .018), aim((-.90, .30, -.02), (0, -.12, 1))); m1.scale = (.74,) * 3; m2 = mitten((.135, -.485, Z + .050), aim((-.93, -.05, -.18), (-.1, -.25, 1))); m2.scale = (.74,) * 3
    wood = M("cedar", "#B98A5C", .55); wood.l(wood.ramp(wood.noise(6, 8, .6, (14, .8, 9)), [(.3, "#8E633C"), (.55, "#B98755"), (.78, "#D2A673")]), wood.b.inputs["Base Color"]); wood.bump(wood.noise(8, 6, .6, (40, 1, 9)), .25, .001)
    for i in range(-9, 10): box((.095, 3, .02), (i * .1, -.6, 2.40), wood, .004)
    paper = M("washi", "#FFF4DF", .8, 0); paper.b.inputs["Emission Color"].default_value = lin("#FFD9A0")
    tc = paper.n("ShaderNodeTexCoord"); sp = paper.n("ShaderNodeSeparateXYZ"); paper.l(tc.outputs["Object"], sp.inputs[0]); mr = paper.n("ShaderNodeMapRange"); mr.inputs["From Min"].default_value = -.14; mr.inputs["From Max"].default_value = .14; paper.l(sp.outputs["Z"], mr.inputs[0])
    paper.l(paper.ramp(mr.outputs[0], [(0, .75), (.4, 1.), (1, .45)]), paper.b.inputs["Emission Strength"])
    lz = 1.98; lan = lathe([(max(.018, .135 * math.sin(math.pi * k / 88)) * (1 - .014 * (k % 4 == 0)), -.125 * math.cos(math.pi * k / 88)) for k in range(4, 85)], paper); lan.location = (.02, .12, lz); tube([(.02, .12, lz + .12), (.02, .12, 2.40)], .002, wood, 3)
    pl = bpy.data.lights.new("lan", "POINT"); pl.energy = 7; pl.shadow_soft_size = .13; pl.color = lin("#FFD3A0")[:3]; po = bpy.data.objects.new("lan", pl); sc.collection.objects.link(po); po.location = (.02, .06, lz - .17)
    bub = M("bubble", "#FFFFFF", .0); a = bub.n("ShaderNodeBsdfTransparent"); b = bub.n("ShaderNodeBsdfGlossy"); b.inputs["Roughness"].default_value = .01; f = bub.n("ShaderNodeLayerWeight"); f.inputs["Blend"].default_value = .35
    b2 = bub.ramp(f.outputs["Facing"], [(0, "#FFFFFF"), (.45, "#E8F4FF"), (.65, "#FFE3EE"), (.82, "#D8FFF0"), (1, "#FFFFFF")]); bub.l(b2, b.inputs["Color"]); x = bub.n("ShaderNodeMixShader"); bub.l(bub.ramp(f.outputs["Facing"], [(0, .05), (.45, .16), (.78, .75), (1, 1.)]), x.inputs[0]); bub.l(a.outputs[0], x.inputs[1]); bub.l(b.outputs[0], x.inputs[2]); bub.l(x.outputs[0], bub.nt.nodes["Material Output"].inputs["Surface"])
    BUB = []
    for k in range(34):
        t = k / 33; r = rnd.choice((.006, .008, .011, .014, .019, .026)) * (.6 + .6 * t); a = rnd.uniform(0, 6.28); sp_ = .012 + .13 * t ** .8
        bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=r, location=(.004 + sp_ * math.cos(a), -.10 - .05 * t + sp_ * .5 * math.sin(a), 1.315 + .47 * t)); o = bpy.context.object; o.data.materials.append(bub.m); BUB.append((o, t, a, r))
        for p in o.data.polygons: p.use_smooth = True
    area((-.85, -1.3, 1.9), (0, 0, 1.1), .6, 26, "#FFE2BE"); area((1.0, -1.0, 1.2), (0, 0, 1.0), .7, 7, "#C6D8FF"); area((.42, .16, 1.62), (0, 0, 1.12), .16, 3, "#FFD6A6")
    world("#FFE9D0", .12); camera((0, -2.9, 1.40), (0, 0, 1.41), 54, 2.80); nk = bpy.data.objects[rt["neck"]]
    def ease(a, b, s): x = min(1, max(0, (s - a) / (b - a))); return x * x * (3 - 2 * x)
    def tick(s):   # a look at us, head back, gargle, and up again with a smile
        up = ease(.55, 1.10, s) * (1 - ease(3.45, 3.95, s)); on = ease(1.05, 1.25, s) * (1 - ease(3.20, 3.40, s)); f = round(s * 24)
        eye_ = .8 - .8 * ease(.55, .78, s) + .8 * ease(3.62, 3.86, s) - .8 * (abs(s - 4.45) < .05) - .4 * (.05 <= abs(s - 4.45) < .10); mo = ease(.80, 1.02, s) * (1 - ease(3.38, 3.58, s))
        show((4 if f % 5 < 3 else 5) if mo > .75 else 3 if mo > .2 else 0 if eye_ > .6 else 1 if eye_ > .2 else 2)
        nk.rotation_euler = Euler((math.radians(-(1 + 17 * up) + .45 * on * math.sin(s * 38) + .4 * math.sin(s * 1.6)), math.radians(-1 - 4 * up + .30 * on * math.sin(s * 31 + 1) + 2.5 * ease(3.6, 4.1, s)), math.radians(11 - 3 * up - 2 * ease(3.6, 4.1, s)))); br = math.sin(s * 2.0); rt.scale = (1, 1 + .008 * br, 1 + .004 * br)
        for k, (o, t0, a, r) in enumerate(BUB):
            born = 1.15 + 2.1 * ((k * .381) % 1); age = s - born; t = age / 1.5; sp_ = .010 + .13 * max(0, t) ** .8; vis = 0 < t < 1 and t < .75 + .25 * ((k * .7) % 1)
            o.location = (.004 + sp_ * math.cos(a + age), -.15 - .03 * t + sp_ * .5 * math.sin(a), 1.19 + .60 * t + .02 * math.sin(age * 5 + k)); z = (min(1, .35 + max(0, t) * 3) if vis else .0001); o.scale = (z, z, z * (1 + .06 * math.sin(age * 14 + k)))
    shoot(OUT, 540, 1920, PCT, SPP, .15, tick)
