import { describe, it, expect, vi } from 'vitest';
import * as THREE from 'three';
import {
  calculateStageAspect,
  getSafeZoneBounds,
  getRecommendedCameraFov,
  STANDARD_STAGE_WIDTH,
  STANDARD_STAGE_HEIGHT,
} from '../../src/features/stage/utils/camera';
import {
  calculateBreathingRotation,
  calculateSpineSway,
  BlinkController,
} from '../../src/features/stage/utils/procedural-animation';
import { disposeSceneResources } from '../../src/features/stage/utils/disposal';

describe('Phase 2 Stage Utilities & 3D Math', () => {
  describe('Camera & Safe Zone Calculations (camera.ts)', () => {
    it('should compute standard 9:16 vertical aspect ratio correctly', () => {
      const aspect = calculateStageAspect(STANDARD_STAGE_WIDTH, STANDARD_STAGE_HEIGHT);
      expect(aspect).toBeCloseTo(9 / 16, 4);
    });

    it('should handle zero height defensively without division by zero', () => {
      const aspect = calculateStageAspect(1080, 0);
      expect(aspect).toBeCloseTo(9 / 16, 4);
    });

    it('should calculate accurate TikTok safe zones for 1080x1920 resolution', () => {
      const bounds = getSafeZoneBounds(STANDARD_STAGE_WIDTH, STANDARD_STAGE_HEIGHT);
      expect(bounds.top).toBe(120);
      expect(bounds.bottom).toBe(380);
      expect(bounds.right).toBe(140);
      expect(bounds.left).toBe(40);
      expect(bounds.usableWidth).toBe(900);
      expect(bounds.usableHeight).toBe(1420);
    });

    it('should scale safe zone boundaries proportionally on scaled resolutions', () => {
      // 540x960 (half resolution)
      const bounds = getSafeZoneBounds(540, 960);
      expect(bounds.top).toBe(60);
      expect(bounds.bottom).toBe(190);
      expect(bounds.right).toBe(70);
      expect(bounds.left).toBe(20);
      expect(bounds.usableWidth).toBe(450);
      expect(bounds.usableHeight).toBe(710);
    });

    it('should return recommended 38 degree FOV for 9:16 framing', () => {
      const verticalFov = getRecommendedCameraFov(9 / 16);
      expect(verticalFov).toBe(38);

      const narrowFov = getRecommendedCameraFov(9 / 18);
      expect(narrowFov).toBe(38);
    });

    it('should widen FOV dynamically for desktop / landscape aspect ratios', () => {
      const wideFov = getRecommendedCameraFov(16 / 9);
      expect(wideFov).toBeGreaterThan(38);
      expect(wideFov).toBeLessThanOrEqual(55);
    });
  });

  describe('Procedural Idle & Blink Engine (procedural-animation.ts)', () => {
    it('should generate smooth bounded harmonic breathing oscillations', () => {
      const sample1 = calculateBreathingRotation(0);
      const sample2 = calculateBreathingRotation(Math.PI / 4.4); // quarter cycle
      const sample3 = calculateBreathingRotation(Math.PI / 2.2); // half cycle

      expect(sample1).toBeCloseTo(0, 4);
      expect(Math.abs(sample2)).toBeLessThanOrEqual(0.026);
      expect(Math.abs(sample3)).toBeLessThanOrEqual(0.026);
    });

    it('should generate subtle bounded lateral spine sways', () => {
      const sway0 = calculateSpineSway(0);
      const sway1 = calculateSpineSway(1.5);

      expect(sway0).toBeCloseTo(0.015, 4);
      expect(Math.abs(sway1)).toBeLessThanOrEqual(0.015);
    });

    it('should manage natural eye blinking state and clamp weight between 0 and 1', () => {
      const blinker = new BlinkController({
        minInterval: 1.0,
        maxInterval: 1.0,
        blinkDuration: 0.2,
      });

      // Initially closed / idle (not blinking)
      expect(blinker.getWeight()).toBe(0);

      // Advance by 0.5s -> still below 1.0s interval
      blinker.update(0.5);
      expect(blinker.getWeight()).toBe(0);

      // Advance by 0.5s (timer hits 1.0s) -> triggers blink cycle
      blinker.update(0.5);
      // Halfway into blink duration (0.1s out of 0.2s) -> peak sine wave
      blinker.update(0.1);
      expect(blinker.getWeight()).toBeGreaterThan(0.8);
      expect(blinker.getWeight()).toBeLessThanOrEqual(1.0);

      // Advance remaining 0.1s -> blink ends, resets to 0
      blinker.update(0.15);
      expect(blinker.getWeight()).toBe(0);
    });
  });

  describe('WebGL Resource Disposal (disposal.ts)', () => {
    it('should handle null or undefined input safely without throwing', () => {
      expect(() => disposeSceneResources(null)).not.toThrow();
      expect(() => disposeSceneResources(undefined)).not.toThrow();
    });

    it('should traverse hierarchy and call dispose on geometries, materials, and textures', () => {
      const root = new THREE.Group();

      const geometry = new THREE.BoxGeometry(1, 1, 1);
      const geometryDisposeSpy = vi.spyOn(geometry, 'dispose');

      const texture = new THREE.Texture();
      const textureDisposeSpy = vi.spyOn(texture, 'dispose');

      const material = new THREE.MeshStandardMaterial({
        map: texture,
      });
      const materialDisposeSpy = vi.spyOn(material, 'dispose');

      const mesh = new THREE.Mesh(geometry, material);
      root.add(mesh);

      disposeSceneResources(root);

      expect(geometryDisposeSpy).toHaveBeenCalledTimes(1);
      expect(materialDisposeSpy).toHaveBeenCalledTimes(1);
      expect(textureDisposeSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispose multi-material arrays on meshes', () => {
      const root = new THREE.Group();

      const geom = new THREE.BufferGeometry();
      const geomSpy = vi.spyOn(geom, 'dispose');

      const mat1 = new THREE.MeshBasicMaterial();
      const mat2 = new THREE.MeshBasicMaterial();
      const mat1Spy = vi.spyOn(mat1, 'dispose');
      const mat2Spy = vi.spyOn(mat2, 'dispose');

      const mesh = new THREE.Mesh(geom, [mat1, mat2]);
      root.add(mesh);

      disposeSceneResources(root);

      expect(geomSpy).toHaveBeenCalledTimes(1);
      expect(mat1Spy).toHaveBeenCalledTimes(1);
      expect(mat2Spy).toHaveBeenCalledTimes(1);
    });
  });
});

