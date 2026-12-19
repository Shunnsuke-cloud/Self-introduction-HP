import { places, type DayTime, type Place, type Season } from "./preview-data";

export const width = 640;
export const height = 384;
export const start = { x: 318, y: 198 };
export type Direction = "up" | "down" | "left" | "right";
export type Walker = { x: number; y: number; direction: Direction; walking: boolean };

const ink = "#283c37";
const stone = "#c3b593";
const road = "#575852";
const lawn = { spring: "#83a96c", summer: "#729557", autumn: "#aa9a58", winter: "#b7cec7" };
const leaves = { spring: ["#b66582", "#e79eaa", "#f8c1bd"], summer: ["#35684e", "#578451", "#91aa65"], autumn: ["#905139", "#c17e42", "#edaf61"], winter: ["#45736c", "#7ea198", "#dae9db"] };
const trees = [[15, 18], [47, 15], [83, 19], [155, 17], [183, 29], [209, 22], [274, 22], [310, 38], [339, 24], [372, 24], [446, 26], [493, 23], [540, 24], [575, 38], [17, 247], [22, 300], [174, 270], [184, 343], [119, 352], [72, 350], [35, 355], [218, 354], [261, 351], [339, 351], [399, 350], [441, 356], [475, 352], [555, 342], [578, 370]];
const lamps = [[31, 152], [181, 152], [307, 152], [432, 152], [570, 152], [69, 218], [180, 218], [310, 218], [430, 218], [569, 218], [322, 358]];
const treesByDepth = [...trees].sort((a, b) => a[1] - b[1]);
const park = { x: 472, y: 347, w: 76, h: 26 };

class Paint {
  constructor(readonly ctx: CanvasRenderingContext2D) {}
  rect(x: number, y: number, w: number, h: number, fill: string) {
    this.ctx.fillStyle = fill;
    this.ctx.fillRect(Math.round(x), Math.round(y), w, h);
  }
  shape(fill: string, ...points: number[]) {
    this.ctx.fillStyle = fill;
    this.ctx.beginPath();
    this.ctx.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) this.ctx.lineTo(points[i], points[i + 1]);
    this.ctx.closePath();
    this.ctx.fill();
  }
  sign(x: number, y: number, w: number, text: string, color = "#f5e4aa", background = ink) {
    this.rect(x, y, w, 12, background);
    this.ctx.fillStyle = color;
    this.ctx.font = "bold 8px monospace";
    this.ctx.textAlign = "center";
    this.ctx.fillText(text, x + w / 2, y + 9);
  }
  window(x: number, y: number, lit: boolean, w = 13, h = 13) {
    this.rect(x - 2, y - 2, w + 4, h + 4, ink);
    this.rect(x, y, w, h, lit ? "#fbc66b" : "#7ea5a0");
    this.rect(x, y + 2, w, 2, lit ? "#fff2ae" : "#b4cbc1");
    this.rect(x + Math.floor(w / 2), y, 1, h, ink);
    this.rect(x - 2, y + h + 1, w + 4, 2, "#e5d5aa");
  }
  fence(x: number, y: number, w: number) {
    this.rect(x, y + 3, w, 2, "#697952");
    this.rect(x, y + 7, w, 2, "#aeb18a");
    for (let post = x; post < x + w; post += 8) this.rect(post, y, 2, 11, "#e0d6ac");
  }
}

