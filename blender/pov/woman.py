"""The face of Shibui: an animated-film woman, sculpted in code.
Face and hand are signed-distance sculpts turned into meshes; hair is thousands of real strands."""
import numpy as np
from skimage import measure
from girl import *          # coat, scarf, sweater materials, limb(), wear()

# ---------------------------------------------------------------- sculpting
def V3(x): return np.asarray(x, np.float32)
def ell(p, c, r, rot=None):
    q = p - V3(c)
    if rot is not None: q = q @ np.array(Euler(rot).to_matrix(), np.float32)
    r = V3(r); k0 = np.linalg.norm(q / r, axis=-1); k1 = np.linalg.norm(q / (r * r), axis=-1); return k0 * (k0 - 1) / np.maximum(k1, 1e-9)
def cap(p, a, b, ra, rb=None):
    a, b = V3(a), V3(b); rb = ra if rb is None else rb; ab = b - a; t = np.clip(((p - a) @ ab) / (ab @ ab), 0, 1); return np.linalg.norm(p - a - t[..., None] * ab, axis=-1) - (ra + (rb - ra) * t)
def su(a, b, k): h = np.maximum(k - np.abs(a - b), 0) / k; return np.minimum(a, b) - h * h * k * .25
def ss_(a, b, k): return -su(-a, b, k)      # carve b out of a
def G(x, w): return np.exp(-(x / w) ** 2)
def st(a, b, x): x = np.clip((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x)


import hashlib, tempfile
CACHE = pathlib.Path(tempfile.gettempdir()) / "shibui_sculpts"; CACHE.mkdir(exist_ok=True)     # finished sculpts, so a scene starts fast
SRC = hashlib.md5(pathlib.Path(__file__).read_bytes()).hexdigest()


def sculpt(name, fn, lo, hi, h, mat, attrs=None, key=None):
    cf = CACHE / (hashlib.md5(f"{SRC}{name}{key}{h}".encode()).hexdigest() + ".npz") if key is not None else None
    if cf and cf.exists(): z_ = np.load(cf); v, f = z_["v"], z_["f"]
    else:
        v, f = polygonise(fn, lo, hi, h)
        if cf: np.savez(cf, v=v, f=f)
    return meshed(name, v, f, mat, attrs)


def polygonise(fn, lo, hi, h):
    ax = [np.arange(l, u, h, dtype=np.float32) for l, u in zip(lo, hi)]; vol = np.empty([len(a) for a in ax], np.float32); Y, Z = np.meshgrid(ax[1], ax[2], indexing="ij")
    for i in range(0, len(ax[0]), 16):
        X = ax[0][i:i + 16]; P = np.stack(np.broadcast_arrays(X[:, None, None], Y[None], Z[None]), -1); vol[i:i + 16] = fn(P)
    v, f, _, _ = measure.marching_cubes(vol, 0.); return (v * h + V3(lo)).astype(np.float32), f


def meshed(name, v, f, mat, attrs):
    me = bpy.data.meshes.new(name); me.vertices.add(len(v)); me.vertices.foreach_set("co", v.ravel()); me.loops.add(f.size); me.loops.foreach_set("vertex_index", f[:, ::-1].ravel().astype(np.int32)); me.polygons.add(len(f)); me.polygons.foreach_set("loop_start", np.arange(0, f.size, 3, dtype=np.int32)); me.update(calc_edges=True); me.validate()
    me.polygons.foreach_set("use_smooth", np.ones(len(f), bool)); me.materials.append(mat.m); o = bpy.data.objects.new(name, me); sc.collection.objects.link(o)
    for k, a in (attrs(v) if attrs else {}).items(): me.attributes.new(k, "FLOAT", "POINT").data.foreach_set("value", a.astype(np.float32))
    sm = o.modifiers.new("s", "SMOOTH"); sm.factor = .5; sm.iterations = 3; return o


# ---------------------------------------------------------------- materials
fskin = M("fskin", "#E8B597", .47, 0, Subsurface_Weight=.16, Subsurface_Scale=.012, Coat_Weight=.06, Coat_Roughness=.35); fskin.b.inputs["Subsurface Radius"].default_value = (1., .32, .18)
def _mix(m, name, base, col):
    a = m.n("ShaderNodeAttribute", attribute_name=name); x = m.n("ShaderNodeMix", data_type="RGBA"); m.l(a.outputs["Fac"], x.inputs["Factor"]); m.l(base, x.inputs[6]); x.inputs[7].default_value = lin(col); return x.outputs[2]
_c0 = fskin.ramp(fskin.noise(38, 4), [(.35, "#EDBFA3"), (.65, "#E7B292")])
for n_, c_ in (("warm", "#D97F68"), ("lip", "#C4625C"), ("dark", "#4A2A20"), ("liner", "#3A2019"), ("scalp", "#3A241B")): _c0 = _mix(fskin, n_, _c0, c_)
fskin.l(_c0, fskin.b.inputs["Base Color"]); fskin.bump(fskin.noise(900, 3), .06, .0006)
_l = fskin.n("ShaderNodeAttribute", attribute_name="lip"); fskin.l(fskin.ramp(_l.outputs["Fac"], [(0, .47), (1, .27)]), fskin.b.inputs["Roughness"])
eyem = M("eye", "#F4EFEA", .04, 0, Coat_Weight=1., Coat_Roughness=.0, Subsurface_Weight=.05)
_tc = eyem.n("ShaderNodeTexCoord"); _sp = eyem.n("ShaderNodeSeparateXYZ"); eyem.l(_tc.outputs["Object"], _sp.inputs[0])      # eye object looks along -Y, unit radius
def _e(op, a, b=None):
    x = eyem.n("ShaderNodeMath", operation=op)
    for i, v in enumerate((a, b)):
        if v is None: continue
        if isinstance(v, (int, float)): x.inputs[i].default_value = v
        else: eyem.l(v, x.inputs[i])
    return x.outputs[0]
_rr = _e("SQRT", _e("ADD", _e("POWER", _sp.outputs[0], 2.), _e("POWER", _sp.outputs[2], 2.))); _an = _e("ARCTAN2", _sp.outputs[2], _sp.outputs[0])
_nz = eyem.n("ShaderNodeTexNoise"); _nz.inputs["Scale"].default_value = 9.; _nz.inputs["Detail"].default_value = 4.; _cb = eyem.n("ShaderNodeCombineXYZ"); eyem.l(_e("MULTIPLY", _e("COSINE", _an), 2.2), _cb.inputs[0]); eyem.l(_e("MULTIPLY", _e("SINE", _an), 2.2), _cb.inputs[1]); eyem.l(_e("MULTIPLY", _rr, .5), _cb.inputs[2]); eyem.l(_cb.outputs[0], _nz.inputs["Vector"])
_front = _e("LESS_THAN", _sp.outputs[1], 0.); IR = .59
_iris = eyem.ramp(_nz.outputs["Fac"], [(.32, "#4A2614"), (.5, "#7B4526"), (.68, "#B87A45")]); _ring = eyem.ramp(_e("DIVIDE", _rr, IR), [(0, "#050303"), (.40, "#050303"), (.46, "#8A5530"), (.80, "#6B3D22"), (.95, "#1E100A"), (1, "#1E100A")])
_mx = eyem.n("ShaderNodeMix", data_type="RGBA"); _mx.blend_type = "OVERLAY"; _mx.inputs["Factor"].default_value = .75; eyem.l(_ring, _mx.inputs[6]); eyem.l(_iris, _mx.inputs[7])
_wh = eyem.ramp(_rr, [(.5, "#EADFD8"), (.9, "#CDB4AA")]); _m2 = eyem.n("ShaderNodeMix", data_type="RGBA"); _fac = eyem.ramp(_e("DIVIDE", _rr, IR), [(.955, 1.), (1., 0.)]); eyem.l(_e("MULTIPLY", _fac, _front), _m2.inputs["Factor"]); eyem.l(_wh, _m2.inputs[6]); eyem.l(_mx.outputs[2], _m2.inputs[7]); eyem.l(_m2.outputs[2], eyem.b.inputs["Base Color"])
teeth = M("teeth", "#F3ECE2", .2, 0, Subsurface_Weight=.2); water = clear_glass("mouthwater", 1.33, "#E6F2EC")


def hairmat(name, mel=.80, red=.42, rough=.32):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); h = nt.nodes.new("ShaderNodeBsdfHairPrincipled"); h.parametrization = "MELANIN"; o = nt.nodes.new("ShaderNodeOutputMaterial")
    for k, v in (("Melanin", mel), ("Melanin Redness", red), ("Roughness", rough), ("Radial Roughness", .42), ("Random Color", .12), ("Random Roughness", .1)):
        if k in h.inputs: h.inputs[k].default_value = v
    nt.links.new(h.outputs[0], o.inputs[0]); return m
