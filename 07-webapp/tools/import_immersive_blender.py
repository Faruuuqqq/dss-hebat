"""Optional local editing: blender -b --python tools/import_immersive_blender.py.
Imports the shipped GLB and packs its textures. Does not overwrite the GLB.
Traffic animation is implemented in Three.js, not embedded in the .blend.
"""
from pathlib import Path
import bpy
root=Path(__file__).resolve().parents[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(root/'public/models/jatinangor-twilight.glb'))
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=str(root/'jatinangor-twilight.blend'))
