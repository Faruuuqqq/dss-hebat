"""Render all three fallback views directly from the shipped GLB, using VTK EGL.
Requires vtk, numpy, pillow and scipy. No external imagery or remote renderer.
The soft shadow is a post-process of actual light-space GLB depth, not painted artwork.
"""
from pathlib import Path
import vtk
from vtk.util.numpy_support import vtk_to_numpy
from PIL import Image, ImageDraw, ImageFont
import numpy as np
from scipy.ndimage import gaussian_filter
ROOT=Path(__file__).resolve().parents[1]; W,H=1800,1200
window=vtk.vtkRenderWindow();window.SetOffScreenRendering(1);window.SetAlphaBitPlanes(1);window.SetMultiSamples(0);window.SetSize(W,H)
reader=vtk.vtkGLTFImporter();reader.SetFileName(str(ROOT/'public/models/jatinangor-twilight.glb'));reader.SetRenderWindow(window);reader.Update()
r=window.GetRenderers().GetFirstRenderer();r.SetBackground(0,0,0);r.SetBackgroundAlpha(0);r.RemoveAllLights();r.SetAutomaticLightCreation(0)
for pos,color,intensity in [((12,20,14),(1,.79,.58),3.1),((-17,18,-8),(.52,.70,1),2.0),((0,10,25),(.75,.83,1),.8)]:
    light=vtk.vtkLight();light.SetLightTypeToSceneLight();light.SetPosition(*pos);light.SetFocalPoint(0,0,0);light.SetColor(*color);light.SetIntensity(intensity);r.AddLight(light)
actors=r.GetActors();actors.InitTraversal()
for i in range(actors.GetNumberOfItems()):
    a=actors.GetNextActor();p=a.GetProperty();p.SetAmbient(.25);p.SetDiffuse(.80)
    if max(p.GetEmissiveFactor())>0:p.SetLighting(False);p.SetColor(1.0,.73,.40)
cam=r.GetActiveCamera();cam.SetViewUp(0,1,0);cam.ParallelProjectionOn()
def camera(pos,target,scale):
    cam.SetPosition(*pos);cam.SetFocalPoint(*target);cam.SetParallelScale(scale);r.ResetCameraClippingRange()
    return np.array([[cam.GetCompositeProjectionTransformMatrix(W/H,0,1).GetElement(i,j) for j in range(4)] for i in range(4)])
def grab(depth=False):
    f=vtk.vtkWindowToImageFilter();f.SetInput(window);f.ReadFrontBufferOff()
    if depth:f.SetInputBufferTypeToZBuffer()
    else:f.SetInputBufferTypeToRGBA()
    f.Update();a=f.GetOutput();w,h,_=a.GetDimensions();return vtk_to_numpy(a.GetPointData().GetScalars()).reshape((h,w) if depth else (h,w,4))[::-1].copy()
# Orthographic shadow map from the same key direction as Three.js. Render depth only.
r.SetUseSSAO(False);light_matrix=camera((12,20,14),(0,0,0),21);window.Render();shadow_depth=grab(True)
# use screen-space AO for contact shadows in the color pass
r.SetUseSSAO(True);r.SetSSAORadius(.45);r.SetSSAOBias(.025);r.SetSSAOKernelSize(64);r.SetSSAOBlur(True)
fontpath='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
try: font=ImageFont.truetype(fontpath,32)
except OSError:font=ImageFont.load_default()
pins=[((-3.2,4.7,-3.95),1,True),((4.75,4.7,3.95),2,True),((-6.2,1.2,4.0),3,False)]
views=[('environment',(29,27,34),(0,1.1,0),1),('analysis',(12,34,39),(0,1.0,.3),1.06),('planning',(36,23,26),(0,1.4,.3),1.05)]
for mode,pos,target,zoom in views:
    matrix=camera(pos,target,13.6/zoom);window.Render();rgba=grab();depth=grab(True)
    mask=(rgba[:,:,3]>0)&(depth<.999999);yy,xx=np.where(mask)
    # Reconstruct visible surfaces and sample light-space depth with a small PCF kernel.
    ndc=np.stack([(xx+.5)/W*2-1,1-(yy+.5)/H*2,depth[yy,xx],np.ones(len(xx))],axis=1)
    world=ndc@np.linalg.inv(matrix).T;world/=world[:,3:4];ls=world@light_matrix.T;ls/=ls[:,3:4]
    sx=np.floor((ls[:,0]+1)*W/2).astype(int);sy=np.floor((1-ls[:,1])*H/2).astype(int);inside=(sx>=3)&(sx<W-3)&(sy>=3)&(sy<H-3)
    sx=np.clip(sx,3,W-4);sy=np.clip(sy,3,H-4);shadow=np.zeros(len(xx))
    for dx,dy in [(-2,-2),(0,-2),(2,-2),(-2,0),(0,0),(2,0),(-2,2),(0,2),(2,2)]:shadow+=(ls[:,2]>shadow_depth[sy+dy,sx+dx]+.0014)&inside
    shade=np.zeros((H,W),dtype=np.float32);shade[yy,xx]=shadow/9;shade=gaussian_filter(shade,.9)
    rgb=rgba[:,:,:3].astype(np.float32);warmmask=(rgb[:,:,0]>225)&(rgb[:,:,1]>165)&(rgb[:,:,2]<175)
    # Keep warm light sources visible. Slight blue fill on shadows, warmth on the lit sides.
    shade[warmmask]=0
    rgb*=np.stack([1.075-.36*shade,1.035-.29*shade,.995-.17*shade],axis=2)
    glow=gaussian_filter(warmmask.astype(np.float32),4)*18
    rgb+=glow[:,:,None]*np.array([1,.64,.24])[None,None,:]
    rgba[:,:,:3]=np.uint8(np.clip(rgb,0,255));im=Image.fromarray(rgba,'RGBA')
    if mode!='environment':
        overlay=Image.new('RGBA',im.size);d=ImageDraw.Draw(overlay)
        def screen(v):
            p=matrix@np.array([*v,1.]);return ((p[0]/p[3]+1)*W/2,(1-p[1]/p[3])*H/2)
        for p,rank,planned in pins:
            if mode=='planning' and not planned:continue
            x,y=screen(p);gx,gy=screen((p[0],.1,p[2]));d.line((gx,gy,x,y),fill='#dce9ff',width=4);rr=35
            d.ellipse((x-rr,y-rr,x+rr,y+rr),fill='#0B1220' if rank==1 and mode=='analysis' else '#0062D3',outline='white',width=4)
            if mode=='planning':d.line((x-13,y,x-4,y+10,x+16,y-12),fill='white',width=6,joint='curve')
            else:d.text((x,y),str(rank).zfill(2),font=font,fill='white',anchor='mm')
        im.alpha_composite(overlay)
    name='jatinangor-twilight-poster.webp' if mode=='environment' else f'jatinangor-twilight-{mode}.webp'
    im.save(ROOT/'public/models'/name,quality=92,method=6)
    bg=Image.new('RGBA',im.size,'#0062D3');bg.alpha_composite(im);bg.convert('RGB').save(ROOT/'previews'/f'phase40-{mode}.jpg',quality=94)
    print(mode, 'actors',actors.GetNumberOfItems(),'shadow fraction',float(shade[mask].mean()), 'alpha', np.unique(rgba[:,:,3]))