function building(p: Paint, place: Place, lit: boolean, snowy: boolean, festival: boolean) {
  const { x, y, w, h, id } = place;
  const bottom = y + h;
  const middle = x + Math.floor(w / 2);
  p.rect(x + 6, y + 10, w, h - 4, "#263b343e");
  if (id === "stadium") {
    p.shape(ink, x + 14, y, x + w - 14, y, x + w, y + 16, x + w, bottom - 18, x + w - 13, bottom, x + 13, bottom, x, bottom - 18, x, y + 16);
    p.shape("#a7b2a5", x + 17, y + 4, x + w - 17, y + 4, x + w - 4, y + 19, x + w - 4, bottom - 19, x + w - 16, bottom - 6, x + 16, bottom - 6, x + 4, bottom - 19, x + 4, y + 19);
    for (let row = 0; row < 4; row++) {
      p.rect(x + 15, y + 8 + row * 4, w - 30, 2, row % 2 ? "#657c76" : "#d0d1ba");
      p.rect(x + 6 + row * 3, y + 24, 2, 54, "#617c75");
      p.rect(x + w - 8 - row * 3, y + 24, 2, 54, "#617c75");
    }
    p.shape("#507a48", x + 21, y + 24, x + w - 21, y + 24, x + w - 16, y + 55, middle + 21, y + 86, middle - 21, y + 86, x + 16, y + 55);
    for (let row = 0; row < 5; row++) p.rect(x + 24 + row * 2, y + 28 + row * 9, w - 48 - row * 4, 4, "#649453");
    p.shape("#d6a473", middle, y + 38, middle + 26, y + 56, middle, y + 77, middle - 26, y + 56);
    p.shape("#668b4d", middle, y + 45, middle + 16, y + 56, middle, y + 69, middle - 16, y + 56);
    [[middle - 26, y + 56], [middle + 25, y + 56], [middle - 1, y + 38], [middle - 1, y + 76]].forEach(([bx, by]) => p.rect(bx, by, 3, 3, "#fff2cc"));
    p.sign(middle - 19, y + 8, 38, "0 · 0");
    [x + 11, x + w - 11].forEach((px) => {
      p.rect(px - 1, y - 4, 2, 38, "#4a5953");
      p.rect(px - 6, y - 4, 12, 7, "#eae2c3");
      for (let n = -4; n <= 4; n += 4) p.rect(px + n, y - 2, 2, 3, lit ? "#ffe185" : "#788780");
    });
    p.sign(middle - 23, bottom - 15, 46, "STADIUM");
    return;
  }
  if (id === "shrine") {
    p.rect(x + 8, y + 23, w - 16, h - 23, stone);
    p.fence(x, bottom - 11, 32);
    p.fence(x + w - 30, bottom - 11, 30);
    p.rect(x + 24, y + 28, w - 48, 25, "#9b483d");
    p.shape(ink, x + 13, y + 31, x + 31, y + 18, x + 36, y, x + w - 36, y, x + w - 31, y + 18, x + w - 13, y + 31);
    for (let i = 0; i < 5; i++) p.rect(x + 22 + i * 3, y + 26 - i * 5, w - 44 - i * 6, 2, snowy ? "#e1e9d9" : "#527167");
    p.rect(middle - 9, y + 34, 18, 19, "#4c342a");
    p.rect(middle - 14, y + 53, 28, 4, "#8e7c5c");
    p.rect(middle - 17, y + 57, 34, 3, "#b69f7c");
    for (const dx of [-15, 13]) p.rect(middle + dx, bottom - 21, 4, 20, "#ad4b38");
    p.rect(middle - 20, bottom - 23, 40, 4, "#6d3632");
    p.rect(middle - 17, bottom - 16, 34, 2, "#c25942");
    if (festival) {
      for (let i = 0; i < 7; i++) {
        p.rect(x + 13 + i * 12, y + 58, 5, 7, lit ? "#ffdc86" : "#ce6850");
        p.rect(x + 14 + i * 12, y + 57, 3, 1, ink);
      }
      festivalFloat(p, x + 15, y + 49);
    }
    return;
  }
  if (id === "site") {
    p.rect(x, y + 14, w, h - 14, "#b69b68");
    for (let i = 0; i < 29; i++) p.rect(x + 4 + (i * 19) % (w - 8), y + 20 + (i * 31) % (h - 24), 3, 2, "#ddbd81");
    for (let floor = 0; floor < 3; floor++) p.rect(x + 14, y + 29 + floor * 21, 62, 5, "#dbd1ad");
    for (let post = 0; post < 4; post++) p.rect(x + 14 + post * 19, y + 24, 5, 59, "#8d8268");
    p.rect(x + 91, y, 8, 82, "#896238");
    p.rect(x + 93, y, 3, 82, "#edbc56");
    p.rect(x + 42, y + 4, 66, 5, "#f0bd53");
    for (let stripe = 0; stripe < 7; stripe++) p.rect(x + 45 + stripe * 9, y + 6, 3, 2, "#91663f");
    p.rect(x + 52, y + 9, 1, 31, ink);
    p.rect(x + 49, y + 39, 4, 3, ink);
    p.fence(x, bottom - 11, 47);
    p.fence(x + 66, bottom - 11, 47);
    p.sign(x + 3, bottom - 16, 33, "WORK", ink, "#edbc56");
    return;
  }

  const styles = {
    home: ["#af5747", "#d68662", "#dfc49b", "HOME"],
    garage: ["#5e625c", "#879087", "#c0ae90", "GARAGE"],
    school: ["#92654d", "#b78665", "#e6cba2", "SCHOOL"],
    lab: ["#427870", "#65958b", "#a4b8a3", "DEV LAB"],
    arcade: ["#695368", "#967587", "#dec09a", "GAME"],
  } as const;
  const [roof, ridge, wall, name] = styles[id as keyof typeof styles];
  p.rect(x + 4, y + 32, w - 8, h - 32, ink);
  p.rect(x + 7, y + 35, w - 14, h - 39, wall);
  p.rect(x + 7, bottom - 10, w - 14, 6, "#938b6e");
  if (id === "lab" || id === "arcade") {
    p.rect(x + 3, y + 8, w - 6, 28, ink);
    p.rect(x + 6, y + 11, w - 12, 20, snowy ? "#bdcdc3" : roof);
    p.rect(x + 6, y + 12, w - 12, 2, snowy ? "#e8eee0" : ridge);
    p.rect(x + w - 24, y + 3, 10, 14, "#54635c");
    p.rect(x + w - 24, y + 3, 8, 2, "#a2af99");
    if (id === "lab") {
      p.rect(x + 19, y + 1, 2, 19, "#859289");
      p.rect(x + 15, y + 4, 10, 2, ink);
      p.rect(x + 13, y + 7, 14, 2, "#deb26e");
    } else {
      p.rect(x + 9, y + 33, w - 18, 4, "#a24c4f");
      for (let px = x + 12; px < x + w - 9; px += 7) p.rect(px, y + 34, 3, 2, lit ? "#ffbb80" : "#e39174");
    }
  } else {
    p.shape(ink, x, y + 36, x + 15, y, x + w - 15, y, x + w, y + 36);
    p.shape(snowy ? "#bdcdc3" : roof, x + 4, y + 32, x + 17, y + 3, x + w - 17, y + 3, x + w - 4, y + 32);
    for (let i = 0; i < 6; i++) p.rect(x + 17 - i * 2, y + 5 + i * 4, w - 34 + i * 4, 1, snowy ? "#e8eee0" : ridge);
  }
  if (id === "home") {
    p.rect(x + 20, y + 3, 11, 17, "#644639");
    p.rect(x + 18, y + 3, 15, 4, "#d08a65");
    p.fence(x - 5, bottom - 6, 27);
    p.fence(x + w - 20, bottom - 6, 24);
  }
  if (id === "garage") {
    p.rect(x + 12, bottom - 34, 45, 30, "#333d39");
    for (let slat = 0; slat < 6; slat++) p.rect(x + 14, bottom - 32 + slat * 3, 41, 2, "#8c9687");
    car(p, x + 33, bottom - 9, "#b74c3d");
    p.rect(x + w - 22, bottom - 24, 3, 11, "#626c5e");
    p.rect(x + w - 25, bottom - 24, 8, 3, "#626c5e");
    p.rect(x + w - 35, bottom - 11, 23, 7, ink);
    p.rect(x + w - 30, bottom - 13, 12, 5, "#c9854f");
    p.rect(x + w - 33, bottom - 4, 4, 3, "#374541");
    p.rect(x + w - 17, bottom - 4, 4, 3, "#374541");
  } else {
    const rows = id === "school" ? 2 : 1;
    for (let row = 0; row < rows; row++) {
      p.window(x + 16, bottom - 31 - row * 22, lit);
      p.window(x + w - 29, bottom - 31 - row * 22, lit);
      if (id === "school") p.window(middle - 6, bottom - 31 - row * 22, lit);
    }
    p.rect(middle - 9, bottom - 21, 18, 21, ink);
    p.rect(middle - 6, bottom - 18, 12, 15, lit ? "#efb768" : "#628983");
    p.rect(middle, bottom - 18, 1, 16, ink);
    if (id === "arcade") {
      for (const dx of [11, w - 21]) {
        p.rect(x + dx, bottom - 18, 10, 15, "#623a53");
        p.rect(x + dx + 2, bottom - 16, 6, 5, lit ? "#ffd686" : "#87bfaa");
        p.rect(x + dx + 2, bottom - 9, 2, 2, "#df876e");
      }
    }
  }
  p.sign(middle - 24, y + (id === "school" ? 17 : id === "arcade" ? 24 : 30), 48, name, id === "arcade" && lit ? "#ff9380" : "#f5e4aa");
}

