"""Shibui cartoon reel "The Frog", built and animated in Blender (EEVEE, cel-shaded with ink outlines).
Animation is keyed to the narration timings from `python vpipe.py frog` (build/frog/*.json).
    ~/.venv-blender/bin/python blender/frog_reel.py stills 30,120,300      -> blender/frog_stills/f####.png
    ~/.venv-blender/bin/python blender/frog_reel.py anim [start end]        -> blender/frog_frames/f####.png
    options: PCT=60 (resolution percent), SAMPLES=8"""
import bpy, bmesh, math, json, os, sys, pathlib, random
from mathutils import Vector

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent
TIM = json.load(open(ROOT / "build/frog/timings.json"))
WORDS = json.load(open(ROOT / "build/frog/words.json"))
END_HOLD = 1.8
FPS = 24
ORDER = list(TIM.keys())
_lens = [math.ceil((TIM[n]["duration"] + (END_HOLD if n == ORDER[-1] else 0)) * 30) / 30 for n in ORDER]
START = {n: sum(_lens[:i]) for i, n in enumerate(ORDER)}
TOTAL = sum(_lens)


def F(sec):
    return int(round(sec * FPS)) + 1


def S(n, dt=0.0):
    return F(START[n] + dt)


def W(n, w, k=0, dt=0.0):
    hits = [x for x in WORDS[n] if x["w"].strip(".,!?").lower() == w.lower()]
    return F(START[n] + hits[min(k, len(hits) - 1)]["t"] + dt)


def CUE(n, i, dt=0.0):
    return F(START[n] + TIM[n]["cues"][i] + dt)


LAST = F(TOTAL) - 1
rnd = random.Random(7)

# ------------------------------------------------------------------ scene
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = "BLENDER_EEVEE"
sc.eevee.taa_render_samples = int(os.environ.get("SAMPLES", 8))
sc.render.fps = FPS
sc.frame_start, sc.frame_end = 1, LAST
sc.render.resolution_x, sc.render.resolution_y = 1080, 1920
sc.render.resolution_percentage = int(os.environ.get("PCT", 60))
sc.view_settings.view_transform = "Standard"
sc.render.image_settings.file_format = "PNG"
sc.render.film_transparent = False
ee = sc.eevee
for attr, val in (("use_raytracing", False), ("shadow_resolution_scale", 0.5), ("shadow_ray_count", 1), ("shadow_step_count", 4), ("use_gtao", False), ("use_bloom", False)):
    if hasattr(ee, attr):
        setattr(ee, attr, val)
sc.render.use_motion_blur = False


def lin(h):
    h = h.lstrip("#"); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c] + [1.0]


# ------------------------------------------------------------------ materials
_mats = {}


def toon(color, name=None, shade=0.74, hi=1.07, tex=None):
    """cel shading: lighting -> 3 flat steps, times the base colour, emitted flat"""
    key = name or color
    if key in _mats:
        return _mats[key]
    m = bpy.data.materials.new(key); m.use_nodes = True
    nt = m.node_tree; N = nt.nodes; L = nt.links
    N.remove(N["Principled BSDF"])
    dif = N.new("ShaderNodeBsdfDiffuse"); s2r = N.new("ShaderNodeShaderToRGB")
    ramp = N.new("ShaderNodeValToRGB"); ramp.color_ramp.interpolation = "CONSTANT"
    e = ramp.color_ramp.elements
    e[0].position = 0.0; e[0].color = (shade, shade, shade, 1)
    e[1].position = 0.22; e[1].color = (1, 1, 1, 1)
    e3 = e.new(0.75); e3.color = (hi, hi, hi, 1)
    mix = N.new("ShaderNodeMix"); mix.data_type = "RGBA"; mix.blend_type = "MULTIPLY"; mix.inputs["Factor"].default_value = 1.0
    em = N.new("ShaderNodeEmission")
    L.new(dif.outputs[0], s2r.inputs[0]); L.new(s2r.outputs["Color"], ramp.inputs["Fac"])
    L.new(ramp.outputs["Color"], mix.inputs[6])
    if tex is not None:
        tex(N, L, mix.inputs[7])
    else:
        mix.inputs[7].default_value = lin(color)
    L.new(mix.outputs[2], em.inputs["Color"]); L.new(em.outputs[0], N["Material Output"].inputs["Surface"])
    _mats[key] = m
    return m


def flat(color, name=None, strength=1.0):
    key = (name or color) + "_flat"
    if key in _mats:
        return _mats[key]
    m = bpy.data.materials.new(key); m.use_nodes = True
    N = m.node_tree.nodes; N.remove(N["Principled BSDF"])
    em = N.new("ShaderNodeEmission"); em.inputs["Color"].default_value = lin(color); em.inputs["Strength"].default_value = strength
    m.node_tree.links.new(em.outputs[0], N["Material Output"].inputs["Surface"])
    _mats[key] = m
    return m


INK = "#2E2827"
OUTLINE = flat(INK, "outline"); OUTLINE.use_backface_culling = True


def outline(o, t=0.018):
    if t <= 0:
        return
    o.data.materials.append(OUTLINE)
    md = o.modifiers.new("ink", "SOLIDIFY"); md.thickness = t; md.offset = 1.0
    md.use_flip_normals = True; md.use_rim = False; md.material_offset = len(o.data.materials) - 1


def smooth(o):
    for p in o.data.polygons:
        p.use_smooth = True


def finish(o, mat, parent=None, ol=0.018, apply=True, sm=True):
    if apply:
        bpy.context.view_layer.objects.active = o; o.select_set(True)
        bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
        o.select_set(False)
    if sm:
        smooth(o)
    o.data.materials.append(mat)
    outline(o, ol)
    if parent:
        o.parent = parent
    return o


def sphere(r, loc, scale=(1, 1, 1), mat=None, parent=None, ol=0.018, seg=40, apply=True, name=None):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=seg, ring_count=seg // 2, location=loc)
    o = bpy.context.object; o.scale = scale
    if name:
        o.name = name
    return finish(o, mat, parent, ol, apply)


def box(size, loc, mat, parent=None, ol=0.015, bev=0.03, rot=(0, 0, 0), name=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.object; o.scale = size
    if name:
        o.name = name
    finish(o, mat, None, 0, True, sm=False)
    if bev:
        b = o.modifiers.new("bev", "BEVEL"); b.width = bev; b.segments = 3
        o.modifiers.move(len(o.modifiers) - 1, 0)
    outline(o, ol)
    if parent:
        o.parent = parent
    return o


def cyl(r, h, loc, mat, parent=None, ol=0.015, verts=48, rot=(0, 0, 0), bev=0.0, caps="NGON", name=None):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=h, location=loc, rotation=rot, end_fill_type=caps)
    o = bpy.context.object
    if name:
        o.name = name
    finish(o, mat, None, 0, True)
    if bev:
        b = o.modifiers.new("bev", "BEVEL"); b.width = bev; b.segments = 3; b.limit_method = "ANGLE"
        o.modifiers.move(len(o.modifiers) - 1, 0)
    outline(o, ol)
    if parent:
        o.parent = parent
    return o


