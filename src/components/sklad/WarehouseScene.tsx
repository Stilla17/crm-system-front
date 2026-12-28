"use client";

import {
  type ReactNode,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from "react";

import type { PlacedBook } from "src/lib/warehouse-layout";
import { createWarehouseScene } from "./scene/create-warehouse-scene";
import type { SceneApi, ViewMode } from "./scene/scene-types";
import { ViewModeToggle } from "./scene/ViewModeToggle";

type WarehouseSceneProps = {
  books: PlacedBook[];
  selectedId: string | null;
  matchingIds: Set<string>;
  /** Qidiruv yoki guruh filtri yoqilganmi. */
  filterActive: boolean;
  /** Har oshganda kamera tanlangan kitobga uchadi. */
  focusRequest: number;
  onSelect: (bookId: string) => void;
  /** Sahnaning pastki chap burchagida suzib turadigan panel (tanlangan kitob). */
  overlay?: ReactNode;
};

/** three.js sahnasi uchun React o'rami: sahna bir marta yaratiladi. */
export function WarehouseScene({
  books,
  selectedId,
  matchingIds,
  filterActive,
  focusRequest,
  onSelect,
  overlay,
}: WarehouseSceneProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<SceneApi | null>(null);
  const [mode, setMode] = useState<ViewMode>("3d");
  const [webglFailed, setWebglFailed] = useState(false);
  // Sahna qayta yaratilmasdan doim eng so'nggi onSelect chaqiriladi.
  const handleSelect = useEffectEvent((bookId: string) => onSelect(bookId));

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const tip = tipRef.current;
    if (!stage || !canvas || !tip) return;

    const controller = createWarehouseScene({
      stage,
      canvas,
      tip,
      onSelect: handleSelect,
      onModeChange: setMode,
    });
    if (!controller) {
      // WebGL yo'qligi faqat shu yerda ma'lum bo'ladi.
      setWebglFailed(true);
      return;
    }

    apiRef.current = controller;
    return () => {
      controller.dispose();
      apiRef.current = null;
    };
  }, []);

  // Kitoblar ro'yxati faqat ma'lumot haqiqatan o'zgarganda yangi massiv bo'ladi
  // (React Query structural sharing), shuning uchun sahna bekorga qayta qurilmaydi.
  useEffect(() => {
    apiRef.current?.setBooks(books);
  }, [books]);

  useEffect(() => {
    apiRef.current?.paint(selectedId, matchingIds, filterActive);
    apiRef.current?.highlight(selectedId, false);
  }, [books, selectedId, matchingIds, filterActive]);

  const flyToSelected = useEffectEvent(() => {
    apiRef.current?.highlight(selectedId, true);
  });
  // Faqat yangi "yaqinlashish" so'rovida uchadi, tanlov o'zgarganda emas.
  useEffect(() => {
    if (focusRequest > 0) flyToSelected();
  }, [focusRequest]);

  const showView = (view: ViewMode) => {
    if (view === "plan") apiRef.current?.plan();
    else apiRef.current?.overview();
  };

  return (
    <div
      ref={stageRef}
      className="relative min-h-80 min-w-0 overflow-hidden rounded-[14px] border border-[#dfe2e7] bg-[#e9ecef]"
    >
      <canvas
        ref={canvasRef}
        aria-label="Omborning 3D ko‘rinishi"
        className="block size-full cursor-grab touch-none active:cursor-grabbing"
      />

      <ViewModeToggle mode={mode} onChange={showView} />

      {overlay ? (
        <div className="pointer-events-none absolute bottom-3 left-3 z-20">
          {overlay}
        </div>
      ) : (
        <p className="pointer-events-none absolute bottom-3 left-3 m-0 max-w-[calc(100%-24px)] rounded-lg border border-[#dfe2e7] bg-white/90 px-2.5 py-1.5 text-[12px] text-[#586273] max-md:hidden">
          Kitobni ro‘yxatdan tanlang yoki qutiga bosing · chap tugma: aylantirish
          · g‘ildirak: yaqinlashtirish · o‘ng tugma: siljitish
        </p>
      )}

      <div
        ref={tipRef}
        hidden
        className="pointer-events-none absolute z-10 translate-x-3 -translate-y-[120%] whitespace-nowrap rounded-[7px] bg-[#171a1f] px-2.5 py-1 text-[12px] text-white"
      />

      {webglFailed && (
        <div className="absolute inset-0 grid place-items-center p-6 text-center text-[14px] text-[#586273]">
          Bu brauzerda 3D ko‘rinish ishlamadi. Ro‘yxat va joylashuv kodlari ishlaydi.
        </div>
      )}
    </div>
  );
}
