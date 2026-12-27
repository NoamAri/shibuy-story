import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from woman import *
OUT = sys.argv[1]; I = int(sys.argv[2])
L = [dict(o=.95, sm=1.3, op=.95, wide=1., squint=.5, brow=1.), dict(o=.34, sm=-.35, tired=1.2, brow=.8, sick=1.), dict(o=1., sm=.3, op=1., wide=.4, brow=1.6)][I]
H = [{"L": ((.215, -.05, .16), (.33, .05, -.10), (.1, -.05, 1), (0, 1, 0), "open", .12), "R": ((-.205, -.03, .20), (-.33, .05, -.08), (-.1, -.05, 1), (0, 1, 0), "open", .12)}, {"L": ((.05, -.17, -.16), (.2, .02, -.3), (-.5, -.2, .8), (.6, -.7, .2), "open", .55), "R": REST["R"]}, {"L": REST["L"], "R": ((-.17, -.16, .17), (-.3, .0, -.12), (.05, -.3, 1), (-.2, 1, .2), "open", .1)}][I]
woman(yaw=-10, head=(4, 5, -4), looks=[L], hands=H, home=I < 2, scarf=I == 2, look=(3, 0)); bk = M("bk", "#B9C4B2", .9); box((6, .1, 6), (0, 1.3, 0), bk, 0)
area((-.8, -1.1, .75), (0, 0, .15), .7, 17, "#FFE6CC"); area((1.0, -.7, .3), (0, 0, .15), .9, 5, "#CFDDFF"); world("#DDE6F0", .25)
cd = bpy.data.cameras.new("c"); cam = bpy.data.objects.new("c", cd); sc.collection.objects.link(cam); sc.camera = cam; cam.location = (0, -2.4, .10); cam.rotation_euler = (math.radians(89.5), 0, 0); cd.lens = 98; cd.sensor_fit = "VERTICAL"; cd.sensor_height = 36
shoot(OUT, 1080, 1350, 46, 12, .1)
