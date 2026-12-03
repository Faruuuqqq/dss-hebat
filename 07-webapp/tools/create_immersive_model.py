"""Generate an editable GLB with procedural, reusable meshes. Y-up, metres-like units.
Reference-inspired visual concept, not a surveyed reconstruction."""
from pathlib import Path
import math, random, io
import numpy as np
import trimesh as tm
from trimesh.visual.material import PBRMaterial
from trimesh.visual.texture import TextureVisuals
from PIL import Image, ImageDraw, ImageFont
from shapely.geometry import Polygon, box as polybox
from shapely.ops import triangulate, unary_union
R=random.Random(408); rng=np.random.default_rng(408)
ROOT=Path(__file__).resolve().parents[1]; scene=tm.Scene(base_frame='world'); mats={}; geos={}; counter=0

def material(name, color, rough=.85, metal=0, image=None, glow=None):
    if name not in mats:
        mats[name]=PBRMaterial(name=name,baseColorFactor=[*color,255],roughnessFactor=rough,metallicFactor=metal,baseColorTexture=image,emissiveFactor=glow)
    return mats[name]
def M(name,hex,rough=.85,metal=0,**kw):return material(name,tuple(bytes.fromhex(hex)),rough,metal,**kw)
soil=M('Earth cut','54493f'); grass=M('Grass','647e49'); shoulder=M('Dusty concrete shoulder','a99b83'); curb=M('Concrete','b4b1a7'); black=M('Black curb','292c31'); white=M('White curb','d7d7cd'); asphalt=M('Asphalt','53565a'); line=M('Faded road paint','c9c7b4'); dark=M('Dark trim','34383a'); glass=M('Blue grey glass','496777',.28,.12); rubber=M('Tyres','24272a'); chrome=M('Metal','aaaeb1',.4,.5); red=M('Tail lights','a23531',.4); lamps=M('Warm lamps','ffe4ae',.4,glow=[.5,.27,.08]); skin=[M('Skin '+str(i),c) for i,c in enumerate(['a86e48','c48d65','e2b18b'])]; hair=M('Hair','24211f'); roofm=[M('Clay '+str(i),c) for i,c in enumerate(['9a5741','ad674b','8d5945','b87b5a','784b3d'])]; walls=[M('Plaster '+str(i),c) for i,c in enumerate(['c4b99f','ddd1b7','9ba9a1','b7a887','a9a9a2','c2c4b4'])]; foliage=[M('Leaf '+str(i),c) for i,c in enumerate(['38583a','476b3e','5d804c','668648','365b42'])]; trunk=M('Bark','63503b'); steel=M('Utility pole','747a79'); wire=M('Cables','22262a'); cyan=M('CCTV housing','e5e9e7',.4); lens=M('CCTV lens','182a38',.25); shutters=M('Rolling shutter','777c78'); shirt=[M('Clothes '+str(i),c) for i,c in enumerate(['536d92','bc6858','d3b470','526f61','e4dfcf','393c53','a3b8c2'])]
# Procedural seamless textures, embedded into GLB.
def grain_texture(rgb,noise,size=256):
    a=np.clip(np.array(rgb)[None,None,:]+rng.normal(0,noise,(size,size,1)),0,255).astype(np.uint8);return Image.fromarray(a,'RGB')
roadtex=material('Asphalt textured',(255,255,255),.98,image=grain_texture((62,66,72),13))
conctex=material('Weathered concrete',(255,255,255),.98,image=grain_texture((162,153,136),12))

def T(pos=(0,0,0),yaw=0,scale=(1,1,1)):
    a=tm.transformations.rotation_matrix(yaw,[0,1,0]);a[:3,:3] = a[:3,:3] @ np.diag(scale);a[:3,3]=pos;return a

def group(name,pos=(0,0,0),yaw=0,parent='world'):
    scene.graph.update(frame_to=name,frame_from=parent,matrix=T(pos,yaw));return name

