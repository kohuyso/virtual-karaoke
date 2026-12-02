import * as THREE from 'three';

const TEXTURE_PROPERTIES = [
  'map',
  'lightMap',
  'bumpMap',
  'normalMap',
  'specularMap',
  'envMap',
  'alphaMap',
  'aoMap',
  'displacementMap',
  'emissiveMap',
  'gradientMap',
  'metalnessMap',
  'roughnessMap',
] as const;

function disposeMaterial(material: THREE.Material | THREE.Material[]): void {
  if (Array.isArray(material)) {
    for (const mat of material) {
      disposeMaterial(mat);
    }
    return;
  }

  for (const prop of TEXTURE_PROPERTIES) {
    const value = Reflect.get(material, prop);
    if (value instanceof THREE.Texture) {
      value.dispose();
    }
  }

  material.dispose();
}

/**
 * Traverses a Three.js Object3D hierarchy and disposes of all geometries,
 * materials, and attached textures to prevent WebGL GPU memory leaks.
 */
export function disposeSceneResources(root: THREE.Object3D | null | undefined): void {
  if (!root || typeof root.traverse !== 'function') {
    return;
  }

  root.traverse((child: THREE.Object3D) => {
    // If child is a Mesh or has geometry
    if ('geometry' in child && child.geometry instanceof THREE.BufferGeometry) {
      child.geometry.dispose();
    }

    // If child has material
    if ('material' in child && child.material) {
      disposeMaterial(child.material as THREE.Material | THREE.Material[]);
    }
  });
}
