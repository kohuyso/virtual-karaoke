'use client';

import { useState, useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { VRMLoaderPlugin, VRM, VRMUtils } from '@pixiv/three-vrm';
import { disposeSceneResources } from '../utils/disposal';

export interface VrmLoaderState {
  vrm: VRM | null;
  loading: boolean;
  error: string | null;
}

/**
 * Hook to load and manage a VRM avatar model.
 * Performs automatic normalization, spring-bone setup, and leak-free disposal.
 */
export function useVrmLoader(url?: string): VrmLoaderState {
  const [state, setState] = useState<VrmLoaderState>({
    vrm: null,
    loading: Boolean(url),
    error: null,
  });
  const currentVrmRef = useRef<VRM | null>(null);

  useEffect(() => {
    if (!url) {
      if (currentVrmRef.current) {
        disposeSceneResources(currentVrmRef.current.scene);
        currentVrmRef.current = null;
      }
      setState({ vrm: null, loading: false, error: null });
      return;
    }

    let isCancelled = false;
    setState((prev) => ({ ...prev, loading: true, error: null }));

    const loader = new GLTFLoader();
    loader.register((parser) => new VRMLoaderPlugin(parser));

    loader.load(
      url,
      (gltf) => {
        if (isCancelled) {
          const rawVrm = Reflect.get(gltf.userData, 'vrm');
          if (rawVrm instanceof VRM) {
            disposeSceneResources(rawVrm.scene);
          }
          return;
        }

        const rawVrm = Reflect.get(gltf.userData, 'vrm');
        if (!(rawVrm instanceof VRM)) {
          setState({
            vrm: null,
            loading: false,
            error: 'Loaded GLTF file is not a valid VRM model',
          });
          return;
        }
        const vrm = rawVrm;

        // VRM 1.0 / 0.0 rotation & scale normalization
        VRMUtils.removeUnnecessaryVertices(gltf.scene);
        VRMUtils.removeUnnecessaryJoints(gltf.scene);

        // Turn VRM to face forward towards the camera (180 deg around Y)
        VRMUtils.rotateVRM0(vrm);

        if (currentVrmRef.current) {
          disposeSceneResources(currentVrmRef.current.scene);
        }
        currentVrmRef.current = vrm;

        setState({
          vrm,
          loading: false,
          error: null,
        });
      },
      undefined,
      (err) => {
        if (isCancelled) return;
        const message = err instanceof Error ? err.message : 'Failed to load VRM model';
        setState({
          vrm: null,
          loading: false,
          error: message,
        });
      }
    );

    return () => {
      isCancelled = true;
      if (currentVrmRef.current) {
        disposeSceneResources(currentVrmRef.current.scene);
        currentVrmRef.current = null;
      }
    };
  }, [url]);

  return state;
}
