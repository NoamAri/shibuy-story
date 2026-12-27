import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from woman import *
OUT, PCT, SPP = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); V = sys.argv[4] if len(sys.argv) > 4 else "smile"
L = dict(smile=dict(o=.80, sm=1.15, squint=1., brow=.5), sleep=dict(o=0., sm=.15), gargle=dict(o=0., sm=.3, op=1., brow=1.))[V]; H = dict(smile=(2, 9, -4), sleep=(-7, 5, 8), gargle=(16, 10, -4))[V]
HD = {"L": ((.082, -.165, -.190), (.19, .02, -.34), (-.62, -.50, .25), (0, 0, 1), "cup"), "R": REST["R"]} if V == "gargle" else {"L": ((.085, -.150, -.300), (.21, .06, -.27), (-.75, -.62, -.10), (.1, -.2, 1)), "R": ((-.080, -.155, -.292), (-.21, .06, -.27), (.75, -.62, -.10), (-.1, -.2, 1))} if V == "sleep" else REST
woman(hands=HD, yaw=-16, head=H, looks=[L], home=V != "sleep", scarf=V == "sleep", look=(7, 0), h=.0008); bk = M("bk", "#B9C4B2", .9); box((6, .1, 6), (0, 1.3, 0), bk, 0)
area((-.8, -1.1, .75), (0, 0, .15), .7, 17, "#FFE6CC"); area((1.0, -.7, .3), (0, 0, .15), .9, 5, "#CFDDFF"); area((.6, .7, .8), (0, 0, .18), .4, 13, "#FFEBD8"); world("#DDE6F0", .25)
cd = bpy.data.cameras.new("c"); cam = bpy.data.objects.new("c", cd); sc.collection.objects.link(cam); sc.camera = cam; cam.location = (0, -2.4, -.02); cam.rotation_euler = (math.radians(89), 0, 0); cd.lens = 88; cd.sensor_fit = "VERTICAL"; cd.sensor_height = 36
if V == "smile": cam.location = (0, -1.75, .075); cam.rotation_euler = (math.radians(89.5), 0, 0)
shoot(OUT, 1080, 1350, PCT, SPP, .1)
