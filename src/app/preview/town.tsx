"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { ArrowDown, ArrowDownLeft, ArrowLeft, ArrowRight, ArrowUp, Check, Compass, Download, RotateCcw, X } from "lucide-react";
import { dayTimes, japanTownClock, places, seasons, type DayTime, type Place, type Season } from "./preview-data";
import { blocked, drawTown, drawTownBase, height, start, width, type Direction, type Walker } from "./town-art";
import { stampIcons } from "./town-content";
import { TownRoom } from "./town-rooms";

const storageKey = "urabe-town-stamps-v1";
const movements = {
  arrowup: "up", w: "up", arrowdown: "down", s: "down",
  arrowleft: "left", a: "left", arrowright: "right", d: "right",
} as const;
const offsets = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const pad = [
  { direction: "up", label: "上", icon: ArrowUp },
  { direction: "left", label: "左", icon: ArrowLeft },
  { direction: "down", label: "下", icon: ArrowDown },
  { direction: "right", label: "右", icon: ArrowRight },
] as const;

function move(avatar: Walker, direction: Direction, distance: number) {
  const [dx, dy] = offsets[direction];
  const x = avatar.x + dx * distance;
  const y = avatar.y + dy * distance;
  avatar.direction = direction;
  if (blocked(x, y)) return false;
  avatar.x = x;
  avatar.y = y;
  return true;
}

function readStamps(): string[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
    return Array.isArray(stored) ? places.filter((place) => stored.includes(place.id)).map((place) => place.id) : [];
  } catch {
    return [];
  }
}

function drawCertificate() {
  const canvas = document.createElement("canvas");
  canvas.width = 960;
  canvas.height = 560;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.fillStyle = "#f4eedb";
  ctx.fillRect(0, 0, 960, 560);
  ctx.strokeStyle = "#203b2e";
  ctx.lineWidth = 5;
  ctx.strokeRect(28, 28, 904, 504);
  ctx.lineWidth = 1;
  ctx.strokeRect(42, 42, 876, 476);
  ctx.setLineDash([3, 7]);
  ctx.beginPath();
  ctx.moveTo(60, 390);
  ctx.lineTo(900, 390);
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.fillStyle = "#203b2e";
  ctx.font = "bold 32px Georgia, serif";
  ctx.fillText("URABE TOWN", 480, 122);
  ctx.font = 'bold 64px "Yu Mincho", serif';
  ctx.fillText("名誉市民証", 480, 236);
  ctx.font = '24px "Yu Gothic", sans-serif';
  ctx.fillText("全8施設の探索を完了したことを証します。", 480, 305);
  ctx.fillStyle = "#a43d32";
  ctx.font = "bold 38px monospace";
  ctx.fillText("8 / 8", 480, 469);
  const link = document.createElement("a");
  link.download = "urabe-town-certificate.png";
  link.href = canvas.toDataURL("image/png");
  link.click();
}

