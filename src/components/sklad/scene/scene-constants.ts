/** CRM ochiq mavzusiga mos ranglar. */
export const COLORS = {
  background: 0xe9ecef,
  floor: 0xdde1e6,
  grid: 0xc9ced5,
  muted: 0x68717e,
  accent: 0xef5a29,
  post: 0x2f3a48,
  beam: 0xef5a29,
  deck: 0xc3c9d1,
  rackLabel: "#2f3a48",
  dimensionLabel: "rgba(23,26,31,0.88)",
};

export const CARTON_TONES = [0xc8a06a, 0xbf9660, 0xd2ad78, 0xb98d58, 0xc49a64];

/** Muqovalar faqat diqqatdagi kitoblar uchun yuklanadi. */
export const MAX_SELECTED_CELL_COVERS = 40;
export const MAX_MATCH_COVERS = 60;
export const COVER_LOAD_CONCURRENCY = 4;
/** Xotirada (GPU) saqlanadigan muqova teksturalari soni; eskilari bo'shatiladi. */
export const MAX_CACHED_COVERS = 150;

/** Tanlov "pulsi" ~30 kadr/s da chiziladi: ko'zga bir xil, GPU ikki baravar kam ishlaydi. */
export const PULSE_FRAME_MS = 33;
/** Shuncha pikseldan ko'p surilsa — bosish emas, aylantirish. */
export const CLICK_MOVE_TOLERANCE_PX = 6;
