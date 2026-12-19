import { Armchair, Building2, FlaskConical, Gamepad2, HardHat, Landmark, Trophy, Wrench } from "lucide-react";
import { activities, favorites } from "@/lib/content";
import { stadiumView, type PlaceId } from "./preview-data";

export type ExhibitPhoto = { src: string; alt: string; caption: string };

const [, baseball, programming, korea] = favorites;
const yamakasa = favorites[0];

export const stampIcons = {
  home: Armchair, stadium: Trophy, shrine: Landmark, garage: Wrench,
  lab: FlaskConical, school: Building2, arcade: Gamepad2, site: HardHat,
} satisfies Record<PlaceId, typeof Armchair>;

export const baseballStory = {
  cheering: [
    "得点が入ると観客が一斉に盛り上がり、球場全体が一体となって喜ぶ瞬間が特に好きです。",
    "現地でしか味わえない熱気や、球場ならではの空気感も、野球観戦の魅力だと感じています。",
  ],
  player: "今宮健太選手",
  fielding: "難しい打球にも対応する守備技術と、安定したプレーが好きです。試合を観戦するときも、今宮選手の守備に注目しています。",
};

export const exhibitPhotos = {
  programming: { src: programming.image, alt: programming.alt, caption: "開発のひとコマ" },
  album: { src: korea.image, alt: korea.alt, caption: "好きな韓国料理" },
  seating: [
    stadiumView,
    { src: "/images/favorites/baseball-stadium.jpg", alt: "野球場のグラウンドと観客席", caption: "球場の風景" },
    { src: "/images/town/stadium/game-day.webp", alt: "選手が守備についたグラウンドと球場の照明", caption: "試合中のグラウンド" },
  ],
  uniforms: [
    { src: baseball.image, alt: baseball.alt, caption: "ホークスのタオルとユニフォーム" },
    { src: "/images/town/stadium/imamiya-jersey.webp", alt: "IMAMIYAと背番号6が入った展示ユニフォーム", caption: "今宮選手のユニフォーム展示" },
  ],
  festival: { src: yamakasa.image, alt: yamakasa.alt, caption: "博多祇園山笠" },
  float: { src: "/images/town/yamakasa/float.webp", alt: "川端商店街に展示された背の高い飾り山笠", caption: "商店街の飾り山笠" },
  procession: { src: "/images/town/yamakasa/procession.webp", alt: "法被姿の参加者と山笠が通りを進む様子", caption: "町を進む山笠" },
  workspace: { src: "/images/activities/intelliflow-workspace.png", alt: "IntelliFlow のワークスペース画面", caption: "ワークスペース" },
  intelliflow: { src: "/images/activities/intelliflow.png", alt: "IntelliFlow のトップページ", caption: "トップページ" },
  venture: activities[1].image ? { src: activities[1].image, alt: "Tech. C. Venture 公式ロゴ", caption: "学校のIT系サークル" } : undefined,
} satisfies Record<string, ExhibitPhoto | ExhibitPhoto[] | undefined>;

export const vehicleLicense = {
  name: "CC BY-SA 4.0",
  url: "https://creativecommons.org/licenses/by-sa/4.0/",
  changes: "縮小・WebP変換・メタデータ除去",
};

export const vehicles = [
  {
    number: "01", maker: "BMW", model: "M4", fullName: "BMW M4",
    image: { src: "/images/town/garage/bmw-m4.webp", alt: "白いBMW M4を斜め後ろから見たところ", caption: "BMW M4" },
    detail: "BMW M4は、スポーティーで迫力のある見た目が好きです。車を題材にした作品『MFゴースト』が好きなこともあり、スポーツカーに魅力を感じています。その中でもBMW M4は特に惹かれる車の一つです。",
    changes: `${vehicleLicense.changes}・ナンバープレートのマスキング`,
    credit: "Alexander Migl", source: "https://commons.wikimedia.org/wiki/File:BMW_M4_(G82)_IMG_4054.jpg",
  },
  {
    number: "02", maker: "Kawasaki", model: "Ninja 400", fullName: "Kawasaki Ninja 400",
    image: { src: "/images/town/garage/ninja-400.webp", alt: "黒と緑のKawasaki Ninja 400の全体", caption: "Kawasaki Ninja 400" },
    detail: "以前からKawasakiのNinjaシリーズが好きで、その中でもNinja 400のスポーティーな見た目に惹かれています。シャープな車体のデザインが好きで、特に興味を持っているバイクの一つです。",
    changes: vehicleLicense.changes,
    credit: "Rikita", source: "https://commons.wikimedia.org/wiki/File:Kawasaki_Ninja_400.jpg",
  },
] as const;
