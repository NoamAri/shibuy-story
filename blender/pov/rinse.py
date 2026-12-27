"""Right world: she rinses. Head tipped back over the bathroom shelf, mittens off beside the bottle."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
OUT, PCT, SPP = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); rnd = random.Random(5)
# finger tiles, hand glazed
tile = M("tile", "#A9BCA8", .12, 0, Coat_Weight=.6, Coat_Roughness=.05)
oi = tile.n("ShaderNodeObjectInfo"); tile.l(tile.ramp(oi.outputs["Random"], [(0, "#7F9A84"), (.35, "#9BB29E"), (.7, "#B4C6B3"), (1, "#CBD6C6")]), tile.b.inputs["Base Color"]); tile.bump(tile.noise(38, 3), .35, .004)
grout = M("grout", "#D9D2C3", .9); box((2.4, .02, 2.6), (0, .625, 1.2), grout, 0)
proto = box((.0262, .012, .146), (0, 0, -5), tile, .0032, 4)
for i in range(-26, 27):
    for j in range(17):
        o = bpy.data.objects.new("t", proto.data); sc.collection.objects.link(o); o.location = (i * .0288, .611 + rnd.uniform(-.0012, .0012), .08 + j * .1495); o.rotation_euler = (rnd.gauss(0, .010), rnd.gauss(0, .003), rnd.gauss(0, .014))
# travertine shelf
trav = M("trav", "#D9CBB4", .5); n_ = trav.noise(9, 10, .62, (1, 1, 5)); trav.l(trav.ramp(n_, [(.3, "#B49E80"), (.48, "#D5C6AD"), (.7, "#E9DFCC")]), trav.b.inputs["Base Color"]); trav.bump(trav.ramp(trav.noise(70, 6, .7, (1, 1, 3)), [(.36, 0.), (.44, 1.)]), .6, .002)
box((1.6, .30, .045), (0, .462, 1.20), trav, .006); Z = 1.2225
bottle((-.040, .47, Z), 1.42, .10); cup((.058, .462, Z), 1.42, .34)
m1 = mitten((-.010, .362, Z + .018), aim((-.95, .22, -.02), (0, -.12, 1))); m1.scale = (.60,) * 3
m2 = mitten((.022, .350, Z + .044), aim((-.93, -.12, -.16), (-.1, -.25, 1))); m2.scale = (.60,) * 3
# a small branch in a clay bud vase
clay = M("clay", "#B98E72", .85); clay.bump(clay.noise(60), .4, .001)
v = lathe([(0, 0), (.020, 0), (.029, .012), (.032, .030), (.024, .052), (.011, .066), (.010, .080), (.013, .086), (.010, .086), (.008, .07), (0, .06)], clay); v.location = (-.118, .52, Z)
stemm = M("stem", "#6B5B3E", .8); leaf = M("leaf", "#6F8F66", .5, 0, Subsurface_Weight=.2)
P = [Vector((-.118, .52, Z + .08)), Vector((-.125, .515, Z + .20)), Vector((-.095, .50, Z + .33)), Vector((-.10, .49, Z + .47)), Vector((-.06, .48, Z + .58))]; tube(P, .0016, stemm, 3)
for k in range(17):
    t = .3 + k * .22; i = min(int(t), 3); p = P[i].lerp(P[i + 1], t - i); bm = bmesh.new(); L_ = rnd.uniform(.036, .058)
    q = [[bm.verts.new((a * L_ * .20 * math.sin(math.pi * u / 8) ** .8, L_ * u / 8, abs(a) * .004 - .010 * (u / 8) ** 2)) for a in (-1, -.5, 0, .5, 1)] for u in range(9)]
    for a, b in zip(q, q[1:]):
        for c in range(4): bm.faces.new((a[c], a[c + 1], b[c + 1], b[c]))
    o = obj("leaf", bm, leaf); o.location = p; o.rotation_euler = (rnd.uniform(-.3, .8), rnd.uniform(-.6, .6), (1.4 if k % 2 else -1.4) + rnd.uniform(-.5, .5))
# ceiling: cedar slats and a paper lantern
wood = M("cedar", "#B98A5C", .55); wood.l(wood.ramp(wood.noise(6, 8, .6, (14, .8, 9)), [(.3, "#8E633C"), (.55, "#B98755"), (.78, "#D2A673")]), wood.b.inputs["Base Color"]); wood.bump(wood.noise(8, 6, .6, (40, 1, 9)), .25, .001)
for i in range(-9, 10): box((.095, 3, .02), (i * .1, -.6, 2.46 + rnd.uniform(-.002, .002)), wood, .004)
box((2.4, .03, .05), (0, .60, 2.43), wood, .004)
paper = M("washi", "#FFF4DF", .8, 0); paper.b.inputs["Emission Color"].default_value = lin("#FFD9A0")
tc = paper.n("ShaderNodeTexCoord"); sp = paper.n("ShaderNodeSeparateXYZ"); paper.l(tc.outputs["Object"], sp.inputs[0]); mr = paper.n("ShaderNodeMapRange"); mr.inputs["From Min"].default_value = -.14; mr.inputs["From Max"].default_value = .14; paper.l(sp.outputs["Z"], mr.inputs[0])
paper.l(paper.ramp(mr.outputs[0], [(0, .75), (.4, 1.), (1, .45)]), paper.b.inputs["Emission Strength"])
lz = 2.10; lan = lathe([(max(.018, .135 * math.sin(math.pi * k / 88)) * (1 - .014 * (k % 4 == 0)), -.125 * math.cos(math.pi * k / 88)) for k in range(4, 85)], paper); lan.location = (.018, .30, lz); tube([(.018, .30, lz + .12), (.018, .30, 2.46)], .002, stemm, 3)
pl = bpy.data.lights.new("lan", "POINT"); pl.energy = 9; pl.shadow_soft_size = .13; pl.color = lin("#FFD3A0")[:3]; po = bpy.data.objects.new("lan", pl); sc.collection.objects.link(po); po.location = (.018, .30, lz - .16)
# the gargle: bubbles going up past her eyes
bub = M("bubble", "#FFFFFF", .0); a = bub.n("ShaderNodeBsdfTransparent"); b = bub.n("ShaderNodeBsdfGlossy"); b.inputs["Roughness"].default_value = .01; f = bub.n("ShaderNodeLayerWeight"); f.inputs["Blend"].default_value = .35
b2 = bub.ramp(f.outputs["Facing"], [(0, "#FFFFFF"), (.45, "#E8F4FF"), (.65, "#FFE3EE"), (.82, "#D8FFF0"), (1, "#FFFFFF")]); bub.l(b2, b.inputs["Color"]); x = bub.n("ShaderNodeMixShader"); bub.l(bub.ramp(f.outputs["Facing"], [(0, .05), (.6, .14), (.93, .75), (1, .95)]), x.inputs[0]); bub.l(a.outputs[0], x.inputs[1]); bub.l(b.outputs[0], x.inputs[2]); bub.l(x.outputs[0], bub.nt.nodes["Material Output"].inputs["Surface"])
C = Vector((0, 0, 1.50)); BUB = []
for k in range(34):
    t = k / 33; el = math.radians(-24 + 78 * t + rnd.uniform(-4, 4)); az = math.radians(rnd.gauss(0, 6 + 3 * t)); d = rnd.uniform(.17, .36); r = rnd.choice((.0025, .004, .006, .006, .009, .013)) * (1.15 if d > .25 else .8)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=r, location=C + d * Vector((math.sin(az) * math.cos(el), math.cos(az) * math.cos(el), math.sin(el)))); o = bpy.context.object; o.data.materials.append(bub.m); o.scale = (1, 1, rnd.uniform(.93, 1.06)); BUB.append((o, t, az, d, rnd.uniform(.20, .34), rnd.uniform(0, 6)))
    for p in o.data.polygons: p.use_smooth = True
area((-.75, -.1, 1.9), (0, .5, 1.3), .5, 7, "#FFE2BE"); area((.9, -.4, 1.5), (0, .5, 1.3), .6, 3.2, "#BFD3FF")
world("#FFE9D0", .10); cam = eyes((0, 0, 1.50), 17, 0, 0, .46, 14); R0 = cam.rotation_euler.copy()
def tick(s):
    for o, t0, az, d, v, ph in BUB:   # bubbles rise, wobble, and pop near the lantern
        u = (t0 + v * s) % 1.0; el = math.radians(-24 + 80 * u); az_ = az + .035 * math.sin(s * 3.1 + ph)
        o.location = C + d * Vector((math.sin(az_) * math.cos(el), math.cos(az_) * math.cos(el), math.sin(el)))
        k = min(1, u * 14) * (1 if u < .965 else 0.001); w = .05 * math.sin(s * 11 + ph); o.scale = (k * (1 + w), k * (1 + w), k * (1 - w))
    lift = min(1, s / 1.1); lift = lift * lift * (3 - 2 * lift)   # head tips back, then the small shake of a gargle
    cam.rotation_euler = (R0.x + math.radians(-13 * (1 - lift) + .10 * lift * math.sin(s * 47) + .5 * math.sin(s * 1.7)), R0.y + math.radians(.35 * math.sin(s * 1.3)), R0.z + math.radians(.08 * lift * math.sin(s * 39 + 1)))
shoot(OUT, 540, 1920, PCT, SPP, .25, tick)