def add(mesh,mat,pos=(0,0,0),scale=(1,1,1),yaw=0,parent='world',name='part',key=None,transform=None):
    global counter
    counter+=1; key=(key,mat.name) if key else ('unique'+str(counter),mat.name)
    if key not in geos:
        mesh=mesh.copy();uv=getattr(mesh.visual,'uv',None);mesh.visual=TextureVisuals(uv=uv,material=mat);geo_name=f'mesh_{len(geos)}_{mat.name}';scene.geometry[geo_name]=mesh;geos[key]=geo_name
    geo_name=geos[key];scene.graph.update(frame_to=f'{name}_{counter:05}',frame_from=parent,matrix=T(pos,yaw,scale) if transform is None else transform,geometry=geo_name)

cube=tm.creation.box(); sphere=tm.creation.icosphere(subdivisions=1,radius=1); cyl=tm.creation.cylinder(radius=1,height=1,sections=10); cyl.apply_transform(tm.transformations.rotation_matrix(math.pi/2,[1,0,0]));
# Independent vertices on each cube face give crisp corners and usable UVs.
cv=[];cf=[];cu=[]
for axis in range(3):
    for sign_ in (-1,1):
        others=[j for j in range(3) if j!=axis]; base=len(cv)
        for u,v in [(0,0),(1,0),(1,1),(0,1)]:
            a=[0.,0.,0.];a[axis]=sign_*.5;a[others[0]]=u-.5;a[others[1]]=v-.5;cv.append(a);cu.append((u,v))
        f=[[base,base+1,base+2],[base,base+2,base+3]]
        normal=np.cross(np.array(cv[base+1])-cv[base],np.array(cv[base+2])-cv[base])
        if normal[axis]*sign_<0:f=[v[::-1] for v in f]
        cf+=f
cube=tm.Trimesh(vertices=cv,faces=cf,process=False);cube.visual=TextureVisuals(uv=np.array(cu))
# Subtle mottling at multiple scales, no external textures or stock imagery.
def mottled(rgb,size=256):
    a=np.asarray(grain_texture(rgb,4,size)).astype(float)
    coarse=Image.fromarray(np.clip(rng.normal(128,17,(16,16)),0,255).astype('uint8')).resize((size,size),Image.Resampling.BICUBIC)
    a+=(np.asarray(coarse).astype(float)-128)[:,:,None]*.65
    return Image.fromarray(np.uint8(np.clip(a,0,255)))
walls=[material('Weathered plaster '+str(i),(255,255,255),.88,image=mottled(tuple(bytes.fromhex(c)))) for i,c in enumerate(['c8b99c','d8cdb3','a9b8b0','bbac95','b1a39a','c8c9b9'])]
roofm=[material('Weathered clay '+str(i),(255,255,255),.91,image=mottled(tuple(bytes.fromhex(c)))) for i,c in enumerate(['975d46','b17556','8c5140','ae7859','765449'])]
clay_solid=[M('Clay rib '+str(i),c) for i,c in enumerate(['94563f','a76547','844a3a','a66d4e','785040'])]
warm=M('Lit amber windows','e5b878',.45,glow=[.35,.16,.045]); warm2=M('Lit shop interior','f9d49c',.55,glow=[.55,.28,.08]); concrete=M('Exposed cement','92928b'); iron=M('Painted iron','3f4949',.65,.22); plantpot=M('Terracotta planters','9d664e'); pale=M('Wall trim','ded5c4'); corr=M('Corrugated zinc','82908f',.65,.28)
def B(p,s,m,g='world',yaw=0,name='box'):add(cube,m,p,s,yaw,g,name,'cube')
smoothsphere=tm.creation.icosphere(subdivisions=2,radius=1)
def S(p,s,m,g='world',name='round'):
    smooth=name=='Canopy';add(smoothsphere if smooth else sphere,m,p,s,0,g,name,'smoothsphere' if smooth else 'sphere')