export default function Town() {
  const [stamps, setStamps] = useState(readStamps);
  const [mode, setMode] = useState<DayTime | "auto">("auto");
  const [clock, setClock] = useState(() => japanTownClock());
  const [seasonMode, setSeasonMode] = useState<Season | "auto">("auto");
  const [near, setNear] = useState<Place>();
  const [panel, setPanel] = useState<{ place: Place; fresh: boolean } | "certificate" | null>(null);
  const [storageFailed, setStorageFailed] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const field = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const keys = useRef(new Set<Direction>());
  const pointer = useRef<Direction | null>(null);
  const player = useRef<Walker>({ ...start, direction: "down", walking: false });
  const worldTime = useRef(0);
  const pendingCertificate = useRef(false);
  const day = mode === "auto" ? clock.day : mode;
  const season = seasonMode === "auto" ? clock.season : seasonMode;
  const festival = seasonMode === "auto" ? clock.festival : seasonMode === "summer";
  const complete = stamps.length === places.length;

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (!document.hidden) setClock(japanTownClock());
    }, 30_000);
    const refreshClock = () => {
      if (!document.hidden) setClock(japanTownClock());
    };
    const sync = (event: StorageEvent) => {
      if (event.key === storageKey || event.key === null) setStamps(readStamps());
    };
    window.addEventListener("storage", sync);
    document.addEventListener("visibilitychange", refreshClock);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("storage", sync);
      document.removeEventListener("visibilitychange", refreshClock);
    };
  }, []);

  useEffect(() => {
    const element = canvas.current;
    const ctx = element?.getContext("2d", { alpha: false });
    if (!element || !ctx) return;
    const base = document.createElement("canvas");
    base.width = width;
    base.height = height;
    const baseCtx = base.getContext("2d");
    if (!baseCtx) return;
    drawTownBase(baseCtx, season, day, festival);
    let visible = false;
    let frame = 0;
    let previous = 0;
    let lastDraw = 0;
    let lastNear: Place | undefined | null = null;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

    function clearMovement() {
      keys.current.clear();
      pointer.current = null;
      player.current.walking = false;
    }

    function step(time: number) {
      frame = 0;
      const elapsed = previous ? Math.min((time - previous) / 1000, 0.038) : 0;
      previous = time;
      const avatar = player.current;
      const direction = pointer.current ?? Array.from(keys.current).at(-1);
      avatar.walking = Boolean(direction && !panel && move(avatar, direction, elapsed * 95));
      if (!motion.matches) worldTime.current += elapsed * 1000;
      if (time - lastDraw >= 30 || motion.matches) {
        drawTown(ctx!, base, avatar, season, day, worldTime.current, motion.matches ? 110 : time, !motion.matches, festival);
        lastDraw = time;
      }
      const destination = places.find((place) =>
        Math.abs(avatar.x - (place.x + place.w / 2)) < 19 &&
        avatar.y >= place.y + place.h && avatar.y < place.y + place.h + 28,
      );
      if (destination !== lastNear) {
        lastNear = destination;
        setNear(destination);
      }
      if (visible && !document.hidden && !panel && (!motion.matches || direction)) wake();
    }

    function wake() {
      if (!frame && visible && !document.hidden && !panel) frame = requestAnimationFrame(step);
    }
    function pause() {
      cancelAnimationFrame(frame);
      frame = 0;
      previous = 0;
      clearMovement();
    }
    function onVisibility() {
      if (document.hidden) pause();
      else wake();
    }
    drawTown(ctx, base, player.current, season, day, worldTime.current, 0, !motion.matches, festival);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) wake();
      else pause();
    });
    observer.observe(element);
    const zone = field.current;
    zone?.addEventListener("town-input", wake);
    zone?.addEventListener("blur", clearMovement);
    window.addEventListener("blur", clearMovement);
    document.addEventListener("visibilitychange", onVisibility);
    motion.addEventListener("change", wake);
    return () => {
      pause();
      observer.disconnect();
      zone?.removeEventListener("town-input", wake);
      zone?.removeEventListener("blur", clearMovement);
      window.removeEventListener("blur", clearMovement);
      document.removeEventListener("visibilitychange", onVisibility);
      motion.removeEventListener("change", wake);
    };
  }, [day, season, festival, panel]);

  useEffect(() => {
    if (panel && !dialog.current?.open) dialog.current?.showModal();
  }, [panel]);

  function save(next: string[]) {
    setStamps(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      setStorageFailed(false);
    } catch {
      setStorageFailed(true);
    }
  }

  function open(place: Place) {
    const fresh = !stamps.includes(place.id);
    if (fresh) {
      const next = [...new Set([...stamps, ...readStamps(), place.id])];
      save(next);
      pendingCertificate.current = next.length === places.length;
    }
    setPanel({ place, fresh });
  }

  function keyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget || panel || event.ctrlKey || event.metaKey || event.altKey) return;
    const key = event.key.toLowerCase();
    const direction = movements[key as keyof typeof movements];
    if (direction) {
      event.preventDefault();
      keys.current.add(direction);
      field.current?.dispatchEvent(new Event("town-input"));
    } else if (near && (key === "e" || key === "enter")) {
      event.preventDefault();
      if (!event.repeat) open(near);
    }
  }

  return (
    <div className="pv-town-console">
      <div className="pv-town-map-column">
        <div className="pv-town-bar">
          <span><Compass size={16} aria-hidden="true" /> タウンマップ</span>
          <span className="pv-map-time"><i aria-hidden="true" /> {dayTimes[day]} / {seasons[season]}{festival && " · 山笠まつり"}</span>
        </div>
        <div className="pv-town-field" ref={field} tabIndex={0} role="region" aria-label="URABE TOWN マップ"
          aria-describedby="pv-town-help" onKeyDown={keyDown}
          onKeyUp={(event) => keys.current.delete(movements[event.key.toLowerCase() as keyof typeof movements])}
          onPointerDown={(event) => {
            if (event.target === canvas.current) field.current?.focus({ preventScroll: true });
          }}>
          <canvas ref={canvas} width={width} height={height} aria-hidden="true" />
          {places.map((place) => (
            <button key={place.id} type="button" className="pv-map-place" data-near={near?.id === place.id}
              aria-label={`${place.name}に入る`} onClick={() => open(place)}
              style={{
                "--map-x": `${place.x / width * 100}%`, "--map-y": `${place.y / height * 100}%`,
                "--map-w": `${place.w / width * 100}%`, "--map-h": `${place.h / height * 100}%`,
              } as CSSProperties}>
              <span>{place.short}</span>
            </button>
          ))}
        </div>
        <div className="pv-town-caption">
          <p id="pv-town-help"><span className="pv-keyboard-help">マップにフォーカスして <kbd>WASD</kbd> / <kbd>↑ ↓ ← →</kbd> で移動。</span><span className="pv-touch-help">方向ボタンで移動。</span>施設は直接選択できます。</p>
          <p className="pv-town-prompt" role="status">{near ? <>
            {near.name} <span className="pv-keyboard-help">｜E / Enter で入る</span><span className="pv-touch-help">｜「入る」で訪問</span>
          </> : "入口に近づくと案内が表示されます"}</p>
        </div>
        <div className="pv-touch-controls">
          <div className="pv-dpad" aria-label="移動ボタン">
            {pad.map(({ direction, label, icon: Icon }) => (
              <button key={direction} type="button" data-direction={direction} aria-label={`${label}へ移動`}
                onPointerDown={(event) => {
                  if (event.button !== 0) return;
                  event.preventDefault();
                  event.currentTarget.setPointerCapture(event.pointerId);
                  move(player.current, direction, 5);
                  pointer.current = direction;
                  field.current?.dispatchEvent(new Event("town-input"));
                }}
                onPointerUp={() => { pointer.current = null; }}
                onLostPointerCapture={() => { pointer.current = null; }}
                onPointerCancel={() => { pointer.current = null; }}
                onClick={(event) => {
                  if (event.detail !== 0) return;
                  move(player.current, direction, 5);
                  field.current?.dispatchEvent(new Event("town-input"));
                }}><Icon size={18} aria-hidden="true" /></button>
            ))}
          </div>
          <button type="button" className="pv-touch-enter" disabled={!near} onClick={() => near && open(near)}><ArrowDownLeft size={17} aria-hidden="true" /> 入る</button>
        </div>
      </div>
      <aside className="pv-town-side">
        <div className="pv-passport">
          <div className="pv-passport-head"><h3>探索スタンプ</h3><output aria-label="獲得したスタンプ">{stamps.length}<span> / {places.length}</span></output></div>
          <ol>
            {places.map((place) => {
              const Stamp = stampIcons[place.id];
              const visited = stamps.includes(place.id);
              return <li key={place.id}><button type="button" onClick={() => open(place)} data-stamped={visited} aria-label={`${place.name}、${visited ? "訪問済み" : "未訪問"}`}>
                <span className="pv-stamp-mark"><Stamp size={13} strokeWidth={1.7} aria-hidden="true" /></span><span>{place.name}</span>
              </button></li>;
            })}
          </ol>
          {complete ? <button type="button" className="pv-certificate-link" onClick={() => setPanel("certificate")}>名誉市民証を見る <ArrowRight size={15} aria-hidden="true" /></button> : <p>8施設を訪ねると、名誉市民証を獲得。</p>}
          <button type="button" className="pv-reset" disabled={!stamps.length} onClick={() => save([])}><RotateCcw size={13} aria-hidden="true" /> 探索記録をリセット</button>
          {storageFailed && <p role="status">このブラウザでは探索記録を保存できません。</p>}
        </div>
        <div className="pv-town-settings">
          <h3>時間と季節</h3>
          <fieldset><legend>時間帯</legend><div>
            <button type="button" aria-pressed={mode === "auto"} onClick={() => setMode("auto")}>日本時間</button>
            {Object.entries(dayTimes).map(([value, label]) => <button type="button" key={value} aria-pressed={mode === value} onClick={() => setMode(value as DayTime)}>{label}</button>)}
          </div></fieldset>
          <fieldset><legend>季節</legend><div>
            <button type="button" aria-pressed={seasonMode === "auto"} onClick={() => setSeasonMode("auto")}>自動</button>
            {Object.entries(seasons).map(([value, label]) => <button type="button" key={value} aria-pressed={seasonMode === value} onClick={() => setSeasonMode(value as Season)}>{label}</button>)}
          </div></fieldset>
          {festival && <p className="pv-festival-status" role="status">7月の特別演出 · 博多祇園山笠</p>}
        </div>
      </aside>
      <dialog ref={dialog} className="pv-dialog pv-town-dialog" data-room={panel && panel !== "certificate" ? panel.place.id : undefined} aria-labelledby="pv-place-title" onClose={() => {
        setPanel(pendingCertificate.current ? "certificate" : null);
        pendingCertificate.current = false;
      }}>
        <button className="pv-dialog-close pv-town-return" type="button" autoFocus onClick={() => dialog.current?.close()}><X size={18} aria-hidden="true" /> 街に戻る</button>
        {panel === "certificate" ? (
          <div className="pv-certificate"><Compass size={38} aria-hidden="true" /><span>URABE TOWN</span><h3 id="pv-place-title">名誉市民証</h3><p>全8施設を訪ねたあなたを、URABE TOWN の名誉市民に認定します。</p><strong>8 / 8</strong>
            <div className="pv-certificate-stamps" aria-label="8施設のスタンプ">{places.map(({ id }) => {
              const Stamp = stampIcons[id];
              return <Stamp key={id} size={19} aria-hidden="true" />;
            })}</div>
            <button type="button" className="pv-certificate-link" onClick={drawCertificate}><Download size={16} aria-hidden="true" /> PNG画像を保存</button>
          </div>
        ) : panel && (
          <article className="pv-room" key={panel.place.id}>
            <header className="pv-room-heading">
              <h3 id="pv-place-title">{panel.place.name}</h3>
              {panel.fresh && <p className="pv-stamp-award" role="status"><Check size={16} aria-hidden="true" /> スタンプ獲得 · {stamps.length}/{places.length}</p>}
            </header>
            <TownRoom id={panel.place.id} festival={festival} onLeave={() => {
              pendingCertificate.current = false;
              dialog.current?.close();
            }} />
            {complete && <button type="button" className="pv-certificate-link pv-room-certificate" onClick={() => {
              pendingCertificate.current = false;
              dialog.current?.querySelector<HTMLButtonElement>(".pv-dialog-close")?.focus();
              setPanel("certificate");
            }}>名誉市民証を見る <ArrowRight size={15} aria-hidden="true" /></button>}
          </article>
        )}
      </dialog>
    </div>
  );
}
