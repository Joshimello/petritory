import { _decorator, Component, input, Input, EventKeyboard, KeyCode, Node, game } from "cc";
const { ccclass, property } = _decorator;

type BoxContent = {
    p: number; //player
    f: number; //footprint
    h: number; //house
};

//state is an array of 16 elements, each element is an BoxContent object
type state = BoxContent[][];

@ccclass("StateMachine")
export class StateMachine extends Component {
    private gameState: any;
    private boardState: state = [];
    private isStarted: boolean = false; // both players are ready
    private isWaiting: boolean = false; // both players are ready

    // game const
    private player: number;
    private cat: number = 0;
    private dog: number = 1;
    private house: number[] = [4, 4]; // [cat, dog]
    private footprint: number[] = [9, 9];
    private actionTile: number[][] = [
        [1, 3],
        [1, 2, 3],
    ];
    private position: number[][] = [
        [1, 1],
        [2, 2],
    ];

    private choosingAction: boolean = false;
    private actionChosen: number = -1;
    private actionPromise: Promise<void>; //void表示這個Promise不會回傳任何東西
    private actionResolve: () => void; //用來存放resolve函數，當玩家選擇完action後，呼叫resolve函數，結束這個Promise

    private choosingDir: boolean = false;
    private dirChosen: number = -1;
    private dirPromise: Promise<void>;
    private dirResolve: () => void;
    private dirMapping: string[] = ["↑", "↓", "←", "→"];
    private possibleDir: number[];
    private stepLeft: number;
    private lastDir: number;

    private choosingHouse: boolean = false;
    private houseChosen: number;
    private housePromise: Promise<void>;
    private houseResolve: () => void;
    private houseMapping: string[] = ["a", "b", "c", "d"];
    private possibleHouse: number[][] = []; //要 = [] 才能 push 東西進去

    // database
    private db: any = firebase.database();
    private gameRef: any = this.db.ref("game");
    private gameStartRef: any = this.db.ref("game/isStarted");
    private boardRef: any = this.db.ref("game/board");
    private pawnPositionRef: any = this.db.ref("game/pawnPosition");
    private playersRef: any = this.db.ref("players");
    private statusRef: any = this.db.ref("game/statuses");

    onLoad(): void {
        // init board
        this.boardInit();
        this.stateInit();

        // listen to key down event
        input.on(Input.EventType.KEY_DOWN, this.onKeyDown, this);
        input.on(Input.EventType.KEY_DOWN, this.chooseAction, this);

        // listen to game state change
        this.gameRef.on("value", (snapshot: any) => {
            this.gameState = snapshot.val();
            this.gameStatusCheck();
        });
        this.boardRef.on("value", (snapshot: any) => {
            this.boardState = snapshot.val();
        });
        this.pawnPositionRef.on("value", (snapshot: any) => {
            this.position = snapshot.val();
        });
        this.statusRef.on("value", (snapshot: any) => {
            const statuses = snapshot.val();
            this.footprint = statuses.footprints;
            this.house = statuses.houses;
        });
        // get player id (need modify...)
        this.playersRef.on("value", (snapshot: any) => {
            const playerRef = this.db.ref("players/" + firebase.auth().currentUser.uid);
            if (playerRef) {
                playerRef.on("value", (snapshot: any) => {
                    const player = snapshot.val();
                    if (player) this.player = player.id;
                });
            }
        });
    }

