import * as THREE from "three";

/** ID bo'yicha barqaror 0..1 son: yangilanishda qutilar rangini almashtirmaydi. */
export function hashUnit(value: string) {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash = Math.imul(hash ^ value.charCodeAt(index), 16777619);
  }
  return (hash >>> 0) / 4294967296;
}

/** 0..1 -> 0..1, boshida va oxirida sekin (kamera uchishi uchun). */
export const easeInOutCubic = (progress: number) =>
  progress < 0.5 ? 4 * progress ** 3 : 1 - (-2 * progress + 2) ** 3 / 2;

/** Har doim kameraga qaragan matnli yorliq (canvas tekstura). */
export function createLabel(
  text: string,
  background: string,
  color: string,
  size: number,
) {
  const fontSize = 48;
  const paddingX = 26;
  const paddingY = 16;
  const font = `600 ${fontSize}px ui-sans-serif, system-ui, "Segoe UI", sans-serif`;
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas 2D konteksti yaratilmadi");

  context.font = font;
  canvas.width = Math.ceil(context.measureText(text).width) + paddingX * 2;
  canvas.height = fontSize + paddingY * 2;
  context.font = font;
  context.fillStyle = background;
  context.beginPath();
  context.roundRect(0, 0, canvas.width, canvas.height, canvas.height / 2);
  context.fill();
  context.fillStyle = color;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(text, canvas.width / 2, canvas.height / 2 + 2);

  const texture = new THREE.CanvasTexture(canvas);
  texture.generateMipmaps = false;
  texture.minFilter = THREE.LinearFilter;
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: texture, depthTest: false, transparent: true }),
  );
  sprite.scale.set((canvas.width / canvas.height) * size, size, 1);
  sprite.renderOrder = 10;
  return sprite;
}

export function disposeSprite(sprite: THREE.Sprite) {
  sprite.removeFromParent();
  sprite.material.map?.dispose();
  sprite.material.dispose();
}

/** Sahnadagi barcha geometriya, material va teksturalarni bo'shatadi. */
export function disposeSceneGraph(scene: THREE.Scene) {
  scene.traverse((object) => {
    if (object instanceof THREE.Mesh || object instanceof THREE.LineSegments) {
      object.geometry?.dispose();
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      materials.forEach((material) => material?.dispose());
    }
    if (object instanceof THREE.Sprite) {
      object.material.map?.dispose();
      object.material.dispose();
    }
  });
}