function tree(p: Paint, x: number, y: number, season: Season, sway: number) {
  const [dark, mid, light] = leaves[season];
  p.rect(x - 8, y + 7, 21, 6, "#334a3a40");
  p.rect(x - 2, y, 4, 11, "#745338");
  p.rect(x + 1, y + 1, 2, 8, "#a78256");
  const left = x + sway;
  p.shape(dark, left - 11, y - 1, left - 11, y - 10, left - 6, y - 10, left - 6, y - 15, left + 6, y - 15, left + 6, y - 12, left + 10, y - 12, left + 10, y - 5, left + 13, y - 5, left + 13, y + 2, left + 7, y + 5, left - 6, y + 5);
  p.rect(left - 8, y - 9, 15, 7, mid);
  p.rect(left - 4, y - 13, 9, 7, mid);
  p.rect(left - 3, y - 11, 6, 2, light);
  p.rect(left - 7, y - 6, 4, 2, light);
  p.rect(left + 5, y - 5, 5, 3, mid);
}

function car(p: Paint, x: number, y: number, paint: string) {
  p.rect(x - 12, y + 1, 25, 7, "#313a36");
  p.rect(x - 12, y - 3, 25, 8, paint);
  p.rect(x - 7, y - 7, 14, 8, paint);
  p.rect(x - 5, y - 5, 10, 4, "#a9c1b5");
  p.rect(x + 9, y, 4, 2, "#f8dd98");
  p.rect(x - 12, y, 2, 2, "#f38a68");
  p.rect(x - 9, y + 4, 4, 4, ink);
  p.rect(x + 6, y + 4, 4, 4, ink);
}

