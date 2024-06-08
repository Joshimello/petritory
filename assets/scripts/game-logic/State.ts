import { _decorator, Component, find, game, Prefab } from "cc";
import {playAudio} from "../playAudio";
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
    PLAYER_NUM,
    HOUSE_MAPPING,
} from "./Constants";
import { GameManager } from "./GameManager";
import { Auth } from "../Auth";
const { ccclass, property } = _decorator;

@ccclass("State")
export class State extends Component {
    // @property(GameManager)
    // gameMgr: GameManager = null!;
    @property()
    Offline: boolean = false;

    @property(playAudio)
    PlayAudio: playAudio = null!;


    // game state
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
    private db: any;
    private gameRef: any;
    private gameStateRef: any;
    private boardRef: any;
    private piecePosRef: any;
    private actionTileRef: any;
    private footprintRef: any;
    private houseRef: any;
    private playerTurnRef: any;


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
        console.log("playMusic");
        this.PlayAudio.playMoveSound();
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
            if (curBox.footprint != this.player) this.footprint[this.player] -= 1;
            curBox.footprint = this.player;
        }
        console.log("footprint: ", this.footprint);
        this.printState();
        // database update
        this.updateStats("board");
        this.updateStats("piecePos");
        this.updateStats("footprint");
        // check if the player wins
        this.checkGameEnd();
    }
    buildHouse(possibleHouse: Point[], houseChosen: number): void {
        const housePos = possibleHouse[houseChosen];
        this.board[housePos.x][housePos.y].house = this.player;
        this.house[this.player] -= 1;

        for (let i = 0; i < BOARD_SIZE; i++) {
            let x = possibleHouse[i].x;
            let y = possibleHouse[i].y;
            if (x == -1) continue;
            else if (this.board[x][y].house == PlayerType.NONE) {
                this.board[x][y].footprint = PlayerType.NONE;
                this.footprint[this.player] += 1;
            }
        }
        // database update
        this.updateStats("board");
        this.updateStats("house");
        this.updateStats("footprint");

        this.printState();
        this.PlayAudio.playFootstepSound();
    }
    tileUpdate(player: PlayerType, tile: number): void {
        this.actionTile[player].splice(this.actionTile[player].indexOf(tile), 1);
        if (this.actionTile[player].length == 0) {
            this.actionTile[player] = [1, 2, 3];
        }
        this.updateStats("actionTile");
    }
    switchPlayer(): void {
        this.lastMove = DIRECTION.NONE;
        this.lastPlayer = this.player;
        this.player = 1 - this.player;
        this.updateStats("player");
    }
    // state checking
    checkHouse(): Point[] {
        let possibleHouse: Point[] = [];
        for (let i = 0; i < BOARD_SIZE; i++) {
            // check columms
            if (
                this.board[0][i].footprint == this.player &&
                this.board[1][i].footprint == this.player &&
                this.board[2][i].footprint == this.player &&
                this.board[3][i].footprint == this.player
            ) {
                //不能連續比較
                let houseString = "";
                for (let j = 0; j < 4; j++) {
                    if (this.board[j][i].house == -1) {
                        //如果這個格子沒有房子
                        possibleHouse.push({ x: j, y: i }); //就把這個格子的座標存進去
                        houseString += HOUSE_MAPPING[j] + ": [" + j + "," + i + "] ";
                    } else {
                        possibleHouse.push({ x: -1, y: -1 }); //就算有房子，還是要push進去，讓 chooseHouse 時可以抓錯
                    }
                }
                console.log(
                    "You can build a house at site " + houseString + ", please choose a site using a, b, c, or d."
                );
                return possibleHouse;
            }
            // check rows
            if (
                this.board[i][0].footprint == this.player &&
                this.board[i][1].footprint == this.player &&
                this.board[i][2].footprint == this.player &&
                this.board[i][3].footprint == this.player
            ) {
                let houseString = "";
                for (let j = 0; j < 4; j++) {
                    if (this.board[i][j].house == -1) {
                        possibleHouse.push({ x: i, y: j });
                        houseString += HOUSE_MAPPING[j] + ": [" + i + "," + j + "] ";
                    } else {
                        possibleHouse.push({ x: -1, y: -1 });
                    }
                }
                console.log(
                    "You can build a house at site " + houseString + ", please choose a site using a, b, c, or d."
                );
                return possibleHouse;
            }
        }
        return possibleHouse;
    }
    checkGameEnd(): GameState {
        if (this.footprint[this.player] == 0 || this.house[this.player] == 0) {
            this.gameState = GameState.WIN;
            this.updateStats("gameState");
            return GameState.WIN;
        }
        // set database win condition and winner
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

    // database
    databaseInit(): void {
        this.Offline = false;
        const auth = find("Auth").getComponent(Auth);

        this.db = firebase.database();
        const room = auth.getRoomRef();
        const roomPath = "rooms/" + room + "/game/";
        this.gameRef = this.db.ref(roomPath);
        this.gameRef.set({
            gameState: this.gameState,
            board: this.board,
            piecePos: this.piecePos,
            footprint: this.footprint,
            house: this.house,
            actionTile: this.actionTile,
            playerTurn: PlayerType.CAT,
        });

        this.gameStateRef = this.db.ref(roomPath + "gameState");
        this.boardRef = this.db.ref(roomPath + "board");
        this.piecePosRef = this.db.ref(roomPath + "piecePos");
        this.actionTileRef = this.db.ref(roomPath + "actionTile");
        this.footprintRef = this.db.ref(roomPath + "footprint");
        this.houseRef = this.db.ref(roomPath + "house");
        this.playerTurnRef = this.db.ref(roomPath + "playerTurn");

        
        this.gameStateRef.on("value", (snapshot: any) => {
            this.gameState = snapshot.val();
        });
        this.boardRef.on("value", (snapshot: any) => {
            this.board = snapshot.val();
        });
        this.piecePosRef.on("value", (snapshot: any) => {
            this.piecePos = snapshot.val();
        });
        this.actionTileRef.on("value", (snapshot: any) => {
            this.actionTile = snapshot.val();
        });
        this.footprintRef.on("value", (snapshot: any) => {
            this.footprint = snapshot.val();
        });
        this.houseRef.on("value", (snapshot: any) => {
            this.house = snapshot.val();
        });
        this.playerTurnRef.on("value", (snapshot: any) => {
            this.player = snapshot.val();
        });
    }
    updateStats(stats: string): void {
        if (this.Offline) return;
        switch (stats) {
            case "gameState":
                this.gameStateRef.set(this.gameState);
                break;
            case "board":
                this.boardRef.set(this.board);
                break;
            case "piecePos":
                this.piecePosRef.set(this.piecePos);
                break;
            case "actionTile":
                this.actionTileRef.set(this.actionTile);
                break;
            case "footprint":
                this.footprintRef.set(this.footprint);
                break;
            case "house":
                this.houseRef.set(this.house);
                break;
            case "player":
                console.log("set player: ", this.player);
                this.playerTurnRef.set(this.player);
                break;
        }
    }
}