def C(p,s,m,g='world',name='cylinder'):add(cyl,m,p,s,0,g,name,'cyl')
def rod(a,b,r,m,g='world',name='rod'):
    a=np.array(a);b=np.array(b);v=b-a; L=np.linalg.norm(v)
    if L<1e-6:return
    tr=tm.geometry.align_vectors([0,1,0],v/L);tr[:3,:3]=tr[:3,:3]@np.diag([r,L,r]);tr[:3,3]=(a+b)/2;add(cyl,m,parent=g,name=name,key='cyl',transform=tr)
def flat(poly,y,mat,uvscale=2,name='ground'):
    verts=[];faces=[]
    for t in triangulate(poly):
        if not poly.covers(t.representative_point()):continue
        points=list(t.exterior.coords)[:3];i=len(verts);verts.extend([(x,y,z) for x,z in points]);faces.append([i,i+2,i+1])
    mesh=tm.Trimesh(vertices=verts,faces=faces,process=False);mesh.visual=TextureVisuals(uv=np.array([[x/uvscale,z/uvscale] for x,_,z in verts]));add(mesh,mat,name=name)

# T intersection. Main road runs left-right, branch towards viewer, with slight skew.
B((0,-.38,0),(30, .72, 23),M('Basalt foundation','353c43'),name='Terrain cut');B((0,-.77,0),(30.16,.10,23.16),M('Foundation trim','59636b'),name='Base trim');B((0,.015,0),(30,.06,23),grass,name='Terrain top')
main=polybox(-15,-3.15,15,3.15); branch=Polygon([(-2.8,1.8),(2.1,1.8),(4.15,11.5),(-.9,11.5)])
road=unary_union([main,branch]);should=road.buffer(.9,join_style=2).intersection(polybox(-15,-11.5,15,11.5));flat(should,.055,conctex,name='Shoulder');flat(road,.075,roadtex,name='Road asphalt')
for x in [-13,-10.5,-8,-5.5,5.5,8,10.5,13]:B((x,.083,0),(.95,.012,.055),line,name='Faded dash')
for z in [6.6,9.2]:B((.2+(z-3)*.21,.083,z),(.055,.012,.75),line,yaw=.20,name='Branch marking')
# Low triangular traffic island, painted black/white, no invented crosswalk or traffic signals.
island=[(-2.40,2.77),(-.88,2.44),(.52,2.62),(-.45,3.48),(-1.48,3.43)]
flat(Polygon(island),.28,curb,name='Traffic island')
for a,b in zip(island,island[1:]+island[:1]):
    aa=np.array(a);bb=np.array(b);v=bb-aa;L=np.linalg.norm(v);n=max(1,int(L/.28))
    for i in range(n):
        q=aa+v*(i+.5)/n;B((q[0],.17,q[1]),(L/n+.015,.23,.13),white if i%2 else black,yaw=-math.atan2(v[1],v[0]),name='Island curb')
# Drains on roadside, segmented slab shoulders.
for x in [-13.9,-12.7,-11.5,-10.3,-9.1,-7.9,-6.7,-5.5,5.4,6.6,7.8,9,10.2,11.4,12.6,13.8]:
    B((x,.065,-4.00),(1.1,.09,.25),dark,name='Drain');B((x,.12,-4.0),(1.02,.07,.20),curb,name='Drain cover')
# Sign material, readable text without using real business branding.
def sign(txt,fg='#f4ecd8',bg='#355b55'):
    im=Image.new('RGB',(512,128),bg);d=ImageDraw.Draw(im)
    try:f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',40)
    except:f=ImageFont.load_default()
    d.text((256,64),txt,fill=fg,font=f,anchor='mm');return material('Sign '+txt+bg,(255,255,255),.8,image=im)
quad=tm.Trimesh(vertices=[[-.5,-.5,0],[.5,-.5,0],[.5,.5,0],[-.5,.5,0]],faces=[[0,1,2],[0,2,3]],process=False);quad.visual=TextureVisuals(uv=np.array([[0,0],[1,0],[1,1],[0,1]]))
def label(txt,p,w,h,g='world',bg='#355b55'):
    add(quad,sign(txt,bg=bg),p,(w,h,1),parent=g,name='Sign',key='quad')

