import * as THREE from "three";

import { BOX_H, DEPTH, type PlacedBook } from "src/lib/warehouse-layout";
import { CARTON_TONES } from "./scene-constants";
import type { Carton, SceneCell } from "./scene-types";
import { hashUnit } from "./scene-utils";

/** Har bir quti uchun yangi Color yaratilmaydi: umumiy palitra. */
const CARTON_COLORS = CARTON_TONES.map((tone) => new THREE.Color(tone));

/**
 * Kitoblarni katakcha ichida to'r (ustun × qator) bo'yicha joylaydi.
 * Katakchasi sahnada yo'q kitoblar tashlab ketiladi.
 */
export function layoutCartons(
  books: PlacedBook[],
  sceneCells: Map<string, SceneCell>,
): Carton[] {
  const cartons: Carton[] = [];

  for (const book of books) {
    const cell = sceneCells.get(book.cell.code);
    if (!cell) continue;
    const { slotCount, slotIndex } = book;
    const columns =
      slotCount === 1
        ? 1
        : Math.min(slotCount, Math.ceil(Math.sqrt((slotCount * cell.sectionWidth) / DEPTH)));
    const rows = Math.ceil(slotCount / columns);
    const row = Math.floor(slotIndex / columns);
    const column = slotIndex % columns;
    const itemsInRow = Math.min(columns, slotCount - row * columns);
    const slotWidth = cell.sectionWidth / columns;
    const slotDepth = DEPTH / rows;
    const random = hashUnit(book.id);

    cartons.push({
      book,
      cell,
      localX: cell.localX - (itemsInRow * slotWidth) / 2 + (column + 0.5) * slotWidth,
      localZ: -DEPTH / 2 + (row + 0.5) * slotDepth,
      width: slotWidth * 0.82,
      depth: slotDepth * 0.78,
      height: BOX_H * (0.82 + 0.18 * random),
      baseColor: CARTON_COLORS[Math.floor(random * CARTON_COLORS.length)],
    });
  }

  return cartons;
}

/** Barcha qutilar bitta InstancedMesh'da (bitta draw call). */
export function createCartonMesh(
  cartons: Carton[],
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
) {
  const mesh = new THREE.InstancedMesh(geometry, material, cartons.length);
  mesh.castShadow = true;
  mesh.receiveShadow = true;

  const local = new THREE.Object3D();
  const matrix = new THREE.Matrix4();
  cartons.forEach((carton, index) => {
    local.position.set(carton.localX, carton.cell.deckY + carton.height / 2 + 0.003, carton.localZ);
    local.scale.set(carton.width, carton.height, carton.depth);
    local.updateMatrix();
    matrix.multiplyMatrices(carton.cell.group.matrixWorld, local.matrix);
    mesh.setMatrixAt(index, matrix);
    mesh.setColorAt(index, carton.baseColor);
  });
  mesh.computeBoundingSphere();
  return mesh;
}
