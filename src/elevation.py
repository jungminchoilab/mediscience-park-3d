from zipfile import ZipFile
from struct import unpack_from as read
from pyproj import Transformer
import numpy as np, json
from scipy.interpolate import griddata
from scipy.ndimage import gaussian_filter
zipfile=ZipFile('seoul.zip')
X,Y=Transformer.from_crs(4326,5174,always_xy=True).transform(127.00143,37.60981)
print(X,Y)
samples=[]
def file(kind,ext):
 return zipfile.read(next(k for k in zipfile.namelist() if k.endswith(kind+'.'+ext)))
def extract(kind,point):
 a,b=file(kind,'shp'),file(kind,'dbf')
 count,offset,step=read('<IHH',b,4)
 pos=100
 for i in range(count):
  end=pos+8+2*read('>I',a,pos+4)[0]
  pos0=pos+8
  pos=end
  f=offset+i*step+(35 if point else 41)
  h=float(b[f:f+19])
  if not point:
   x1,y1,x2,y2=read('<dddd',a,pos0+4)
   if x1>X+650 or x2<X-650 or y1>Y+650 or y2<Y-650:continue
  n,m=(0,1) if point else read('<ii',a,pos0+36)
  for j in range(m):
   xx,yy=read('<dd',a,pos0+(4 if point else 44+n*4)+16*j)
   x,z=xx-X,Y-yy
   if abs(x)<650 and abs(z)<650:samples.append((x,z,h))
   if point and abs(x+60)<140 and abs(z-75)<125:print(round(x),round(z),h)
extract('F002',True)
extract('F001',False)
s=np.array(samples)
z,x=np.mgrid[-320:481:5,-460:341:5]
h=gaussian_filter(griddata(s[:,:2],s[:,2],(x,z)),1.25)
for i in range(60,105,4):print(z[i,0],np.round(h[i,52:110:4],1))
json.dump(h.round(1).tolist(),open('heights.json','w'),separators=(',',':'))