def empty(name, loc=(0, 0, 0), parent=None):
    o = bpy.data.objects.new(name, None); sc.collection.objects.link(o); o.location = loc
    if parent:
        o.parent = parent
    return o


# ------------------------------------------------------------------ keyframe helpers
def key(o, path, frame, value, interp=None):
    if isinstance(value, (tuple, list, Vector)):
        getattr(o, path)[:] = tuple(value)
    else:
        setattr(o, path, value)
    o.keyframe_insert(path, frame=frame)
    # always set it: Blender copies the previous key's interpolation into new keys, so one CONSTANT would spread
    set_interp(o, path, frame, interp or "BEZIER")


def _fcurves(o):
    act = o.animation_data.action
    if hasattr(act, "fcurves"):
        return list(act.fcurves)
    out = []
    for layer in act.layers:
        for strip in layer.strips:
            for cb in strip.channelbags:
                out += list(cb.fcurves)
    return out


def set_interp(o, path, frame, interp):
    for fc in _fcurves(o):
        if fc.data_path == path:
            for kp in fc.keyframe_points:
                if int(round(kp.co[0])) == frame:
                    kp.interpolation = interp


def hold(o, path, frame, interp="CONSTANT"):
    """key the current value at frame (used to start/stop moves cleanly)"""
    o.keyframe_insert(path, frame=frame); set_interp(o, path, frame, interp)


def pop_in(o, f, s=1.0, over=1.18):
    key(o, "scale", f - 1, (0.001,) * 3, "CONSTANT")
    key(o, "scale", f, (0.001,) * 3)
    key(o, "scale", f + 4, (s * over,) * 3)
    key(o, "scale", f + 8, (s,) * 3)


def pop_out(o, f, s=1.0):
    key(o, "scale", f, (s,) * 3)
    key(o, "scale", f + 5, (0.001,) * 3)


# ------------------------------------------------------------------ palette
P = dict(skin="#F7CDB4", skinD="#E9AE93", hair="#3A2B27", sweater="#9FB5A0", collar="#F1EEE7", blush="#F39A8A", mouth="#8E3B3B",
         frog="#7CC98C", frogL="#D9F1C8", frogD="#4E9B63", white="#FFFFFF", black="#231F1F", coral="#F09A85", clay="#C98A5B",
         wood="#E8CFAE", woodD="#C9A47E", wallO="#CFE3E7", wallH="#F3EFE6", tile="#FBF9F4", grout="#DCD6CA", sky="#BFE3F2",
         sage="#9FB5A0", sageD="#5E7D67", cream="#F1EEE7", glass="#D3EAF0", water="#9FD4DE", yellow="#FFD45E", grey="#C9CDD2")

# ------------------------------------------------------------------ characters
def make_mika():
    root = empty("mika")
    body = sphere(1, (0, 0, 0.62), (0.56, 0.44, 0.64), toon(P["sweater"]), root, 0.02)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.2, minor_radius=0.075, location=(0, 0, 1.2))
    finish(bpy.context.object, toon(P["collar"]), root, 0.015)
    neck = empty("mika_neck", (0, 0, 1.22), root)
    head = sphere(0.58, (0, 0, 0.52), (1, 1, 1), toon(P["skin"]), neck, 0.02, seg=48)
    # hair: a shell with the face cut out, bangs above the eyes, a bob at the sides
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.63, segments=48, ring_count=24, location=(0, 0, 0))
    hair = bpy.context.object
    bm = bmesh.new(); bm.from_mesh(hair.data)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if (v.co.y < -0.12 and v.co.z < 0.2) or v.co.z < -0.36], context="VERTS")
    bm.to_mesh(hair.data); bm.free()
    hair.location = (0, 0.035, 0.55)
    sol = hair.modifiers.new("thick", "SOLIDIFY"); sol.thickness = 0.05
    finish(hair, toon(P["hair"]), neck, 0.02, apply=False)
    eyes = []
    for sx in (-1, 1):
        e = sphere(0.075, (sx * 0.19, -0.53, 0.5), (1, 0.6, 1.35), flat(P["black"]), neck, 0, apply=False, name=f"eye{sx}")
        sphere(0.022, (sx * 0.19 + 0.025, -0.575, 0.55), (1, 1, 1), flat(P["white"]), neck, 0)
        sphere(0.09, (sx * 0.34, -0.46, 0.35), (1, 0.35, 0.6), flat(P["blush"]), neck, 0)
        eyes.append(e)
    sphere(0.045, (0, -0.59, 0.41), (1, 1, 0.9), toon(P["skinD"]), neck, 0)
    mouth = sphere(1, (0, -0.565, 0.27), (0.085, 0.03, 0.022), flat(P["mouth"]), neck, 0, apply=False, name="mouth")
    # rubber-hose arms: a tube from each shoulder stretched to its hand empty
    hands = []
    for sx in (-1, 1):
        sh = empty(f"shoulder{sx}", (sx * 0.44, -0.02, 1.0), root)
        hd = empty(f"hand{sx}", (sx * 0.55, -0.45, 0.62), root)
        bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=0.075, depth=1, location=(0, 0.5, 0), rotation=(math.pi / 2, 0, 0))
        arm = bpy.context.object; arm.name = f"arm{sx}"
        bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
        finish(arm, toon(P["sweater"]), None, 0.014, apply=False)
        cl = arm.constraints.new("COPY_LOCATION"); cl.target = sh
        st = arm.constraints.new("STRETCH_TO"); st.target = hd; st.rest_length = 1.0; st.volume = "NO_VOLUME"
        sphere(0.11, (0, 0, 0), (1, 1, 1), toon(P["skin"]), hd, 0.015)
        hands.append(hd)
    return dict(root=root, neck=neck, eyes=eyes, mouth=mouth, hands=hands, body=body)


def outline_curve(o, t=0.016):
    o.data.materials.append(OUTLINE)
    md = o.modifiers.new("ink", "SOLIDIFY"); md.thickness = t; md.offset = 1.0; md.use_flip_normals = True; md.use_rim = False; md.material_offset = 1