def roof(w,d,h,g):
    # roof runs along X; two tiled planes, eaves and individual raised tile bands
    rise=min(.85,w*.25);theta=math.atan2(rise,d/2);sl=math.hypot(rise,d/2)
    for side in [-1,1]:
        tr=tm.transformations.rotation_matrix(side*theta,[1,0,0]);tr[:3,:3]=tr[:3,:3]@np.diag([w+.23,.095,sl+.13]);tr[:3,3]=(0,h+rise*.5,side*d*.25);add(cube,roofm[sum(map(ord,g))%len(roofm)],parent=g,key='cube',transform=tr,name='Roof slope')
        for j in range(max(4,int(w/.25))):
            x=-w/2+(j+.5)*w/max(4,int(w/.25));rod((x,h+rise+.025,0),(x,h+.025,side*(d/2+.12)),.023,clay_solid[sum(map(ord,g))%len(clay_solid)],g,'Tile ridge')
        for k in range(1,5):
            frac=k/5;z=side*(d/2)*frac;y=h+rise*(1-frac)+.06;rod((-w/2-.1,y,z),(w/2+.1,y,z),.012,clay_solid[0],g,'Tile seam')
    rod((-w/2-.16,h+rise,0),(w/2+.16,h+rise,0),.065,clay_solid[2],g,'Ridge tile')
    # Gable walls at each end.
    for side in [-1,1]:
        x=side*w/2;mesh=tm.Trimesh(vertices=[(x,h,-d/2),(x,h,d/2),(x,h+rise,0)],faces=[[0,1,2] if side<0 else [2,1,0]],process=False);add(mesh,pale,parent=g,name='Gable')

def building(name,x,z,w,d,h,yaw,facade,shop=True):
    g=group(name,(x,.09,z),yaw);B((0,h/2,0),(w,h,d),facade,g,name='Plaster wall')
    if name.startswith(('KOS','RUKO','Rear_house_2')):
        B((0,h+.045,0),(w+.22,.13,d+.22),concrete,g,name='Flat concrete roof')
        for side in [-1,1]:
            B((side*w/2,h+.24,0),(.13,.40,d+.12),facade,g);B((0,h+.24,side*d/2),(w,.40,.13),facade,g)
        C((w*.27,h+.42,-d*.27),(.32,.58,.32),M('Blue water tank','345e7c'),g)
        if h>3:
            B((0,2.12,d/2+.32),(w+.05,.14,.76),concrete,g);B((0,2.70,d/2+.66),(w,.06,.065),iron,g)
            for xx in np.linspace(-w*.47,w*.47,10):B((xx,2.44,d/2+.66),(.045,.55,.045),iron,g)
    else:roof(w,d,h,g)
    B((0,.10,0),(w+.17,.20,d+.16),dark,g,name='Foundation')
    # Plaster strips, lintels and windows on all visible sides.
    for yy in ([.98,2.62] if h>3 else [.98]):
        for xx in np.linspace(-w*.33,w*.33,max(2,int(w/.95))):
            B((xx,yy,d/2+.035),(.65,.80,.07),dark,g);B((xx,yy,d/2+.08),(.52,.64,.025),warm if R.random()<.46 else glass,g);B((xx,yy,d/2+.10),(.025,.64,.025),chrome,g);B((xx,yy-.43,d/2+.095),(.73,.08,.17),curb,g)
    for side in [-1,1]:
        for zz in [-d*.25,d*.22]:
            B((side*(w/2+.025),min(h*.55,1.35),zz),(.06,.67,.51),dark,g);B((side*(w/2+.065),min(h*.55,1.35),zz),(.025,.55,.41),warm if R.random()<.28 else glass,g)
    if shop:
        if name.startswith(('WARUNG','KEDAI')):
            B((0,.84,d/2+.085),(w*.69,1.55,.10),dark,g,name='Open shop recess');B((0,1.16,d/2+.145),(w*.57,.78,.04),warm2,g,name='Lit shop interior');B((0,.56,d/2+.32),(w*.72,.12,.56),M('Timber counter','926e51'),g)
            for xx in np.linspace(-w*.25,w*.25,5):B((xx,.73,d/2+.27),(.11,.19,.13),R.choice([warm,pale,clay_solid[1]]),g)
            for xx in [-w*.38,w*.38]:B((xx,.82,d/2+.17),(.07,1.5,.10),iron,g)
        else:
            B((0,.77,d/2+.09),(w*.58,1.47,.10),shutters,g,name='Shop shutter')
            for k in range(12):B((0,.13+k*.12,d/2+.15),(w*.58,.018,.022),dark,g,name='Shutter groove')
        B((0,1.83,d/2+.37),(w+.10,.085,.90),steel,g,name='Corrugated awning')
        for i in range(max(4,int(w/.12))):B((-w/2+i*.12,1.884,d/2+.37),(.025,.025,.90),chrome,g,name='Awning rib')
        for xx in [-w*.44,w*.44]:rod((xx,0,d/2+.75),(xx,1.81,d/2+.75),.025,steel,g)
        label(name.split('_')[0].replace('-',' '),(0,1.62,d/2+.49),w*.87,.33,g,bg=R.choice(['#395c47','#80523c','#465a78','#8c6037']))
    else:B((0,.63,d/2+.07),(.62,1.25,.12),dark,g)
    # Drain pipes, electrical boxes and pots along the frontage.
    rod((-w*.46,h-.15,d/2+.10),(-w*.46,.18,d/2+.10),.027,corr,g)
    B((w*.40,1.45,d/2+.065),(.21,.31,.13),concrete,g)
    for xx in [-w*.43,w*.43]:
        C((xx,.17,d/2+.42),(.14,.30,.14),plantpot,g);S((xx,.42,d/2+.42),(.22,.25,.19),R.choice(foliage),g)
    return g
