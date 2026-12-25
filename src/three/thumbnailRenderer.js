import * as THREE from 'three';
import { buildModelByName } from './foodModels';

const thumbCache = {};
let sharedRenderer = null;

export function getFoodThumbnail(modelName) {
  if (thumbCache[modelName]) return thumbCache[modelName];
  if (typeof document === 'undefined') return '';

  if (!sharedRenderer) {
    sharedRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    sharedRenderer.setSize(220, 220);
    sharedRenderer.toneMapping = THREE.ACESFilmicToneMapping;
    sharedRenderer.toneMappingExposure = 1.18;
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 50);

  const hemi = new THREE.HemisphereLight('#FFF8EC', '#66311F', 1.4);
  scene.add(hemi);
  const key = new THREE.DirectionalLight('#FFF5E4', 2.2);
  key.position.set(3.5, 6, 4.5);
  scene.add(key);
  const rim = new THREE.DirectionalLight('#FFD9A8', 0.9);
  rim.position.set(-4, 2, -3);
  scene.add(rim);

  const model = buildModelByName(modelName, 1);
  scene.add(model);

  const box = new THREE.Box3().setFromObject(model);
  const center = new THREE.Vector3();
  const size = new THREE.Vector3();
  box.getCenter(center);
  box.getSize(size);
  model.position.sub(center);

  const maxDim = Math.max(size.x, size.y, size.z, 1);
  const dist = maxDim * 2.15;
  camera.position.set(dist * 0.35, dist * 0.42, dist * 0.95);
  camera.lookAt(0, 0, 0);

  sharedRenderer.render(scene, camera);
  const dataUrl = sharedRenderer.domElement.toDataURL('image/png');
  thumbCache[modelName] = dataUrl;
  return dataUrl;
}