HAIR, BROW = hairmat("hairstrand", .74, .30, .30), hairmat("browstrand", .80, .45, .5); LASH = M("lashstrand", "#140B08", .5).m


def strands(name, P, r0, r1, mat, par):
    """P: (n strands, k points, 3)"""
    n, k = P.shape[:2]; h = bpy.data.hair_curves.new(name); h.add_curves([k] * n); h.attributes["position"].data.foreach_set("vector", P.astype(np.float32).ravel()); t = np.linspace(0, 1, k)
    r = (r0 * (1 - t ** 3) + r1 * t ** 3)[None].repeat(n, 0); a = h.attributes.get("radius") or h.attributes.new("radius", "FLOAT", "POINT"); a.data.foreach_set("value", r.astype(np.float32).ravel()); h.materials.append(mat); o = bpy.data.objects.new(name, h); sc.collection.objects.link(o); o.parent = par; return o


# ---------------------------------------------------------------- the face
EYE = V3((.0335, -.0478, -.0080)); ER = .0245; EW = .0222          # her left eye centre and radius
def skull(p):
    d = ell(p, (0, .016, .034), (.0785, .088, .080)); d = su(d, ell(p, (0, -.018, -.018), (.0650, .0620, .0660)), .035); d = su(d, ell(p, (0, -.028, .034), (.062, .054, .048)), .03); return d
def base(p):
    q = p.copy(); q[..., 0] = np.abs(q[..., 0]); d = skull(p); d = su(d, ell(p, (0, -.0530, -.0815), (.0130, .0165, .0115)), .036)
    d = su(d, ell(q, (.0355, -.0445, -.0375), (.0235, .0245, .0200)), .028); return su(d, ell(q, (.029, -.012, -.058), (.016, .030, .018)), .032)
def front(x, z):
    """y of the bare face at (x, z)"""
    x, z = np.broadcast_arrays(np.asarray(x, np.float32), np.asarray(z, np.float32)); y = np.full(x.shape, -.16, np.float32)
    for _ in range(60): y = y + np.maximum(base(np.stack([x, y, z], -1)), 0) * .9
    return y
MZ = -.0625


SQ = [0., 0., 0., 0.]     # smiling eyes: lower lid pushes up
def lidlines(x, o):
    """upper and lower lid edge (z) across the eye, x from inner to outer corner, o = openness"""
    u = np.clip(x / EW, -1, 1); tilt = EYE[2] + (.0014 - .0032 * SQ[1]) * u; full = np.maximum(1 - np.abs(u) ** 2.4, 0) ** .85
    return tilt + (.0136 * o - .0085 * (1 - o)) * full * (1 + .08 * u), tilt - (.0092 - .0034 * SQ[0] * o) * full * (.80 + .20 * min(1, o * 1.3)) - .0004


def mz(x, sm): return MZ + sm * .0050 * (np.abs(x) / .021) ** 2