# Buildings facing actual roadway: close frontage, varied widths / roofline.
for i,(x,w,h,n) in enumerate([(-13,3.2,2.4,'WARUNG'),(-9.55,3.2,2.25,'TOKO'),(-6.2,3.1,2.5,'RUKO'),(-2.7,3.4,2.4,'WARUNG'),(.9,3.35,2.65,'TOKO'),(4.6,3.5,3.35,'KOS'),(8.45,3.4,2.3,'KEDAI'),(12.3,3.5,2.5,'WARUNG')]):
    building(n+'_'+str(i),x,-6.30,w,3.65,h,0,walls[i%len(walls)])
for i,(x,z,w,d,h,yaw,n) in enumerate([(-12,6.7,4.9,3.6,2.3,math.pi,'WARUNG'),(-7,6.35,3.8,3.2,2.6,math.pi,'TOKO'),(-4.2,9.6,3.1,2.5,2.2,math.pi/2,'KEDAI'),(6.4,6.7,3.3,3.7,2.2,-math.pi/2,'WARUNG'),(10.7,6.6,4.4,3.6,2.6,math.pi,'TOKO'),(12.5,10.0,3.7,2.6,2.4,math.pi,'KOS')]):
    building(n+'_south'+str(i),x,z,w,d,h,yaw,walls[(i+2)%len(walls)])
for i,(x,z,w,d,h) in enumerate([(-10,-10,5,2.5,3.6),(-3.4,-10,4.5,2.3,2.5),(5,-10,4.7,2.5,3.7),(11,-10,4.2,2.5,2.4)]):building('Rear_house_'+str(i),x,z,w,d,h,0,walls[i],False)
# Tropical street trees with branching trunks and irregular canopy.
def tree(x,z,h):
    g=group('Tree_'+str(x)+'_'+str(z),(x,.09,z));rod((0,0,0),(.12,h*.72,0),h*.055,trunk,g)
    for i in range(11):
        ang=i*2.4;rr=h*(.12+R.random()*.15);pt=(math.cos(ang)*rr,h*(.65+R.random()*.29),math.sin(ang)*rr);rod((.04,h*.4,0),pt,h*.015,trunk,g)
        S(pt,(h*(.13+R.random()*.08),h*(.13+R.random()*.065),h*(.14+R.random()*.07)),R.choice(foliage),g,'Canopy')
        for j in range(2):
            q=(pt[0]+R.uniform(-.32,.32),pt[1]+R.uniform(.05,.30),pt[2]+R.uniform(-.32,.32));S(q,(h*.10,h*.09,h*.10),R.choice(foliage),g,'Leaf cluster')
