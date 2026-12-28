import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

import { LAYOUT_SCALE, type PlacedBook } from "src/lib/warehouse-layout";
import { createCartonMesh, layoutCartons } from "./cartons";
import { createCoverManager } from "./covers";
import { addRacks } from "./racks";
import { addRoom } from "./room";
import {
  CLICK_MOVE_TOLERANCE_PX,
  COLORS,
  MAX_MATCH_COVERS,
  MAX_SELECTED_CELL_COVERS,
  PULSE_FRAME_MS,
} from "./scene-constants";
import type { Carton, SceneCell, SceneController, ViewMode } from "./scene-types";
import { disposeSceneGraph, easeInOutCubic } from "./scene-utils";
import { createSelectionMarker } from "./selection-marker";

type Tween = {
  elapsed: number;
  duration: number;
  fromPosition: THREE.Vector3;
  fromTarget: THREE.Vector3;
  toPosition: THREE.Vector3;
  toTarget: THREE.Vector3;
};

type CreateWarehouseSceneOptions = {
  stage: HTMLElement;
  canvas: HTMLCanvasElement;
  tip: HTMLElement;
  onSelect: (bookId: string) => void;
  onModeChange: (mode: ViewMode) => void;
};

/**
 * Ombor 3D sahnasi (React'dan tashqarida, bir marta yaratiladi).
 * WebGL ishlamasa null qaytaradi.
 */
