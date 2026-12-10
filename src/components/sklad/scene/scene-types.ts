import type * as THREE from "three";

import type { Cell, PlacedBook } from "src/lib/warehouse-layout";

export type ViewMode = "3d" | "plan";

/** Katakcha + uning 3D sahnadagi joyi. */
export type SceneCell = Cell & {
  /** Stilaj guruhi (muqovalar shunga bola sifatida qo'shiladi). */
  group: THREE.Group;
  /** Katakcha markazi (dunyo koordinatasi). */
  world: THREE.Vector3;
  /** Stilajning old tomoni yo'nalishi. */
  front: THREE.Vector3;
};

/** Bitta kitob qutisi — InstancedMesh ichidagi nusxa ma'lumoti. */
export type Carton = {
  book: PlacedBook;
  cell: SceneCell;
  localX: number;
  localZ: number;
  width: number;
  depth: number;
  height: number;
  /** Umumiy palitradagi rang (o'zgartirilmaydi). */
  baseColor: THREE.Color;
};

/** React komponenti sahnani shu API orqali boshqaradi. */
export type SceneApi = {
  setBooks: (books: PlacedBook[]) => void;
  paint: (selectedId: string | null, ids: Set<string>, filterActive: boolean) => void;
  highlight: (selectedId: string | null, fly: boolean) => void;
  overview: () => void;
  plan: () => void;
};

export type SceneController = SceneApi & { dispose: () => void };