for x,z,h in [(-13,4.5,3.4),(5.1,4.6,4.6),(13.8,-4.7,2.7),(-14,-9.6,3.3),(2.5,-9.1,3.8),(-9,10.6,2.9),(8.8,10.7,2.8)]:tree(x,z,h)
# Utility lines: sagging segmented cables with cross arms, no excessive clutter.
for side,zz in [('N',-4.25),('S',4.35)]:
    xs=[-13.6,-7.5,4.8,11.9]
    for i,x in enumerate(xs):
        C((x,2.7,zz),(.095,5.4,.095),steel,name='Concrete utility pole');B((x,5.12,zz),(1.0,.075,.1),steel)
        for a in [-.38,0,.38]:C((x+a,5.24,zz),(.055,.18,.055),chrome)
    for a,b in zip(xs,xs[1:]):
        for k in range(5):
            p=None
            for j in range(13):
                t=j/12;q=(a+(b-a)*t,5.28-k*.19-.43*4*t*(1-t),zz+(k-2)*.07)
                if p:rod(p,q,.017,wire,name='Sagging cable')
                p=q
# A pair of candidate CCTV camera models; no UI labels or analytical coverage claim.
for i,(x,z,yaw) in enumerate([(-3.2,-3.95,0.15),(4.75,3.95,math.pi*1.25)]):
    g=group('CCTV_candidate_'+str(i+1),(x,0,z),yaw);B((0,.16,0),(.42,.32,.42),curb,g);C((0,1.95,0),(.065,3.9,.065),steel,g);rod((0,3.75,0),(0,3.75,.42),.05,steel,g);B((0,3.7,.51),(.30,.23,.60),cyan,g);B((0,3.83,.61),(.36,.055,.68),cyan,g);B((0,3.68,.825),(.19,.15,.035),lens,g);C((0,1.0,.07),(.13,.34,.11),steel,g)
# Roadside food carts and parked scooters.
for i,(x,z) in enumerate([(-6.0,4.40),(6.1,-4.35),(11.1,4.40)]):
    g=group('Food_cart_'+str(i),(x,.08,z));B((0,.48,0),(.80,.65,.50),M('Wood cart','a97a4d'),g);B((0,.98,0),(.80,.39,.50),glass,g);B((0,1.25,0),(.99,.07,.65),R.choice(clay_solid),g);label('JAJANAN',(0,.67,.28),.72,.18,g)
# Roadside scale cues: pavers, drain grates, bollards, hedges and warm street luminaires.
for x in np.arange(-14.4,14.6,.52):
    for z in [-3.64]:
        B((x,.105,z),(.48,.055,.40),curb if R.random()<.75 else concrete,name='Paving slab')
for x in [-12.5,-8.0,-3.5,3.5,8.0,12.5]:
    z=-3.96 if x<0 else 4.02
    if x==3.5:z=-3.96
    C((x,2.05,z),(.065,4.1,.065),steel,name='Street light pole');rod((x,4.02,z),(x,4.12,z+(.55 if z<0 else -.55)),.043,steel)
    B((x,4.09,z+(.58 if z<0 else -.58)),(.24,.13,.45),dark,name='Luminaire');B((x,4.015,z+(.58 if z<0 else -.58)),(.19,.035,.33),warm2,name='Warm lamp diffuser')
for x,z in [(-14.1,9.2),(-5.4,10.9),(7.7,11.0),(14.0,8.4),(-1,-10.9)]:
    for j in range(5):S((x+j*.17,.21,z+R.uniform(-.18,.18)),(.29,.25,.26),R.choice(foliage),name='Roadside shrubs')