export function createWarehouseScene({
  stage,
  canvas,
  tip,
  onSelect,
  onModeChange,
}: CreateWarehouseSceneOptions): SceneController | null {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  } catch {
    return null;
  }

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  // Sahna statik: soyalar faqat kitoblar o'zgarganda qayta hisoblanadi.
  renderer.shadowMap.autoUpdate = false;

  let needsRender = true;
  const invalidate = () => {
    needsRender = true;
  };

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 120);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.maxPolarAngle = Math.PI / 2 - 0.03;
  controls.minDistance = 2.5;
  controls.maxDistance = 30 * LAYOUT_SCALE;
  controls.screenSpacePanning = false;

  addRoom(scene);
  const sceneCells = addRacks(scene);
  scene.updateMatrixWorld(true);

  // --- Kitob qutilari ---
  const cartonGeometry = new THREE.BoxGeometry(1, 1, 1);
  const cartonMaterial = new THREE.MeshStandardMaterial({ roughness: 0.85 });
  let cartonMesh: THREE.InstancedMesh | null = null;
  let cartons: Carton[] = [];
  let cartonIndexById = new Map<string, number>();
  const getCarton = (bookId: string) => {
    const index = cartonIndexById.get(bookId);
    return index === undefined ? undefined : cartons[index];
  };

  const covers = createCoverManager(invalidate);
  const selection = createSelectionMarker(scene);
  const accent = new THREE.Color(COLORS.accent);
  const background = new THREE.Color(COLORS.background);
  const tempColor = new THREE.Color();

  const setBooks = (books: PlacedBook[]) => {
    covers.clear();
    if (cartonMesh) {
      scene.remove(cartonMesh);
      cartonMesh.dispose();
      cartonMesh = null;
    }

    cartons = layoutCartons(books, sceneCells);
    cartonIndexById = new Map(cartons.map((carton, index) => [carton.book.id, index]));
    if (cartons.length > 0) {
      cartonMesh = createCartonMesh(cartons, cartonGeometry, cartonMaterial);
      scene.add(cartonMesh);
    }
    renderer.shadowMap.needsUpdate = true;
    invalidate();
  };

  const paint = (activeId: string | null, ids: Set<string>, filterActive: boolean) => {
    if (!cartonMesh) return;
    const selectedCellCode = activeId ? getCarton(activeId)?.cell.code : undefined;
    const wantedCovers = new Set<string>();
    let matchCovers = 0;

    cartons.forEach((carton, index) => {
      const { book } = carton;
      const isSelected = book.id === activeId;
      const matches = filterActive && ids.has(book.id);
      const dimmed = !isSelected && (filterActive ? !matches : !!activeId);

      if (isSelected) tempColor.copy(accent);
      else if (dimmed) tempColor.copy(carton.baseColor).lerp(background, 0.78);
      else if (matches) tempColor.copy(carton.baseColor).lerp(accent, 0.3);
      else tempColor.copy(carton.baseColor);
      cartonMesh!.setColorAt(index, tempColor);

      if (!book.hasImage) return;
      if (carton.cell.code === selectedCellCode && wantedCovers.size < MAX_SELECTED_CELL_COVERS) {
        wantedCovers.add(book.id);
      } else if (matches && matchCovers < MAX_MATCH_COVERS) {
        wantedCovers.add(book.id);
        matchCovers += 1;
      }
    });
    if (cartonMesh.instanceColor) cartonMesh.instanceColor.needsUpdate = true;
    covers.sync(wantedCovers, getCarton);
    invalidate();
  };

  // --- Kamera ---
  let tween: Tween | null = null;
  let posed = false;
  const aspect = () => Math.max(0.3, canvas.clientWidth / Math.max(1, canvas.clientHeight));

  const flyTo = (position: THREE.Vector3, target: THREE.Vector3, duration: number) => {
    if (reduceMotion.matches || !posed || duration === 0) {
      camera.position.copy(position);
      controls.target.copy(target);
      controls.update();
      tween = null;
      invalidate();
      return;
    }
    tween = {
      elapsed: 0,
      duration,
      fromPosition: camera.position.clone(),
      fromTarget: controls.target.clone(),
      toPosition: position,
      toTarget: target,
    };
  };

  const overview = (duration = 1.1) => {
    const ratio = aspect();
    const base = 15.5 * LAYOUT_SCALE;
    const distance =
      ratio < 1.4 ? Math.min(29 * LAYOUT_SCALE, base * Math.pow(1.4 / ratio, 0.55)) : base;
    const target = new THREE.Vector3(0, 0.9, 0);
    const position = new THREE.Vector3(0.55, 0.5, 0.8).normalize().multiplyScalar(distance).add(target);
    flyTo(position, target, duration);
    onModeChange("3d");
  };

  const plan = (duration = 1.1) => {
    const tangent = Math.tan((20 * Math.PI) / 180);
    const distance = Math.min(
      29 * LAYOUT_SCALE,
      Math.max((6.2 * LAYOUT_SCALE) / tangent, (5.5 * LAYOUT_SCALE) / (tangent * aspect())),
    );
    flyTo(new THREE.Vector3(0, distance, 0.05), new THREE.Vector3(0, 0, 0), duration);
    onModeChange("plan");
  };

  const focusCell = (cell: SceneCell) => {
    const ratio = aspect();
    const target = cell.world.clone();
    const position = target.clone().addScaledVector(cell.front, ratio < 1 ? 4.4 : 3.2);
    position.y = Math.max(target.y + 1.4, 2.2) + (ratio < 1 ? 0.8 : 0);
    flyTo(position, target, 1.2);
    onModeChange("3d");
  };

  const highlight = (activeId: string | null, fly: boolean) => {
    const carton = activeId ? getCarton(activeId) : undefined;
    if (!carton) selection.hide();
    else {
      selection.show(carton.cell);
      if (fly) focusCell(carton.cell);
    }
    invalidate();
  };

  const handleControlsStart = () => {
    tween = null;
    onModeChange("3d");
  };
  controls.addEventListener("start", handleControlsStart);
  controls.addEventListener("change", invalidate);

  const resize = () => {
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    if (!posed) {
      posed = true;
      overview(0);
    }
    invalidate();
  };
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(stage);

  // Sahna ekrandan tashqarida bo'lsa (masalan, mobil'da pastga aylantirilgan)
  // kadrlar chizilmaydi.
  let isVisible = true;
  const visibilityObserver = new IntersectionObserver(([entry]) => {
    isVisible = entry?.isIntersecting ?? true;
    if (isVisible) invalidate();
  });
  visibilityObserver.observe(stage);

  // --- Sichqoncha: hover tooltip va bosib tanlash ---
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let pointerDown: { x: number; y: number } | null = null;
  /** Hover raycast'i har pointermove'da emas, kadrda bir marta qilinadi. */
  let pendingHover: PointerEvent | null = null;

  const pick = (event: PointerEvent) => {
    if (!cartonMesh) return null;
    const bounds = canvas.getBoundingClientRect();
    pointer.x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
    pointer.y = -((event.clientY - bounds.top) / bounds.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObject(cartonMesh, false)[0];
    return hit?.instanceId !== undefined ? (cartons[hit.instanceId]?.book ?? null) : null;
  };

  const updateHover = (event: PointerEvent) => {
    const book = pick(event);
    if (!book) {
      tip.hidden = true;
      canvas.style.cursor = "";
      return;
    }
    const bounds = stage.getBoundingClientRect();
    tip.textContent = `${book.name} · ${book.quantity} dona · ${book.cell.code}`;
    tip.style.left = `${event.clientX - bounds.left}px`;
    tip.style.top = `${event.clientY - bounds.top}px`;
    tip.hidden = false;
    canvas.style.cursor = "pointer";
  };

  const handlePointerMove = (event: PointerEvent) => {
    if (event.buttons) {
      // Aylantirish paytida tooltip va raycast kerak emas.
      pendingHover = null;
      tip.hidden = true;
      return;
    }
    pendingHover = event;
  };
  const handlePointerLeave = () => {
    pendingHover = null;
    tip.hidden = true;
  };
  const handlePointerDown = (event: PointerEvent) => {
    pointerDown = { x: event.clientX, y: event.clientY };
  };
  const handlePointerUp = (event: PointerEvent) => {
    if (!pointerDown) return;
    const moved = Math.hypot(event.clientX - pointerDown.x, event.clientY - pointerDown.y);
    pointerDown = null;
    if (moved > CLICK_MOVE_TOLERANCE_PX) return;
    const book = pick(event);
    if (book) onSelect(book.id);
  };
  canvas.addEventListener("pointermove", handlePointerMove);
  canvas.addEventListener("pointerleave", handlePointerLeave);
  canvas.addEventListener("pointerdown", handlePointerDown);
  canvas.addEventListener("pointerup", handlePointerUp);
  resize();

  // --- Kadr sikli: faqat o'zgarish bo'lganda chiziladi ---
  let lastFrameTime = performance.now();
  let lastPulseTime = 0;
  let elapsedTime = 0;
  let animationFrame = 0;

  const frame = (now: number) => {
    animationFrame = requestAnimationFrame(frame);
    const delta = Math.min((now - lastFrameTime) / 1000, 0.05);
    lastFrameTime = now;
    if (!isVisible) return;
    elapsedTime += delta;

    if (pendingHover) {
      updateHover(pendingHover);
      pendingHover = null;
    }

    if (tween) {
      tween.elapsed += delta;
      const progress = Math.min(1, tween.elapsed / tween.duration);
      const eased = easeInOutCubic(progress);
      camera.position.lerpVectors(tween.fromPosition, tween.toPosition, eased);
      controls.target.lerpVectors(tween.fromTarget, tween.toTarget, eased);
      if (progress >= 1) tween = null;
      needsRender = true;
    }
    // Damping harakati davom etsa "change" hodisasi orqali invalidate bo'ladi.
    controls.update();

    if (selection.active && !reduceMotion.matches && now - lastPulseTime >= PULSE_FRAME_MS) {
      lastPulseTime = now;
      selection.animate(elapsedTime);
      needsRender = true;
    }

    if (!needsRender) return;
    needsRender = false;
    renderer.render(scene, camera);
  };
  animationFrame = requestAnimationFrame(frame);

  return {
    setBooks,
    paint,
    highlight,
    overview: () => overview(),
    plan: () => plan(),
    dispose() {
      cancelAnimationFrame(animationFrame);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      canvas.removeEventListener("pointermove", handlePointerMove);
      canvas.removeEventListener("pointerleave", handlePointerLeave);
      canvas.removeEventListener("pointerdown", handlePointerDown);
      canvas.removeEventListener("pointerup", handlePointerUp);
      controls.removeEventListener("start", handleControlsStart);
      controls.removeEventListener("change", invalidate);
      controls.dispose();
      covers.dispose();
      selection.hide();
      cartonMesh?.dispose();
      disposeSceneGraph(scene);
      cartonGeometry.dispose();
      cartonMaterial.dispose();
      renderer.dispose();
    },
  };
}