def make_frog():
    root = empty("frog")
    sq = empty("frog_squash", (0, 0, 0), root)
    sphere(0.5, (0, 0, 0.36), (1, 0.85, 0.72), toon(P["frog"]), sq, 0.02)
    sphere(0.4, (0, -0.17, 0.3), (0.78, 0.5, 0.58), toon(P["frogL"]), sq, 0)
    lids = []
    for sx in (-1, 1):
        sphere(0.17, (sx * 0.2, -0.04, 0.64), (1, 1, 1), toon(P["frog"]), sq, 0.018)
        g = empty(f"frog_eye{sx}", (sx * 0.2, -0.13, 0.68), sq)
        sphere(0.13, (0, 0, 0), (1, 0.8, 1), toon(P["white"]), g, 0.012)
        sphere(0.062, (0, -0.1, 0.0), (1, 0.6, 1.1), flat(P["black"]), g, 0)
        sphere(0.02, (0.02, -0.14, 0.03), (1, 1, 1), flat(P["white"]), g, 0)
        sphere(0.06, (sx * 0.3, -0.36, 0.36), (1, 0.3, 0.6), flat(P["blush"]), sq, 0)
        sphere(0.12, (sx * 0.25, -0.3, 0.06), (1, 1.2, 0.45), toon(P["frog"]), sq, 0.015)
        lids.append(g)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.19, minor_radius=0.02, location=(0, 0, 0), rotation=(math.pi / 2, 0, 0))
    sm = bpy.context.object
    bpy.ops.object.transform_apply(rotation=True)
    bm = bmesh.new(); bm.from_mesh(sm.data); bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z > -0.03], context="VERTS"); bm.to_mesh(sm.data); bm.free()
    sm.location = (0, -0.4, 0.47); finish(sm, flat(P["black"]), sq, 0, apply=False)
    # props: suitcase, shower cap
    case = empty("frog_case", (0.5, -0.05, 0.05), sq)
    box((0.34, 0.14, 0.26), (0, 0, 0.13), toon(P["clay"]), case, 0.012, 0.03)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.06, minor_radius=0.015, location=(0, 0, 0.27), rotation=(math.pi / 2, 0, 0))
    finish(bpy.context.object, toon(P["woodD"]), case, 0.008)
    box((0.35, 0.15, 0.03), (0, 0, 0.2), toon(P["yellow"]), case, 0, 0.005)
    cap = empty("frog_cap", (0, 0.16, 0.6), sq)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.42, segments=40, ring_count=20)
    c = bpy.context.object
    bm = bmesh.new(); bm.from_mesh(c.data); bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < 0.0], context="VERTS"); bm.to_mesh(c.data); bm.free()
    c.scale = (1.15, 0.95, 0.75); s2 = c.modifiers.new("t", "SOLIDIFY"); s2.thickness = 0.03
    finish(c, toon("#F7B8C8"), cap, 0.015)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.47, minor_radius=0.05, location=(0, 0, 0.0), major_segments=48)
    fr = bpy.context.object; fr.scale = (1.0, 0.82, 1)
    finish(fr, toon(P["white"]), cap, 0.012)
    for o in (case, cap):
        o.scale = (0.001,) * 3
    return dict(root=root, sq=sq, lids=lids, case=case, cap=cap)


# ------------------------------------------------------------------ shibui bottle (cartoon)
def make_bottle(loc, parent=None):
    g = empty("bottle", loc, parent)
    cyl(0.16, 0.5, (0, 0, 0.25), toon(P["sage"], "bottle_sage", hi=1.12), g, 0.015, bev=0.06)
    cyl(0.07, 0.06, (0, 0, 0.53), toon(P["white"], "pump"), g, 0.012)
    pump = empty("pump", (0, 0, 0.56), g)
    cyl(0.025, 0.1, (0, 0, 0.05), toon(P["white"], "pump"), pump, 0.01)
    box((0.2, 0.07, 0.06), (-0.04, 0, 0.12), toon(P["white"], "pump"), pump, 0.01, 0.02)
    cyl(0.016, 0.2, (-0.22, 0, 0.12), toon(P["white"], "pump"), pump, 0.008, rot=(0, math.pi / 2, 0))
    # label decal from the brand label texture
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, -0.162, 0.26), rotation=(math.pi / 2, 0, 0))
    lab = bpy.context.object; lab.scale = (0.62, 0.31, 1); lab.parent = g
    m = bpy.data.materials.new("label"); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links; N.remove(N["Principled BSDF"])
    img = N.new("ShaderNodeTexImage"); img.image = bpy.data.images.load(str(HERE / "label.png"))
    em = N.new("ShaderNodeEmission"); tr = N.new("ShaderNodeBsdfTransparent"); mx = N.new("ShaderNodeMixShader")
    L.new(img.outputs["Color"], em.inputs["Color"]); L.new(img.outputs["Alpha"], mx.inputs["Fac"]); L.new(tr.outputs[0], mx.inputs[1]); L.new(em.outputs[0], mx.inputs[2])
    L.new(mx.outputs[0], N["Material Output"].inputs["Surface"]); m.surface_render_method = "BLENDED" if hasattr(m, "surface_render_method") else None
    lab.data.materials.append(m)
    return g, pump


# ------------------------------------------------------------------ sets
def tiles_tex(N, L, sock):
    b = N.new("ShaderNodeTexBrick"); b.inputs["Color1"].default_value = lin(P["tile"]); b.inputs["Color2"].default_value = lin(P["tile"])
    b.inputs["Mortar"].default_value = lin(P["grout"]); b.inputs["Scale"].default_value = 6.0; b.inputs["Mortar Size"].default_value = 0.015
    b.offset = 0.0; b.squash = 1.0
    tc = N.new("ShaderNodeTexCoord"); L.new(tc.outputs["Object"], b.inputs["Vector"]); L.new(b.outputs["Color"], sock)


def sky_mat(name, color):
    m = bpy.data.materials.new(name); m.use_nodes = True; N = m.node_tree.nodes; N.remove(N["Principled BSDF"])
    em = N.new("ShaderNodeEmission"); em.inputs["Color"].default_value = lin(color)
    m.node_tree.links.new(em.outputs[0], N["Material Output"].inputs["Surface"])
    return m, em.inputs["Color"]


OFFICE = Vector((0, 0, 0))
HOME = Vector((40, 0, 0))

# office
o = OFFICE
bpy.ops.mesh.primitive_plane_add(size=1, location=o + Vector((0, 1.6, 2.4)), rotation=(math.pi / 2, 0, 0)); w = bpy.context.object; w.scale = (14, 6, 1)
finish(w, toon(P["wallO"]), None, 0, sm=False)
bpy.ops.mesh.primitive_plane_add(size=30, location=o + Vector((0, 0, -0.01))); finish(bpy.context.object, toon("#E7DCCB"), None, 0, sm=False)
desk = box((3.6, 1.0, 0.1), o + Vector((0, -0.62, 0.72)), toon(P["wood"]), None, 0.015, 0.03)
box((3.5, 0.06, 0.72), o + Vector((0, -1.1, 0.36)), toon(P["woodD"]), None, 0.012, 0.02)
# laptop: back of the screen faces the camera
box((0.95, 0.6, 0.04), o + Vector((0, -0.55, 0.79)), toon(P["grey"]), None, 0.012, 0.015)
scr = empty("screen", o + Vector((0, -0.85, 0.8)))
box((0.95, 0.035, 0.56), (0, 0, 0.28), toon(P["grey"]), scr, 0.012, 0.02)
cyl(0.035, 0.01, (0, -0.02, 0.3), flat(P["sage"]), scr, 0, rot=(math.pi / 2, 0, 0))
scr.rotation_euler = (math.radians(-12), 0, 0)
# window with sky (sky colour animates day -> sunset), skyline
win_mat, win_col = sky_mat("office_sky", P["sky"])
bpy.ops.mesh.primitive_plane_add(size=1, location=o + Vector((-1.7, 1.58, 2.25)), rotation=(math.pi / 2, 0, 0)); sk = bpy.context.object; sk.scale = (1.5, 1.7, 1); sk.data.materials.append(win_mat)
for i in range(6):
    h = 0.35 + rnd.random() * 0.7
    box((0.2 + rnd.random() * 0.12, 0.02, h), o + Vector((-2.35 + i * 0.25, 1.56, 1.42 + h / 2)), toon("#8FA9B8"), None, 0, 0)
