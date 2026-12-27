"""The Shibui girl: a handmade stop-motion puppet. Clay face, wool hair, felt coat, knitted scarf and mittens.
Everything is posed by arguments, so the same puppet acts in every scene."""
from kit import *

skin = M("clay", "#EDBE9C", .52, 0, Subsurface_Weight=.22, Subsurface_Scale=.02, Sheen_Weight=.12)
skin.b.inputs["Subsurface Radius"].default_value = (1., .38, .22)
_a = skin.n("ShaderNodeAttribute", attribute_name="blush"); _bl = skin.ramp(_a.outputs["Fac"], [(0, "#EFC3A2"), (.55, "#E7A083"), (1, "#DB7C66")]); skin.l(_bl, skin.b.inputs["Base Color"])
_n1 = skin.noise(95, 3, .5, (1, 1, 2.6)); _n2 = skin.noise(26, 2); _ad = skin.n("ShaderNodeMath", operation="ADD"); skin.l(_n1, _ad.inputs[0]); skin.l(_n2, _ad.inputs[1]); skin.bump(_ad.outputs[0], .42, .0022)   # thumbed clay
hairm = M("hair", "#2B1C16", .62, 0, Sheen_Weight=.35, Sheen_Roughness=.4); hairm.l(hairm.ramp(hairm.noise(60, 3, .6), [(.3, "#1C110D"), (.55, "#36221A"), (.8, "#5A3A2A")]), hairm.b.inputs["Base Color"]); hairm.bump(hairm.noise(420, 3), .7, .0012)
bead = M("bead", "#150D0A", .06, 0, Coat_Weight=1., Coat_Roughness=.02)
lash = M("lash", "#1A100C", .7); lipm = M("lip", "#CF8068", .45, 0, Subsurface_Weight=.15); inside = M("mouthin", "#5A1C1C", .5); tong = M("tongue", "#D8776E", .4)
scm = M("scarf", "#C4573A", .95, 0, Sheen_Weight=.6, Sheen_Roughness=.5)
scm.l(scm.ramp(scm.noise(210, 4, .7), [(.3, "#8E3521"), (.55, "#C65A3B"), (.8, "#E48A66")]), scm.b.inputs["Base Color"]); scm.bump(scm.noise(300, 4), 1., .003)
horn = M("horn", "#6B4327", .3, 0, Coat_Weight=.5); HR = (.099, .098, .112)
sweat = M("sweater", "#EADFC9", .95, 0, Sheen_Weight=.5, Sheen_Roughness=.5)
_k = sweat.n("ShaderNodeAttribute", attribute_name="kn"); _s = sweat.n("ShaderNodeSeparateXYZ"); sweat.l(_k.outputs["Vector"], _s.inputs[0])
def _q(op, a, b=None):
    x = sweat.n("ShaderNodeMath", operation=op)
    for i, v in enumerate((a, b)):
        if v is None: continue
        if isinstance(v, (int, float)): x.inputs[i].default_value = v
        else: sweat.l(v, x.inputs[i])
    return x.outputs[0]
_c = _q("ABSOLUTE", _q("SINE", _q("MULTIPLY", _s.outputs[0], math.pi / .0044))); _w = _q("ADD", _q("MULTIPLY", _s.outputs[1], math.tau / .0036), _q("MULTIPLY", _c, 2.6))
_h = _q("MULTIPLY", _q("POWER", _c, .6), _q("ADD", _q("MULTIPLY", _q("SINE", _w), .5), .6)); sweat.bump(_h, .8, .0015); sweat.l(sweat.ramp(_h, [(0, "#A8987C"), (.45, "#DCCFB4"), (1, "#F6EEDD")]), sweat.b.inputs["Base Color"])


def knitted(o, fn):
    at = o.data.attributes.new("kn", "FLOAT_VECTOR", "POINT"); at.data.foreach_set("vector", [c for i in range(len(o.data.vertices)) for c in (*fn(i), 0)])


PARTS = {}


def wear(**kw):
    """swap replacement parts: wear(lid=1., mouth="smile")"""
    for (k, v), os_ in PARTS.items():
        if k in kw:
            for o in os_: o.hide_render = v != kw[k]


def g_(d, c, w): return math.exp(-((d - Vector(c).normalized()).length / w) ** 2)


