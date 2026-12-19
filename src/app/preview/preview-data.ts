import { socialLinks } from "@/lib/content";

export const github = socialLinks[0].href;
export const career = "エンジニアとして経験を積み、PMやITコンサルタントにも挑戦する";
export const award = "JPHACKS 2026 福岡B会場 スポンサー賞";
type Project = {
  id: string; name: string; repository: string; demo?: string;
  summary: string; approach: string; stack: string;
};

export const projects: readonly Project[] = [
  {
    name: "IntelliFlow", id: "intelliflow", repository: "IntelliFlow", demo: "https://intelli-flow-pi.vercel.app/",
    summary: "課題や手順書、プロジェクトの情報を結び付け、後から経緯をたどれる引き継ぎ支援ツール。",
    approach: "Flow Mapで関連情報を見つけ、Handoffで背景や残作業を次の担当者に渡せるようにしました。",
    stack: "Next.js / TypeScript / Supabase / React Flow",
  },
  {
    name: "JobPath", id: "jobpath", repository: "JobPath", demo: "https://jobpath-4g10.onrender.com/",
    summary: "応募先や選考の進捗、面接の予定を一画面に集める学生向けの就活管理ツール。",
    approach: "締切が迫っている予定を強調し、企業ごとの情報を選考履歴・予定・面接記録に分けて確認できます。",
    stack: "Next.js / TypeScript / Supabase / GSAP",
  },
  {
    name: "Chronicle", id: "chronicle", repository: "Chronicle", demo: "https://chronicle-v2i4.onrender.com/",
    summary: "ソフトウェア開発で検討した選択肢と、判断に至った理由を残すアプリ。",
    approach: "変更をイベントとして積み重ね、過去の状態や現在との差分を再構成します。判断同士の関係はグラフでたどれます。",
    stack: "Next.js / TypeScript / Hono / Prisma / PostgreSQL / React Flow",
  },
  {
    name: "ECカートシステム", id: "ec-cart", repository: "ec-cart-2",
    summary: "商品登録からカート、注文、レビュー管理までを一つのシステムにまとめたECサイト。",
    approach: "購入の流れに加え、管理側の業務として発送用CSVの出力や担当者ごとのアクセス権限を用意しています。",
    stack: "PHP / MySQL / JavaScript / PAY.JP",
  },
];

export const stadiumView = { src: "/images/favorites/baseball-view.jpg", alt: "観客席から見た野球場", caption: "スタンドから見た球場" };
export const portrait = { src: "/images/profile.jpg", alt: "占部駿祐のポートレート", caption: "占部 駿祐" };

export const places = [
  { id: "stadium", name: "野球場", short: "野球場", x: 28, y: 32, w: 144, h: 103 },
  { id: "shrine", name: "山小屋・神社", short: "神社", x: 196, y: 48, w: 104, h: 87 },
  { id: "home", name: "自宅", short: "自宅", x: 328, y: 56, w: 94, h: 79 },
  { id: "garage", name: "ガレージ", short: "ガレージ", x: 451, y: 60, w: 114, h: 75 },
  { id: "school", name: "学校", short: "学校", x: 36, y: 223, w: 127, h: 102 },
  { id: "lab", name: "開発研究所", short: "研究所", x: 195, y: 239, w: 102, h: 86 },
  { id: "arcade", name: "ゲームセンター", short: "ゲーム", x: 325, y: 239, w: 100, h: 86 },
  { id: "site", name: "建設現場", short: "建設現場", x: 452, y: 220, w: 113, h: 105 },
] as const;

type PlaceEntry = (typeof places)[number];
export type PlaceId = PlaceEntry["id"];
export type Place = { id: PlaceId; name: string; short: string; x: number; y: number; w: number; h: number };
export const dayTimes = { morning: "朝", noon: "昼", evening: "夕方", night: "夜" } as const;
export const seasons = { spring: "春", summer: "夏", autumn: "秋", winter: "冬" } as const;
export type DayTime = keyof typeof dayTimes;
export type Season = keyof typeof seasons;

const japanClock = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Tokyo", hour: "numeric", hourCycle: "h23", month: "numeric" });

export function japanTownClock(date = new Date()): { day: DayTime; season: Season; festival: boolean } {
  const parts = japanClock.formatToParts(date);
  const hour = Number(parts.find((part) => part.type === "hour")?.value);
  const month = Number(parts.find((part) => part.type === "month")?.value);
  const season = month < 3 || month === 12 ? "winter" : month < 6 ? "spring" : month < 9 ? "summer" : "autumn";
  return { day: japanTime(hour), season, festival: month === 7 };
}

function japanTime(hour: number): DayTime {
  if (hour >= 5 && hour < 10) return "morning";
  if (hour >= 10 && hour < 16) return "noon";
  if (hour >= 16 && hour < 19) return "evening";
  return "night";
}
