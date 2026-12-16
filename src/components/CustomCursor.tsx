"use client";

import { useEffect, useRef } from "react";

/*
 * カーソル「糸とビーズ」（root layout に 1 つだけ置く）
 *
 * - 芯の珠はマウスにほぼ遅れずに付いていき、細い輪は少し遅れて追う（動くと形がずれ、止まると重なる）。
 * - 6 個のビーズが芯の珠を順に追い、その間を細い糸がつなぐ。止まって重なると消え、芯と輪だけが残る。
 * - 商品カード（data-cursor="view"）の上では輪が「view」の円になり、ビーズは輪の周りに並んでゆっくり回る。
 * - data-cursor="magnet" の付いたボタンは、マウスのほうへ少しだけ寄る。
 * - クリックすると、その場所に小さなきらめき（✦）が出て消える。
 *
 * 出すのは「ホバーできる細かいポインター」かつ「動きを減らす設定でない」ときだけ。
 * マウスが動いたら <html> に data-cursor="on" を付け、ふつうのカーソルを隠す（globals.css の「カーソル」）。
 * JS が動かない・スマートフォン・動きを減らす設定では何も変わらない。タッチやペンの操作が来たら隠す。
 * 位置は requestAnimationFrame で transform を更新し、全部が止まったら rAF も止める。
 */

/** ビーズの数（globals.css の [data-cursor-bead] と合わせる） */
const BEAD_COUNT = 6;
/** 同時に出せるきらめきの数 */
const SPARKLE_COUNT = 4;

/** 追いかける速さ（1 フレームで残りの距離の何割を詰めるか。60fps を基準にし、ほかの fps でも同じ速さにする） */
const FOLLOW = {
  /** 芯の珠 → マウス */
  dot: 0.5,
  /** 輪 → マウス */
  ring: 0.18,
  /** ビーズ → 1 つ前（1 個目は芯の珠） */
  bead: 0.35,
  /** 商品カードの上で、ビーズ → 輪の周りの位置（集まるところを少しゆっくり見せる） */
  orbit: 0.14,
} as const;
const FRAME_MS = 1000 / 60;

/** 商品カードの上でビーズが並ぶ円の半径（px）と、1 周の時間（ms） */
const ORBIT_RADIUS = 32;
const ORBIT_PERIOD = 12000;

/** ビーズが芯の珠からこの距離（px）を超えると見え始め、さらに FADE_RANGE 離れると不透明になる */
const BEAD_FADE_START = 2;
const BEAD_FADE_RANGE = 16;
/** 糸: ビーズの広がり（芯の珠からいちばん遠いビーズまでの距離、px）に応じて濃くする */
const THREAD_FADE_START = 4;
const THREAD_FADE_RANGE = 36;

/** これより近ければ「止まって重なった」とみなす（px） */
const SETTLE_DISTANCE = 0.05;

/** マグネット: ボタンの中心からのずれに掛ける係数と、動かす上限（px） */
const MAGNET = { x: 0.18, y: 0.3, max: 6 } as const;

/** 特別なカーソルを出す条件 */
const ENABLE_QUERY =
  "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

/** 文字入力（ここではふつうの I の字のカーソルに戻す。globals.css と合わせる） */
const TEXT_ENTRY =
  'textarea, input:not([type="button"], [type="submit"], [type="reset"], [type="checkbox"], [type="radio"], [type="range"], [type="color"], [type="file"], [type="image"])';
/** 押せる要素（輪が広がる） */
const INTERACTIVE =
  'a[href], button, summary, label, select, input, [role="button"]';

type CursorState = "default" | "link" | "view" | "muted" | "text";
type Point = { x: number; y: number };