function motorcycle(p: Paint, x: number, y: number) {
  p.rect(x - 8, y + 2, 17, 3, "#303a3670");
  p.rect(x - 7, y, 4, 4, ink);
  p.rect(x + 4, y, 4, 4, ink);
  p.shape("#8db272", x - 7, y - 2, x - 2, y - 1, x + 1, y - 4, x + 7, y - 3, x + 6, y + 1, x - 5, y + 1);
  p.rect(x - 2, y - 7, 5, 5, "#b47651");
  p.rect(x, y - 10, 5, 4, "#e3d9b4");
  p.rect(x + 3, y - 8, 2, 1, ink);
}

function festivalFloat(p: Paint, x: number, y: number) {
  p.rect(x - 13, y + 1, 26, 5, "#25393263");
  p.rect(x - 16, y - 1, 32, 2, "#e3b57f");
  p.rect(x - 9, y - 3, 18, 6, "#803e34");
  p.rect(x - 8, y - 5, 16, 2, "#edc173");
  p.shape("#744d46", x - 9, y - 5, x - 7, y - 15, x - 3, y - 23, x + 4, y - 23, x + 8, y - 15, x + 10, y - 5);
  p.rect(x - 6, y - 15, 12, 8, "#9f5542");
  p.rect(x - 2, y - 21, 5, 4, "#e5c77f");
  p.rect(x - 4, y - 14, 2, 4, "#e8be70");
  p.rect(x + 4, y - 13, 2, 4, "#e6c27b");
  p.rect(x - 11, y + 1, 3, 4, ink);
  p.rect(x + 8, y + 1, 3, 4, ink);
}

function person(p: Paint, { x, y, direction, walking }: Walker, time: number, shirt = "#e7bc55") {
  const step = walking ? Math.floor(time / 110) % 3 - 1 : 0;
  p.rect(x - 7, y + 2, 15, 4, "#28312e66");
  p.rect(x - 5, y - 3 + step, 4, 6, "#2e4143");
  p.rect(x + 1, y - 3 - step, 4, 6, "#2e4143");
  p.rect(x - 7, y - 12, 14, 10, ink);
  p.rect(x - 5, y - 11, 10, 8, shirt);
  p.rect(x - 5, y - 20, 10, 10, "#653e30");
  p.rect(x - 6, y - 21, 12, 5, "#9f463b");
  if (direction !== "up") {
    const faceX = direction === "left" ? x - 5 : x - 3;
    p.rect(faceX, y - 16, 8, 5, "#e7b68a");
    p.rect(direction === "right" ? x + 3 : x - 3, y - 15, 1, 2, ink);
    if (direction === "down") p.rect(x + 2, y - 15, 1, 2, ink);
  }
}