    // event
    onKeyDown(event: EventKeyboard) {
        if (this.choosingAction == true) {
            switch (event.keyCode) {
                case KeyCode.DIGIT_1:
                    this.actionChosen = 1;
                    break;
                case KeyCode.DIGIT_2:
                    this.actionChosen = 2;
                    break;
                case KeyCode.DIGIT_3:
                    this.actionChosen = 3;
                    break;
                default:
                    return;
            }
            if (!this.actionTile[this.player].includes(this.actionChosen)) {
                console.log("You don't have this tile now, please choose another tile");
                return;
            }
            //這個Promise已經被建立
            this.actionResolve(); //呼叫resolve函數，結束這個Promise
            this.actionResolve = null; //清空resolve函數
            this.choosingAction = false;
        } else if (this.choosingDir == true) {
            switch (event.keyCode) {
                case KeyCode.ARROW_UP:
                    this.dirChosen = 0;
                    break;
                case KeyCode.ARROW_DOWN:
                    this.dirChosen = 1;
                    break;
                case KeyCode.ARROW_LEFT:
                    this.dirChosen = 2;
                    break;
                case KeyCode.ARROW_RIGHT:
                    this.dirChosen = 3;
                    break;
                //如果印出來的方向右跟下顛倒、左跟上顛倒，就要改成下面的寫法
                // case KeyCode.ARROW_UP:
                //     this.dirChosen = 2;
                //     break;
                // case KeyCode.ARROW_DOWN:
                //     this.dirChosen = 3;
                //     break;
                // case KeyCode.ARROW_LEFT:
                //     this.dirChosen = 0;
                //     break;
                // case KeyCode.ARROW_RIGHT:
                //     this.dirChosen = 1;
                //     break;
                // default:
                //     return;
            }
            if (!this.possibleDir.includes(this.dirChosen)) {
                console.log("You can't go this way now, please choose another direction");
                return;
            }
            this.dirResolve();
            this.dirResolve = null;
            this.choosingDir = false;
        } else if (this.choosingHouse == true) {
            switch (event.keyCode) {
                case KeyCode.KEY_A:
                    this.houseChosen = this.houseMapping.indexOf("a");
                    break;
                case KeyCode.KEY_B:
                    this.houseChosen = this.houseMapping.indexOf("b");
                    break;
                case KeyCode.KEY_C:
                    this.houseChosen = this.houseMapping.indexOf("c");
                    break;
                case KeyCode.KEY_D:
                    this.houseChosen = this.houseMapping.indexOf("d");
                    break;
                default:
                    return;
            }
            if (this.possibleHouse[this.houseChosen][0] == -1) {
                console.log("This site already has a house, please choose another site");
                return;
            }
            this.houseResolve();
            this.houseResolve = null;
            this.choosingHouse = false;
        } else {
            return;
        }
    }

    // game logic
    findPossibleDir() {
        //往上是y-1，往下是 y+1，往左是 x-1，往右是 x+1
        //往上0，往下1，往左2，往右3
        let otherPlayer = this.player == this.cat ? this.dog : this.cat;
        let otherX = this.position[otherPlayer][0];
        let otherY = this.position[otherPlayer][1];
        let nowX = this.position[this.player][0];
        let nowY = this.position[this.player][1];
        let noBackTrack = this.lastDir == 0 ? 1 : this.lastDir == 1 ? 0 : this.lastDir == 2 ? 3 : this.lastDir == 3 ? 2 : null; //不能走回頭路
        this.possibleDir = [];
        //if next step moves the player onto the same row or column as the other player, then the player should move one more step in that direction, provided that doen't move the player out of the board
        if (noBackTrack != 0) {
            if (nowY - 1 != otherY && nowY - 1 >= 0) {
                this.possibleDir.push(0); //up
            } else if (nowY - 1 == otherY && nowY - 2 >= 0) {
                this.possibleDir.push(0); //up
            }
        }
        if (noBackTrack != 1) {
            if (nowY + 1 != otherY && nowY + 1 <= 3) {
                this.possibleDir.push(1); //down
            } else if (nowY + 1 == otherY && nowY + 2 <= 3) {
                this.possibleDir.push(1); //down
            }
        }
        if (noBackTrack != 2) {
            if (nowX - 1 != otherX && nowX - 1 >= 0) {
                this.possibleDir.push(2); //left
            } else if (nowX - 1 == otherX && nowX - 2 >= 0) {
                this.possibleDir.push(2); //left
            }
        }
        if (noBackTrack != 3) {
            if (nowX + 1 != otherX && nowX + 1 <= 3) {
                this.possibleDir.push(3); //right
            } else if (nowX + 1 == otherX && nowX + 2 <= 3) {
                this.possibleDir.push(3); //right
            }
        }
        // print this.actionTile[player], but change 0 to "up", 1 to "down", 2 to "left", 3 to "right" using dirMapping
        let tileString = "";
        for (let i = 0; i < this.possibleDir.length; i++) {
            tileString += this.dirMapping[this.possibleDir[i]] + " ";
        }
        console.log("Possible directions: " + tileString);
    }