/** マウスの下の要素から、カーソルの状態を決める */
function stateOf(target: Element | null): CursorState {
  if (!target) return "default";
  if (target.closest(TEXT_ENTRY)) return "text";
  const interactive = target.closest(INTERACTIVE);
  if (
    target.closest('[aria-disabled="true"]') ||
    interactive?.matches(":disabled")
  ) {
    return "muted";
  }
  if (target.closest('[data-cursor="view"]')) return "view";
  if (interactive) return "link";
  return "default";
}

/** 押せない状態か（マグネットを止める） */
function isDisabled(element: Element) {
  return element.matches(':disabled, [aria-disabled="true"]');
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

/** 点を順になめらかに通る曲線（Catmull-Rom を 3 次ベジェに直す） */
function smoothPath(points: Point[]) {
  const f = (n: number) => n.toFixed(1);
  let d = `M${f(points[0].x)} ${f(points[0].y)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(i - 1, 0)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(i + 2, points.length - 1)];
    d +=
      `C${f(p1.x + (p2.x - p0.x) / 6)} ${f(p1.y + (p2.y - p0.y) / 6)} ` +
      `${f(p2.x - (p3.x - p1.x) / 6)} ${f(p2.y - (p3.y - p1.y) / 6)} ` +
      `${f(p2.x)} ${f(p2.y)}`;
  }
  return d;
}

/**
 * カーソルを動かし始める（片付ける関数を返す）
 * 状態はすべてこの中の変数で持ち、React の state は使わない（毎フレーム描き直さないため）。
 */
function startCursor(layer: HTMLElement): () => void {
  const root = document.documentElement;
  const dotEl = layer.querySelector<HTMLElement>('[data-cursor-part="dot"]');
  const ringEl = layer.querySelector<HTMLElement>('[data-cursor-part="ring"]');
  const threadEl = layer.querySelector<SVGPathElement>(
    '[data-cursor-part="thread"] path',
  );
  const beadEls = Array.from(
    layer.querySelectorAll<HTMLElement>('[data-cursor-part="bead"]'),
  );
  const sparkleEls = Array.from(
    layer.querySelectorAll<HTMLElement>('[data-cursor-part="sparkle"]'),
  );
  if (!dotEl || !ringEl || !threadEl || beadEls.length === 0) {
    return () => {};
  }

  const mouse: Point = { x: 0, y: 0 };
  const dot: Point = { x: 0, y: 0 };
  const ring: Point = { x: 0, y: 0 };
  const beads: Point[] = beadEls.map(() => ({ x: 0, y: 0 }));

  let state: CursorState = "default";
  /** <html> に data-cursor="on" を付けているか（マウスで操作中か） */
  let active = false;
  /** マウスが画面の中にあるか */
  let inside = false;
  /** マウスの下の要素（pointerover で受け取る） */
  let overTarget: Element | null = null;
  /** 吸い寄せているボタンと、いま付けているずれ */
  let magnet: HTMLElement | null = null;
  const magnetShift: Point = { x: 0, y: 0 };
  /** 商品カードの上でビーズが回る角度 */
  let angle = 0;
  let frame = 0;
  let lastTime = 0;
  let hitFrame = 0;
  let sparkleIndex = 0;

  // ---- 描く ----
  const place = (element: HTMLElement, point: Point) => {
    element.style.transform = `translate3d(${point.x.toFixed(2)}px, ${point.y.toFixed(2)}px, 0)`;
  };

  const render = () => {
    place(dotEl, dot);
    place(ringEl, ring);
    let spread = 0;
    beads.forEach((bead, index) => {
      const away = distance(bead, dot);
      spread = Math.max(spread, away);
      place(beadEls[index], bead);
      // 広がっているときだけ見せる（止まって重なったら消える）
      beadEls[index].style.opacity = clamp(
        (away - BEAD_FADE_START) / BEAD_FADE_RANGE,
        0,
        1,
      ).toFixed(3);
    });
    const threadOpacity = clamp(
      (spread - THREAD_FADE_START) / THREAD_FADE_RANGE,
      0,
      1,
    );
    threadEl.style.opacity = threadOpacity.toFixed(3);
    if (threadOpacity > 0) {
      threadEl.setAttribute("d", smoothPath([dot, ...beads]));
    } else {
      threadEl.removeAttribute("d");
    }
  };

  /** 全部をマウスの位置に重ねる（最初に出すとき・画面に戻ってきたとき。遠くから飛んでこないように） */
  const snap = () => {
    for (const point of [dot, ring, ...beads]) {
      point.x = mouse.x;
      point.y = mouse.y;
    }
    render();
  };

  // ---- 毎フレームの動き ----
  const tick = (now: number) => {
    frame = 0;
    const steps = lastTime === 0 ? 1 : clamp((now - lastTime) / FRAME_MS, 0, 4);
    lastTime = now;
    const ease = (k: number) => 1 - Math.pow(1 - k, steps);
    const follow = (point: Point, target: Point, k: number) => {
      point.x += (target.x - point.x) * ease(k);
      point.y += (target.y - point.y) * ease(k);
    };

    follow(dot, mouse, FOLLOW.dot);
    follow(ring, mouse, FOLLOW.ring);

    // 画面の外へ出たら回すのをやめ、ビーズを糸へ戻して止まる（見えないのに rAF を回し続けない）
    const orbiting = state === "view" && inside;
    if (orbiting) {
      angle = (angle + (steps * FRAME_MS * Math.PI * 2) / ORBIT_PERIOD) % (Math.PI * 2);
    }
    let moving =
      distance(dot, mouse) > SETTLE_DISTANCE ||
      distance(ring, mouse) > SETTLE_DISTANCE;
    beads.forEach((bead, index) => {
      // 商品カードの上: 輪の周りに等間隔に並ぶ / ふだん: 1 つ前（1 個目は芯の珠）を追う
      const target = orbiting
        ? {
            x: ring.x + ORBIT_RADIUS * Math.cos(angle + (index * Math.PI * 2) / beads.length),
            y: ring.y + ORBIT_RADIUS * Math.sin(angle + (index * Math.PI * 2) / beads.length),
          }
        : index === 0
          ? dot
          : beads[index - 1];
      follow(bead, target, orbiting ? FOLLOW.orbit : FOLLOW.bead);
      if (distance(bead, target) > SETTLE_DISTANCE) moving = true;
    });

    if (moving || orbiting) {
      render();
      frame = requestAnimationFrame(tick);
    } else {
      // 止まって重なった: ぴったり重ねて描き、rAF を止める（マウスが動いたら再開）
      snap();
      lastTime = 0;
    }
  };

  const wake = () => {
    if (frame === 0) frame = requestAnimationFrame(tick);
  };

  // ---- 状態 ----
  const applyState = (next: CursorState) => {
    if (next === state) return;
    state = next;
    if (next === "default") delete layer.dataset.state;
    else layer.dataset.state = next;
    // ビーズを輪の周りへ集める・糸へ戻す
    wake();
  };

  const releaseMagnet = () => {
    if (magnet) magnet.style.translate = "";
    magnet = null;
    magnetShift.x = 0;
    magnetShift.y = 0;
  };

  /** 吸い寄せ: 中心からのずれ × 係数（上限あり）。戻りはボタンの transition（300ms）に任せる */
  const updateMagnet = () => {
    if (!magnet) return;
    if (!magnet.isConnected || isDisabled(magnet)) {
      releaseMagnet();
      return;
    }
    const rect = magnet.getBoundingClientRect();
    // getBoundingClientRect は付けたずれを含むので、差し引いて元の中心を出す
    const centerX = rect.left + rect.width / 2 - magnetShift.x;
    const centerY = rect.top + rect.height / 2 - magnetShift.y;
    magnetShift.x = clamp((mouse.x - centerX) * MAGNET.x, -MAGNET.max, MAGNET.max);
    magnetShift.y = clamp((mouse.y - centerY) * MAGNET.y, -MAGNET.max, MAGNET.max);
    magnet.style.translate = `${magnetShift.x.toFixed(2)}px ${magnetShift.y.toFixed(2)}px`;
  };

  /** マウスの下の要素から、状態と吸い寄せるボタンを決め直す */
  const refresh = () => {
    applyState(stateOf(overTarget));
    const next = overTarget?.closest<HTMLElement>('[data-cursor="magnet"]') ?? null;
    if (next !== magnet) {
      releaseMagnet();
      magnet = next;
    }
    updateMagnet();
  };

  /** スクロールやクリックのあと、マウスの下の要素が変わっていないか次のフレームで調べ直す */
  const scheduleHitTest = () => {
    if (!inside || hitFrame !== 0) return;
    hitFrame = requestAnimationFrame(() => {
      hitFrame = 0;
      if (!inside) return;
      overTarget = document.elementFromPoint(mouse.x, mouse.y);
      refresh();
    });
  };

  // ---- 出し入れ ----
  /** マウスが画面に入った（最初の移動を含む）: その位置に全部を重ねてから出す */
  const enter = () => {
    if (!active) {
      active = true;
      root.dataset.cursor = "on";
    }
    inside = true;
    snap();
    layer.dataset.visible = "";
  };

  /** マウスが画面の外へ出た: フェードアウト */
  const leave = () => {
    inside = false;
    delete layer.dataset.visible;
    delete layer.dataset.pressed;
    releaseMagnet();
  };

  /** タッチやペンの操作が来た: 特別なカーソルをやめ、次にマウスが動くまでふつうに戻す */
  const suspend = () => {
    if (!active) return;
    leave();
    active = false;
    delete root.dataset.cursor;
    cancelAnimationFrame(frame);
    frame = 0;
    lastTime = 0;
  };

  // ---- きらめき ----
  const sparkle = (x: number, y: number) => {
    const element = sparkleEls[sparkleIndex];
    if (!element) return;
    sparkleIndex = (sparkleIndex + 1) % sparkleEls.length;
    place(element, { x, y });
    if (element.dataset.active === undefined) {
      element.dataset.active = "";
      return;
    }
    // 使い回すときは、光る動きを最初から再生し直す
    element.querySelector("svg")?.getAnimations().forEach((animation) => {
      animation.currentTime = 0;
      animation.play();
    });
  };

  // ---- イベント（document にまとめて付け、要素ごとには付けない） ----
  const onPointerMove = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") {
      suspend();
      return;
    }
    mouse.x = event.clientX;
    mouse.y = event.clientY;
    // スクロールバーの上はふつうのカーソルになるので、画面の外と同じ扱いにする
    if (mouse.x >= root.clientWidth || mouse.y >= root.clientHeight) {
      if (inside) leave();
      return;
    }
    if (!active || !inside) {
      if (event.target instanceof Element) overTarget = event.target;
      enter();
    }
    // ボタンが押せなくなった・押せるようになった、などの変化も拾う
    refresh();
    wake();
  };

  const onPointerOver = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    overTarget = event.target instanceof Element ? event.target : null;
    if (active) refresh();
  };

  const onPointerOut = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    // 行き先がない = 画面（ウィンドウ）の外へ出た
    if (event.relatedTarget === null && active) leave();
  };

  const onPointerDown = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") {
      suspend();
      return;
    }
    if (!active || !inside || event.button !== 0) return;
    layer.dataset.pressed = "";
    if (state !== "text") sparkle(event.clientX, event.clientY);
  };

  const onPointerUp = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    delete layer.dataset.pressed;
    // クリックでボタンが押せなくなったり、ページが変わったりするので調べ直す
    scheduleHitTest();
  };

  const onRelease = () => {
    delete layer.dataset.pressed;
  };

  const onScroll = () => {
    scheduleHitTest();
  };

  document.addEventListener("pointermove", onPointerMove, { passive: true });
  document.addEventListener("pointerover", onPointerOver, { passive: true });
  document.addEventListener("pointerout", onPointerOut, { passive: true });
  document.addEventListener("pointerdown", onPointerDown, { passive: true });
  document.addEventListener("pointerup", onPointerUp, { passive: true });
  document.addEventListener("pointercancel", onRelease, { passive: true });
  window.addEventListener("blur", onRelease);
  window.addEventListener("scroll", onScroll, { passive: true });

  return () => {
    document.removeEventListener("pointermove", onPointerMove);
    document.removeEventListener("pointerover", onPointerOver);
    document.removeEventListener("pointerout", onPointerOut);
    document.removeEventListener("pointerdown", onPointerDown);
    document.removeEventListener("pointerup", onPointerUp);
    document.removeEventListener("pointercancel", onRelease);
    window.removeEventListener("blur", onRelease);
    window.removeEventListener("scroll", onScroll);
    cancelAnimationFrame(frame);
    cancelAnimationFrame(hitFrame);
    releaseMagnet();
    delete root.dataset.cursor;
    delete layer.dataset.visible;
    delete layer.dataset.pressed;
    delete layer.dataset.state;
  };
}

/** タップのきらめきを出す条件（動きを減らす設定でないこと。端末の種類は問わない） */
const TAP_QUERY = "(prefers-reduced-motion: no-preference)";
/** 指がこれ以上（px）動いたらタップではなくスクロールとみなし、きらめきを出さない */
const TAP_SLOP = 10;

/**
 * タップのきらめき（スマートフォンなど、指やペンの操作用）
 * 軽くタップした位置に ✦ を出す。スクロール（途中で pointercancel になる・指が動く）や、
 * 文字入力の欄のタップでは出さない。マウスはカーソルのきらめきに任せる。
 */
function startTapSparkle(layer: HTMLElement): () => void {
  const sparkleEls = Array.from(
    layer.querySelectorAll<HTMLElement>('[data-cursor-part="sparkle"]'),
  );
  let sparkleIndex = 0;
  let start: { id: number; x: number; y: number } | null = null;

  const onPointerDown = (event: PointerEvent) => {
    if (event.pointerType === "mouse" || !event.isPrimary) return;
    const target = event.target instanceof Element ? event.target : null;
    if (target?.closest("input, textarea, select, [contenteditable]")) return;
    start = { id: event.pointerId, x: event.clientX, y: event.clientY };
  };

  const onPointerUp = (event: PointerEvent) => {
    if (!start || event.pointerId !== start.id) return;
    const moved = Math.hypot(event.clientX - start.x, event.clientY - start.y);
    start = null;
    if (moved > TAP_SLOP) return;
    const element = sparkleEls[sparkleIndex];
    if (!element) return;
    sparkleIndex = (sparkleIndex + 1) % sparkleEls.length;
    element.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
    // 使い回すときは、印を付け直して光る動きを最初から再生する
    delete element.dataset.active;
    void element.offsetWidth;
    element.dataset.active = "";
  };

  const onPointerCancel = () => {
    start = null;
  };

  document.addEventListener("pointerdown", onPointerDown, { passive: true });
  document.addEventListener("pointerup", onPointerUp, { passive: true });
  document.addEventListener("pointercancel", onPointerCancel, { passive: true });

  return () => {
    document.removeEventListener("pointerdown", onPointerDown);
    document.removeEventListener("pointerup", onPointerUp);
    document.removeEventListener("pointercancel", onPointerCancel);
    sparkleEls.forEach((element) => delete element.dataset.active);
  };
}

/** タップのきらめきの描画（動きは startTapSparkle） */
function TapSparkle() {
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = layerRef.current;
    if (!layer) return;
    const query = window.matchMedia(TAP_QUERY);
    let stop: (() => void) | null = null;

    const sync = () => {
      if (query.matches && stop === null) {
        stop = startTapSparkle(layer);
      } else if (!query.matches && stop !== null) {
        stop();
        stop = null;
      }
    };
    sync();
    query.addEventListener("change", sync);

    return () => {
      query.removeEventListener("change", sync);
      stop?.();
    };
  }, []);

  return (
    <div
      ref={layerRef}
      data-tap-layer=""
      aria-hidden="true"
      // ページ移動（View Transition）の間も止めずに上に出す（globals.css の site-tap）
      style={{ viewTransitionName: "site-tap" }}
    >
      {Array.from({ length: SPARKLE_COUNT }, (_, index) => (
        <div key={index} data-cursor-part="sparkle">
          <svg viewBox="0 0 14 14" focusable="false">
            <path d="M7 0Q8 6 14 7Q8 8 7 14Q6 8 0 7Q6 6 7 0Z" />
          </svg>
        </div>
      ))}
    </div>
  );
}

/** カーソル「糸とビーズ」とタップのきらめき（layout に 1 つだけ置く） */
export function CustomCursor() {
  return (
    <>
      <BeadCursor />
      <TapSparkle />
    </>
  );
}

/** カーソル「糸とビーズ」の描画（動きは startCursor） */
function BeadCursor() {
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = layerRef.current;
    if (!layer) return;
    const query = window.matchMedia(ENABLE_QUERY);
    let stop: (() => void) | null = null;

    // 条件が変わったら（マウスをつないだ、動きを減らす設定にした など）付け外しする
    const sync = () => {
      if (query.matches && stop === null) {
        stop = startCursor(layer);
      } else if (!query.matches && stop !== null) {
        stop();
        stop = null;
      }
    };
    sync();
    query.addEventListener("change", sync);

    return () => {
      query.removeEventListener("change", sync);
      stop?.();
    };
  }, []);

  return (
    <div
      ref={layerRef}
      data-cursor-layer=""
      aria-hidden="true"
      // ページ移動（View Transition）の間も止めずに上に出す（globals.css の site-cursor）
      style={{ viewTransitionName: "site-cursor" }}
    >
      {/* 糸 */}
      <svg data-cursor-part="thread" focusable="false">
        <path />
      </svg>

      {/* ビーズ（1 個目が芯の珠のすぐ後ろ） */}
      {Array.from({ length: BEAD_COUNT }, (_, index) => (
        <div key={index} data-cursor-part="bead" data-cursor-bead={index + 1}>
          <span data-cursor-part="bead-body" />
        </div>
      ))}

      {/* 輪（線・塗り）と「view」の文字 */}
      <div data-cursor-part="ring">
        <div data-cursor-part="ring-body">
          <span data-cursor-part="fill-link" />
          <span data-cursor-part="fill-view" />
          <svg data-cursor-part="ring-line" viewBox="0 0 34 34" focusable="false">
            <circle data-cursor-line="solid" cx="17" cy="17" r="16.5" vectorEffect="non-scaling-stroke" />
            {/* 押せないボタンの上の点線（24 個の点に等分する） */}
            <circle
              data-cursor-line="dotted"
              cx="17"
              cy="17"
              r="16.5"
              pathLength={72}
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        </div>
        <span
          data-cursor-part="label"
          lang="en"
          className="font-script text-lg leading-none text-kinari"
        >
          view
        </span>
      </div>

      {/* 芯の珠 */}
      <div data-cursor-part="dot">
        <span data-cursor-part="dot-body" />
      </div>

      {/* クリックのきらめき（✦。順番に使い回す） */}
      {Array.from({ length: SPARKLE_COUNT }, (_, index) => (
        <div key={index} data-cursor-part="sparkle">
          <svg viewBox="0 0 14 14" focusable="false">
            <path d="M7 0Q8 6 14 7Q8 8 7 14Q6 8 0 7Q6 6 7 0Z" />
          </svg>
        </div>
      ))}
    </div>
  );
}
