import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from girl import *
OUT, PCT, SPP = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); V = sys.argv[4] if len(sys.argv) > 4 else "smile"
P = dict(smile=dict(head=(3, 8, -4), lid=.12, mouth="smile"), sleep=dict(head=(-8, 0, 8), lid=1., mouth="sleep"), sing=dict(head=(10, -10, 5), lid=1., mouth="sing", brow=1))[V]
girl(yaw=-12, **P); bk = M("bk", "#B9C4B2", .9); box((6, .1, 6), (0, 1.3, 0), bk, 0)
area((-.8, -.9, .8), (0, 0, .1), .6, 17, "#FFE3C4"); area((.9, -.5, .3), (0, 0, .1), .8, 5, "#C9DAFF"); area((.5, .7, .9), (0, 0, .15), .3, 12, "#FFD0A0"); world("#DDE6F0", .25)
cd = bpy.data.cameras.new("c"); cam = bpy.data.objects.new("c", cd); sc.collection.objects.link(cam); sc.camera = cam; cam.location = (0, -1.55, .10); cam.rotation_euler = (math.radians(89), 0, 0); cd.lens = 62; cd.sensor_fit = "VERTICAL"; cd.sensor_height = 36
shoot(OUT, 1080, 1350, PCT, SPP, .1)
