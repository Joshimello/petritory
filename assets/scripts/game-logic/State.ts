import {
    PlayerType,
    GameState,
    BoxContent,
    BOARD_INIT,
    BOARD_SIZE,
    Point,
    PIECE_POS,
    BACKTRACK_DIR,
    DIRECTION,
} from "./Constants";
import { GameManager } from "./GameManager";

export class State {
    public gameState: GameState = GameState.UNKNOWN;
    public board: BoxContent[][] = BOARD_INIT;
    public player: PlayerType;
    public piecePos: Point[] = PIECE_POS;

    public legalMoves: DIRECTION[];
    public lastMove: DIRECTION = DIRECTION.NONE;

    constructor(board?: BoxContent[][], player?: PlayerType) {
        if (board) {
            this.board = board;
        }
        if (player) {
            this.player = player;
        }
    }

    getLegalMoves(): void {
        this.gameState = GameState.NONE;

        let curPos: Point = this.piecePos[this.player];
        let oppPos: Point = this.piecePos[1 - this.player];
        let allMoves: DIRECTION[] = [];
        let notBackTrack = this.lastMove == DIRECTION.NONE ? DIRECTION.NONE : BACKTRACK_DIR[this.lastMove];

        // if next step moves the player onto the same row or column as the other player,
        // then the player should move one more step in that direction,
        // provided that doen't move the player out of the board

        // up
        if (notBackTrack != DIRECTION.UP) {
            if (curPos.y - 1 != oppPos.y && curPos.y - 1 >= 0) {
                allMoves.push(DIRECTION.UP);
            } else if (curPos.y - 1 == oppPos.y && curPos.y - 2 >= 0) {
                allMoves.push(DIRECTION.UP);
            }
        }
        // down
        if (notBackTrack != DIRECTION.DOWN) {
            if (curPos.y + 1 != oppPos.y && curPos.y + 1 < BOARD_SIZE) {
                allMoves.push(DIRECTION.DOWN);
            } else if (curPos.y + 1 == oppPos.y && curPos.y + 2 < BOARD_SIZE) {
                allMoves.push(DIRECTION.DOWN);
            }
        }
        // left
        if (notBackTrack != DIRECTION.LEFT) {
            if (curPos.x - 1 != oppPos.x && curPos.x - 1 >= 0) {
                allMoves.push(DIRECTION.LEFT);
            } else if (curPos.x - 1 == oppPos.x && curPos.x - 2 >= 0) {
                allMoves.push(DIRECTION.LEFT);
            }
        }
        // right
        if (notBackTrack != DIRECTION.RIGHT) {
            if (curPos.x + 1 != oppPos.x && curPos.x + 1 < BOARD_SIZE) {
                allMoves.push(DIRECTION.RIGHT);
            } else if (curPos.x + 1 == oppPos.x && curPos.x + 2 < BOARD_SIZE) {
                allMoves.push(DIRECTION.RIGHT);
            }
        }
        this.legalMoves = allMoves;
    }
}