def face_fn(o, sm, op, puff=0.):
    WD = SQ[2]
    fy = float(front(0., MZ)); Y0 = {k: float(front(*k)) for k in ((0., -.034), (0., .002))}
    def fn(p):
        q = p.copy(); q[..., 0] = np.abs(q[..., 0]); d = base(p)
        d = ss_(d, ell(q, (.0335, -.0935, -.0070), (.0265, .0150, .0195)), .018)                                   # sockets
        d = su(d, ell(q, (.0310, -.0640, .0220), (.0190, .0070, .0050), (0, -.10, 0)), .015)                      # brow bone
        # nose
        yb, yt = Y0[0., .002], Y0[0., -.034]
        d = su(d, cap(p, (0, yb + .0078, .004), (0, yt - .0010, -.0300), .0048, .0058), .015); d = su(d, ell(p, (0, yt - .0054, -.0335), (.0080, .0078, .0068)), .010)
        d = su(d, ell(q, (.0072, yt + .0008, -.0360), (.0044, .0060, .0042)), .0060); d = ss_(d, ell(q, (.0038, yt - .0040, -.0402), (.0019, .0034, .0016), (0, .35, 0)), .0022)
        if puff: d = su(d, ell(q, (.034, -.050, -.052), (.017, .018, .017)), .022)
        # lips, wrapped round the face
        x = q[..., 0]; w = p.copy(); w[..., 2] = (w[..., 2] - sm * .0062 * (x / .021) ** 2 - MZ) * 1.22 + MZ; w[..., 1] -= 9. * x * x; w[..., 0] = x * .98 / (1 + .34 * WD); g = op
        d = su(d, ell(w, (0, fy + .0050, MZ), (.024, .0065, .0125)), .012)
        up = su(ell(w, (.0058, fy - .0016, MZ + .0036 + g * .0060), (.0098, .0052, .0036), (0, .16, 0)), ell(w, (.0130, fy + .0002, MZ + .0020 + g * .0035), (.0085, .0042, .0022), (0, .22, 0)), .004)
        lw = su(ell(w, (0, fy - .0012, MZ - .0044 - g * .0060), (.0118, .0058, .0042)), ell(w, (.0110, fy + .0004, MZ - .0026 - g * .0035), (.0078, .0042, .0026), (0, -.22, 0)), .004); d = su(d, np.minimum(up, lw), .0035)
        if g > .05: d = ss_(d, ell(w, (0, fy + .004, MZ), (.0060 + .0055 * g + .0045 * WD, .030, .0072 * g)), .0022)
        else: d = ss_(d, ell(w, (0, fy - .0050, MZ), (.0195, .0062, .0012)), .0020); d = ss_(d, ell(w, (.0200, fy - .0035, MZ + .0002), (.0014, .0022, .0009)), .004)
        d = ss_(d, ell(p, (0, fy - .0055, MZ + .0128), (.0020, .0036, .0040)), .005)                             # philtrum
        # eyelids over the eyeball
        e = q - EYE; r = np.linalg.norm(e, axis=-1); lid = r - (ER + .0016); zu, zl = (z_ - EYE[2] for z_ in lidlines(e[..., 0], o)); d = su(d, lid, .0065)
        cr = np.abs(e[..., 2] - (zu + .0032 + .0022 * o)); d = d + .0010 * np.exp(-(cr / .0010) ** 2) * (e[..., 1] < 0) * st(.0255, .016, np.abs(e[..., 0])) * (np.abs(d) < .004)         # crease
        if o > .02: ap = np.maximum(np.maximum(e[..., 2] - zu, zl - e[..., 2]) * .85, e[..., 1]); d = ss_(d, np.maximum(ap, np.abs(e[..., 0]) - (EW + .0004)), .0011); d = np.maximum(d, -(r - ER * .985) - 9 * (e[..., 1] > 0))
        else: d = ss_(d, np.maximum(np.maximum(np.abs(e[..., 2] - zu) - .00035, e[..., 1]), np.abs(e[..., 0]) - (EW - .001)), .0014)
        # ear, neck
        er = ell(q, (.0765, .016, -.010), (.0075, .0170, .0270), (.18, .12, -.35)); er = ss_(er, ell(q, (.0835, .012, -.006), (.0050, .0105, .0185), (.18, .12, -.35)), .004); d = su(d, er, .008)
        return su(d, cap(p, (0, .022, -.075), (0, .034, -.165), .0305, .0320), .022)
    return fn


def paint(o, sm, op):
    WD, SK = SQ[2], SQ[3]
    fy = float(front(0., MZ)); yt = 0
    def a(v):
        x, y, z = np.abs(v[:, 0]), v[:, 1], v[:, 2]; f = (y < -.03).astype(float); zm = z - sm * .0062 * (x / .021) ** 2 - MZ; x = x * .98 / (1 + .34 * WD); zm = zm * 1.22
        t = np.clip(x / .0205, 0, 1); hu = (.0078 + .0055 * op) * (1 - t ** 2.2) * (1 - .16 * G(x, .0028)) + .0004; hl = (.0092 + .0060 * op) * (1 - t ** 2.0) ** .8 + .0004; lip = st(.0009, -.0009, np.maximum(zm - hu, -zm - hl)) * (x < .0215) * f; x = x / .98 * (1 + .34 * WD)
        warm = .60 * np.exp(-((x - .045) / .0190) ** 2 - ((z + .040) / .0145) ** 2) * f + .36 * np.exp(-(x / .013) ** 2 - ((z + .034) / .008) ** 2) * f + .14 * np.exp(-((z + .086) / .012) ** 2) * f + .35 * (x > .072) * (np.abs(z + .01) < .04)
        ex = x - EYE[0]; zu, zl = lidlines(ex, o); near = st(EW + .0025, EW - .0005, np.abs(ex)) * f * (np.linalg.norm(np.stack([ex, y - EYE[1], z - EYE[2]], 1), axis=1) < ER + .0045); liner = np.exp(-np.maximum(z - zu, 0) / .0012) * (z > zu - (.0020 if o > .25 else .0028)) * near; warm = warm + .28 * near * np.exp(-((z - zu - .004) / .005) ** 2) + SK * f * (.85 * np.exp(-(x / .0125) ** 2 - ((z + .036) / .0080) ** 2) + .30 * near * (z < zl))
        dark = (op > .05) * st(fy + .0065, fy + .0125, y) * (np.abs(z - MZ) < .012) * (x < .014 + .012 * WD) * (y < -.02)
        c = v - V3((0, .016, .034)); sc_ = st(-.004, .010, z - hairline(np.arctan2(v[:, 0], -c[:, 1]))) * .85
        return {"lip": lip * .62, "warm": np.clip(warm, 0, 1), "dark": dark, "liner": np.clip(liner, 0, 1), "scalp": sc_}
    return a