    async checkHouse() {
        //when a player has 4 footprints in a row or column, the player can build a house
        for (let i = 0; i < 4; i++) {
            //check columns
            if (
                this.boardState[0][i].f == this.player &&
                this.boardState[1][i].f == this.player &&
                this.boardState[2][i].f == this.player &&
                this.boardState[3][i].f == this.player
            ) {
                //不能連續比較
                let houseString = "";
                for (let j = 0; j < 4; j++) {
                    if (this.boardState[j][i].h == -1) {
                        //如果這個格子沒有房子
                        this.possibleHouse.push([j, i]);
                        houseString += this.houseMapping[j] + ": [" + j + "," + i + "] ";
                    } else {
                        this.possibleHouse.push([-1, -1]); //就算有房子，還是要push進去，讓 chooseHouse 時可以抓錯
                    }
                }
                console.log("You can build a house at site " + houseString + ", please choose a site using a, b, c, or d.");
                await this.chooseHouse();
                this.printState();
                return;
            }
            // check rows
            if (
                this.boardState[i][0].f == this.player &&
                this.boardState[i][1].f == this.player &&
                this.boardState[i][2].f == this.player &&
                this.boardState[i][3].f == this.player
            ) {
                let houseString = "";
                for (let j = 0; j < 4; j++) {
                    if (this.boardState[i][j].h == -1) {
                        this.possibleHouse.push([i, j]);
                        houseString += this.houseMapping[j] + ": [" + i + "," + j + "] ";
                    } else {
                        this.possibleHouse.push([-1, -1]);
                    }
                }
                console.log("You can build a house at site " + houseString + ", please choose a site using a, b, c, or d.");
                await this.chooseHouse();
                this.printState();
                return;
            }
        }
    }

    checkGameEnd() {
        //when a player has no more footprints or houses, the game ends
        if (this.footprint[this.player] == 0 || this.house[this.player] == 0) {
            this.gameState.isEnd = true;
            this.gameState.winner = this.player;
            this.gameRef.set(this.gameState);
            this.gameEnding();
        } 
    }
    gameEnding() {
        console.log((this.gameState.winner == this.cat ? "Cat wins " : "Dog wins "));
    }