for dx in (-2.45, -0.95):
    box((0.08, 0.08, 1.85), o + Vector((dx, 1.52, 2.25)), toon(P["cream"]), None, 0.012, 0.01)
for dz in (1.33, 3.17):
    box((1.6, 0.08, 0.08), o + Vector((-1.7, 1.52, dz)), toon(P["cream"]), None, 0.012, 0.01)
box((0.06, 0.06, 1.8), o + Vector((-1.7, 1.52, 2.25)), toon(P["cream"]), None, 0.01, 0.01)
# clock
clk = cyl(0.33, 0.06, o + Vector((1.75, 1.55, 3.0)), toon(P["white"]), None, 0.016, rot=(math.pi / 2, 0, 0))
hand_h = empty("clock_h", o + Vector((1.75, 1.5, 3.0))); hand_m = empty("clock_m", o + Vector((1.75, 1.49, 3.0)))
box((0.03, 0.01, 0.17), (0, 0, 0.08), flat(P["black"]), hand_h, 0, 0); box((0.02, 0.01, 0.25), (0, 0, 0.12), flat(P["black"]), hand_m, 0, 0)
# air con
ac = box((1.2, 0.36, 0.38), o + Vector((0.6, 1.42, 3.45)), toon(P["white"]), None, 0.016, 0.06)
for i in range(4):
    box((1.0, 0.02, 0.02), o + Vector((0.6, 1.23, 3.33 - i * 0.05)), flat("#B9C4C8"), None, 0, 0)
# coffee cups (pop in on the words)
cups = []
for i in range(3):
    g = empty(f"cup{i}", o + Vector([(-0.62, -0.36, 0.77), (-0.86, -0.46, 0.77), (-0.7, -0.68, 0.77)][i]))
    cyl(0.09, 0.24, (0, 0, 0.12), toon(P["white"]), g, 0.012)
    cyl(0.093, 0.09, (0, 0, 0.12), toon(P["coral"]), g, 0)
    cyl(0.1, 0.03, (0, 0, 0.255), toon("#5B4A44"), g, 0.01, bev=0.01)
    g.scale = (0.001,) * 3; cups.append(g)
# headset (appears on the call)
mika = make_mika()
hs = empty("headset", (0, 0, 0.55), mika["neck"])
bpy.ops.mesh.primitive_torus_add(major_radius=0.71, minor_radius=0.035, location=(0, 0, 0), rotation=(math.pi / 2, 0, 0))
t = bpy.context.object; bpy.ops.object.transform_apply(rotation=True)
bm = bmesh.new(); bm.from_mesh(t.data); bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < 0.05], context="VERTS"); bm.to_mesh(t.data); bm.free()
t.rotation_euler = (0, math.pi / 2, math.pi / 2); finish(t, toon("#4B4E5A"), hs, 0.01, apply=False)
cyl(0.1, 0.08, (0.69, 0, 0), toon("#4B4E5A"), hs, 0.01, rot=(0, math.pi / 2, 0)); cyl(0.1, 0.08, (-0.69, 0, 0), toon("#4B4E5A"), hs, 0.01, rot=(0, math.pi / 2, 0))
cyl(0.015, 0.45, (0.5, -0.25, -0.2), toon("#4B4E5A"), hs, 0.006, rot=(math.radians(60), 0, math.radians(30)))
hs.scale = (0.001,) * 3
# snow + wind
snow = [sphere(0.045, o + Vector((0.6 + rnd.uniform(-0.6, 0.6), 1.1, 3.2)), (1, 1, 1), flat(P["white"]), None, 0.008, seg=8) for _ in range(26)]
wind = [box((0.5, 0.02, 0.02), o + Vector((0.6, 1.0, 3.1)), flat(P["white"]), None, 0, 0) for _ in range(8)]

# home: bathroom sink, back wall tiles, evening window, plant, towel
h0 = HOME
bpy.ops.mesh.primitive_plane_add(size=1, location=h0 + Vector((0, 1.4, 2.4)), rotation=(math.pi / 2, 0, 0)); w2 = bpy.context.object; w2.scale = (14, 6, 1)
finish(w2, toon(P["tile"], "tiles", tex=tiles_tex), None, 0, sm=False)
bpy.ops.mesh.primitive_plane_add(size=30, location=h0 + Vector((0, 0, -0.01))); finish(bpy.context.object, toon("#D9CDBB"), None, 0, sm=False)
box((3.6, 1.1, 0.12), h0 + Vector((0, -0.62, 0.8)), toon(P["wood"]), None, 0.016, 0.03)
box((3.5, 0.06, 0.8), h0 + Vector((0, -1.15, 0.4)), toon(P["sageD"], "cabinet"), None, 0.012, 0.02)
for dx in (-0.9, 0.9):
    cyl(0.035, 0.02, h0 + Vector((dx, -1.19, 0.6)), toon(P["cream"]), None, 0.008, rot=(math.pi / 2, 0, 0))
bpy.ops.mesh.primitive_uv_sphere_add(radius=0.5, segments=48, ring_count=24, location=h0 + Vector((-0.75, -0.6, 0.98)))
sink = bpy.context.object
bm = bmesh.new(); bm.from_mesh(sink.data); bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z > 0.0], context="VERTS"); bm.to_mesh(sink.data); bm.free()
sink.scale = (1.0, 0.75, 0.55); ssol = sink.modifiers.new("t", "SOLIDIFY"); ssol.thickness = 0.04
finish(sink, toon(P["white"], "porcelain"), None, 0.018, apply=False)
faucet = bpy.data.curves.new("faucet", "CURVE"); faucet.dimensions = "3D"; faucet.bevel_depth = 0.04; faucet.bevel_resolution = 4
spf = faucet.splines.new("BEZIER"); spf.bezier_points.add(2)
for bp, c in zip(spf.bezier_points, [(-0.75, -0.18, 0.86), (-0.75, -0.2, 1.32), (-0.75, -0.48, 1.22)]):
    bp.co = h0 + Vector(c); bp.handle_left_type = bp.handle_right_type = "AUTO"