export function blocked(x: number, y: number) {
  return x < 9 || x > 580 || y < 15 || y > 373
    || places.some((p) => x + 5 > p.x && x - 5 < p.x + p.w && y + 3 > p.y && y - 3 < p.y + p.h)
    || trees.some(([tx, ty]) => Math.abs(x - tx) < 8 && Math.abs(y - ty - 5) < 8)
    || lamps.some(([lx, ly]) => Math.abs(x - lx) < 6 && Math.abs(y - ly) < 6)
    || (x > 500 && x < 520 && y > 352 && y < 369)
    || (y > 352 && y < 362 && ((x > 475 && x < 490) || (x > 532 && x < 548)));
}

export function drawTownBase(ctx: CanvasRenderingContext2D, season: Season, day: DayTime, festival: boolean) {
  const p = new Paint(ctx);
  p.rect(0, 0, width, height, lawn[season]);
  for (let y = 0; y < height; y += 16) {
    for (let x = 0; x < width; x += 16) {
      const seed = (x * 17 + y * 23) % 113;
      if (seed % 3 === 0) p.rect(x, y, 16, 16, "#fff5bc11");
      p.rect(x + seed % 12, y + seed % 9, 3, 1, "#385a3d35");
      p.rect(x + seed % 12 + 1, y + seed % 9 - 1, 1, 3, "#ecedb549");
    }
  }
  p.rect(584, 0, 8, height, "#748b76");
  p.rect(592, 0, 4, height, "#b7b58f");
  p.rect(596, 0, 44, height, "#4f8585");
  p.rect(599, 0, 3, height, "#82a6a0");
  for (let i = 0; i < 30; i++) p.rect(601 + (i * 17) % 32, i * 13, 6 + i % 5, 1, i % 2 ? "#75a59c" : "#406d73");
  p.rect(0, 140, width, 82, stone);
  p.rect(0, 156, width, 51, road);
  p.rect(0, 157, width, 2, "#858478");
  p.rect(0, 204, width, 2, "#363f3a");
  p.rect(304, 222, 29, height - 222, stone);
  for (let x = 6; x < width; x += 28) {
    p.rect(x, 181, 15, 2, "#dbba70");
    p.rect(x, 145, 14, 1, "#e5d6ad");
    p.rect(x, 214, 14, 1, "#a99b7d");
  }
  for (const x of [89, 309, 521]) {
    p.rect(x - 3, 156, 23, 51, road);
    for (let y = 160; y < 204; y += 7) p.rect(x, y, 17, 4, "#e1d5b4");
  }
  p.fence(585, 144, 55);
  p.fence(585, 208, 55);
  for (const place of places) {
    p.rect(place.x + Math.floor(place.w / 2) - 10, place.y + place.h - 2, 20, place.y < 200 ? 14 : 15, stone);
    building(p, place, day === "night", season === "winter", festival);
  }
  p.rect(park.x, park.y, park.w, park.h, "#b6aa82");
  p.rect(park.x + 3, park.y + 3, park.w - 6, park.h - 6, "#dbcca5");
  for (let x = park.x + 6; x < park.x + park.w - 4; x += 8) {
    p.rect(x, park.y + 19, 5, 1, "#aa9f7b");
    p.rect(x + 2, park.y + 4, 3, 1, "#b5aa85");
  }
  p.shape("#798e79", 503, 352, 516, 352, 521, 357, 521, 364, 516, 368, 503, 368, 498, 364, 498, 357);
  p.rect(502, 356, 15, 8, "#6f9d96");
  p.rect(509, 351, 2, 10, "#c5ded2");
  p.rect(506, 357, 8, 2, "#b6d5cc");
  for (const x of [479, 536]) {
    p.rect(x, 353, 10, 4, "#79553d");
    p.rect(x, 358, 2, 4, "#4d5945");
    p.rect(x + 8, 358, 2, 4, "#4d5945");
  }
}

