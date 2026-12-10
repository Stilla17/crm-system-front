import * as THREE from "three";

import { DEPTH, ROOM_H, STEP } from "src/lib/warehouse-layout";
import { COLORS } from "./scene-constants";
import type { SceneCell } from "./scene-types";
import { createLabel, disposeSprite } from "./scene-utils";

/** Tanlangan katakcha belgilari: ramka, yerdagi halqa, ustun va kod yorlig'i. */
export function createSelectionMarker(scene: THREE.Scene) {
  const accent = new THREE.Color(COLORS.accent);
  const accentHex = `#${accent.getHexString()}`;

  const unitBox = new THREE.BoxGeometry(1, 1, 1);
  const frame = new THREE.Group();
  const fill = new THREE.Mesh(
    unitBox,
    new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.14, depthWrite: false }),
  );
  const edges = new THREE.LineSegments(
    new THREE.EdgesGeometry(unitBox),
    new THREE.LineBasicMaterial({ color: accent }),
  );
  frame.add(fill, edges);

  const beacon = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.035, ROOM_H, 12),
    new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.5, depthWrite: false }),
  );
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.3, 0.4, 48),
    new THREE.MeshBasicMaterial({
      color: accent,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    }),
  );
  ring.rotation.x = -Math.PI / 2;

  const parts = [frame, beacon, ring];
  parts.forEach((part) => {
    part.visible = false;
    scene.add(part);
  });

  let tag: THREE.Sprite | null = null;
  let active = false;

  const removeTag = () => {
    if (tag) disposeSprite(tag);
    tag = null;
  };

  return {
    /** Belgi ko'rinib turibdimi (puls animatsiyasi uchun). */
    get active() {
      return active;
    },

    show(cell: SceneCell) {
      active = true;
      parts.forEach((part) => (part.visible = true));
      frame.position.copy(cell.world);
      frame.quaternion.copy(cell.group.quaternion);
      frame.scale.set(cell.sectionWidth * 0.94, STEP - 0.03, DEPTH * 0.96);

      const frontX = cell.world.x + cell.front.x * (DEPTH / 2 + 0.55);
      const frontZ = cell.world.z + cell.front.z * (DEPTH / 2 + 0.55);
      beacon.position.set(frontX, ROOM_H / 2, frontZ);
      ring.position.set(frontX, 0.015, frontZ);

      removeTag();
      tag = createLabel(cell.code, accentHex, "#ffffff", 0.46);
      tag.position.set(
        cell.world.x + cell.front.x * 0.3,
        cell.world.y + 0.6,
        cell.world.z + cell.front.z * 0.3,
      );
      scene.add(tag);
    },

    hide() {
      active = false;
      parts.forEach((part) => (part.visible = false));
      removeTag();
    },

    /** Yumshoq "nafas olish" effekti; elapsed — soniyalarda. */
    animate(elapsed: number) {
      fill.material.opacity = 0.16 + 0.08 * Math.sin(elapsed * 3.2);
      const scale = 1 + 0.12 * (0.5 + 0.5 * Math.sin(elapsed * 2.4));
      ring.scale.set(scale, scale, 1);
    },
  };
}