for x in [-11,-9,-6,6,9,11]:
    for z in [-4.07]:
        B((x,.155,z),(.38,.035,.23),iron,name='Drain grate')
        for j in range(4):B((x-.13+j*.085,.175,z),(.022,.012,.19),chrome,name='Grate bar')
# Road traffic. Left-hand lanes; group names preserved for runtime animation.
carcolors=[M('Vehicle '+str(i),c,.38,.08) for i,c in enumerate(['c6cecc','6c8799','343c46','b6483c','d8b14e','d3c3aa'])];angkot=M('Angkot green','357252',.42);angkotred=M('Angkot lower red','9d3832',.45)
def wheel(x,z,r,g):rod((x-.055,r,z),(x+.055,r,z),r,rubber,g,'Wheel');rod((x-.060,r,z),(x+.060,r,z),r*.52,chrome,g,'Hub')
def vehicle(name,x,z,yaw,kind,color):
    g=group(name,(x,.08,z),yaw);motor=kind=='motor';van=kind=='angkot';truck=kind=='truck'
    if motor:
        for zz in [-.36,.36]:wheel(0,zz,.15,g)
        B((0,.27,0),(.25,.24,.56),color,g);S((0,.34,.21),(.18,.19,.23),color,g);B((0,.39,-.14),(.25,.08,.36),rubber,g);rod((-.23,.52,.23),(.23,.52,.23),.023,chrome,g);S((0,.68,-.03),(.16,.25,.13),R.choice(shirt),g);S((0,.94,.02),(.12,.12,.13),R.choice(carcolors),g);B((0,.89,.13),(.15,.045,.025),lens,g)
        for s in [-1,1]:rod((s*.12,.48,-.05),(s*.13,.20,.16),.055,dark,g);rod((s*.11,.73,.02),(s*.21,.52,.23),.038,R.choice(shirt),g)
        return
    w=1.0 if truck else .87; l=2.15 if truck else 1.75 if van else 1.55
    B((0,.30,0),(w,.36,l),angkotred if van else color,g)
    if van or truck:
        B((0,.67,-.10),(w*.96,.46,l*.86),color,g);B((0,.95,-.10),(w*.99,.08,l*.90),color,g)
        B((0,.69,l*.40),(w*.80,.29,.04),glass,g)
        for s in [-1,1]:
            for zz in [-.48,0,.40]:B((s*w*.49,.70,zz),(.032,.29,.35),glass,g)
        if truck:B((0,.72,-.52),(w,.65,l*.48),M('Truck cargo','bdaf90'),g)
    else:
        B((0,.51,-.08),(w*.86,.29,l*.55),glass,g);B((0,.67,-.08),(w*.88,.055,l*.55),color,g);B((0,.46,.48),(w*.94,.12,.43),color,g)
    for s in [-1,1]:
        for zz in [-l*.33,l*.33]:wheel(s*w*.50,zz,.20,g)
        B((s*w*.33,.33,l/2+.018),(.19,.09,.035),lamps,g);B((s*w*.33,.33,-l/2-.018),(.16,.09,.035),red,g);B((s*w*.59,.50,.23),(.14,.10,.09),color,g)
    B((0,.23,l/2+.029),(.25,.095,.022),dark,g)

