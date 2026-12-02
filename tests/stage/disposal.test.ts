import { describe, it, expect, vi } from 'vitest';
import * as THREE from 'three';
import { disposeSceneResources } from '../../src/features/stage/utils/disposal';

describe('Phase 2: 3D Scene WebGL Disposal Utilities', () => {
  it('should dispose single mesh geometry and material', () => {
    const geometry = new THREE.BoxGeometry(1, 1, 1);
    const material = new THREE.MeshStandardMaterial({ color: 0xff0000 });
    const mesh = new THREE.Mesh(geometry, material);

    const geoSpy = vi.spyOn(geometry, 'dispose');
    const matSpy = vi.spyOn(material, 'dispose');

    disposeSceneResources(mesh);

    expect(geoSpy).toHaveBeenCalledTimes(1);
    expect(matSpy).toHaveBeenCalledTimes(1);
  });

  it('should recursively dispose nested hierarchies and multi-materials', () => {
    const parent = new THREE.Group();
    const child = new THREE.Group();

    const geo1 = new THREE.SphereGeometry(1);
    const mat1 = new THREE.MeshBasicMaterial();
    const mesh1 = new THREE.Mesh(geo1, mat1);

    const geo2 = new THREE.CylinderGeometry(1, 1, 2);
    const matA = new THREE.MeshStandardMaterial();
    const matB = new THREE.MeshStandardMaterial();
    const mesh2 = new THREE.Mesh(geo2, [matA, matB]);

    child.add(mesh1);
    parent.add(child);
    parent.add(mesh2);

    const geoSpy1 = vi.spyOn(geo1, 'dispose');
    const geoSpy2 = vi.spyOn(geo2, 'dispose');
    const matSpy1 = vi.spyOn(mat1, 'dispose');
    const matSpyA = vi.spyOn(matA, 'dispose');
    const matSpyB = vi.spyOn(matB, 'dispose');

    disposeSceneResources(parent);

    expect(geoSpy1).toHaveBeenCalledTimes(1);
    expect(geoSpy2).toHaveBeenCalledTimes(1);
    expect(matSpy1).toHaveBeenCalledTimes(1);
    expect(matSpyA).toHaveBeenCalledTimes(1);
    expect(matSpyB).toHaveBeenCalledTimes(1);
  });

  it('should dispose attached textures on materials without error', () => {
    const texture = new THREE.Texture();
    const normalMap = new THREE.Texture();
    const texSpy = vi.spyOn(texture, 'dispose');
    const normSpy = vi.spyOn(normalMap, 'dispose');

    const material = new THREE.MeshStandardMaterial({
      map: texture,
      normalMap: normalMap,
    });
    const geometry = new THREE.PlaneGeometry(1, 1);
    const mesh = new THREE.Mesh(geometry, material);

    disposeSceneResources(mesh);

    expect(texSpy).toHaveBeenCalledTimes(1);
    expect(normSpy).toHaveBeenCalledTimes(1);
  });

  it('should safely handle null or empty groups without throwing', () => {
    expect(() => disposeSceneResources(null)).not.toThrow();
    expect(() => disposeSceneResources(undefined)).not.toThrow();
    const emptyGroup = new THREE.Group();
    expect(() => disposeSceneResources(emptyGroup)).not.toThrow();
  });
});