def hairline(az):
    """height of the hairline round the head; az 0 = face, pi = back"""
    a = np.abs(az); return np.interp(a, [0, .45, .85, 1.15, 1.45, 1.8, 2.3, 3.15], [.080, .078, .060, .022, .012, -.030, -.058, -.066])


def hairdo(par, seed=1, N=16000):
    """soft chin-length bob with airy bangs. Strands are grown by a tiny simulation: comb from the crown, gravity, stay outside the head."""
    r = np.random.default_rng(seed); C = V3((0, .016, .034)); R = V3((.0785, .088, .080)) + .001
    d = r.normal(size=(N * 5, 3)).astype(np.float32); d /= np.linalg.norm(d, axis=1)[:, None]; p = C + d * R; az = np.arctan2(p[:, 0], -(p[:, 1] - C[1])); keep = p[:, 2] > hairline(az) + r.normal(0, .0016, len(p)); p = p[keep][:N]; n = len(p); az = np.arctan2(p[:, 0], -(p[:, 1] - C[1]))
    crown = V3((.010, .030, .116)); rad = p[:, :2] - crown[:2]; rl = np.linalg.norm(rad, axis=1)[:, None] + 1e-6; rad = rad / rl; side = np.where(p[:, 0] > .004, 1., -1.)
    bang = (np.abs(az) < .80) & (p[:, 1] < -.014) & (np.abs(p[:, 0]) < .056); sweep = np.clip((p[:, 0] - .010) / .05, -1, 1)
    G_ = 420; gi = r.choice(n, G_, replace=False); D = np.linalg.norm(p[:, None] - p[gi][None], axis=-1) + (bang[:, None] != bang[gi][None]) * 1.; cl = D.argmin(1); lay = r.uniform(0, 1, n); lay = .4 * lay + .6 * lay[gi][cl]; ph = r.uniform(0, 6.28, n); gph = ph[gi][cl]
    nr = (p - C) / (R * R); nr /= np.linalg.norm(nr, axis=1)[:, None]; vel = nr * .22 + np.concatenate([rad, np.zeros((n, 1))], 1); vel[bang] = (nr * .30 + np.stack([sweep * .55, np.full(n, -.75), np.full(n, .10)], 1))[bang]; vel /= np.linalg.norm(vel, axis=1)[:, None]
    zt = np.where(bang, .0205 - .55 * np.maximum(np.abs(p[:, 0] - .004) - .022, 0) + r.normal(0, .0030, n), -.098 + .020 * st(.02, .10, p[:, 1]) + r.normal(0, .0035, n))      # where each strand ends
    K = 44; L = np.where(bang, np.maximum(p[:, 2] - zt, .01) * 1.06 + np.maximum(p[:, 1] + .066, 0) * .85, np.maximum(p[:, 2] - zt, .02) * 1.02 + .42 * np.maximum(.080 - rl[:, 0], 0) + .012); ds = (L / (K - 1))[:, None]; P = np.empty((n, K, 3), np.float32); P[:, 0] = p - nr * .001; q = p.copy(); off = np.where(bang, .0022 + .0050 * lay, .0030 + .0110 * lay)
    for k in range(1, K):
        t = k / K; vel = vel + V3((0, 0, -1)) * (.16 + .16 * t); fr = (~bang) & (q[:, 1] < -.030) & (np.abs(q[:, 0]) < .070) & (q[:, 2] < .06); vel[:, 0] += fr * side * .16; vel[:, 1] += (~bang) * (q[:, 1] < -.036) * .10
        w = .050 * st(.35, .85, t) * ~bang + .018 * bang; vel[:, 0] += w * np.sin(gph + t * 9 + .4 * np.sin(ph)); vel[:, 1] += w * np.cos(gph * 1.7 + t * 8); cu = st(.72, 1., t) * ~bang; vel[:, 0] -= np.sign(q[:, 0]) * .17 * cu * np.minimum(np.abs(q[:, 0]) / .05, 1); vel[:, 1] -= np.sign(q[:, 1] - .02) * .10 * cu * np.minimum(np.abs(q[:, 1] - .02) / .05, 1)
        vel /= np.linalg.norm(vel, axis=1)[:, None]; q = q + vel * ds; aq = np.stack([np.abs(q[:, 0]), q[:, 1], q[:, 2]], 1); dd = np.minimum(base(q), ell(aq, (.0765, .016, -.010), (.0085, .018, .028))) - off
        g = np.stack([base(q + V3(e) * 1e-3) - base(q - V3(e) * 1e-3) for e in np.eye(3)], 1); g /= np.linalg.norm(g, axis=1)[:, None] + 1e-9; low = (q[:, 2] < -.045)[:, None]; hz = q - V3((0, .015, 0)); hz[:, 2] = 0; hz /= np.linalg.norm(hz, axis=1)[:, None] + 1e-9; g = np.where(low, hz, g); pen = np.maximum(-dd, 0)[:, None]
        cyl = np.maximum(1 - np.sqrt((q[:, 0] / .074) ** 2 + ((q[:, 1] - .014) / .082) ** 2), 0)[:, None] * .05 * low * ~bang[:, None] * (1 - .55 * cu[:, None]); q = q + g * pen * .85 + hz * cyl * .5; vel = vel + g * np.minimum(pen * 60, .5); P[:, k] = q
    gP = P[gi][cl]; t = np.linspace(0, 1, K)[None, :, None]; cm = np.where(bang, .55, .62)[:, None, None]; P = P + (gP - P) * cm * t ** 1.2 * (1 - .3 * r.uniform(0, 1, (n, 1, 1))); fl = r.uniform(0, 1, n) < .025; P[fl] += r.normal(0, .005, (fl.sum(), 1, 3)) * t ** 1.4
    bad = ((P[:, :, 1] < -.040) & (np.abs(P[:, :, 0]) < .055 - .010 * (P[:, :, 2] < -.05)) & (P[:, :, 2] < .0165)).any(1); P = P[~bad]
    return strands("hair", P, .00017, .00006, HAIR, par)


