import * as THREE from "three";

import {
  cells,
  DEPTH,
  LEVELS,
  racks,
  ROOM_D,
  ROOM_W,
  SHELF_H,
  STEP,
} from "src/lib/warehouse-layout";
import { COLORS } from "./scene-constants";
import type { SceneCell } from "./scene-types";
import { createLabel } from "./scene-utils";

type Vec3 = [number, number, number];

/**
 * Stilajlarni chizadi va katakchalarning 3D joylarini qaytaradi.
 *
 * Ustun, to'sin va polkalarning har biri alohida Mesh emas: har bir material
 * uchun bitta InstancedMesh (jami 3 draw call, ~200 o'rniga).
 */
export function addRacks(scene: THREE.Scene): Map<string, SceneCell> {
  const halfWidth = ROOM_W / 2;
  const halfDepth = ROOM_D / 2;
  const parts = {
    post: [] as THREE.Matrix4[],
    beam: [] as THREE.Matrix4[],
    deck: [] as THREE.Matrix4[],
  };
  const local = new THREE.Object3D();
  const rackGroups = new Map<string, THREE.Group>();

  for (const rack of racks) {
    const group = new THREE.Group();
    group.position.set(rack.x - halfWidth, 0, rack.z - halfDepth);
    group.rotation.y = rack.orientation === "V" ? -Math.PI / 2 : 0;
    scene.add(group);
    group.updateMatrixWorld(true);
    rackGroups.set(rack.code, group);

    const addBox = (list: THREE.Matrix4[], size: Vec3, position: Vec3) => {
      local.position.set(...position);
      local.scale.set(...size);
      local.updateMatrix();
      list.push(new THREE.Matrix4().multiplyMatrices(group.matrixWorld, local.matrix));
    };

    for (const boundary of rack.sectionBoundaries) {
      for (const side of [-1, 1]) {
        addBox(parts.post, [0.07, SHELF_H, 0.07], [boundary, SHELF_H / 2, side * (DEPTH / 2 - 0.035)]);
      }
    }
    for (let level = 0; level <= LEVELS; level += 1) {
      const y = level < LEVELS ? 0.12 + level * STEP : SHELF_H - 0.04;
      for (const side of [-1, 1]) {
        addBox(parts.beam, [rack.length, 0.08, 0.05], [0, y - 0.05, side * (DEPTH / 2 - 0.025)]);
      }
      if (level < LEVELS) {
        addBox(parts.deck, [rack.length, 0.025, DEPTH - 0.02], [0, y - 0.0125, 0]);
      }
    }

    const label = createLabel(rack.code, COLORS.rackLabel, "#ffffff", 0.42);
    label.position.set(group.position.x, SHELF_H + 0.4, group.position.z);
    scene.add(label);
  }

  const unitBox = new THREE.BoxGeometry(1, 1, 1);
  const materials = {
    post: new THREE.MeshStandardMaterial({ color: COLORS.post, roughness: 0.55, metalness: 0.2 }),
    beam: new THREE.MeshStandardMaterial({ color: COLORS.beam, roughness: 0.5, metalness: 0.15 }),
    deck: new THREE.MeshStandardMaterial({ color: COLORS.deck, roughness: 0.85 }),
  };
  for (const key of ["post", "beam", "deck"] as const) {
    const matrices = parts[key];
    const mesh = new THREE.InstancedMesh(unitBox, materials[key], matrices.length);
    matrices.forEach((matrix, index) => mesh.setMatrixAt(index, matrix));
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.computeBoundingSphere();
    scene.add(mesh);
  }

  const sceneCells = new Map<string, SceneCell>();
  for (const cell of cells) {
    const group = rackGroups.get(cell.rack.code);
    if (!group) continue;
    const front = new THREE.Vector3(0, 0, cell.rack.frontDirection).applyQuaternion(group.quaternion);
    sceneCells.set(cell.code, {
      ...cell,
      group,
      world: group.localToWorld(new THREE.Vector3(cell.localX, cell.deckY + 0.22, 0)),
      front: new THREE.Vector3(Math.round(front.x), 0, Math.round(front.z)),
    });
  }
  return sceneCells;
}