export function drawTown(ctx: CanvasRenderingContext2D, base: HTMLCanvasElement, player: Walker, season: Season, day: DayTime, time: number, walkTime: number, moving: boolean, festival: boolean) {
  const p = new Paint(ctx);
  ctx.drawImage(base, 0, 0);
  car(p, (time / 29 + 141) % 676 - 18, 169, "#d4ae6e");
  motorcycle(p, (time / 21 + 398) % 676 - 18, 169);
  if (festival) {
    const floatX = 658 - (time / 42 + 201) % 690;
    festivalFloat(p, floatX, 193);
    for (const offset of [-22, 21, 32]) {
      person(p, { x: floatX + offset, y: 195, direction: "left", walking: moving }, time, "#eee4c7");
    }
  } else {
    car(p, 656 - (time / 24 + 74) % 676, 193, "#8da5a0");
  }
  const actors = [{ ...player, shirt: "#e7bc55" }, { x: 36 + (time / 47) % 245, y: 214, direction: "right" as const, walking: moving, shirt: "#d88f72" }];
  actors.sort((a, b) => a.y - b.y);
  let nextActor = 0;
  for (const [x, y] of treesByDepth) {
    while (nextActor < actors.length && actors[nextActor].y < y + 8) {
      const actor = actors[nextActor++];
      person(p, actor, actor.shirt === "#e7bc55" ? walkTime : time, actor.shirt);
    }
    tree(p, x, y, season, moving ? Math.round(Math.sin(time / 420 + x) * 1.2) : 0);
  }
  for (; nextActor < actors.length; nextActor++) person(p, actors[nextActor], walkTime, actors[nextActor].shirt);
  for (const [x, y] of lamps) {
    p.rect(x, y - 16, 2, 17, "#3e5147");
    p.rect(x - 3, y - 17, 8, 3, "#3e5147");
    p.rect(x - 2, y - 14, 6, 3, day === "night" ? "#ffdb80" : "#e2d2a3");
  }
  const wash = { morning: "#ffd48524", noon: "#00000000", evening: "#a04d393f", night: "#18233d91" };
  p.rect(0, 0, width, height, wash[day]);
  if (festival) {
    for (let x = 110; x < 575; x += 24) {
      p.rect(x, 144, 1, 4, "#614e45");
      p.rect(x - 2, 147, 5, 6, day === "night" ? "#ffac65" : "#bd644e");
      p.rect(x - 1, 148, 2, 3, day === "night" ? "#ffe393" : "#eab083");
    }
  }
  if (day === "night") {
    for (const [x, y] of lamps) {
      p.shape("#ffe08a2a", x - 2, y - 13, x + 4, y - 13, x + 12, y + 7, x - 10, y + 7);
      p.rect(x - 2, y - 14, 6, 3, "#ffdc83");
    }
    for (const place of places.filter(({ id }) => ["home", "school", "lab", "arcade"].includes(id))) {
      for (const x of [place.x + 16, place.x + place.w - 29]) p.rect(x, place.y + place.h - 31, 13, 11, "#ffdb805e");
    }
  } else {
    const bird = (time / 27 + 50) % 650;
    const wing = Math.floor(time / 155) % 2 ? 2 : -2;
    for (let i = 0; i < 3; i++) {
      const x = bird + i * 13;
      const y = 28 + i * 5;
      p.rect(x, y + wing, 3, 1, "#eee7ce");
      p.rect(x + 3, y, 3, 1, "#f5edce");
      p.rect(x + 6, y + wing, 3, 1, "#eee7ce");
    }
  }
  if (season === "winter" || season === "spring") {
    for (let i = 0; i < 35; i++) {
      const x = (i * 103 + time / (35 + i % 4)) % width;
      const y = (i * 71 + time / (29 + i % 5)) % height;
      p.rect(x, y, 2, i % 3 ? 1 : 2, season === "winter" ? "#f4efde" : "#ffc2ca");
    }
  }
  if (season === "winter") {
    for (const [x, y] of trees.filter((_, i) => i % 3 === 0)) {
      p.rect(x - 6, y - 5, 2, 2, "#ffc874");
      p.rect(x + 4, y, 2, 2, "#f5b4a1");
    }
  }
}
