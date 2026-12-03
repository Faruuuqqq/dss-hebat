"""Run inside Blender: blender -b --python tools/import_blender.py
Creates a .blend from the real GLB. Blender must be installed locally."""
import bpy
from pathlib import Path
root=Path(__file__).resolve().parents[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(root/'public/models/cikeruh-junction.glb'))
# Pack textures before saving. This script does not overwrite the GLB.
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=str(root/'cikeruh-junction.blend'))