    async chooseAction(e : EventKeyboard) {
        if (this.choosingAction == true) {
            switch (e.keyCode) {
                case KeyCode.DIGIT_1:
                    this.actionChosen = 1;
                    break;
                case KeyCode.DIGIT_2:
                    this.actionChosen = 2;
                    break;
                case KeyCode.DIGIT_3:
                    this.actionChosen = 3;
                    break;
                default:
                    return;
            }
            if (!this.actionTile[this.player].includes(this.actionChosen)) {
                console.log("You don't have this tile now, please choose another tile");
                return;
            }
            this.choosingAction = false;

        //wait until the player chooses an action
        // return new Promise<void>(async (resolve) => {
        //     this.printTile(this.player);
        //     // console.log("Please choose an action: ");
        //     this.actionPromise = new Promise((actionResolve) => {
        //         this.actionResolve = actionResolve; //將resolve函數存入this.actionResolve
        //     });
        //     this.choosingAction = true;
        //     await this.actionPromise; //等待直到玩家選擇完action，才繼續執行下面的程式碼
        //     // console.log("You have chosen: "+ this.actionChosen);
        //     //remove the chosen tile from the player's hand
        //     this.actionTile[this.player].splice(this.actionTile[this.player].indexOf(this.actionChosen), 1);
        //     this.stepLeft = this.actionChosen;
        //     resolve();
        // });
    }

    async chooseDir() {
        return new Promise<void>(async (resolve) => {
            // console.log("Please choose a direction: ");
            this.dirPromise = new Promise((dirResolve) => {
                this.dirResolve = dirResolve; //將resolve函數存入this.actionResolve
            });
            this.choosingDir = true;
            await this.dirPromise; //等待直到玩家選擇完action，才繼續執行下面的程式碼
            // 在 onKeyDown 裡面有檢查是否選擇的方向是合法的
            this.lastDir = this.dirChosen; //記錄這一步的方向，下一步不能走回頭路
            // console.log("You have chosen to move: "+ this.dirMapping[this.dirChosen]);
            resolve();
        });
    }

    movePawn(dir: number) {
        let otherPlayer = this.player == this.cat ? this.dog : this.cat;
        let nowX = this.position[this.player][0];
        let nowY = this.position[this.player][1];
        this.boardState[nowX][nowY].p = -1;
        let otherX = this.position[otherPlayer][0];
        let otherY = this.position[otherPlayer][1];

        switch (dir) {
            case 0: //up
                this.position[this.player][1] -= 1;
                if (this.position[this.player][1] == otherY) {
                    this.position[this.player][1] -= 1; //在 findPossibleDir 裡面已經確保不會走到地圖外
                }
                break;
            case 1: //down
                this.position[this.player][1] += 1;
                if (this.position[this.player][1] == otherY) {
                    this.position[this.player][1] += 1;
                }
                break;
            case 2: //left
                this.position[this.player][0] -= 1;
                if (this.position[this.player][0] == otherX) {
                    this.position[this.player][0] -= 1;
                }
                break;
            case 3: //right
                this.position[this.player][0] += 1;
                if (this.position[this.player][0] == otherX) {
                    this.position[this.player][0] += 1;
                }
                break;
        }

        let newX = this.position[this.player][0];
        let newY = this.position[this.player][1];
        this.boardState[newX][newY].p = this.player;

        this.pawnPositionRef.set(this.position);
        this.boardRef.set(this.boardState);

        //after moving the pawn, the player leaves a footprint or replaces the other player's footprint
        if (this.boardState[newX][newY].h == -1) {
            //if the square doesn't contain a house, then the player can leave a footprint
            if (this.boardState[newX][newY].f == -1) {
                //if the square is empty, then the player simply leaves a footprint
                this.boardState[newX][newY].f = this.player;
                this.footprint[this.player] -= 1;
            } else if (this.boardState[newX][newY].f == otherPlayer) {
                //if the square is occupied by the other player's footprint, then the player replaces the footprint
                this.boardState[newX][newY].f = this.player;
                this.footprint[otherPlayer] += 1;
                this.footprint[this.player] -= 1;
            }
            const newStatuses = {
                footprints: this.footprint,
                houses: this.house,
            };
            this.statusRef.set(newStatuses);
            this.boardRef.set(this.boardState);
        }
        this.checkGameEnd();
    }

    async chooseHouse() {
        return new Promise<void>(async (resolve) => {
            // console.log("Please choose site a, b, c, or d to build a house:");
            this.housePromise = new Promise((houseResolve) => {
                this.houseResolve = houseResolve; //將resolve函數存入this.houseResolve
            });
            this.choosingHouse = true;
            await this.housePromise; //等待直到玩家選擇完house的位置，才繼續執行下面的程式碼
            // console.log("You have chosen to build at site ["+ this.possibleHouse[this.houseChosen]+"]");
            this.boardState[this.possibleHouse[this.houseChosen][0]][this.possibleHouse[this.houseChosen][1]].h = this.player;
            this.house[this.player] -= 1;
            // console.log("You have "+this.house[this.player]+" houses left");
            //retrieve the footprints on the same row or column of the new house, provided that the square is not occupied by another house
            for (let i = 0; i < 4; i++) {
                let x = this.possibleHouse[i][0]; //第i個可能的房子的x座標
                let y = this.possibleHouse[i][1];
                if (x == -1) {
                    //如果這個格子已經有房子了就跳過（在放進可能列表時，有房子的地方是[-1,-1]），不然會出錯
                    continue;
                } else if (this.boardState[x][y].h == -1) {
                    //如果這個格子沒有房子就收回腳印（在放進可能列表時已經確保這個格子有腳印）
                    this.boardState[x][y].f = -1;
                    this.footprint[this.player] += 1;
                }
            }
            const newStatuses = {
                footprints: this.footprint,
                houses: this.house,
            };
            this.statusRef.set(newStatuses);
            this.boardRef.set(this.boardState);
            
            this.possibleHouse = []; //reset possibleHouse
            this.houseChosen = null; //reset houseChosen
            this.checkGameEnd();
            resolve();
        });
    }

    async turn() {
        //turn for one player, switch player after the turn
        if (this.player == this.gameState.playerTurn) {
            await this.chooseAction();
            while (this.stepLeft > 0) {
                this.printState();
                console.log("You have " + this.stepLeft + " steps left, please choose a direction using arrow keys.");
                this.findPossibleDir();
                await this.chooseDir(); //這會記錄玩家選擇的方向, 下一步 findPossibleDir 時不能走回頭路
                this.movePawn(this.dirChosen);
                this.stepLeft -= 1;
            }
            if (this.gameState.isEnd == true) {
                //如果在移動的過程中遊戲結束，就不用再檢查是否可以建房子
                return;
            }
            //check if the player can build a house
            await this.checkHouse();
            await this.checkHouse(); // in case the player builds two houses in the same turn
            //checkHouse 裡面會 this.printState()，所以這裡不用再 printState
            //if the player's hand is empty, reset the hand
            if (this.actionTile[this.player].length == 0) {
                this.actionTile[this.player] = [1, 2, 3];
            }
            this.lastDir = null; //reset lastDir
            this.gameState.playerTurn = this.player == this.cat ? this.dog : this.cat;
            this.gameRef.set(this.gameState);
        } else {
            console.log("Waiting for the other player to finish the turn");
            await new Promise<void>((resolve) => {
                this.gameRef.on("value", (snapshot: any) => {
                    const tmp = snapshot.val();
                    if (tmp.playerTurn == this.player){
                        resolve();
                    }
                    else if (tmp.isEnd == true) {
                        this.gameEnding();
                        resolve();
                    }
                });
            });
        }
    }

    async play() {
        while (this.gameState.isEnd == false) {
            console.log("Player " + this.player + "'s turn");
            console.log("You have " + this.footprint[this.player] + " footprints and " + this.house[this.player] + " houses left.");
            await this.turn();
        }
    }
    // misc
    // check game status whenever game state changes
    gameStatusCheck(): void {
        // game start, terminate, end

        if (this.gameState.isReady && this.isStarted == false) {
            console.log("Game start!");
            this.gameState.isStarted = true;
            this.isStarted = true;
            this.gameRef.set(this.gameState);
            this.play();
        } else if (this.gameState.isReady == false && this.isStarted == true) {
            console.log("Player left, game end!");
            this.gameState.isStarted = false;
            this.isStarted = false;
            this.gameRef.set(this.gameState);
        }
    }
    stateInit(): void {
        const playerFootprints = [9, 9];
        const playerHouses = [4, 4];
        this.gameState = {
            statuses: {
                footprints: playerFootprints,
                houses: playerHouses,
            },
            pawnPosition: this.position,
            board: this.boardState,
            isEnd: false,
            isReady: false,
            isStarted: false,
            winner: -1,
            playerTurn: 0,
        };
        this.gameRef.set(this.gameState);
    }
    boardInit(): void {
        for (let i = 0; i < 4; i++) {
            this.boardState[i] = [];
            for (let j = 0; j < 4; j++) {
                if (i == 1 && j == 1) {
                    this.boardState[i][j] = { p: this.cat, f: -1, h: -1 };
                } else if (i == 2 && j == 2) {
                    this.boardState[i][j] = { p: this.dog, f: -1, h: -1 };
                } else {
                    this.boardState[i][j] = { p: -1, f: -1, h: -1 };
                }
            }
        }
        this.boardRef.set(this.boardState);
    }
    printTile(activePlayer: number) {
        console.log("Your tiles: " + this.actionTile[activePlayer] + ", please choose a tile using 1, 2, or 3");
    }
    printState() {
        for (let j = 0; j < 4; j++) {
            // console.log(JSON.stringify(this.state[i])+" "+ i); // stringify是將物件轉成字串，可以印在同一行，+i 是為了不要讓一樣的兩行被省
            let rowString = "|";
            for (let i = 0; i < 4; i++) {
                if (this.boardState[i][j].p == -1) {
                    rowString += "_";
                } else if (this.boardState[i][j].p == this.cat) {
                    rowString += "C";
                } else if (this.boardState[i][j].p == this.dog) {
                    rowString += "D";
                }
                if (this.boardState[i][j].f == -1) {
                    rowString += "_";
                } else if (this.boardState[i][j].f == this.cat) {
                    rowString += "c";
                } else if (this.boardState[i][j].f == this.dog) {
                    rowString += "d";
                }
                if (this.boardState[i][j].h == -1) {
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
