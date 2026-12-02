/**
 * Fixed card arrangements for the "All" board. Each layout tiles a 4-column grid with
 * exactly 14 slots and ends flat (every column 16 rows tall), so the closing row of four
 * equal cards sits under it with no holes. Surprise me picks a different layout.
 *
 * A slot is written as [column, width, height] and is stacked onto that column (or both
 * columns, for width 2) in order. placeLayout() turns that into explicit grid positions.
 */

type Spec = [col: number, w: 1 | 2, h: number][];

export const COLS = 4;
export const ROWS = 16;

const SPECS: Spec[] = [
  // 1: big photo top left
  [[1, 2, 5], [3, 1, 4], [4, 1, 6], [1, 1, 4], [2, 1, 3], [3, 1, 3], [4, 1, 5], [2, 1, 4], [1, 1, 3], [3, 1, 5], [4, 1, 5], [1, 1, 4], [2, 1, 4], [3, 1, 4]],
  // 2: wide card across the middle
  [[1, 1, 5], [2, 1, 3], [3, 1, 4], [4, 1, 4], [2, 1, 4], [3, 1, 3], [4, 1, 4], [1, 1, 6], [2, 2, 5], [4, 1, 4], [4, 1, 4], [1, 1, 5], [2, 1, 4], [3, 1, 4]],
  // 3: wide top right, wide lower left
  [[1, 1, 4], [2, 1, 3], [3, 2, 6], [2, 1, 4], [1, 1, 3], [1, 2, 5], [3, 1, 3], [4, 1, 4], [4, 1, 3], [3, 1, 4], [3, 1, 3], [4, 1, 3], [1, 1, 4], [2, 1, 4]],
  // 4: no wide cards, staggered columns
  [[1, 1, 5], [2, 1, 5], [3, 1, 4], [4, 1, 4], [3, 1, 4], [2, 1, 3], [1, 1, 6], [4, 1, 6], [2, 1, 5], [3, 1, 3], [1, 1, 5], [2, 1, 3], [3, 1, 5], [4, 1, 6]],
  // 5: two wide cards stepping down
  [[1, 2, 5], [3, 1, 3], [4, 1, 3], [3, 2, 5], [1, 1, 4], [2, 1, 4], [1, 1, 3], [2, 1, 3], [3, 1, 4], [4, 1, 5], [1, 1, 4], [2, 1, 4], [3, 1, 4], [4, 1, 3]],
  // 6: wide photo centred on top
  [[1, 1, 4], [2, 2, 6], [4, 1, 3], [4, 1, 5], [1, 1, 4], [2, 1, 5], [3, 1, 3], [1, 1, 4], [3, 1, 4], [4, 1, 4], [1, 1, 4], [2, 1, 5], [3, 1, 3], [4, 1, 4]],
];

export type Slot = { col: number; row: number; w: number; h: number };

function placeLayout(spec: Spec): Slot[] {
  const height = Array(COLS + 1).fill(0);
  const slots = spec.map(([col, w, h]) => {
    const row = Math.max(height[col], w === 2 ? height[col + 1] : 0);
    if (w === 2 && height[col] !== height[col + 1] && process.env.NODE_ENV !== "production") {
      console.warn("Explore layout: wide slot over uneven columns", spec);
    }
    for (let c = col; c < col + w; c++) height[c] = row + h;
    return { col, row: row + 1, w, h };
  });
  if (process.env.NODE_ENV !== "production" && height.slice(1).some((v) => v !== ROWS)) {
    console.warn("Explore layout: columns do not end flat", height.slice(1));
  }
  // reading order: top to bottom, then left to right
  return slots.sort((a, b) => a.row - b.row || a.col - b.col);
}

export const LAYOUTS = SPECS.map(placeLayout);