fo = bpy.data.objects.new("faucet", faucet); sc.collection.objects.link(fo); fo.data.materials.append(toon("#D7DDE0", "chrome")); outline_curve(fo)
bottle, pump = make_bottle(h0 + Vector((0.95, -0.55, 0.86)))
cupg = empty("rinse_cup", h0 + Vector((0.6, -0.62, 0.86)))
cyl(0.11, 0.24, (0, 0, 0.12), toon(P["glass"], "cupglass"), cupg, 0.012, caps="NOTHING")
cyl(0.11, 0.01, (0, 0, 0.005), toon(P["glass"], "cupglass"), cupg, 0)
cup_water = cyl(0.1, 0.01, (0, 0, 0.02), toon(P["water"], "water"), cupg, 0)
pour = cyl(0.018, 1.0, h0 + Vector((0.62, -0.55, 1.32)), flat(P["water"], "pourw"), None, 0)
pour.scale = (0.001, 0.001, 0.001)
tap = cyl(0.03, 1.0, h0 + Vector((-0.75, -0.47, 1.0)), flat("#BFE6EE", "tapw"), None, 0); tap.scale = (0.001, 0.001, 0.001)
# window with evening sky + moon
ev_mat, ev_col = sky_mat("evening_sky", "#F4B9A0")
bpy.ops.mesh.primitive_plane_add(size=1, location=h0 + Vector((1.75, 1.38, 2.55)), rotation=(math.pi / 2, 0, 0)); e2 = bpy.context.object; e2.scale = (1.1, 1.3, 1); e2.data.materials.append(ev_mat)
sphere(0.16, h0 + Vector((2.0, 1.36, 2.85)), (1, 0.2, 1), flat("#FFF4D6"), None, 0)
for dx in (1.2, 2.3):
    box((0.08, 0.08, 1.4), h0 + Vector((dx, 1.32, 2.55)), toon(P["cream"]), None, 0.012, 0.01)
for dz in (1.88, 3.22):
    box((1.2, 0.08, 0.08), h0 + Vector((1.75, 1.32, dz)), toon(P["cream"]), None, 0.012, 0.01)
# plant + towel + round mirror edge
cyl(0.18, 0.3, h0 + Vector((-1.55, -0.45, 1.01)), toon(P["coral"], "pot"), None, 0.014, bev=0.02)
for i in range(7):
    a = i / 7 * math.tau
    sphere(0.16, h0 + Vector((-1.55 + math.cos(a) * 0.14, -0.45 + math.sin(a) * 0.08, 1.33 + (i % 3) * 0.1)), (0.7, 0.7, 1.3), toon(P["frogD"], "leaf"), None, 0.012, seg=16)
box((0.55, 0.06, 0.8), h0 + Vector((-1.75, 1.33, 2.0)), toon("#F6C2B4", "towel"), None, 0.014, 0.05)
cyl(0.03, 0.4, h0 + Vector((-1.75, 1.3, 2.42)), toon("#D7DDE0", "chrome"), None, 0.01, rot=(0, math.pi / 2, 0))
# floating ingredient icons (pop in on the words)
icons = []
ic = empty("ico_salt", h0 + Vector((-0.55, -0.6, 2.72)))
box((0.16, 0.16, 0.16), (0, 0, 0), toon(P["white"]), ic, 0.012, 0.015, rot=(0.6, 0.4, 0.3)); icons.append(ic)
ic = empty("ico_tea", h0 + Vector((0.0, -0.6, 2.95)))
sphere(0.16, (0, 0, 0), (0.55, 0.2, 1.3), toon("#7FAE5A"), ic, 0.012, seg=20); icons.append(ic)
ic = empty("ico_mint", h0 + Vector((0.55, -0.6, 2.72)))
sphere(0.13, (0.06, 0, 0), (0.6, 0.2, 1.1), toon("#5CC99A"), ic, 0.012, seg=20); sphere(0.13, (-0.08, 0, 0.04), (0.6, 0.2, 1.1), toon("#5CC99A"), ic, 0.012, seg=20); icons.append(ic)
for ic in icons:
    ic.scale = (0.001,) * 3
bubbles = [sphere(1, h0 + Vector((0, -0.3, 2)), (1, 1, 1), toon("#E6F6FA", "bubble", shade=0.85), None, 0.06, seg=16) for _ in range(46)]
for b in bubbles:
    b.scale = (0.001,) * 3
notes = []
for i in range(3):
    g = empty(f"note{i}", h0 + Vector((0, 0, 0)))
    sphere(0.07, (0, 0, 0), (1.2, 0.5, 0.9), flat(P["sageD"]), g, 0); box((0.02, 0.02, 0.28), (0.075, 0, 0.14), flat(P["sageD"]), g, 0, 0)
    g.scale = (0.001,) * 3; notes.append(g)

frog = make_frog()

# ------------------------------------------------------------------ lights + world
world = bpy.data.worlds.new("w"); sc.world = world; world.use_nodes = True
bgn = world.node_tree.nodes["Background"]; bgn.inputs["Color"].default_value = lin("#FFF4E6"); bgn.inputs["Strength"].default_value = 0.6
bpy.ops.object.light_add(type="SUN", location=(0, -5, 8)); sun = bpy.context.object; sun.data.energy = 3.2; sun.data.angle = math.radians(8)
sun.rotation_euler = (math.radians(48), 0, math.radians(-34)); sun.data.color = lin("#FFF1DD")[:3]

# ------------------------------------------------------------------ camera
bpy.ops.object.camera_add(); cam = bpy.context.object; sc.camera = cam; cam.data.lens = 40; cam.data.sensor_fit = "VERTICAL"; cam.data.sensor_height = 24
cam_tgt = empty("cam_target"); con = cam.constraints.new("TRACK_TO"); con.target = cam_tgt; con.track_axis = "TRACK_NEGATIVE_Z"; con.up_axis = "UP_Y"


def shot(f, loc, tgt, lens=40, cut=False, interp="BEZIER"):
    """camera key; cut=True makes a hard cut at frame f"""
    if cut and f > 1:
        hold(cam, "location", f - 1); hold(cam_tgt, "location", f - 1); hold(cam.data, "lens", f - 1)
    for ob, path, val in ((cam, "location", loc), (cam_tgt, "location", tgt)):
        getattr(ob, path)[:] = val; ob.keyframe_insert(path, frame=f); set_interp(ob, path, f, interp)
    cam.data.lens = lens; cam.data.keyframe_insert("lens", frame=f); set_interp(cam.data, "lens", f, interp)


# ------------------------------------------------------------------ animation
M, R = mika, frog
mr, fr_ = M["root"], R["root"]
V = Vector

# Mika: office until the evening cut, then home
key(mr, "location", 1, OFFICE + V((0, 0, 0)))
e_cut = S("evening")
hold(mr, "location", e_cut - 1)
key(mr, "location", e_cut, HOME + V((1.1, 0.05, 0)))
key(mr, "location", e_cut + 14, HOME + V((0, 0.05, 0)))
key(mr, "location", LAST, HOME + V((0, 0.05, 0)))

