// interfaces
export interface BoxContent {
    player: PlayerType;
    footprint: PlayerType;
    house: PlayerType; // index to Point
}
export interface Point {
    x: number;
    y: number;
}

// stats
export const PLAYER_NUM = 2;
export const BOARD_SIZE = 4;
export const HOUSE_NUM = 4;
export const FOOTPRINT_NUM = 9;
// initial
export const TILE_INIT: number[][] = [
    [1, 3],
    [1, 2, 3],
];
export const PIECE_POS: Point[] = [
    { x: 1, y: 1 }, // CAT
    { x: 2, y: 2 }, // DOG
];
export enum PlayerType {
    NONE = -1,
    CAT,
    DOG,
}
export const BOARD_INIT: BoxContent[][] = [
    [
        // row 0
        { player: PlayerType.NONE, footprint: PlayerType.NONE, house: PlayerType.NONE },
        { player: PlayerType.NONE, footprint: PlayerType.NONE, house: PlayerType.NONE },
        { player: PlayerType.NONE, footprint: PlayerType.NONE, house: PlayerType.NONE },
        { player: PlayerType.NONE, footprint: PlayerType.NONE, house: PlayerType.NONE },
    ],
    [
        // row 1
        { player: PlayerType.NONE, footprint: PlayerType.NONE, house: PlayerType.NONE },
        { player: PlayerType.CAT, footprint: PlayerType.NONE, house: PlayerType.NONE },
        { player: PlayerType.NONE, footprint: PlayerType.NONE, house: PlayerType.NONE },
        { player: PlayerType.NONE, footprint: PlayerType.NONE, house: PlayerType.NONE },
    ],
    [
        // row 2
        { player: PlayerType.NONE, footprint: PlayerType.NONE, house: PlayerType.NONE },
        { player: PlayerType.NONE, footprint: PlayerType.NONE, house: PlayerType.NONE },
        { player: PlayerType.DOG, footprint: PlayerType.NONE, house: PlayerType.NONE },
        { player: PlayerType.NONE, footprint: PlayerType.NONE, house: PlayerType.NONE },
    ],
    [
        // row 3
        { player: PlayerType.NONE, footprint: PlayerType.NONE, house: PlayerType.NONE },
        { player: PlayerType.NONE, footprint: PlayerType.NONE, house: PlayerType.NONE },
        { player: PlayerType.NONE, footprint: PlayerType.NONE, house: PlayerType.NONE },
        { player: PlayerType.NONE, footprint: PlayerType.NONE, house: PlayerType.NONE },
    ],
];
export enum DIRECTION {
    NONE = -1,
    UP,
    DOWN,
    LEFT,
    RIGHT,
}
export const DIR_MAP: string[] = ["↑", "↓", "←", "→"];
export const HOUSE_MAPPING: string[] = ["a", "b", "c", "d"];
export const BACKTRACK_DIR: DIRECTION[] = [DIRECTION.DOWN, DIRECTION.UP, DIRECTION.RIGHT, DIRECTION.LEFT];
export enum GameMode {
    NONE = -1,
    PVP,
    PVE,
}
export enum GameState {
    UNKNOWN = 0,
    WIN,
    HOUSEBUILD,
    NONE,
}
// index to Point
export const POS_TABLE: Point[] = [
    { x: 0, y: 0 }, // 0
    { x: 1, y: 0 }, // 1
    { x: 2, y: 0 }, // 2
    { x: 3, y: 0 }, // 3
    { x: 0, y: 1 }, // 4
    { x: 1, y: 1 }, // 5
    { x: 2, y: 1 }, // 6
    { x: 3, y: 1 }, // 7
    { x: 0, y: 2 }, // 8
    { x: 1, y: 2 }, // 9
    { x: 2, y: 2 }, // 10
    { x: 3, y: 2 }, // 11
    { x: 0, y: 3 }, // 12
    { x: 1, y: 3 }, // 13
    { x: 2, y: 3 }, // 14
    { x: 3, y: 3 }, // 15
];