def woman(loc=(0, 0, 0), yaw=0., head=(0, 0, 0), looks=(dict(),), hands=None, home=False, scarf=False, h=.0010, hairN=15000, look=(0, 0)):
    """looks: replacement faces, each dict(o=openness 0..1, sm=smile, op=mouth open, brow=lift). wear via show(i)."""
    root = bpy.data.objects.new("woman", None); sc.collection.objects.link(root); root.location = loc; root.rotation_euler = (0, 0, math.radians(yaw)); neck = bpy.data.objects.new("neck", None); sc.collection.objects.link(neck); neck.parent = root; neck.location = (0, .012, .0)
    neck.rotation_euler = Euler((math.radians(-head[0]), math.radians(head[2]), math.radians(head[1]))); hd = bpy.data.objects.new("head", None); sc.collection.objects.link(hd); hd.parent = neck; hd.location = (0, -.030, .152); hd.scale = (1.16,) * 3; FACES.clear(); rn = np.random.default_rng(2)
    for L_ in looks:
        had = set(sc.objects); o, sm, op, bw = (L_.get(k, v) for k, v in (("o", 1.), ("sm", 1.), ("op", 0.), ("brow", 0.))); SQ[0] = L_.get("squint", 0.); SQ[1] = td = L_.get("tired", 0.); SQ[2] = L_.get("wide", 0.); SQ[3] = L_.get("sick", 0.); fn = face_fn(o, sm, op, L_.get("puff", 0)); sculpt("face", fn, (-.092, -.122, -.225), (.092, .112, .125), h, fskin, paint(o, sm, op), key=repr(sorted(L_.items()))).parent = hd
        for s in (-1, 1):
            ec = EYE * V3((s, 1, 1))
            if o > .02:
                e = ball(tuple(ec), 1, eyem, hd, (ER,) * 3, 96); lk = L_.get("look", look); e.rotation_euler = (math.radians(lk[1]), 0, math.radians(lk[0] - s * 3.5))
            # lashes grow from the upper lid edge
            m = 74; x = np.linspace(-EW * .80, EW * .985, m) + rn.normal(0, .0002, m); zu, zl = (z_ - EYE[2] for z_ in lidlines(x, o)); y = -np.sqrt(np.maximum((ER + .0022) ** 2 - x * x - zu * zu, 1e-8)); b = np.stack([x, y, zu + .0002], 1); u = np.clip(x / EW, -1, 1); dn = -1 if o < .25 else 1
            ln = (.0034 + .0044 * st(-.5, .95, u)) * rn.normal(1, .08, m); dirn = np.stack([.62 * u + .10, -np.full(m, .85), np.full(m, -.05 if dn > 0 else -.42)], 1); t = np.linspace(0, 1, 9)[None, :, None]; c = b[:, None] + dirn[:, None] * ln[:, None, None] * t + np.stack([0 * u, 0 * u, np.full(m, .78 if dn > 0 else .30)], 1)[:, None] * ln[:, None, None] * t ** 2.1; c = c * V3((s, 1, 1)) + ec * V3((1, 1, 1)); strands("lash", c, .00026 if o > .25 else .00036, .00007, LASH, hd)
            # brows: short hairs that follow the arch
            m = 210; u = rn.uniform(0, 1, m); bx = .0140 + .0400 * u; arch = .0215 + bw * (.0045 - .0018 * u) + .0060 * np.sin(np.clip(u, 0, 1) * 2.5) - .0045 * u ** 2 + td * (.0050 * (1 - u) ** 1.5 - .0032 * u); th = .0021 * (1 - .72 * u ** 1.6) * st(-.02, .10, u); bz = arch + th * rn.uniform(-1, 1, m); by = []
            Pp = np.stack([bx, np.zeros(m), bz], 1); f0 = lambda x_, z_: surf(fn, x_, z_); tn = np.stack([np.cos(1.05 - 1.35 * u ** .5), np.sin(1.05 - 1.35 * u ** .5)], 1); ks = np.linspace(0, 1, 5); pts = []
            for k in ks: xx = bx + tn[:, 0] * .0062 * k; zz = bz + tn[:, 1] * .0062 * k * (1 - .3 * k); pts.append(np.stack([xx, f0(xx, zz) - .0002 - .0011 * k * (1 - k) * 2, zz], 1))
            strands("brow", np.stack(pts, 1) * V3((s, 1, 1)), .00017, .00005, BROW, hd)
        if op > .2:
            fy = float(front(0., MZ)); 
            for k in range(-3, 4): box((.0062, .004, .0075), (k * .0060, fy + .0095 + .0011 * k * k, MZ + .0088 * op + .0012), teeth, .0016, 3).parent = hd
        FACES.append([x for x in sc.objects if x not in had])
    hairdo(hd, N=hairN)
    had = set(sc.objects); dress(root, home, scarf, hands); BODY[root.name] = {"objs": [x for x in sc.objects if x not in had], "args": (home, scarf)}; root["neck"] = neck.name; return root