# blinks + idle breathing
def blink(f):
    for e in M["eyes"]:
        key(e, "scale", f, (1, 1, 1)); key(e, "scale", f + 2, (1, 1, 0.12)); key(e, "scale", f + 5, (1, 1, 1))


for f in range(20, LAST, 77):
    blink(f)

# hands: typing during the hook and day
lh, rh = M["hands"]
for f in range(1, S("day", 4.5), 4):
    k = (f // 4) % 2
    key(lh, "location", f, (-0.33, -0.5, 0.86 + 0.04 * k)); key(rh, "location", f, (0.33, -0.5, 0.86 + 0.04 * (1 - k)))

mo = M["mouth"]
CLOSED, OPEN, SMILE, O = (0.085, 0.03, 0.022), (0.09, 0.04, 0.085), (0.12, 0.03, 0.03), (0.06, 0.04, 0.07)
key(mo, "scale", 1, SMILE)

# --- hook: Mika talking on a call... opens her mouth: RIBBIT
rib1, rib2 = F(0.75), F(1.45)
key(mo, "scale", rib1 - 6, SMILE); key(mo, "scale", rib1 - 2, OPEN); key(mo, "scale", rib1 + 8, OPEN); key(mo, "scale", rib1 + 14, O)
for e in M["eyes"]:
    key(e, "scale", rib1 + 2, (1, 1, 1)); key(e, "scale", rib1 + 6, (1.3, 1.3, 1.35)); key(e, "scale", S("hook", 3.6), (1.3, 1.3, 1.35)); key(e, "scale", S("hook", 3.9), (1, 1, 1))
key(mr, "rotation_euler", 1, (0, 0, 0)); key(mr, "rotation_euler", rib1 + 2, (math.radians(-6), 0, 0)); key(mr, "rotation_euler", rib1 + 10, (0, 0, 0))
# frog pops up from behind the laptop
FR_SCALE = dict(hook=0.32, coffee=0.45, ac=0.62, call=0.8)
key(fr_, "location", 1, OFFICE + V((0.35, -0.62, 0.5)))
key(fr_, "scale", 1, (FR_SCALE["hook"],) * 3)
key(fr_, "location", rib1, OFFICE + V((0.35, -0.62, 0.5)))
key(fr_, "location", rib1 + 5, OFFICE + V((0.35, -0.62, 1.32)))
key(fr_, "location", rib1 + 10, OFFICE + V((0.35, -0.62, 1.25)))
sqk = R["sq"]


def squash(f, amt=0.25):
    key(sqk, "scale", f, (1, 1, 1)); key(sqk, "scale", f + 2, (1 + amt, 1 + amt, 1 - amt)); key(sqk, "scale", f + 6, (1 - amt * 0.4, 1 - amt * 0.4, 1 + amt * 0.4)); key(sqk, "scale", f + 10, (1, 1, 1))


squash(rib2); squash(W("hook", "did"), 0.2)
key(mo, "scale", S("hook", 3.9), O); key(mo, "scale", W("hook", "did") + 3, SMILE)


def hop(f0, f1, p0, p1, h=0.6, s0=None, s1=None):
    key(fr_, "location", f0, p0)
    mid = (Vector(p0) + Vector(p1)) / 2 + V((0, 0, h))
    key(fr_, "location", (f0 + f1) // 2, mid)
    key(fr_, "location", f1, p1)
    if s1 is not None:
        key(fr_, "scale", f0, (s0,) * 3); key(fr_, "scale", f1, (s1,) * 3)
    squash(f0 - 2, 0.2); squash(f1, 0.28)


# --- day montage: cups, air con, call; the frog grows and climbs Mika
c1, c2, c3 = W("day", "coffee"), W("day", "number"), W("day", "three")
for cg, f in zip(cups, (c1, c2, c3)):
    pop_in(cg, f)
hop(W("day", "three") + 2, W("day", "three") + 14, OFFICE + V((0.35, -0.62, 1.25)), OFFICE + V((0.8, -0.5, 0.78)), 0.5, FR_SCALE["hook"], FR_SCALE["coffee"])
a0, a1 = W("day", "freezing") - 4, CUE("day", 2) - 2
for i, s in enumerate(snow):
    t0 = a0 + i * 2; dur = 30
    key(s, "location", t0 - 1, OFFICE + V((0.6 + rnd.uniform(-0.5, 0.5), 1.2, 3.25)), "CONSTANT")
    key(s, "scale", t0 - 1, (0.001,) * 3, "CONSTANT"); key(s, "scale", t0, (1, 1, 1))
    key(s, "location", t0, OFFICE + V((0.6 + rnd.uniform(-0.5, 0.5), 1.2, 3.25)))
    key(s, "location", t0 + dur, OFFICE + V((rnd.uniform(-1.2, 1.4), rnd.uniform(-0.6, 0.6), 0.9)))
    key(s, "scale", t0 + dur, (1, 1, 1)); key(s, "scale", t0 + dur + 3, (0.001,) * 3)
for i, wd in enumerate(wind):
    t0 = a0 + i * 4
    key(wd, "scale", t0 - 1, (0.001,) * 3, "CONSTANT"); key(wd, "scale", t0, (1, 1, 1))
    key(wd, "location", t0, OFFICE + V((0.6 + rnd.uniform(-0.4, 0.4), 1.1, 3.15 - rnd.random() * 0.2)))
    key(wd, "location", t0 + 14, OFFICE + V((0.2 + rnd.uniform(-0.6, 0.6), 0.2, 2.2)))
    key(wd, "scale", t0 + 14, (0.001,) * 3)
for f in range(a0, a1, 2):  # shiver
    key(mr, "rotation_euler", f, (0, 0, math.radians(3 if (f // 2) % 2 else -3)))
key(mr, "rotation_euler", a1, (0, 0, 0))
hop(W("day", "con") + 2, W("day", "con") + 14, OFFICE + V((0.8, -0.5, 0.78)), OFFICE + V((0.5, 0.0, 1.22)), 0.6, FR_SCALE["coffee"], FR_SCALE["ac"])
cl = CUE("day", 2)
pop_in(hs, W("day", "two-hour"))
key(hs, "scale", e_cut - 1, (1, 1, 1), "CONSTANT"); key(hs, "scale", e_cut, (0.001,) * 3)
key(hand_h, "rotation_euler", 1, (0, 0, 0)); key(hand_m, "rotation_euler", 1, (0, 0, 0))
key(hand_h, "rotation_euler", cl, (0, 0, 0)); key(hand_m, "rotation_euler", cl, (0, 0, 0))
key(hand_h, "rotation_euler", S("evening") - 1, (0, math.radians(150), 0)); key(hand_m, "rotation_euler", S("evening") - 1, (0, math.radians(1800), 0))
win_col.default_value = lin(P["sky"]); win_col.keyframe_insert("default_value", frame=cl)
win_col.default_value = lin("#F6B38E"); win_col.keyframe_insert("default_value", frame=S("evening") - 1)
hop(W("day", "call") + 2, W("day", "call") + 16, OFFICE + V((0.5, 0.0, 1.22)), OFFICE + V((0.0, 0.1, 2.22)), 0.7, FR_SCALE["ac"], FR_SCALE["call"])
for e in M["eyes"]:  # tired eyes by the end of the call
    key(e, "scale", W("day", "call") + 10, (1, 1, 1)); key(e, "scale", W("day", "call") + 16, (1, 1, 0.55)); key(e, "scale", S("evening") + 14, (1, 1, 0.55)); key(e, "scale", S("evening") + 18, (1, 1, 1))
key(mo, "scale", W("day", "call") + 10, SMILE); key(mo, "scale", W("day", "call") + 16, CLOSED)

# --- evening: cut to home; the frog rides on her head with a suitcase: it has moved in
HEADTOP = V((0, 0.1, 2.25))
hold(fr_, "location", e_cut - 1)
key(fr_, "location", e_cut, HOME + V((1.1, 0.05, 0)) + HEADTOP)
key(fr_, "location", e_cut + 14, HOME + V((0, 0.05, 0)) + HEADTOP)
key(fr_, "scale", e_cut, (0.8,) * 3)
pop_in(R["case"], W("evening", "moved"), 1.0)
squash(W("evening", "in"), 0.22)
# frog follows Mika's head from here (keys on her head top), handled through the gargle tilt below

# --- japan: Mika presses the pump, the cup fills
pj = W("japan", "Japan")
key(rh, "location", pj - 14, (0.33, -0.5, 0.86)); key(rh, "location", pj - 2, (0.95 + 0.0, -0.6, 1.52))
for k in range(2):
    f = pj + k * 9
    key(pump, "location", f, (0, 0, 0.56)); key(pump, "location", f + 4, (0, 0, 0.5)); key(pump, "location", f + 9, (0, 0, 0.56))
    key(rh, "location", f, (0.95, -0.6, 1.52)); key(rh, "location", f + 4, (0.95, -0.6, 1.46)); key(rh, "location", f + 9, (0.95, -0.6, 1.52))
key(pour, "scale", pj, (0.001,) * 3); key(pour, "scale", pj + 3, (1, 1, 0.44)); key(pour, "scale", pj + 20, (1, 1, 0.44)); key(pour, "scale", pj + 24, (0.001,) * 3)
key(pour, "location", pj, HOME + V((0.62, -0.57, 1.52))); key(pour, "location", pj + 3, HOME + V((0.62, -0.57, 1.3)))
key(cup_water, "location", pj, (0, 0, 0.02)); key(cup_water, "location", pj + 24, (0, 0, 0.17))
# --- gargle: cup to mouth, head tilts back, bubbles (gargle + ingredients)
gg = S("gargle")
cup_home = HOME + V((0.6, -0.62, 0.86))
key(cupg, "location", gg, cup_home); key(rh, "location", gg, (0.6, -0.67, 0.98))
key(rh, "location", gg + 8, (0.6, -0.67, 0.98)); key(cupg, "location", gg + 8, cup_home)
key(rh, "location", gg + 22, (0.12, -0.75, 1.55)); key(cupg, "location", gg + 22, HOME + V((0.12, -0.75, 1.43)))
key(rh, "location", gg + 30, (0.25, -0.75, 1.1)); key(cupg, "location", gg + 30, HOME + V((0.25, -0.75, 0.98)))
key(cupg, "location", gg + 40, cup_home); key(rh, "location", gg + 40, (0.4, -0.55, 0.9))
key(cup_water, "location", gg + 22, (0, 0, 0.17)); key(cup_water, "location", gg + 30, (0, 0, 0.04))
nk = M["neck"]
tilt_on, tilt_off = gg + 30, S("ingredients", 3.9)
key(nk, "rotation_euler", tilt_on - 4, (0, 0, 0)); key(nk, "rotation_euler", tilt_on + 4, (math.radians(-34), 0, 0))
key(nk, "rotation_euler", tilt_off, (math.radians(-34), 0, 0)); key(nk, "rotation_euler", tilt_off + 8, (0, 0, 0))
key(mo, "scale", tilt_on, CLOSED); key(mo, "scale", tilt_on + 4, OPEN); key(mo, "scale", tilt_off, OPEN); key(mo, "scale", tilt_off + 6, SMILE)
for e in M["eyes"]:
    key(e, "scale", tilt_on, (1, 1, 1)); key(e, "scale", tilt_on + 4, (1, 1, 0.12)); key(e, "scale", tilt_off, (1, 1, 0.12)); key(e, "scale", tilt_off + 5, (1, 1, 1))
# head wobble while gargling
for f in range(tilt_on + 6, tilt_off, 3):
    key(nk, "rotation_euler", f, (math.radians(-34 + (2 if (f // 3) % 2 else -2)), 0, math.radians(1.5 if (f // 3) % 2 else -1.5)))
# frog rides the head: parent-free follow via world keys of the head top, sampled per frame while the head moves
for f in range(e_cut + 20, W("frog", "loved") - 6):
    pass  # filled after bubbles (needs evaluated head positions)
# ingredient icons
for ic, w in zip(icons, ("salt", "tea", "mint")):
    pop_in(ic, W("ingredients", w), 1.15)
    key(ic, "rotation_euler", W("ingredients", w), (0, 0, 0)); key(ic, "rotation_euler", S("frog", 0.6), (0.3, 0, math.radians(220)))
    pop_out(ic, S("frog") - 6, 1.15)

# --- frog: it loved the shower. It hops into the sink, shower cap on, tap running
fl = W("frog", "Turns")
SINK = HOME + V((-0.75, -0.6, 0.84))
cap = R["cap"]
pop_in(cap, W("frog", "loved") + 2, 0.78)
key(tap, "scale", fl + 8, (0.001,) * 3); key(tap, "location", fl + 8, HOME + V((-0.75, -0.47, 1.2)))
key(tap, "scale", fl + 12, (1, 1, 0.42)); key(tap, "location", fl + 12, HOME + V((-0.75, -0.47, 0.98)))
key(tap, "scale", LAST, (1, 1, 0.42))
for lid in R["lids"]:
    key(lid, "scale", W("frog", "loved"), (1, 1, 1)); key(lid, "scale", W("frog", "loved") + 4, (1, 1, 0.15))
    key(lid, "scale", S("cta", 2.0), (1, 1, 0.15)); key(lid, "scale", S("cta", 2.2), (1, 1, 1))
pop_out(R["case"], fl - 2, 1.0)

# musical notes from Mika: her voice is back
for i, nt_ in enumerate(notes):
    f0 = S("cta", 0.8 + i * 0.45)
    key(nt_, "location", f0, HOME + V((0.3 + i * 0.15, -0.6, 2.35))); pop_in(nt_, f0, 1.0)
    key(nt_, "location", f0 + 40, HOME + V((0.6 + i * 0.25, -0.6, 3.2))); pop_out(nt_, f0 + 40, 1.0)
key(mo, "scale", S("cta", 0.7), SMILE); key(mo, "scale", S("cta", 0.9), O); key(mo, "scale", S("cta", 2.6), O); key(mo, "scale", S("cta", 2.9), SMILE)

# --- bake: frog rides the head, bubbles come from the mouth
bpy.context.view_layer.update()
head_top_obj = empty("head_top", (0, 0.05, 1.08), nk)
mouth_tip = empty("mouth_tip", (0, -0.62, 0.3), nk)
ride0, ride1 = e_cut + 15, fl + 2
for f in range(ride0, ride1, 2):
    sc.frame_set(f)
    p = head_top_obj.matrix_world.translation.copy()
    key(fr_, "location", f, p)
    rx = nk.matrix_world.to_euler().x
    key(fr_, "rotation_euler", f, (rx * 0.8, 0, 0))
# hop from her head into the sink
sc.frame_set(ride1); p_head = head_top_obj.matrix_world.translation.copy()
hop(ride1, ride1 + 14, p_head, SINK, 0.9, 0.8, 0.5)
key(fr_, "rotation_euler", ride1, (0, 0, 0))
# idle sway in the sink
for f in range(ride1 + 16, LAST, 10):
    key(sqk, "rotation_euler", f, (0, math.radians(6 if (f // 10) % 2 else -6), 0))
# bubbles during the gargle
bt0, bt1 = tilt_on + 6, tilt_off - 4
for i, b in enumerate(bubbles):
    f0 = bt0 + int(i * (bt1 - bt0) / len(bubbles))
    sc.frame_set(f0)
    p = mouth_tip.matrix_world.translation.copy()
    s = rnd.uniform(0.03, 0.065)
    key(b, "location", f0 - 1, p, "CONSTANT"); key(b, "scale", f0 - 1, (0.001,) * 3, "CONSTANT")
    key(b, "location", f0, p); key(b, "scale", f0, (s,) * 3)
    dst = p + V((rnd.uniform(-0.7, 0.7), rnd.uniform(-0.5, -0.1), rnd.uniform(0.35, 0.9)))
    key(b, "location", f0 + 18, dst); key(b, "scale", f0 + 16, (s * 1.3,) * 3); key(b, "scale", f0 + 19, (0.001,) * 3)
# soap foam bubbles around the frog in the sink, later
foam = [sphere(1, SINK, (1, 1, 1), toon("#E6F6FA", "bubble", shade=0.85), None, 0.06, seg=16) for _ in range(14)]
for i, b in enumerate(foam):
    f0 = W("frog", "shower") + i * 2
    p = SINK + V((rnd.uniform(-0.38, 0.38), rnd.uniform(-0.2, 0.15), rnd.uniform(0.1, 0.3)))
    s = rnd.uniform(0.06, 0.12)
    key(b, "scale", f0 - 1, (0.001,) * 3, "CONSTANT"); key(b, "location", f0, p); pop_in(b, f0, s)
    key(b, "location", LAST, p + V((0, 0, 0.08)))

# ------------------------------------------------------------------ camera shots
o, h = OFFICE, HOME
shot(1, o + V((0.15, -5.0, 1.95)), o + V((0.12, 0, 1.5)), 40)
shot(S("hook", 1.8), o + V((0.1, -4.5, 1.9)), o + V((0.12, 0, 1.5)), 40)
shot(S("hook", 3.8), o + V((0.05, -4.2, 1.9)), o + V((0.1, 0, 1.55)), 40)
shot(S("day"), o + V((0.0, -5.6, 2.25)), o + V((0.0, 0.5, 1.75)), 30, cut=True)
shot(CUE("day", 1), o + V((0.4, -5.3, 2.45)), o + V((0.3, 0.6, 2.05)), 30)
shot(CUE("day", 2), o + V((0.0, -4.9, 2.4)), o + V((0.0, 0.4, 1.95)), 30)
shot(S("evening") - 1, o + V((0.0, -4.4, 2.4)), o + V((0.0, 0.4, 2.0)), 30)
shot(S("evening"), h + V((0.0, -5.4, 2.35)), h + V((0.0, 0.3, 1.85)), 30, cut=True)
shot(S("evening", 2.0), h + V((0.0, -5.0, 2.3)), h + V((0.0, 0.3, 1.85)), 30)
shot(S("japan"), h + V((0.76, -3.6, 1.8)), h + V((0.72, -0.5, 1.32)), 38, cut=True)
shot(pj + 24, h + V((0.7, -3.4, 1.8)), h + V((0.68, -0.5, 1.35)), 38)
shot(S("gargle"), h + V((0.05, -3.5, 2.1)), h + V((0.1, 0, 1.75)), 36, cut=True)
shot(S("ingredients"), h + V((0.0, -3.9, 2.25)), h + V((0.05, 0, 1.95)), 34)
shot(S("ingredients", 2.5), h + V((0.0, -4.5, 2.4)), h + V((0.0, 0, 2.1)), 32)
shot(S("frog"), h + V((-0.05, -3.3, 2.55)), h + V((0.0, 0, 2.15)), 34, cut=True)
shot(fl, h + V((-0.15, -3.4, 2.45)), h + V((-0.15, 0, 2.0)), 34)
shot(fl + 18, h + V((-0.45, -3.6, 1.95)), h + V((-0.45, -0.5, 1.3)), 34)
shot(S("cta"), h + V((-0.35, -3.9, 2.0)), h + V((-0.35, -0.4, 1.3)), 34)
shot(S("cta", 0.9), h + V((0.0, -6.0, 2.65)), h + V((0.0, 0, 0.62)), 30)
shot(LAST, h + V((0.0, -6.4, 2.75)), h + V((0.0, 0, 0.62)), 30)

# ------------------------------------------------------------------ render
mode = sys.argv[1] if len(sys.argv) > 1 else "stills"
if mode == "save":
    bpy.ops.wm.save_as_mainfile(filepath=str(HERE / "frog_reel.blend"))
elif mode == "stills":
    out = HERE / "frog_stills"; out.mkdir(exist_ok=True)
    for f in [int(x) for x in sys.argv[2].split(",")]:
        sc.frame_set(f); sc.render.filepath = str(out / f"f{f:04d}.png"); bpy.ops.render.render(write_still=True)
        print("still", f, flush=True)
else:
    a = int(sys.argv[2]) if len(sys.argv) > 2 else 1
    b = int(sys.argv[3]) if len(sys.argv) > 3 else LAST
    out = pathlib.Path(os.environ.get("OUTDIR", HERE / "frog_frames")); out.mkdir(exist_ok=True)
    sc.frame_start, sc.frame_end = a, b
    sc.render.filepath = str(out / "f")
    bpy.ops.render.render(animation=True)
print("LAST", LAST, "TOTAL", TOTAL)
