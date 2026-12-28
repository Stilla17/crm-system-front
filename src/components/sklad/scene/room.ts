import * as THREE from "three";

import {
  LAYOUT_SCALE,
  ROOM_D,
  ROOM_D_LABEL,
  ROOM_H,
  ROOM_W,
  ROOM_W_LABEL,
} from "src/lib/warehouse-layout";
import { COLORS } from "./scene-constants";
import { createLabel } from "./scene-utils";

const lineSegments = (positions: number[], color: number) => {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  return new THREE.LineSegments(geometry, new THREE.LineBasicMaterial({ color }));
};

/** Yorug'lik, pol, 1 m li to'r, shaffof devorlar va o'lcham chiziqlari. */
export function addRoom(scene: THREE.Scene) {
  scene.background = new THREE.Color(COLORS.background);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a96a0, 0.85));
  const sun = new THREE.DirectionalLight(0xffffff, 0.75);
  sun.position.set(6 * LAYOUT_SCALE, 12 * LAYOUT_SCALE, 7 * LAYOUT_SCALE);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  // Soya kamerasi xonani to'liq qamrashi kerak.
  const shadowHalf = 8 * LAYOUT_SCALE;
  Object.assign(sun.shadow.camera, {
    left: -shadowHalf,
    right: shadowHalf,
    top: shadowHalf,
    bottom: -shadowHalf,
    near: 1,
    far: 30 * LAYOUT_SCALE,
  });
  sun.shadow.bias = -0.0005;
  scene.add(sun);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(ROOM_W, ROOM_D),
    new THREE.MeshStandardMaterial({ color: COLORS.floor, roughness: 0.95 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const halfWidth = ROOM_W / 2;
  const halfDepth = ROOM_D / 2;
  const gridPositions: number[] = [];
  for (let x = 1; x < ROOM_W; x += 1) {
    gridPositions.push(-halfWidth + x, 0.004, -halfDepth, -halfWidth + x, 0.004, halfDepth);
  }
  for (let z = 1; z < ROOM_D; z += 1) {
    gridPositions.push(-halfWidth, 0.004, -halfDepth + z, halfWidth, 0.004, -halfDepth + z);
  }
  scene.add(lineSegments(gridPositions, COLORS.grid));

  const roomGeometry = new THREE.BoxGeometry(ROOM_W, ROOM_H, ROOM_D);
  const walls = new THREE.Mesh(
    roomGeometry,
    new THREE.MeshBasicMaterial({
      color: 0x8896a2,
      side: THREE.BackSide,
      transparent: true,
      opacity: 0.06,
      depthWrite: false,
    }),
  );
  walls.position.y = ROOM_H / 2;
  const wallEdges = new THREE.LineSegments(
    new THREE.EdgesGeometry(roomGeometry),
    new THREE.LineBasicMaterial({ color: COLORS.muted }),
  );
  wallEdges.position.y = ROOM_H / 2;
  scene.add(walls, wallEdges);

  const offset = 0.45;
  const tick = 0.12;
  scene.add(
    lineSegments(
      [
        // Eni
        -halfWidth, 0.01, -halfDepth - offset, halfWidth, 0.01, -halfDepth - offset,
        -halfWidth, 0.01, -halfDepth - offset - tick, -halfWidth, 0.01, -halfDepth - offset + tick,
        halfWidth, 0.01, -halfDepth - offset - tick, halfWidth, 0.01, -halfDepth - offset + tick,
        // Bo'yi
        -halfWidth - offset, 0.01, -halfDepth, -halfWidth - offset, 0.01, halfDepth,
        -halfWidth - offset - tick, 0.01, -halfDepth, -halfWidth - offset + tick, 0.01, -halfDepth,
        -halfWidth - offset - tick, 0.01, halfDepth, -halfWidth - offset + tick, 0.01, halfDepth,
      ],
      COLORS.muted,
    ),
  );
  const widthLabel = createLabel(ROOM_W_LABEL, COLORS.dimensionLabel, "#ffffff", 0.42);
  widthLabel.position.set(0, 0.2, -halfDepth - offset - 0.35);
  const depthLabel = createLabel(ROOM_D_LABEL, COLORS.dimensionLabel, "#ffffff", 0.42);
  depthLabel.position.set(-halfWidth - offset - 0.55, 0.2, 0);
  scene.add(widthLabel, depthLabel);
}