def face(d):
    """head surface: unit direction -> point (face looks along -Y)"""
    d = Vector(d).normalized(); lo = max(0, -d.z)
    p = Vector((d.x * HR[0] * (1 - .20 * lo ** 1.5), d.y * HR[1], d.z * HR[2] * (1 - .05 * lo)))
    k = .0065 * (g_(d, (.58, -.72, -.30), .36) + g_(d, (-.58, -.72, -.30), .36)) - .0060 * (g_(d, (.40, -.90, .06), .26) + g_(d, (-.40, -.90, .06), .26))
    k += .0165 * g_(d, (0, -1, -.13), .115) + .004 * g_(d, (0, -1, .02), .13) + .0055 * g_(d, (0, -.78, -.70), .24) + .0035 * g_(d, (0, -.95, -.40), .17)
    return p + d * k


def ball(c, r, mat, par=None, sq=(1, 1, 1), seg=48):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=seg // 2, radius=r); o = obj("ball", bm, mat); o.location = c; o.scale = sq; o.parent = par; return o


def lock(pts, r, par, mat=None, flat=1.):
    """one strand of wool: tapered curve"""
    cu = bpy.data.curves.new("lock", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = r; cu.bevel_resolution = 3; cu.use_fill_caps = True; sp = cu.splines.new("NURBS"); sp.points.add(len(pts) - 1); n = len(pts) - 1
    for i, (p, q) in enumerate(zip(sp.points, pts)): p.co = (*q, 1); p.radius = .55 + .45 * min(1, i / 2) if i < n - 1 else (.62 if i == n - 1 else .16)
    sp.use_endpoint_u = True; sp.order_u = 4; sp.resolution_u = 8; o = bpy.data.objects.new("lock", cu); sc.collection.objects.link(o); cu.materials.append((mat or hairm).m); o.parent = par; return o


def limb(pts, r0, r1, mat, par, wr=.004, seed=0, n=120):
    """a sleeve along a bent path, with soft folds that bunch at the elbow"""
    P = [Vector(p) for p in pts]; C = []
    for i in range(n + 1):
        t = i / n; a, b, c = P; C.append(a * (1 - t) ** 2 + b * 2 * t * (1 - t) + c * t * t)
    bm = bmesh.new(); rows = []; up = Vector((0.13, .2, 1)).normalized()
    for i, c in enumerate(C):
        t = i / n; T = (C[min(i + 1, n)] - C[max(i - 1, 0)]).normalized(); X = T.cross(up).normalized(); Y = X.cross(T); row = []
        for j in range(56):
            a = j / 56 * math.tau; bend = math.exp(-((t - .5) / .22) ** 2)
            r = r0 + (r1 - r0) * t + wr * (.35 + bend) * (math.sin(t * 40 + 1.8 * math.sin(a + seed) + seed) * .6 + .5 * math.sin(t * 71 + 2.2 * math.sin(2 * a + seed)))
            if t < .16: r *= max(.02, 1 - (1 - t / .16) ** 2) ** .5
            if t > .965: r *= 1 + .05 * math.sin((t - .965) / .035 * math.pi)
            row.append(bm.verts.new(c + (X * math.cos(a) + Y * math.sin(a)) * r))
        rows.append(row)
    for a, b in zip(rows, rows[1:]):
        for j in range(56): bm.faces.new((a[j], a[(j + 1) % 56], b[(j + 1) % 56], b[j]))
    bm.faces.new(rows[0][::-1]); bm.faces.new(rows[-1]); o = obj("limb", bm, mat); o.parent = par; Ln = sum((b - a).length for a, b in zip(C, C[1:])); knitted(o, lambda i: (abs(i % 56 - 28) / 56 * math.tau * r1, i // 56 / n * Ln)); return o


def girl(loc=(0, 0, 0), yaw=0., head=(0, 0, 0), lid=.12, mouth="smile", look=(0, 0), brow=0., hands=None, mitts=True, scarf=True, seed=3, home=False):
    """loc = base of the neck. head = pitch (+ looks up), yaw, roll in degrees. lid 0 open .. 1 closed.
    hands = {"L"/"R": (wrist, elbow, finger direction, back-of-hand direction)} in her own space."""
    rn = random.Random(seed); root = bpy.data.objects.new("girl", None); sc.collection.objects.link(root); root.location = loc; root.rotation_euler = (0, 0, math.radians(yaw))
    neck = bpy.data.objects.new("neck", None); sc.collection.objects.link(neck); neck.parent = root; neck.location = (0, 0, .005); neck.rotation_euler = Euler((math.radians(-head[0]), math.radians(head[2]), math.radians(head[1])), "XYZ")
    hd = bpy.data.objects.new("head", None); sc.collection.objects.link(hd); hd.parent = neck; hd.location = (0, -.012, .150)
    # head
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=256, v_segments=160, radius=1); bl = []
    for v in bm.verts:
        d = v.co.normalized(); v.co = face(d); bl.append(.95 * (g_(d, (.62, -.70, -.26), .27) + g_(d, (-.62, -.70, -.26), .27)) + .62 * g_(d, (0, -1, -.13), .12) + .10 * g_(d, (0, -.8, -.7), .3))
    h = obj("face", bm, skin); at = h.data.attributes.new("blush", "FLOAT", "POINT"); at.data.foreach_set("value", bl); h.parent = hd
    lathe([(.0, -.05), (.040, -.05), (.036, .02), (.036, .075), (0, .075)], skin, 48).parent = neck
    for s in (-1, 1):
        e = ball(face((s, .02, -.10)) + Vector((s * .002, 0, 0)), .021, skin, hd, (.45, .75, 1.1)); e.rotation_euler = (0, 0, s * .35)
    lids = lid if isinstance(lid, (list, tuple)) else [lid]; mouths = mouth if isinstance(mouth, (list, tuple)) else [mouth]; PARTS.clear()
    for lid in lids:
        had = set(sc.objects); mouth = mouths[0]
        for s in (-1, 1):
            lock([face((s * (.20 + .11 * k), -.92, .36 + .055 * math.sin(k * 1.05) + brow * (.05 - .035 * k))) * 1.012 for k in range(4)], .0032, hd)   # felt brow
            if lid >= .9:   # closed: a soft clay swell and one curved line of lashes (arc < 0 asleep, arc > 0 happy)
                arc = .085 if mouth in ("gargle", "sing", "smile", "open") else -.085; cz = .02 if arc > 0 else .0
                A = [face((s * .385 + x * .165, -.92, cz + arc * (1 - x * x) - arc * .5)) * 1.006 for x in [i / 6 - 1 for i in range(13)]]; tube(A, .0021, lash, 5).parent = hd
                for k in ((0, 2, 4) if s < 0 else (12, 10, 8)): p = A[k]; o_ = Vector((s * .0060, -.002, -.0050 if arc < 0 else .0030)); lock([p, p + o_ * .5, p + o_ + Vector((s * .001, 0, .0012))], .0011, hd, lash)
                continue
            # eye: glossy bead, clay lid, lash line
            c = face((s * .385, -.92, .035)); c = c * .955; r = .0168; ball(c, r, bead, hd, (.88, .80, 1.12)); f = c.normalized(); q = f.to_track_quat("-Y", "Z")
            gl = M("glint", "#FFFFFF"); gl.b.inputs["Emission Color"].default_value = (1, 1, 1, 1); gl.b.inputs["Emission Strength"].default_value = 2.2
            if lid < .75: ball(c + q @ Vector((-.0045 + look[0] * .003, -r * .775, .0058 + look[1] * .003)), .0028, gl, hd, (1, .35, 1), 16)
            bm = bmesh.new(); R = r * 1.13; a1 = math.radians(78 - 112 * lid); rows = []; L_ = []       # lid = part of a sphere from the brow down to the lash line
            for i in range(25):
                a = math.radians(118) + (a1 - math.radians(118)) * i / 24; row = []
                for j in range(33):
                    w = math.radians(-98 + 196 * j / 32); dz = math.sin(a) - .16 * (lid > .5) * (math.sin(w) ** 2 - .5) * (i / 24); x = math.sin(w) * math.cos(a if a < math.pi / 2 else math.pi - a) ** .35; y = -math.cos(w) * max(0, math.cos(a)) if a < math.pi / 2 else .25
                    n_ = Vector((math.sin(w) * max(.12, math.cos(a)), -math.cos(w) * math.cos(a), math.sin(a))).normalized(); p = c + q @ Vector((n_.x * R * .92, n_.y * R * .84, n_.z * R * 1.12)); row.append(bm.verts.new(p))
                    if i == 24: L_.append(p + (p - c).normalized() * .0006)
                rows.append(row)
            for a, b in zip(rows, rows[1:]):
                for j in range(32): bm.faces.new((a[j], b[j], b[j + 1], a[j + 1]))
            lo = obj("lid", bm, skin); lo.parent = hd; so = lo.modifiers.new("s", "SOLIDIFY"); so.thickness = .0012; so.offset = 1
            tube(L_[4:-4:3], .00125, lash, 4).parent = hd
            for k in (0, 1, 2):   # three little lashes at the outer corner
                j = (5 + 3 * k) if s < 0 else (27 - 3 * k); p = L_[j]; lock([p, p + Vector((s * .0035, -.0035, -.0004 + (.0014 if lid < .6 else -.002))), p + Vector((s * .0068, -.0045, .0026 if lid < .6 else -.0032))], .0008, hd, lash)
        PARTS["lid", lid] = [o for o in sc.objects if o not in had]
    # mouth
    for mouth in mouths:
        had = set(sc.objects)
        if mouth in ("smile", "sleep", "flat"):
            cv = {"smile": .060, "sleep": -.012, "flat": -.004}[mouth]; w = {"smile": .23, "sleep": .12, "flat": .16}[mouth]
            P = [face((x * w, -.93, -.44 + cv * (x * x) * 1.6)) * 1.004 for x in (-1, -.75, -.5, -.25, 0, .25, .5, .75, 1)]; tube(P, .0021, lipm, 5).parent = hd
            if mouth == "smile":
                for s in (-1, 1): ball(P[0 if s < 0 else -1] * .998, .0030, skin, hd)
        else:
            rx, rz = {"open": (.018, .013), "gargle": (.0115, .0105), "sing": (.017, .021)}[mouth]; c = face((0, -.93, -.44)); q = c.normalized().to_track_quat("-Y", "Z")
            ball(c + q @ Vector((0, .0035, 0)), 1, inside, hd, (rx, .0055, rz)); ring = [c + q @ Vector((rx * math.cos(a), -.0012 + .006 * math.cos(a) ** 2 * 0, rz * math.sin(a))) for a in [i / 20 * math.tau for i in range(21)]]; tube(ring, .0021, lipm, 5).parent = hd
            ball(c + q @ Vector((0, .0005, -rz * .55)), 1, tong, hd, (rx * .62, .003, rz * .36))
        PARTS["mouth", mouth] = [o for o in sc.objects if o not in had]
    # hair: a wool cap plus combed strands, bob cut with a fringe
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=96, v_segments=64, radius=1)
    for v in list(bm.verts):
        d = v.co.normalized(); v.co = Vector((d.x * .108, d.y * .106 + .004, d.z * .121 + .002))
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.y < -.018 and v.co.z < .062 or v.co.z < -.075], context="VERTS"); obj("cap", bm, hairm).parent = hd
    top = Vector((.012, .012, .121))
    for ring_, (N, off) in enumerate(((74, .1085), (86, .1125), (70, .1155))):
        for k in range(N):
            az = k / N * math.tau + rn.uniform(-.03, .03) + ring_ * .03; dx, dy = math.sin(az), -math.cos(az); front = max(0, -dy)  # az 0 = straight ahead
            fr = abs(((az + math.pi) % math.tau) - math.pi) < .86
            if ring_ == 2 and fr and rn.random() < .5: continue
            end = (.043 + .016 * abs(dx) + rn.uniform(-.004, .004)) if fr else (-.088 + rn.uniform(-.008, .008) + .010 * front)
            P = [top + Vector((dx * .008, dy * .008, .001 + .002 * ring_))]
            for e in (68, 48, 30, 16): P.append(Vector((dx * off * math.cos(math.radians(e)) * 1.0, dy * off * .98 * math.cos(math.radians(e)) + .004, .004 + (off + .013) * math.sin(math.radians(e)))))
            if fr: P = P[:4] + [Vector((dx * off * 1.0, dy * off * .99 + .002, max(end, .02)))]
            else:
                P += [Vector((dx * off * 1.045, dy * off * 1.02 + .004, -.012)), Vector((dx * off * 1.05, dy * off * 1.02 + .004, end * .62)), Vector((dx * off * .99, dy * off * .97 + .003, end)), Vector((dx * off * .90, dy * off * .88 + .002, end - .008))]
            j = Vector((rn.uniform(-1, 1), rn.uniform(-1, 1), 0)) * .0016; lock([P[0]] + [p + j for p in P[1:]], rn.uniform(.0050, .0072), hd)
    for k in range(5):   # flyaways
        a = rn.uniform(-1, 1); lock([top + Vector((0, 0, -.004)), top + Vector((.02 * a, .006, .012)), top + Vector((.045 * a, .012 * rn.uniform(-1, 1), .014 + .01 * rn.random()))], .0008, hd)
    # coat body
    prof = [(-.52, .185, .150), (-.40, .172, .138), (-.28, .160, .124), (-.18, .160, .116), (-.10, .164, .108), (-.055, .152, .098), (-.025, .118, .084), (-.004, .074, .068), (.012, .056, .058)]
    bm = bmesh.new(); rows = []
    for i in range(121):
        t = i / 120 * (len(prof) - 1); a = min(int(t), len(prof) - 2); u = t - a; u = u * u * (3 - 2 * u) * .5 + u * .5; z, rx, ry = (prof[a][k] * (1 - u) + prof[a + 1][k] * u for k in range(3)); row = []
        for j in range(160):
            w = j / 160 * math.tau; c_, s_ = math.cos(w), math.sin(w); f = .0035 * noise.noise(Vector((c_ * 2.2, s_ * 2.2, z * 7 + seed))) * (1 if z < -.05 else .3); row.append(bm.verts.new(((rx + f) * abs(c_) ** .86 * (1 if c_ > 0 else -1), (ry + f) * abs(s_) ** .92 * (1 if s_ > 0 else -1), z)))
        rows.append(row)
    for a, b in zip(rows, rows[1:]):
        for j in range(160): bm.faces.new((a[j], a[(j + 1) % 160], b[(j + 1) % 160], b[j]))
    bm.faces.new(rows[0][::-1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); cb = obj("coat", bm, sweat if home else coat); cb.parent = root; knitted(cb, lambda i: (abs(i % 160 - 80) / 160 * .92, i // 160 / 120 * .56))
    def fy(z): i = max(k for k in range(len(prof)) if prof[k][0] <= z); a, b = prof[i], prof[min(i + 1, len(prof) - 1)]; u = (z - a[0]) / max(1e-6, b[0] - a[0]); return -(a[2] + (b[2] - a[2]) * u)
    if not home: tube([(.018, fy(z) - .0015, z) for z in (-.51, -.40, -.28, -.18, -.10, -.06)], .0022, coat, 4).parent = root     # button placket
    for z in () if home else (-.13, -.22, -.31, -.40):
        b = lathe([(0, 0), (.0125, 0), (.0135, .002), (.0125, .0045), (.0095, .0035), (0, .0035)], horn, 40); b.parent = root; b.location = (-.012, fy(z) + .0005, z); b.rotation_euler = (math.pi / 2, 0, 0)
    for s in () if home else (-1, 1):       # patch pockets
        pk = box((.075, .010, .080), (s * .088, fy(-.37) * .86, -.37), coat, .005, 4); pk.parent = root; pk.rotation_euler = (0, 0, s * .52)
    if home:   # rolled turtleneck
        bm = bmesh.new(); rr = []
        for i in range(120):
            w = i / 120 * math.tau; c = Vector((.050 * math.cos(w), .050 * math.sin(w) - .002, .030)); X = Vector((math.cos(w), math.sin(w), 0)); rr.append([bm.verts.new(c + X * .0135 * math.cos(a) + Vector((0, 0, .030 * math.sin(a)))) for a in [j / 28 * math.tau for j in range(28)]])
        for i in range(120):
            for j in range(28): bm.faces.new((rr[i][j], rr[(i + 1) % 120][j], rr[(i + 1) % 120][(j + 1) % 28], rr[i][(j + 1) % 28]))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces); tn = obj("turtleneck", bm, sweat); tn.parent = root; knitted(tn, lambda i: (i // 28 / 120 * .38, .030 * math.sin(i % 28 / 28 * math.tau)))
    # scarf: thick hand-knitted rope, wrapped twice, one tail
    if scarf:
        for lp, (z0, R, th, ph) in enumerate(((.012, .078, .026, .3), (.040, .070, .024, 1.9))):
            bm = bmesh.new(); n = 240; rr = []
            for i in range(n):
                w = i / n * math.tau; c = Vector((R * 1.12 * math.cos(w), R * math.sin(w) - .006, z0 + .010 * math.sin(w + ph) + .010 * math.sin(w))); X = Vector((math.cos(w), math.sin(w), 0)); row = []
                for j in range(40):
                    a = j / 40 * math.tau; stitch = abs(math.sin(a * 6)) ** .6 * (.6 + .4 * math.sin(i / n * math.tau * 46 + 2.4 * abs(math.sin(a * 6)))); r = th * (.88 + .05 * math.sin(3 * w + a)) + .0036 * stitch; row.append(bm.verts.new(c + X * r * math.cos(a) + Vector((0, 0, 1.02 * r * math.sin(a)))))
                rr.append(row)
            for i in range(n):
                for j in range(40): bm.faces.new((rr[i][j], rr[(i + 1) % n][j], rr[(i + 1) % n][(j + 1) % 40], rr[i][(j + 1) % 40]))
            bmesh.ops.recalc_face_normals(bm, faces=bm.faces); obj("scarf", bm, scm).parent = root
        bm = bmesh.new(); rr = []; n = 130
        for i in range(n + 1):
            t = i / n; z = .010 - .205 * t; y = min(-.088, fy(max(z, -.5)) - .012) - .006 * math.sin(t * 3); row = []
            for j in range(34):
                a = j / 34 * math.tau; st = .0026 * abs(math.sin(a * 5)) ** .6 * (.6 + .4 * math.sin(t * 95 + 2.4 * abs(math.sin(a * 5)))); row.append(bm.verts.new((.050 + .012 * t + (.031 + st) * math.cos(a), y + (.0095 + st) * math.sin(a), z)))
            rr.append(row)
        for a, b in zip(rr, rr[1:]):
            for j in range(34): bm.faces.new((a[j], b[j], b[(j + 1) % 34], a[(j + 1) % 34]))
        bm.faces.new(rr[-1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); obj("tail", bm, scm).parent = root
        for k in range(13): x = .062 + (k - 6) * .0047; yb = min(-.088, fy(-.195) - .012); lock([(x, yb, -.193), (x + rn.uniform(-.002, .002), yb - .002, -.210), (x + rn.uniform(-.005, .005), yb, -.232)], .0021, root, scm)
    # arms
    hands = hands or {"L": ((.205, -.02, -.40), (.225, .02, -.22), (0, -.1, -1), (1, 0, 0)), "R": ((-.205, -.02, -.40), (-.225, .02, -.22), (0, -.1, -1), (-1, 0, 0))}
    for k, (wr, el, fd, up) in hands.items():
        s = 1 if k == "L" else -1; wr = Vector(wr); fd = Vector(fd).normalized(); limb([(s * .088, .006, -.050), el, wr + fd * .004], .060, .043, sweat if home else coat, root, .0040, 1.3 * s)
        if mitts == "cup" and k == "L":   # clay hand wrapped round the cup, whose axis is up
            C = wr + fd * .062 ; rc = .0335; ball(wr + fd * .022, .030, skin, root, (.9, 1.05, .95)); a0 = math.atan2(-fd.y, -fd.x)
            for f in range(4):
                z = .034 - f * .0165; ln = (1.9, 2.15, 2.1, 1.8)[f]; tube([C + Vector((math.cos(a0 + sg) * (rc + .010), math.sin(a0 + sg) * (rc + .010), z - .004 * abs(sg))) for sg in [ln * i / 7 * -1 for i in range(8)]], .0092, skin).parent = root; ball(C + Vector((math.cos(a0 - ln) * (rc + .010), math.sin(a0 - ln) * (rc + .010), z - .004 * ln)), .0092, skin, root)
            tube([C + Vector((math.cos(a0 + sg) * (rc + .011), math.sin(a0 + sg) * (rc + .011), -.004 + .030 * sg)) for sg in (0, .4, .8, 1.15)], .0105, skin).parent = root; ball(C + Vector((math.cos(a0 + 1.15) * (rc + .011), math.sin(a0 + 1.15) * (rc + .011), -.004 + .0345)), .0105, skin, root)
            root["cup"] = (C.x, C.y, C.z - .038); continue
        m = mitten(wr + fd * .098, aim(fd, up)); m.scale = (.86 * s, .86, .86); m.parent = root
        if not mitts: m.data.materials[0] = skin.m
    root["neck"] = neck.name; return root