FACES = []
def show(i):
    for k, os_ in enumerate(FACES):
        for o in os_: o.hide_render = k != i
def surf(fn, x, z):
    y = np.full(x.shape, -.165, np.float32)
    for _ in range(60): y = y + np.maximum(fn(np.stack([x, y, z], -1).astype(np.float32)[:, None])[:, 0], 0) * .8
    return y


BH = [.0024]      # body sculpt resolution; coarser when the arms move every frame
REST = {"L": ((.150, -.045, -.455), (.190, .06, -.26), (0, -.1, -1), (1, 0, 0)), "R": ((-.150, -.045, -.455), (-.190, .06, -.26), (0, -.1, -1), (-1, 0, 0))}
def dress(root, home, scarf, hands):
    """slim adult body: knit sweater with a rolled neck, or felt coat with collar and scarf"""
    mat = sweat if home else coat; hands = hands or REST; loose = .0115 if home else .013
    arms = {}
    for k, (wr, el, *_r) in hands.items():
        sg = 1 if k == "L" else -1; S = V3((sg * .117, .018, -.074)); W = V3(wr); hint = V3(el); D = W - S; dist = min(float(np.linalg.norm(D)), .398); D = D / np.linalg.norm(D); u_, f_ = .212, .192      # two-bone arm: real lengths, elbow found from the hint
        ca = (u_ * u_ + dist * dist - f_ * f_) / (2 * u_ * dist); pole = hint - S; pole = pole - D * (pole @ D); pole /= np.linalg.norm(pole); E = S + D * u_ * ca + pole * u_ * math.sqrt(max(0, 1 - ca * ca)); arms[k] = (S, E, S + D * dist)
    def bone(p, A, B): t = np.clip(((p - A) @ (B - A)) / ((B - A) @ (B - A)), 0, 1); q = p - A - t[..., None] * (B - A); return t, q
    def armd(p, S, E, W):
        d = su(cap(p, S, E, .0400 + loose, .0330 + loose), cap(p, E, W, .0335 + loose, .0245 + loose * .9), .012); lu, lf = np.linalg.norm(E - S), np.linalg.norm(W - E); t1, q1 = bone(p, S, E); t2, q2 = bone(p, E, W); up = np.linalg.norm(q1, axis=-1) < np.linalg.norm(q2, axis=-1)
        ax = E - S; ax = ax / np.linalg.norm(ax); fw = W - E; fw = fw / np.linalg.norm(fw); inn = fw - ax; inn = inn / (np.linalg.norm(inn) + 1e-6); L_ = np.where(up, t1 * lu, lu + t2 * lf); ins = np.where(up, (q1 @ inn), (q2 @ inn)) / .04      # cloth bunches inside the elbow, stretches outside, stacks at the cuff
        el_ = np.exp(-((L_ - lu) / .045) ** 2); cf = st(lu + lf - .085, lu + lf - .030, L_); f = .0034 * el_ * np.clip(ins + .35, 0, 1.2) * np.sin(L_ / .0195 * math.tau + 2.0 * p[..., 0] * 40) + (.0022 if home else .0009) * cf * np.sin(L_ / .0165 * math.tau + 1.3 * np.sin(p[..., 0] * 60)) + .0016 * np.sin(L_ * 70 + p[..., 0] * 45 + p[..., 1] * 38)
        return d - f - .0020 * st(lu + lf - .026, lu + lf - .023, L_)
    def bfn(p):
        q = p.copy(); q[..., 0] = np.abs(q[..., 0]); l = loose
        d = ell(p, (0, .018, -.175), (.104 + l, .074 + l, .150)); d = su(d, cap(q, (0, .016, -.060), (.092, .018, -.066), .034 + l, .038 + l), .055); d = su(d, cap(q, (0, .024, .012), (.104, .020, -.052), .032 + l * .6, .026 + l), .045)
        d = su(d, ell(q, (.044, -.040, -.170), (.046 + l, .040 + l, .046 + l)), .045); d = su(d, ell(p, (0, .016, -.330), ((.101 if home else .106) + l, (.076 if home else .080) + l, .110)), .090); d = su(d, ell(p, (0, .018, -.500), (.126 + l * 1.6, .096 + l * 1.4, .140)), .090)
        z = p[..., 2]; d = d - .0030 * np.exp(-((z + .315) / .075) ** 2) * np.sin(z / .034 * math.tau + 26 * p[..., 0] + 2 * np.sin(p[..., 0] * 17)) * (.4 + .6 * np.sin(p[..., 0] * 21 + 1)) - .0024 * np.sin(z * 34 + p[..., 0] * 30) * st(-.10, -.20, z)
        if not home: d = d + .0016 * np.exp(-((p[..., 0] - .020) / .0016) ** 2) * (p[..., 1] < 0)      # the front edge of the coat
        d = np.maximum(d, z - .022)
        for S, E, W in arms.values(): d = su(d, armd(p, S, E, W), .020)
        return np.maximum(d, -.60 - z)
    pts = np.array([x for A in arms.values() for x in A]); lo = np.minimum(pts.min(0) - .075, (-.20, -.14, -.602)); hi = np.maximum(pts.max(0) + .075, (.20, .15, .035)); bo = sculpt("body", bfn, lo, hi, BH[0], mat); bo.parent = root; bo.modifiers["s"].iterations = 2
    v = np.empty(len(bo.data.vertices) * 3, np.float32); bo.data.vertices.foreach_get("co", v); v = v.reshape(-1, 3); kn = np.stack([np.arctan2(v[:, 0], -(v[:, 1] - .016)) * .105, v[:, 2], 0 * v[:, 0]], 1)     # stitches follow the torso and each arm
    for sg, (S, E, W) in zip((1 if k == "L" else -1 for k in arms), arms.values()):
        mask = (armd(v, S, E, W) < .0035) & (v[:, 0] * sg > .070); t1, q1 = bone(v, S, E); t2, q2 = bone(v, E, W); up = np.linalg.norm(q1, axis=1) < np.linalg.norm(q2, axis=1); ax = (W - S) / np.linalg.norm(W - S); e2 = V3((sg * .35, -1, .15)); e2 = e2 - ax * (e2 @ ax); e2 /= np.linalg.norm(e2); e1 = np.cross(ax, e2); qq = np.where(up[:, None], q1, q2); a1, a2 = (E - S) / .212, (W - E) / np.linalg.norm(W - E); L_ = np.where(up, np.minimum((v - S) @ a1, .212), .212 + np.maximum((v - E) @ a2, 0))
        kn[mask] = np.stack([np.arctan2(qq @ e1, qq @ e2) * .042, L_, 0 * L_], 1)[mask]
    bo.data.attributes.new("kn", "FLOAT_VECTOR", "POINT").data.foreach_set("vector", kn.astype(np.float32).ravel())
    def roll(R, th, hz, z0, m, y0=.010, kn=True):
        bm = bmesh.new(); rr = []
        for i in range(140):
            w = i / 140 * math.tau; c = Vector((R * math.cos(w), R * .94 * math.sin(w) + y0, z0 + .004 * math.sin(2 * w + 1))); X = Vector((math.cos(w), math.sin(w), 0)); rr.append([bm.verts.new(c + X * th * math.cos(a) + Vector((0, 0, hz * math.sin(a)))) for a in [j / 32 * math.tau for j in range(32)]])
        for i in range(140):
            for j in range(32): bm.faces.new((rr[i][j], rr[(i + 1) % 140][j], rr[(i + 1) % 140][(j + 1) % 32], rr[i][(j + 1) % 32]))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces); t = obj("roll", bm, m); t.parent = root
        if kn: knitted(t, lambda i: (i // 32 / 140 * .30 * .7, hz * .8 * math.sin(i % 32 / 32 * math.tau)))
    if home: roll(.0425, .0085, .0210, .022, sweat, .020); roll(.0465, .0085, .0140, .008, sweat, .020)
    if scarf:
        for (z0, R, th, hz, ph) in ((.004, .072, .023, .026, .3), (.036, .064, .021, .023, 1.9)):
            bm = bmesh.new(); n = 260; rr = []
            for i in range(n):
                w = i / n * math.tau; c = Vector((R * 1.10 * math.cos(w), R * math.sin(w) + .004, z0 + .009 * math.sin(w + ph) + .010 * math.sin(w))); X = Vector((math.cos(w), math.sin(w), 0)); row = []
                for j in range(44):
                    a = j / 44 * math.tau; q_ = 1 + .10 * math.sin(3 * a + 2 * w + ph) + .06 * noise.noise(Vector((math.cos(w) * 3, math.sin(w) * 3, a + ph))); row.append(bm.verts.new(c + X * th * q_ * math.cos(a) + Vector((0, 0, hz * q_ * math.sin(a)))))
                rr.append(row)
            for i in range(n):
                for j in range(44): bm.faces.new((rr[i][j], rr[(i + 1) % n][j], rr[(i + 1) % n][(j + 1) % 44], rr[i][(j + 1) % 44]))
            bmesh.ops.recalc_face_normals(bm, faces=bm.faces); t = obj("scarf", bm, rust); t.parent = root; knitted(t, lambda i, R=R, hz=hz: (i % 44 / 44 * math.tau * hz * .8, i // 44 / 260 * math.tau * R * .8))
        bm = bmesh.new(); rr = []; n = 150
        for i in range(n + 1):
            t = i / n; z = .004 - .230 * t; row = [bm.verts.new((.036 + .016 * t + (.029 + .003 * math.sin(t * 9)) * math.cos(a), -.066 - .040 * math.sin(min(1, t * 1.25) * 1.57) + .012 * t * t + (.0085 + .002 * math.sin(2 * a + t * 7)) * math.sin(a), z)) for a in [j / 40 * math.tau for j in range(40)]]; rr.append(row)
        for a, b in zip(rr, rr[1:]):
            for j in range(40): bm.faces.new((a[j], b[j], b[(j + 1) % 40], a[(j + 1) % 40]))
        bm.faces.new(rr[-1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); t = obj("tail", bm, rust); t.parent = root; knitted(t, lambda i: (i % 40 / 40 * .12, i // 40 / 150 * .19)); y0 = -.094
        for k in range(15): x = .052 + (k - 7) * .0038; lock([(x, y0, -.222), (x + .001, y0 - .002, -.238), (x + .002 * math.sin(k * 2), y0, -.256)], .0014, root, rust)
    if not home:
        zz = np.array([-.150, -.240, -.330, -.420]); yy = surf(bfn, np.full(4, -.004), zz)
        for z, y in zip(zz, yy): b = lathe([(0, 0), (.0105, 0), (.0112, .0018), (.0105, .0038), (.0080, .0030), (0, .0030)], horn, 40); b.parent = root; b.location = (-.004, float(y) - .0002, float(z)); b.rotation_euler = (math.pi / 2, 0, 0)
    for k, (wr, el, fd, up, *kind) in hands.items():
        s = 1 if k == "L" else -1; wr = Vector([float(c) for c in arms[k][2]]); fd = Vector(fd).normalized()
        if kind and kind[0] == "cup": cuphand(wr, fd, root, *kind[1:])
        elif kind and kind[0] == "open": openhand(wr, fd, Vector(up), root, s, kind[1])
        else: m = mitten(wr + fd * .062, aim(fd, up)); m.scale = (.66 * s, .66, .68); m.parent = root


rust = M("rust", "#C4573A", .95, 0, Sheen_Weight=.5, Sheen_Roughness=.5)
_k = rust.n("ShaderNodeAttribute", attribute_name="kn"); _s = rust.n("ShaderNodeSeparateXYZ"); rust.l(_k.outputs["Vector"], _s.inputs[0])
def _q2(op, a, b=None):
    x = rust.n("ShaderNodeMath", operation=op)
    for i, v in enumerate((a, b)):
        if v is None: continue
        if isinstance(v, (int, float)): x.inputs[i].default_value = v
        else: rust.l(v, x.inputs[i])
    return x.outputs[0]
_c = _q2("ABSOLUTE", _q2("SINE", _q2("MULTIPLY", _s.outputs[0], math.pi / .0058))); _w = _q2("ADD", _q2("MULTIPLY", _s.outputs[1], math.tau / .0046), _q2("MULTIPLY", _c, 2.6)); _h = _q2("MULTIPLY", _q2("POWER", _c, .6), _q2("ADD", _q2("MULTIPLY", _q2("SINE", _w), .5), .6)); rust.bump(_h, 1., .0022); rust.l(rust.ramp(_h, [(0, "#7E2F1D"), (.45, "#BF5337"), (1, "#DE7F5E")]), rust.b.inputs["Base Color"])


def cuphand(wr, fd, root, rc=.0320):
    """slim hand holding the glass: fingers wrap round it, thumb on the near side"""
    a0 = math.atan2(-fd.y, -fd.x); C = Vector((wr.x, wr.y, wr.z)) + Vector((fd.x, fd.y, 0)).normalized() * .088 + Vector((0, 0, .030))
    def at(sg, z, r): return (C.x + math.cos(a0 + sg) * r, C.y + math.sin(a0 + sg) * r, C.z + z)
    F = []
    for f, (z, ln, r) in enumerate(((.026, 1.95, .0071), (.0115, 2.25, .0074), (-.0032, 2.15, .0071), (-.0170, 1.75, .0062))): F.append([(at(-ln * i / 6 - .10, z - .0035 * i / 6 * (f + 1), rc + r + .0010), r * (1 - .20 * i / 6)) for i in range(7)])
    T = [(at(sg, z, rc + .0090), r) for sg, z, r in ((.10, -.016, .0105), (.42, .000, .0088), (.78, .013, .0080), (1.10, .022, .0070))]
    pm = at(0, -.004, rc + .016); w0 = (wr.x, wr.y, wr.z)
    def fn(p):
        d = su(ell(p, pm, (.0135, .0165, .0290), (0, 0, a0)), cap(p, w0, at(0, -.014, rc + .024), .0190, .0195), .020)
        for S in F + [T]:
            g = None
            for (a, ra), (b, rb) in zip(S, S[1:]): c = cap(p, a, b, ra, rb); g = c if g is None else su(g, c, .003)
            d = su(d, g, .0045) if S is not T else su(d, g, .009)
        return d
    lo = [min(C[i], wr[i]) - .075 for i in range(3)]; hi = [max(C[i], wr[i]) + .075 for i in range(3)]
    def pt(v):
        w = np.zeros(len(v))
        for S in F + [T]:
            for k_, am in ((-1, .55), (3, .25)): w += am * np.exp(-(np.linalg.norm(v - V3(S[k_][0]), axis=1) / .010) ** 2)
        z = np.zeros(len(v)); return {"warm": np.clip(w, 0, .7), "lip": z, "dark": z, "liner": z, "scalp": z}
    sculpt("hand", fn, lo, hi, .0011, fskin, pt).parent = root; root["cup"] = (C.x, C.y, C.z - .040)


def openhand(wr, fd, up, root, s, curl=.2):
    """a bare hand: fd = where the fingers point, up = back of the hand, curl 0 flat .. 1 fist"""
    z = fd.normalized(); y = (up - z * up.dot(z)).normalized(); x = y.cross(z); A = np.array([x, y, z], np.float32); O = V3(wr); S = []
    for i, (bx, ln, r) in enumerate(((-.0205, .060, .0067), (-.0070, .067, .0070), (.0068, .063, .0068), (.0200, .049, .0060))):
        p = np.array([bx * s, 0, .080 - .003 * abs(i - 1.3)]); a = .10 + curl * .55; sg = [(tuple(p), r)]; fan = bx * s * 3.2 * (1 - curl)
        for j, f in enumerate((.44, .32, .24)): p = p + ln * f * np.array([fan, -math.sin(a), math.cos(a)]); sg.append((tuple(p), r * (.94 - .10 * j))); a += .12 + curl * 1.45
        S.append(sg)
    t = -s; T = [((t * .016, -.004, .016), .0115), ((t * (.034 - .010 * curl), -.010 - .012 * curl, .042), .0092), ((t * (.046 - .030 * curl), -.012 - .026 * curl, .066), .0076)]
    def fn(p):
        q = (p - O) @ A.T; d = su(ell(q, (0, 0, .046), (.0300, .0125, .0420)), cap(q, (0, 0, -.030), (0, 0, .020), .0180, .0205), .022)
        for G_ in S + [T]:
            g = None
            for (a, ra), (b, rb) in zip(G_, G_[1:]): c = cap(q, a, b, ra, rb); g = c if g is None else su(g, c, .003)
            d = su(d, g, .0060 if G_ is not T else .012)
        return d
    c = O + A.T @ V3((0, 0, .05)); n = lambda v: np.zeros(len(v)); sculpt("hand", fn, c - .105, c + .105, .0014, fskin, lambda v: {"warm": np.full(len(v), .12), "lip": n(v), "dark": n(v), "liner": n(v), "scalp": n(v)}).parent = root


BODY = {}
def repose(root, hands):
    """new arm pose: resculpt the body for this frame"""
    for o in BODY[root.name]["objs"]: bpy.data.objects.remove(o, do_unlink=True)
    a = BODY[root.name]["args"]; had = set(sc.objects); dress(root, a[0], a[1], hands); BODY[root.name]["objs"] = [o for o in sc.objects if o not in had]
