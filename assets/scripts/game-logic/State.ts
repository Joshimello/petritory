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
    TILE_INIT,
    HOUSE_NUM,
    FOOTPRINT_NUM,
    DIR_MAP,
} from "./Constants";
import { GameManager } from "./GameManager";

export class State {
    public gameState: GameState = GameState.UNKNOWN;
    public board: BoxContent[][] = BOARD_INIT;
    public player: PlayerType = PlayerType.CAT;
    public lastPlayer: PlayerType = PlayerType.DOG;
    public piecePos: Point[] = PIECE_POS;

    // player state
    public actionTile: number[][] = TILE_INIT;
    public house: number[] = [HOUSE_NUM, HOUSE_NUM];
    public footprint: number[] = [FOOTPRINT_NUM, FOOTPRINT_NUM];

    public legalMoves: DIRECTION[];
    public lastMove: DIRECTION = DIRECTION.NONE;

    // database
    private db: any = firebase.database();
    private boardRef: any = this.db.ref("game/board");
    private piecePosRef: any = this.db.ref("game/pawnPosition");

    constructor(board?: BoxContent[][], player?: PlayerType) {
        if (board) {
            this.board = board;
        } else {
            this.board = BOARD_INIT
        }
        if (player) {
            this.player = player;
        } else {
            this.player = PlayerType.CAT;
        }
        this.boardRef.set(this.board);
    }

    getLegalMoves(): void {
        this.gameState = GameState.NONE;

        let curPos: Point = this.piecePos[this.player];
        let oppPos: Point = this.piecePos[1 - this.player];
        let allMoves: DIRECTION[] = [];
        let notBackTrack = this.lastMove == DIRECTION.NONE ? DIRECTION.NONE : BACKTRACK_DIR[this.lastMove];
        console.log("notBackTrack: ", DIR_MAP[notBackTrack]);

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
    // state update
    makeMove(move: DIRECTION): void {
        this.lastMove = move;
        let curPos: Point = this.piecePos[this.player];
        let oppPos: Point = this.piecePos[1 - this.player];

        this.board[curPos.x][curPos.y].player = PlayerType.NONE;
        switch (move) {
            case DIRECTION.UP:
                curPos.y -= 1;
                if (curPos.y == oppPos.y) curPos.y -= 1;
                break;
            case DIRECTION.DOWN:
                curPos.y += 1;
                if (curPos.y == oppPos.y) curPos.y += 1;
                break;
            case DIRECTION.LEFT:
                curPos.x -= 1;
                if (curPos.x == oppPos.x) curPos.x -= 1;
                break;
            case DIRECTION.RIGHT:
                curPos.x += 1;
                if (curPos.x == oppPos.x) curPos.x += 1;
                break;
        }
        this.board[curPos.x][curPos.y].player = this.player;

        // footprint setting
        let curBox = this.board[curPos.x][curPos.y];
        if (curBox.house == PlayerType.NONE) {
            if (curBox.footprint == 1 - this.player) this.footprint[1 - this.player] += 1;
            curBox.footprint = this.player;
            this.footprint[this.player] -= 1;
        }
        this.printState();
        // database update
        this.boardRef.set(this.board);
        this.piecePosRef.set(this.piecePos);

        // check if the player wins
        this.checkGameEnd();
    }
    tileUpdate(player: PlayerType, tile: number): void {
        this.actionTile[player].splice(this.actionTile[player].indexOf(tile), 1);
        if (this.actionTile[player].length == 0) {
            this.actionTile[player] = [1, 2, 3];
        }
    }
    switchPlayer(): void {
        this.lastMove = DIRECTION.NONE;
        this.lastPlayer = this.player;
        this.player = 1 - this.player;
    }
    // state checking
    checkGameEnd(): GameState {
        if (this.footprint[this.player] == 0 || this.house[this.player] == 0) {
            this.gameState = GameState.WIN;
            return GameState.WIN;
        }
    }
    // output
    printTile(activePlayer: number) {
        console.log("Your tiles: " + this.actionTile[activePlayer] + ", please choose a tile using 1, 2, or 3");
    }
    printState() {
        for (let j = 0; j < 4; j++) {
            // console.log(JSON.stringify(this.state[i])+" "+ i); // stringify是將物件轉成字串，可以印在同一行，+i 是為了不要讓一樣的兩行被省
            let rowString = "|";
            for (let i = 0; i < 4; i++) {
                if (this.board[i][j].player == -1) {
                    rowString += "_";
                } else if (this.board[i][j].player == PlayerType.CAT) {
                    rowString += "C";
                } else if (this.board[i][j].player == PlayerType.DOG) {
                    rowString += "D";
                }
                if (this.board[i][j].footprint == -1) {
                    rowString += "_";
                } else if (this.board[i][j].footprint == PlayerType.CAT) {
                    rowString += "c";
                } else if (this.board[i][j].footprint == PlayerType.DOG) {
                    rowString += "d";
                }
                if (this.board[i][j].house == -1) {
                    rowString += "_";
                } else {
                    rowString += "^";
                }
                rowString += "|";
            }
            rowString += j;
            console.log(rowString);
        }
    }
}