# Local +Z is forward. Right-hand world x, north -Z; traffic keeps left.
for i,x in enumerate([-11.3,-4.0,3.4,10.6]):vehicle('traffic_east_'+str(i),x,-1.22,math.pi/2,'angkot' if i==1 else 'car',angkot if i==1 else carcolors[i])
for i,x in enumerate([-10.3,-2.9,4.5,11.8]):vehicle('traffic_west_'+str(i),x,1.26,-math.pi/2,'angkot' if i==2 else 'car',angkot if i==2 else carcolors[(i+2)%6])
# Turn routes start along branch, then merge with the main road. Exact route sampled in hero-motion.ts.
vehicle('traffic_turnwest_0',-.48,7.0,math.pi+.20,'motor',carcolors[4])
vehicle('traffic_turneast_0',2.38,7.0,.20,'motor',carcolors[1])
vehicle('traffic_motor_0',-9,-2.25,math.pi/2,'motor',carcolors[3])
vehicle('traffic_motor_1',5.5,2.28,-math.pi/2,'motor',carcolors[2])
# Students and pedestrians with limbs and backpacks. No claim about observed crowds.
def person(i,x,z,yaw):
    g=group('walker_'+str(i),(x,.10,z),yaw);c=R.choice(shirt);sk=R.choice(skin)
    S((0,.79,0),(.145,.115,.095),c,g);S((0,1.03,0),(.092,.105,.09),sk,g);S((0,1.095,-.015),(.095,.055,.09),hair,g)
    B((0,.79,-.105),(.19,.22,.09),dark,g,name='Backpack')
    for k,s in enumerate([-1,1]):
        lg=group(f'leg_{i}_{k}',(s*.065,.66,0),parent=g);rod((0,0,0),(0,-.31,.015),.047,dark,lg);rod((0,-.31,.015),(0,-.58,.035),.04,dark,lg);B((0,-.60,.085),(.105,.08,.17),rubber,lg)
        rod((s*.14,.89,0),(s*.18,.67,.03),.033,c,g);rod((s*.18,.67,.03),(s*.16,.52,.08),.028,sk,g)
for i,(x,z) in enumerate([(-12,-3.6),(-8.8,-3.6),(-4.5,-3.6),(1.3,-3.55),(6.4,-3.55),(12.2,-3.6),(-11.4,3.65),(-6.8,3.55),(-3.1,5.4),(5.0,7.1),(9.8,3.55)]):person(i,x,z,math.pi/2 if i%2 else -math.pi/2)
# Merge stationary geometry per material, moving geometry per animation group/material.
# Retain named animated parents, including the leg joints, but reduce draw calls.
from collections import defaultdict
moving=lambda n:n.startswith(('traffic_','walker_','leg_'))
merged=tm.Scene(base_frame='world'); batches=defaultdict(list); parentmap=scene.graph.transforms.parents
for node in scene.graph.nodes:
    if moving(node):
        parent=parentmap[node]; parent=parent if moving(parent) else 'world'
        merged.graph.update(frame_to=node,frame_from=parent,matrix=scene.graph.get(node,frame_from=parent)[0])
for node in scene.graph.nodes_geometry:
    parent=parentmap[node]
    while parent!='world' and not moving(parent):parent=parentmap[parent]
    transform,geo_name=scene.graph.get(node,frame_from=parent)
    mesh=scene.geometry[geo_name].copy();mesh.apply_transform(transform)
    batches[(parent,mesh.visual.material.name)].append(mesh)
for i,((parent,matname),meshes) in enumerate(batches.items()):
    verts=[];faces=[];uvs=[];offset=0;has_uv=False
    for mesh in meshes:
        verts.append(mesh.vertices);faces.append(mesh.faces+offset);offset+=len(mesh.vertices)
        uv=mesh.visual.uv if mats[matname].baseColorTexture is not None else None;has_uv=has_uv or uv is not None;uvs.append(uv if uv is not None else np.zeros((len(mesh.vertices),2)))
    mesh=tm.Trimesh(vertices=np.concatenate(verts),faces=np.concatenate(faces),process=False)
    mesh.visual=TextureVisuals(uv=np.concatenate(uvs) if has_uv else None,material=mats[matname]);merged.add_geometry(mesh,node_name='batch_'+str(i),geom_name='batch_'+str(i),parent_node_name=parent)
scene=merged
# Export packed GLB. Static batching keeps draw calls manageable.
path=ROOT/'public/models/jatinangor-twilight.glb';path.parent.mkdir(parents=True,exist_ok=True);path.write_bytes(tm.exchange.gltf.export_glb(scene,include_normals=True));print(path, path.stat().st_size, len(scene.geometry),len(scene.graph.nodes))
