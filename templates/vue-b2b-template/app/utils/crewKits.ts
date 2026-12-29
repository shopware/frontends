export type CrewPiece = {
  productNumber: string;
  image: string;
  left: number;
  top: number;
  width: number;
  rotate?: number;
  enter: "top" | "left" | "right" | "bottom";
  depth: number;
  blend?: boolean;
};

export type CrewKit = {
  id: "site" | "warehouse" | "winter" | "cleaning";
  color: string;
  dark?: boolean;
  pieces: CrewPiece[];
};

const trousers = (top: number): CrewPiece => ({
  productNumber: "WS-WW-004",
  image: "ws-ww-004",
  left: 31,
  top,
  width: 39,
  enter: "bottom",
  depth: 4,
});

const gloves = (
  productNumber: string,
  [left, right]: [number, number],
  top: number,
  width: number,
): CrewPiece[] => [
  {
    productNumber,
    image: `${productNumber.toLowerCase()}-left`,
    left,
    top,
    width,
    rotate: 188,
    enter: "left",
    depth: 16,
  },
  {
    productNumber,
    image: `${productNumber.toLowerCase()}-right`,
    left: right,
    top,
    width,
    rotate: 172,
    enter: "right",
    depth: 16,
  },
];

const piece = (
  productNumber: string,
  left: number,
  top: number,
  width: number,
  enter: CrewPiece["enter"],
  depth: number,
): CrewPiece => ({
  productNumber,
  image: productNumber.toLowerCase(),
  left,
  top,
  width,
  enter,
  depth,
});

export const crewKits: CrewKit[] = [
  {
    id: "site",
    color: "#FFC21A",
    pieces: [
      piece("WS-HD-001", 31, 0, 38, "top", 18),
      trousers(49),
      piece("WS-FW-004", 26, 84, 48, "bottom", 8),
      piece("WS-WW-002", 19, 13.5, 62, "left", 8),
      piece("WS-WW-001", 23.5, 15, 53, "right", 11),
      ...gloves("WS-GL-002", [12, 74], 49, 14),
    ],
  },
  {
    id: "warehouse",
    color: "#FF8A3D",
    pieces: [
      piece("WS-HD-003", 34, 1, 32, "top", 16),
      trousers(46),
      piece("WS-FW-001", 24, 85, 52, "bottom", 8),
      piece("WS-WW-006", 20, 13, 60, "left", 9),
      piece("WS-HD-006", 35, 0, 30, "top", 20),
      ...gloves("WS-GL-001", [10, 76], 40, 14),
    ],
  },
  {
    id: "winter",
    color: "#12305C",
    dark: true,
    pieces: [
      trousers(49),
      piece("WS-FW-005", 25, 83, 50, "bottom", 8),
      piece("WS-WW-003", 17, 3, 66, "right", 10),
      piece("WS-HD-002", 33, -1, 34, "top", 18),
      ...gloves("WS-GL-006", [12, 73], 53, 15),
    ],
  },
  {
    id: "cleaning",
    color: "#8FD9BC",
    pieces: [
      trousers(46),
      piece("WS-FW-006", 29, 76, 42, "bottom", 8),
      piece("WS-WW-006", 20, 14, 60, "left", 9),
      { ...piece("WS-HD-005", 30, -1, 40, "top", 18), blend: true },
      ...gloves("WS-GL-005", [10, 78], 39, 12),
    ],
  },
];

export function getKitProductNumbers(kit: CrewKit) {
  return [...new Set(kit.pieces.map((piece) => piece.productNumber))];
}
