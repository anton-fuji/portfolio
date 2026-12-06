import type { ConstellationId } from "../types";

// Skills の星図に使う実在の星座。座標は主な星のおおよその赤経（時）と赤緯（度）。
export interface ConstellationStar {
  name: string;
  ra: number;
  dec: number;
}

export interface Constellation {
  name: string;
  stars: ConstellationStar[];
  // 星座線。stars のインデックスの組
  lines: [number, number][];
  // SKILL_LAYERS の skills を順に載せる星のインデックス
  slots: number[];
  // ラベルを通常（星座の中心から外向き）と逆側に出す星のインデックス。重なり回避用
  flipLabels?: number[];
  mine?: boolean;
}

export const CONSTELLATIONS: Record<ConstellationId, Constellation> = {
  gemini: {
    name: "Gemini",
    stars: [
      { name: "Castor", ra: 7.576, dec: 31.89 },
      { name: "Pollux", ra: 7.755, dec: 28.03 },
      { name: "Mebsuta", ra: 6.732, dec: 25.13 },
      { name: "Tejat", ra: 6.383, dec: 22.51 },
      { name: "Wasat", ra: 7.335, dec: 21.98 },
      { name: "Alhena", ra: 6.629, dec: 16.4 },
      { name: "τ Gem", ra: 7.186, dec: 30.25 },
      { name: "ι Gem", ra: 7.429, dec: 27.8 },
    ],
    lines: [
      [0, 6],
      [6, 2],
      [2, 3],
      [1, 7],
      [7, 4],
      [4, 5],
      [6, 7],
    ],
    // 双子の一等星に Go と Rust
    slots: [0, 1, 5],
    mine: true,
  },
  carina: {
    name: "Carina",
    stars: [
      { name: "Canopus", ra: 6.399, dec: -52.7 },
      { name: "Miaplacidus", ra: 9.22, dec: -69.72 },
      { name: "Avior", ra: 8.375, dec: -59.51 },
      { name: "Aspidiske", ra: 9.285, dec: -59.28 },
      { name: "θ Car", ra: 10.716, dec: -64.39 },
      { name: "υ Car", ra: 9.785, dec: -65.07 },
      { name: "ω Car", ra: 10.229, dec: -70.04 },
      { name: "χ Car", ra: 7.946, dec: -52.98 },
    ],
    lines: [
      [0, 7],
      [7, 2],
      [2, 3],
      [3, 5],
      [5, 4],
      [4, 6],
      [6, 1],
      [1, 2],
    ],
    slots: [0, 2, 1, 3, 4],
  },
  aquarius: {
    name: "Aquarius",
    stars: [
      { name: "Sadalsuud", ra: 21.526, dec: -5.57 },
      { name: "Sadalmelik", ra: 22.096, dec: -0.32 },
      { name: "Skat", ra: 22.911, dec: -15.82 },
      { name: "Sadachbia", ra: 22.361, dec: -1.39 },
      { name: "ζ Aqr", ra: 22.481, dec: -0.02 },
      { name: "η Aqr", ra: 22.589, dec: -0.12 },
      { name: "π Aqr", ra: 22.421, dec: 1.38 },
      { name: "λ Aqr", ra: 22.877, dec: -7.58 },
      { name: "Albali", ra: 20.795, dec: -9.5 },
    ],
    lines: [
      [8, 0],
      [0, 1],
      [1, 3],
      [3, 4],
      [4, 5],
      [4, 6],
      [3, 7],
      [7, 2],
    ],
    slots: [1, 0],
    flipLabels: [1],
  },
  lyra: {
    name: "Lyra",
    stars: [
      { name: "Vega", ra: 18.616, dec: 38.78 },
      { name: "ε Lyr", ra: 18.739, dec: 39.67 },
      { name: "ζ Lyr", ra: 18.746, dec: 37.61 },
      { name: "Sheliak", ra: 18.835, dec: 33.36 },
      { name: "Sulafat", ra: 18.982, dec: 32.69 },
      { name: "δ Lyr", ra: 18.908, dec: 36.9 },
    ],
    lines: [
      [0, 1],
      [0, 2],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 2],
    ],
    slots: [0, 2, 3, 4, 5],
    flipLabels: [3],
  },
  pictor: {
    name: "Pictor",
    stars: [
      { name: "α Pic", ra: 6.803, dec: -61.94 },
      { name: "β Pic", ra: 5.788, dec: -51.07 },
      { name: "γ Pic", ra: 5.83, dec: -56.17 },
    ],
    lines: [
      [0, 2],
      [2, 1],
    ],
    slots: [0, 1, 2],
  },
};
