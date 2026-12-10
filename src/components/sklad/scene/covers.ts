import * as THREE from "three";

import { getWarehouseBookCoverUrl } from "src/service/warehouse.service";
import { COVER_LOAD_CONCURRENCY, MAX_CACHED_COVERS } from "./scene-constants";
import type { Carton } from "./scene-types";

type CoverMesh = THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;

/**
 * Qutilar old tomonidagi muqovalar: faqat kerakli kitoblar uchun, cheklangan
 * parallel yuklash va cheklangan (LRU) tekstura keshi bilan.
 */
export function createCoverManager(invalidate: () => void) {
  const textureLoader = new THREE.TextureLoader();
  /** Barcha muqovalar uchun bitta tekislik; o'lcham mesh.scale bilan beriladi. */
  const planeGeometry = new THREE.PlaneGeometry(1, 1);
  /** LRU: Map tartibi bo'yicha — oxirgi ishlatilgani oxirida. */
  const textures = new Map<string, Promise<THREE.Texture | null>>();
  const meshes = new Map<string, CoverMesh>();
  const queue: Array<() => void> = [];
  let activeLoads = 0;
  let alive = true;

  const pump = () => {
    while (activeLoads < COVER_LOAD_CONCURRENCY && queue.length > 0) {
      queue.shift()?.();
    }
  };

  const disposeTexture = (pending: Promise<THREE.Texture | null>) =>
    void pending.then((texture) => texture?.dispose());

  /** Ko'rinmayotgan eng eski teksturalar GPU xotirasidan bo'shatiladi. */
  const evict = () => {
    for (const [bookId, pending] of textures) {
      if (textures.size <= MAX_CACHED_COVERS) break;
      if (meshes.has(bookId)) continue;
      textures.delete(bookId);
      disposeTexture(pending);
    }
  };

  const getTexture = (bookId: string) => {
    const cached = textures.get(bookId);
    if (cached) {
      textures.delete(bookId);
      textures.set(bookId, cached);
      return cached;
    }

    const pending = new Promise<THREE.Texture | null>((resolve) => {
      queue.push(() => {
        // Navbat kelguncha kerak bo'lmay qolgan muqova yuklanmaydi (va
        // keshda "rasm yo'q" bo'lib qolmaydi).
        if (!alive || !meshes.has(bookId)) {
          if (textures.get(bookId) === pending) textures.delete(bookId);
          resolve(null);
          return;
        }
        activeLoads += 1;
        textureLoader
          .loadAsync(getWarehouseBookCoverUrl(bookId))
          .then((texture) => {
            texture.colorSpace = THREE.SRGBColorSpace;
            resolve(texture);
          })
          .catch(() => resolve(null))
          .finally(() => {
            activeLoads -= 1;
            pump();
          });
      });
    });
    textures.set(bookId, pending);
    pump();
    evict();
    return pending;
  };

  const remove = (bookId: string) => {
    const mesh = meshes.get(bookId);
    if (!mesh) return;
    mesh.removeFromParent();
    mesh.material.dispose();
    meshes.delete(bookId);
  };

  const show = (carton: Carton) => {
    const { book, cell } = carton;
    if (meshes.has(book.id)) return;
    // O'rin band qilinadi, rasm kelganda to'ldiriladi.
    const mesh: CoverMesh = new THREE.Mesh(
      planeGeometry,
      new THREE.MeshBasicMaterial({ visible: false }),
    );
    meshes.set(book.id, mesh);

    void getTexture(book.id).then((texture) => {
      if (!alive || meshes.get(book.id) !== mesh || !texture) return;
      const image = texture.image as { width?: number; height?: number };
      const maxWidth = carton.width * 0.88;
      const maxHeight = carton.height * 0.86;
      const aspect = (image.width ?? 1) / (image.height ?? 1);
      mesh.scale.set(
        Math.min(maxWidth, maxHeight * aspect),
        Math.min(maxHeight, maxWidth / aspect),
        1,
      );
      mesh.material.dispose();
      mesh.material = new THREE.MeshBasicMaterial({ map: texture });
      const direction = cell.rack.frontDirection;
      mesh.position.set(
        carton.localX,
        cell.deckY + carton.height / 2 + 0.003,
        carton.localZ + direction * (carton.depth / 2 + 0.002),
      );
      mesh.rotation.y = direction === 1 ? 0 : Math.PI;
      cell.group.add(mesh);
      invalidate();
    });
  };

  return {
    /** Faqat wantedIds dagi muqovalar ko'rinadi. */
    sync(wantedIds: Set<string>, getCarton: (bookId: string) => Carton | undefined) {
      for (const bookId of [...meshes.keys()]) {
        if (!wantedIds.has(bookId)) remove(bookId);
      }
      for (const bookId of wantedIds) {
        const carton = getCarton(bookId);
        if (carton) show(carton);
      }
    },
    clear() {
      [...meshes.keys()].forEach(remove);
    },
    dispose() {
      alive = false;
      [...meshes.keys()].forEach(remove);
      queue.splice(0).forEach((start) => start());
      textures.forEach(disposeTexture);
      textures.clear();
      planeGeometry.dispose();
    },
  };
}
