// interfaces
export interface BoxContent {
    player: PlayerType;
    footprint: PlayerType;
    house: PlayerType;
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
