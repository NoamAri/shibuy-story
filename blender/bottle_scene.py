"""Shibui 3D product scene, rendered headless with Blender (bpy).
    ~/.venv-blender/bin/python blender/bottle_scene.py still out.png [samples]
    ~/.venv-blender/bin/python blender/bottle_scene.py orbit outdir/ [samples] [frames]
Brand line: sage frosted glass, white pump, ensō label, cream world, stone, soft daylight."""
import bpy, math, sys, pathlib, random
from mathutils import Vector

HERE = pathlib.Path(__file__).resolve().parent
MODE = sys.argv[1] if len(sys.argv) > 1 else "still"
OUT = sys.argv[2] if len(sys.argv) > 2 else str(HERE / "still.png")
SAMPLES = int(sys.argv[3]) if len(sys.argv) > 3 else 96
FRAMES = int(sys.argv[4]) if len(sys.argv) > 4 else 90


def srgb(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c) + (1.0,)


PAL = {"sage": "#9FB5A0", "sageD": "#5E7D67", "cream": "#F1EEE7", "stone": "#D8D1C5", "ink": "#262322", "white": "#F7F5F0"}

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene


def mat(name, color, rough=0.5, trans=0.0, ior=1.45, coat=0.0, alpha_img=None):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = srgb(color)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Transmission Weight"].default_value = trans
    b.inputs["IOR"].default_value = ior
    b.inputs["Coat Weight"].default_value = coat
    return m


def add(obj, m):
    obj.data.materials.append(m); return obj


def smooth(o):
    for p in o.data.polygons:
        p.use_smooth = True


def cyl(r, h, z, verts=96, name="cyl", caps="NGON"):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=h, location=(0, 0, z), end_fill_type=caps)
    o = bpy.context.object; o.name = name; smooth(o); return o


def bevel(o, w, seg=8):
    md = o.modifiers.new("bevel", "BEVEL"); md.width = w; md.segments = seg; md.limit_method = "ANGLE"
    return md


# ---------- materials ----------
glass_sage = mat("frosted_sage", PAL["sage"], rough=0.32, trans=0.75, ior=1.47, coat=0.4)
white = mat("pump_white", PAL["white"], rough=0.28, coat=0.3)
stone = mat("stone", PAL["stone"], rough=0.85)
# stone gets a subtle noise bump
nt = stone.node_tree; tex = nt.nodes.new("ShaderNodeTexNoise"); tex.inputs["Scale"].default_value = 60
bump = nt.nodes.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = 0.15
nt.links.new(tex.outputs["Fac"], bump.inputs["Height"]); nt.links.new(bump.outputs["Normal"], nt.nodes["Principled BSDF"].inputs["Normal"])
clear_glass = mat("glass", "#FFFFFF", rough=0.02, trans=1.0, ior=1.5)
salt = mat("salt", "#FFFFFF", rough=0.25, trans=0.5, ior=1.54)
floor_m = mat("floor", PAL["cream"], rough=0.9)

# ---------- bottle ----------
R, Hb = 0.3, 1.02
body = add(cyl(R, Hb, Hb / 2, name="body"), glass_sage); bevel(body, 0.1, 10)
neck = add(cyl(0.11, 0.1, Hb + 0.04, name="neck"), glass_sage)
collar = add(cyl(0.14, 0.11, Hb + 0.13, name="collar"), white); bevel(collar, 0.02, 4)
stem = add(cyl(0.045, 0.12, Hb + 0.24, name="stem"), white)
bpy.ops.mesh.primitive_cube_add(size=1, location=(0.05, 0, Hb + 0.33)); head = bpy.context.object; head.scale = (0.3, 0.13, 0.1)
bpy.ops.object.transform_apply(scale=True); add(head, white); bevel(head, 0.04, 6); smooth(head)
bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=0.025, depth=0.18, location=(0.26, 0, Hb + 0.345), rotation=(0, math.pi / 2, 0))
nozzle = bpy.context.object; smooth(nozzle); add(nozzle, white)

# ---------- label: a thin shell around the body, image mapped by angle so it faces the camera ----------
LH, LZ = 0.5, 0.56  # label height, centre
label = cyl(R + 0.003, LH, LZ, verts=128, name="label", caps="NOTHING")
lm = bpy.data.materials.new("label"); lm.use_nodes = True; n = lm.node_tree.nodes; L = lm.node_tree.links
n.remove(n["Principled BSDF"]); outp = n["Material Output"]
tc = n.new("ShaderNodeTexCoord"); sep = n.new("ShaderNodeSeparateXYZ"); L.new(tc.outputs["Generated"], sep.inputs[0])  # bbox -> 0..1
cx = n.new("ShaderNodeMath"); cx.operation = "SUBTRACT"; cx.inputs[1].default_value = 0.5; L.new(sep.outputs["X"], cx.inputs[0])
cy = n.new("ShaderNodeMath"); cy.operation = "SUBTRACT"; cy.inputs[0].default_value = 0.5; L.new(sep.outputs["Y"], cy.inputs[1])
ang = n.new("ShaderNodeMath"); ang.operation = "ARCTAN2"; L.new(cx.outputs[0], ang.inputs[0]); L.new(cy.outputs[0], ang.inputs[1])  # 0 = facing -Y (camera)
u = n.new("ShaderNodeMath"); u.operation = "MULTIPLY_ADD"; u.inputs[1].default_value = R / (2 * LH); u.inputs[2].default_value = 0.5; L.new(ang.outputs[0], u.inputs[0])
v = sep  # Generated Z already runs 0..1 over the label height
comb = n.new("ShaderNodeCombineXYZ"); L.new(u.outputs[0], comb.inputs["X"]); L.new(sep.outputs["Z"], comb.inputs["Y"])
img = n.new("ShaderNodeTexImage"); img.image = bpy.data.images.load(str(HERE / "label.png")); img.extension = "CLIP"; L.new(comb.outputs[0], img.inputs["Vector"])
ink = n.new("ShaderNodeBsdfPrincipled"); ink.inputs["Roughness"].default_value = 0.75; ink.inputs["Specular IOR Level"].default_value = 0.2; L.new(img.outputs["Color"], ink.inputs["Base Color"])
tr = n.new("ShaderNodeBsdfTransparent"); mix = n.new("ShaderNodeMixShader")
L.new(img.outputs["Alpha"], mix.inputs["Fac"]); L.new(tr.outputs[0], mix.inputs[1]); L.new(ink.outputs[0], mix.inputs[2]); L.new(mix.outputs[0], outp.inputs["Surface"])
label.data.materials.append(lm)

