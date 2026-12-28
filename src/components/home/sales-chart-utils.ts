/** Bosh sahifa diagrammalaridagi bitta bo'lim (firma yoki filial). */
export type ChartRow = {
  id: string;
  name: string;
  plan: number;
  result: number;
  checkCount: number;
};

/** Diagramma maydonining balandligi (px). */
export const PLOT_HEIGHT = 240;
/** Bitta bo'lim uchun eng kichik kenglik: bundan torsa diagramma suriladi. */
export const MIN_SLOT_WIDTH = 64;

/** Natija: brend urg'u rangi. */
export const RESULT_COLOR = "#ef6025";
/** Reja (ustun): fon vazifasidagi och kulrang. */
export const PLAN_COLOR = "#cfd4dc";
/** Reja (chiziq): ingichka chiziq och kulrangda ko'rinmaydi, biroz to'qroq. */
export const PLAN_LINE_COLOR = "#9aa2ae";

export function getProgress(result: number, plan: number) {
  if (plan <= 0) return null;
  return Math.round((result / plan) * 100);
}

/** O'q uchun "chiroyli" qadam (1 / 2 / 5 × 10^n), taxminan 4 ta oraliq. */
export function getAxisTicks(maxValue: number) {
  if (maxValue <= 0) return [0, 1];

  const rawStep = maxValue / 4;
  const magnitude = 10 ** Math.floor(Math.log10(rawStep));
  const fraction = rawStep / magnitude;
  const step =
    (fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 5 ? 5 : 10) *
    magnitude;
  const tickCount = Math.ceil(maxValue / step);

  return Array.from({ length: tickCount + 1 }, (_, index) => index * step);
}

type Point = { x: number; y: number };

/**
 * Nuqtalar orqali silliq (monoton kubik) egri chiziq. Oddiy spline'dan farqli
 * ravishda qiymatlar orasida "ortiqcha to'lqin" (overshoot) hosil qilmaydi:
 * egri hech qachon qo'shni nuqtalardan yuqori yoki past chiqmaydi.
 */
export function getSmoothPath(points: Point[]) {
  if (points.length === 0) return "";
  if (points.length === 1) return `M${points[0].x},${points[0].y}`;

  const count = points.length;
  const deltas: number[] = [];
  const slopes: number[] = [];

  for (let index = 0; index < count - 1; index += 1) {
    const dx = points[index + 1].x - points[index].x;
    deltas.push(dx);
    slopes.push((points[index + 1].y - points[index].y) / dx);
  }

  const tangents: number[] = [slopes[0]];
  for (let index = 1; index < count - 1; index += 1) {
    const before = slopes[index - 1];
    const after = slopes[index];

    if (before * after <= 0) {
      tangents.push(0);
    } else {
      const weightBefore = 2 * deltas[index] + deltas[index - 1];
      const weightAfter = deltas[index] + 2 * deltas[index - 1];
      tangents.push(
        (weightBefore + weightAfter) /
          (weightBefore / before + weightAfter / after),
      );
    }
  }
  tangents.push(slopes[count - 2]);

  let path = `M${points[0].x},${points[0].y}`;
  for (let index = 0; index < count - 1; index += 1) {
    const start = points[index];
    const end = points[index + 1];
    const third = deltas[index] / 3;

    path += `C${start.x + third},${start.y + tangents[index] * third},${end.x - third},${end.y - tangents[index + 1] * third},${end.x},${end.y}`;
  }

  return path;
}
