import { gsap } from "gsap";
import * as THREE from "three";

/**
 * Memeriksa apakah preferensi aksesibilitas pengguna meminta pengurangan efek gerak (reduced motion).
 * @returns boolean
 */
export function isReducedMotionPreferred(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Wrapper aman untuk menjalankan animasi GSAP.
 * Jika pengguna mengaktifkan prefers-reduced-motion, callback tidak akan dijalankan atau
 * akan langsung disetel ke state akhir tanpa transisi lambat.
 * 
 * @param animateCallback Callback tempat mendeklarasikan timeline/tween GSAP
 * @param fallbackCallback Callback alternatif jika reduced motion aktif (opsional)
 */
export function runSafeAnimation(
  animateCallback: () => void,
  fallbackCallback?: () => void
): void {
  if (isReducedMotionPreferred()) {
    if (fallbackCallback) {
      fallbackCallback();
    }
  } else {
    animateCallback();
  }
}

/**
 * Membersihkan (cleanup) instance GSAP Timeline atau ScrollTrigger untuk mencegah memory leak saat unmount.
 * 
 * @param instances Satu atau beberapa GSAP Timeline / Tween
 */
export function cleanupGsap(
  instances: gsap.core.Timeline | gsap.core.Tween | (gsap.core.Timeline | gsap.core.Tween)[]
): void {
  const targets = Array.isArray(instances) ? instances : [instances];
  
  targets.forEach((instance) => {
    if (instance) {
      // Matikan tween/timeline dan hapus dari memori global GSAP
      instance.kill();
    }
  });
}

/**
 * Membersihkan seluruh objek Three.js di dalam scene dan melepaskan konteks WebGL (renderer)
 * secara rekursif saat komponen unmount untuk menghindari kebocoran memori (memory leak).
 * 
 * @param scene Objek Scene Three.js
 * @param renderer Objek WebGLRenderer Three.js
 */
export function cleanupThreeScene(
  scene: THREE.Scene | null,
  renderer: THREE.WebGLRenderer | null
): void {
  if (!scene) return;

  // Lakukan traversal ke seluruh anak/node di dalam scene
  scene.traverse((object: any) => {
    if (!object) return;

    // 1. Dispose Geometry
    if (object.geometry) {
      object.geometry.dispose();
    }

    // 2. Dispose Material (bisa berupa object tunggal atau array material)
    if (object.material) {
      if (Array.isArray(object.material)) {
        (object.material as THREE.Material[]).forEach((mat: THREE.Material) => disposeMaterial(mat));
      } else {
        disposeMaterial(object.material as THREE.Material);
      }
    }
  });

  // 3. Hapus semua anak dari scene
  while (scene.children.length > 0) {
    scene.remove(scene.children[0]);
  }

  // 4. Bersihkan WebGL Renderer dan paksa pelepasan GPU context
  if (renderer) {
    renderer.dispose();
    const gl = renderer.getContext();
    if (gl) {
      const extension = gl.getExtension("WEBGL_lose_context");
      if (extension) {
        extension.loseContext();
      }
    }
  }
}

/**
 * Helper internal untuk melakukan dispose pada material beserta texture-texture di dalamnya.
 */
function disposeMaterial(material: THREE.Material): void {
  material.dispose();

  // Bersihkan map texture yang terikat untuk membebaskan VRAM GPU
  const keys = Object.keys(material);
  keys.forEach((key) => {
    const property = (material as any)[key];
    if (property && typeof property.dispose === "function" && property instanceof THREE.Texture) {
      property.dispose();
    }
  });
}