# ---------- cup, plinth, salt, floor ----------
cup = add(cyl(0.17, 0.3, 0.15, name="cup", caps="NGON"), clear_glass); cup.location.x = 0.72; cup.location.y = 0.12
sol = cup.modifiers.new("shell", "SOLIDIFY"); sol.thickness = 0.012; bevel(cup, 0.01, 3)
bpy.ops.mesh.primitive_cube_add(size=1, location=(0.1, 0.05, -0.15)); pl = bpy.context.object; pl.scale = (2.4, 1.2, 0.3)
bpy.ops.object.transform_apply(scale=True); add(pl, stone); bevel(pl, 0.03, 4)
random.seed(4)
for i in range(14):
    s = random.uniform(0.018, 0.04)
    bpy.ops.mesh.primitive_cube_add(size=s, location=(random.uniform(-0.75, -0.35), random.uniform(-0.45, -0.1), s / 2), rotation=(random.random() * 3, random.random() * 3, random.random() * 3))
    add(bpy.context.object, salt)
bpy.ops.mesh.primitive_plane_add(size=40, location=(0, 0, -0.3)); add(bpy.context.object, floor_m)
# water in the cup
add(cyl(0.155, 0.16, 0.09, name="water"), mat("water", "#DDEBE3", rough=0.05, trans=1.0, ior=1.33)).location.x = 0.72
bpy.data.objects["water"].location.y = 0.12
# a soft cream backdrop that glows a little, so the world reads warm instead of grey
bd = bpy.data.materials.new("backdrop"); bd.use_nodes = True; bn = bd.node_tree.nodes
em = bn.new("ShaderNodeEmission"); em.inputs["Color"].default_value = srgb(PAL["cream"]); em.inputs["Strength"].default_value = 2.1
bd.node_tree.links.new(em.outputs[0], bn["Material Output"].inputs["Surface"])
bpy.ops.mesh.primitive_plane_add(size=30, location=(0, 5, 3), rotation=(math.pi / 2, 0, 0)); bpy.context.object.data.materials.append(bd)

# ---------- light ----------
def area(loc, power, size, color, target=(0, 0, 0.5)):
    bpy.ops.object.light_add(type="AREA", location=loc); l = bpy.context.object
    l.data.energy = power; l.data.size = size; l.data.color = color[:3]
    d = Vector(target) - l.location; l.rotation_euler = d.to_track_quat("-Z", "Y").to_euler(); return l

area((-2.6, -2.2, 3.0), 1100, 3.0, srgb("#FFF1DE"))   # warm key, window-like
area((2.8, -1.6, 1.4), 220, 2.5, srgb("#E6F0FF"))    # cool fill
area((0.5, 2.8, 2.6), 500, 2.0, srgb("#FFFFFF"))     # rim on the glass
w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True
w.node_tree.nodes["Background"].inputs["Color"].default_value = srgb(PAL["cream"]); w.node_tree.nodes["Background"].inputs["Strength"].default_value = 1.0

# ---------- camera ----------
bpy.ops.object.camera_add(); cam = bpy.context.object; sc.camera = cam; cam.data.lens = 55
target = Vector((0.12, 0, 0.62))
cam.data.dof.use_dof = True; cam.data.dof.aperture_fstop = 4.0


def place(theta):
    d = 4.3
    cam.location = Vector((math.sin(theta) * d, -math.cos(theta) * d, 1.05))
    cam.rotation_euler = (target - cam.location).to_track_quat("-Z", "Y").to_euler()
    cam.data.dof.focus_distance = (target - cam.location).length


# ---------- render settings ----------
sc.render.engine = "CYCLES"; sc.cycles.device = "CPU"; sc.cycles.samples = SAMPLES; sc.cycles.use_denoising = True
sc.cycles.max_bounces = 10; sc.cycles.transmission_bounces = 10
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 1080, 1920, 100
sc.view_settings.view_transform = "AgX"; sc.view_settings.look = "AgX - Medium High Contrast"
sc.render.image_settings.file_format = "PNG"

if MODE != "still":
    sc.render.resolution_percentage = int(sys.argv[5]) if len(sys.argv) > 5 else 67
if MODE == "still":
    place(math.radians(-8)); sc.render.filepath = OUT; bpy.ops.render.render(write_still=True)
else:
    pathlib.Path(OUT).mkdir(parents=True, exist_ok=True)
    for f in range(FRAMES):
        k = f / max(1, FRAMES - 1); e = 0.5 - 0.5 * math.cos(math.pi * k)
        place(math.radians(lerp := -24 + 32 * e))
        sc.render.filepath = str(pathlib.Path(OUT) / f"f{f:04d}.png"); bpy.ops.render.render(write_still=True)
        print("frame", f, flush=True)
