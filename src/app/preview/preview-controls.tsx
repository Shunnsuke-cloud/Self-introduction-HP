"use client";

import dynamic from "next/dynamic";
import { ChevronUp, Minus, Plus } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const Town = dynamic(() => import("./town"), { ssr: false, loading: () => <TownPlaceholder /> });

function TownPlaceholder() {
  return <div className="pv-town-loading" role="status"><span>URABE TOWN</span><small>タウンマップを準備しています</small></div>;
}

export function TownLoader() {
  const anchor = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!anchor.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setReady(true);
        observer.disconnect();
      }
    }, { rootMargin: "240px" });
    observer.observe(anchor.current);
    return () => observer.disconnect();
  }, []);
  return <div className="pv-town-loader" ref={anchor}>{ready ? <Town /> : <TownPlaceholder />}</div>;
}

export function Scoreboard({ children }: { children: React.ReactNode }) {
  const board = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = board.current;
    if (!element) return;
    element.dataset.power = "standby";
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        element.dataset.power = "on";
        observer.disconnect();
      }
    }, { threshold: 0.16 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return <div ref={board} className="pv-scoreboard">{children}</div>;
}

const dialSections = [
  ["preview-home", "トップ"], ["preview-profile", "プロフィール"], ["preview-town", "街を探索"],
  ["preview-work", "開発実績"], ["preview-future", "将来の目標"], ["preview-contact", "連絡先"], ["preview-footer", "フッター"],
];

function dialPoint(percent: number, radius: number) {
  const angle = (-135 + 2.7 * percent) * Math.PI / 180;
  return [70 + Math.sin(angle) * radius, 70 - Math.cos(angle) * radius].map((value) => Number(value.toFixed(3)));
}

export function ScrollGauge() {
  const gauge = useRef<HTMLDivElement>(null);
  const needle = useRef<SVGGElement>(null);
  const number = useRef<HTMLSpanElement>(null);
  const section = useRef<HTMLSpanElement>(null);
  const duration = useRef<number | null>(null);
  const [small, setSmall] = useState(false);

  useEffect(() => {
    const targets = dialSections.map(([id, label]) => ({ element: document.getElementById(id), label }));
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const face = gauge.current;
    const site = face?.closest(".pv-site");
    if (duration.current === null) {
      let visited = false;
      try {
        visited = sessionStorage.getItem("urabe-preview-ignition") === "1";
        sessionStorage.setItem("urabe-preview-ignition", "1");
      } catch {
        // The page and the gauge work when session storage is unavailable.
      }
      duration.current = visited ? 0 : 930;
    }
    const sweepDuration = duration.current;
    const start = performance.now();
    let sweeping = !motion.matches && sweepDuration > 0;
    let frame = 0;
    let display = -1;
    let currentSection = "";

    function draw(time: number) {
      frame = 0;
      const root = document.scrollingElement;
      if (!root) return;
      const remaining = root.scrollHeight - root.clientHeight;
      const y = Math.max(0, root.scrollTop);
      const progress = remaining > 0 ? Math.min(100, y >= remaining - 1 ? 100 : y / remaining * 100) : 0;
      const label = progress === 100 ? "フッター" : targets.findLast(({ element }) => element && element.getBoundingClientRect().top <= Math.min(window.innerHeight * 0.3, 190))?.label ?? "トップ";
      const rounded = progress === 100 ? 100 : Math.floor(progress);
      if (display !== rounded && number.current) {
        number.current.textContent = String(rounded).padStart(3, "0");
        display = rounded;
      }
      if (currentSection !== label && section.current) {
        section.current.textContent = label;
        currentSection = label;
      }
      const elapsed = Math.max(0, time - start);
      let value = progress;
      if (sweeping && elapsed < sweepDuration && !motion.matches) {
        const t = elapsed / sweepDuration;
        value = t < 0.54 ? 100 * Math.sin(t / 0.54 * Math.PI / 2) : progress + (100 - progress) * ((1 - t) / 0.46) ** 2;
        schedule();
      } else if (sweeping) {
        sweeping = false;
        face?.removeAttribute("data-sweeping");
        site?.removeAttribute("data-ignition");
      }
      needle.current?.style.setProperty("--needle", `${-135 + value * 2.7}deg`);
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    if (sweeping) {
      face?.setAttribute("data-sweeping", "");
      site?.setAttribute("data-ignition", "");
    }
    schedule();
    const resize = new ResizeObserver(schedule);
    const main = document.querySelector(".pv-site");
    if (main) resize.observe(main);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    motion.addEventListener("change", schedule);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      face?.removeAttribute("data-sweeping");
      site?.removeAttribute("data-ignition");
      motion.removeEventListener("change", schedule);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  function goTop() {
    window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }

  return (
    <div className="pv-gauge" ref={gauge} data-small={small}>
      <button type="button" className="pv-gauge-toggle" aria-label={small ? "メーターを展開" : "メーターを最小化"}
        aria-expanded={!small} aria-controls="pv-gauge-face" onClick={() => setSmall(!small)}>{small ? <Plus size={14} aria-hidden="true" /> : <Minus size={14} aria-hidden="true" />}</button>
      <button type="button" id="pv-gauge-face" className="pv-gauge-face" aria-label="ページの先頭に戻る" title="ページの先頭に戻る" onClick={goTop}>
        <svg viewBox="0 0 140 140" aria-hidden="true">
          <circle cx="70" cy="70" r="62" fill="none" stroke="#a2a092" strokeOpacity=".25" />
          <path d={`M ${dialPoint(80, 57).join(" ")} A 57 57 0 0 1 ${dialPoint(100, 57).join(" ")}`} fill="none" stroke="#9f3830" strokeWidth="6" />
          {Array.from({ length: 26 }, (_, index) => {
            const value = index * 4;
            const major = index % 5 === 0;
            const [x1, y1] = dialPoint(value, major ? 49 : 54);
            const [x2, y2] = dialPoint(value, 59);
            const [x, y] = dialPoint(value, 40);
            return <g key={value}><line x1={x1} y1={y1} x2={x2} y2={y2} stroke={value >= 80 ? "#fec0a1" : "#e8e4cd"} strokeWidth={major ? 1.7 : 0.75} />
              {major && <text x={x} y={y} dominantBaseline="central" textAnchor="middle" fill="#f6eedb" fontSize="8">{value}</text>}</g>;
          })}
          <g ref={needle} className="pv-gauge-needle"><path d="M 69 77 L 67 67 L 70 20 L 73 67 L 71 77 Z" fill="#ed614c" /></g>
          <circle cx="70" cy="70" r="6" fill="#484a41" stroke="#989685" />
        </svg>
        <span className="pv-odometer"><span ref={number}>000</span><small>%</small></span>
      </button>
      <button type="button" className="pv-gauge-mini" aria-label="ページの先頭へ" onClick={goTop}><ChevronUp size={18} aria-hidden="true" /></button>
      <span className="pv-gauge-section" ref={section}>トップ</span>
    </div>
  );
}
