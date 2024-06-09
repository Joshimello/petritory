import {
    _decorator,
    Component,
    EventKeyboard,
    Input,
    input,
    KeyCode,
    Prefab,
    Node,
    Animation,
    geometry,
    Button,
    Label,
    SkeletalAnimation,
    BoxCollider,
    find,
    director,
} from "cc";
import { State } from "./State";
import { DIR_MAP, DIRECTION, GameMode, GameState, HOUSE_MAPPING, PlayerType, Point } from "./Constants";
import { RandomPlayer } from "./ai/RandomPlayer";
import {playAudio} from "../playAudio";
import { ActorController } from "../ActorController";
const { ccclass, property } = _decorator;

@ccclass("GameManager")
export class GameManager extends Component {
    @property()
    Offline: boolean = false;
    @property()
    DebugMode: boolean = false;
    @property(State)
    game: State = null!;
    @property(Node)
    playerA: Node = null!;
    @property(Node)
    playerB: Node = null!;
    @property(Node)
    canvas: Node = null!;
    @property(playAudio)
    PlayAudio: playAudio = null!;

    private player: PlayerType = PlayerType.NONE;
    private mode: GameMode = GameMode.NONE;
    private isStarted: boolean = false;

    private roomPath: any;
    private db: any;
    private gameRef: any;

    onLoad(): void {
        // listen to game state change (online)
    }
    async start() {
        if (this.Offline) {
            // this.mode = await this.requestGameMode();
            // this.runGame();
        } else {
            this.mode = GameMode.PVP;
        }
    }

    onlineButtonClick() {
        this.PlayAudio.playClickSound();
        this.Offline = false;
        const authNode = find("Auth");
        authNode.active = true;
        this.db = firebase.database();

        // toggle online for other node

        const phaseOne = this.canvas.getChildByName("Menu").getChildByName("Phase1");
        this.mode = GameMode.PVP;
        this.switchMode("online");
    }

    offlineButtonClick() {
        this.PlayAudio.playClickSound();
        this.Offline = true;
        this.switchMode("offline");
    }

    switchMode(mode?: string) {
        const phaseOne = this.canvas.getChildByName("Menu").getChildByName("Phase1");
        const menu = this.canvas.getChildByName("Menu");
        if (mode == "online") {
            phaseOne.getComponent(Animation).play("UI fade-002");
            phaseOne.getChildByName("OnlineButton").getComponent(Button).interactable = false;
            phaseOne.getChildByName("OfflineButton").getComponent(Button).interactable = false;
        } else if (mode == "offline") {
            menu.getChildByName("Phase1").getComponent(Animation).play("UI fade");
            setTimeout(() => {
                menu.getChildByName("Phase1").active = false;
            }, 750);
            setTimeout(() => {
                menu.getChildByName("Phase2").active = true;
                menu.getChildByName("Phase2").getComponent(Animation).play("UI fade-in-001");
            }, 750);
        }
    }

    PVPButtonClick() {
        this.PlayAudio.playClickSound();
        this.mode = GameMode.PVP;
        this.runGame();
    }

    PVEButtonClick() {
        this.PlayAudio.playClickSound();
        this.mode = GameMode.PVE;
        this.runGame();
    }

    runGame(player?: PlayerType): void {
        console.log("Game started");
        this.PlayAudio.stopAllAudio();
        this.PlayAudio.playGameStart();
        //play bgm after 1 sec
        setTimeout(() => {
            this.PlayAudio.playGameBGM();
        }, 1000);
        
        this.isStarted = true;
        if (!this.Offline) {
            const phaseOne = this.canvas.getChildByName("Menu").getChildByName("Phase1");
            phaseOne.active = false;
        }

        if (player != PlayerType.NONE) {
            this.player = player;
            this.logDebug("Player chose ", player == PlayerType.CAT ? "CAT" : "DOG");
        }

        const phaseTwo = this.canvas.getChildByName("Menu").getChildByName("Phase2");
        phaseTwo.getComponent(Animation).play("UI fade-001");
        this.canvas.getChildByName("Menu").getChildByName("UIBtn").getComponent(Animation).play("UI fade-003");
        setTimeout(() => {
            this.canvas.getChildByName("Menu").active = false;
            this.canvas.getChildByName("GameUI").active = true;
            }, 750);
            
        this.logDebug("Game mode: ", this.mode);
        switch (this.mode) {
            case GameMode.PVE:
                setTimeout(() => {
                    this.canvas.getChildByName("3D Camera").getComponent(Animation).play("Camera1");
                }, 500);
                this.canvas
                    .getChildByName("GameUI")
                    .getChildByName("Tip")
                    .getComponent(Label).string = `Select your side by clicking the character:`;

                this.versusAI();
                break;
            case GameMode.PVP:
                setTimeout(() => {
                    this.canvas.getChildByName("3D Camera").getComponent(Animation).play("Camera2");
                }, 500);

                this.versusPlayer();
                break;
        }
    }
    // game mode
    async versusAI(playerChosen: PlayerType = PlayerType.NONE) {
        if (playerChosen == PlayerType.NONE) {
            playerChosen = await this.requestPlayerSide();
        }
        console.log("Player chose ", playerChosen == PlayerType.CAT ? "CAT" : "DOG");

        setTimeout(() => {
            this.canvas.getChildByName("3D Camera").getComponent(Animation).play("Camera3");
        }, 500);

        const ai = new RandomPlayer();
        ai.player = 1 - playerChosen;
        // ai plays first if player chose DOG
        if (ai.player == PlayerType.CAT) {
            console.log("AI plays first");
            await this.moveAction("AI", ai);
            this.game.switchPlayer();
        }

        while (this.game.gameState != GameState.WIN) {
            setTimeout(() => {
                this.PlayAudio.playHouseSound();
            }, 500);
            console.log("Player", this.game.player, "'s turn");
            this.propertyLeft(playerChosen);
            // piece move
            await this.moveAction("Player");
            if (this.gameEnd("Player", playerChosen)) break;
            // house building
            await this.houseAction("Player");
            if (this.gameEnd("Player", playerChosen)) break;

            // switch player
            this.game.switchPlayer();

            // AI's turn
            this.propertyLeft(1 - playerChosen);
            await this.moveAction("AI", ai);
            if (this.gameEnd("AI", 1 - playerChosen)) break;
            await this.houseAction("AI", ai);
            if (this.gameEnd("AI", 1 - playerChosen)) break;

            // switch player
            this.game.switchPlayer();
        }
    }
    async versusPlayer() {
        if (this.Offline) {
            while (this.game.gameState != GameState.WIN) {
                setTimeout(() => {
                    this.PlayAudio.playHouseSound();
                }, 500);
                console.log("Player ", this.game.player, "'s turn");
                this.propertyLeft(this.game.player);
                // piece move
                await this.moveAction("Player");
                if (this.gameEnd("Player", this.game.player)) break;
                // house building
                await this.houseAction("Player");
                if (this.gameEnd("Player", this.game.player)) break;

                // switch player
                this.game.switchPlayer();
            }
        } else {
            // online mode
            this.game.databaseInit();
            while (this.game.gameState != GameState.WIN && this.isStarted) {
                console.log("this.player: ", this.player, "game.player: ", this.game.player);
                if (this.player == this.game.player) {
                    console.log("Your turn");
                    this.propertyLeft(this.game.player);
                    // piece move
                    await this.moveAction("Player");
                    if (this.gameEnd("Player", this.game.player)) break;
                    // house building
                    await this.houseAction("Player");
                    if (this.gameEnd("Player", this.game.player)) break;

                    // switch player
                    this.game.switchPlayer();
                    this.canvas.getChildByName("GameUI").getChildByName("Tip").getComponent(Label).string = `Waiting for another player to move...`;
                } else {
                    console.log("Waiting for opponent's move...");
                    await new Promise<void>((resolve) => {
                        this.gameRef.on("value", (snapshot: any) => {
                            const gameStats = snapshot.val();
                            if (gameStats.playerTurn == this.player) {
                                this.game.player = this.player;
                                console.log(`${gameStats.playerTurn} ready to move`);
                                resolve();
                            } else if (gameStats.gameState == GameState.WIN) {
                                this.gameEnd("Player", this.game.player);
                                director.loadScene("Lose");
                                resolve();
                            } 
                        });
                    });
                }
            }
            director.loadScene("Win");
        }
    }
    // request input
    async requestKeyDown(): Promise<KeyCode> {
        return new Promise<KeyCode>((resolve) => {
            const keydownHandler = (event: EventKeyboard) => {
                this.logDebug("Key down: ", event.keyCode);
                resolve(event.keyCode);
            };
            input.once(Input.EventType.KEY_DOWN, keydownHandler, this);
        });
    }
    async requestGameMode(): Promise<GameMode> {
        while (true) {
            console.log("Choose game mode: 1. Versus AI, 2. Versus Player");
            const key = await this.requestKeyDown();
            switch (key) {
                case KeyCode.DIGIT_1:
                    return GameMode.PVE;
                case KeyCode.DIGIT_2:
                    return GameMode.PVP;
            }
            console.log("Invalid input");
        }
    }

    selectedSide = PlayerType.NONE;
    selectSide(side: PlayerType) {
        this.selectedSide = side;
    }

    async requestPlayerSide(): Promise<PlayerType> {
        this.selectedSide = PlayerType.NONE;
        this.playerA.getComponent(BoxCollider).enabled = true;
        this.playerB.getComponent(BoxCollider).enabled = true;

        while (this.selectedSide == PlayerType.NONE) {
            await new Promise((resolve) => setTimeout(resolve, 100));
        }

        this.PlayAudio.playGameStart();

        const selectedSide = this.selectedSide;

        this.playerA.getComponent(BoxCollider).enabled = false;
        this.playerB.getComponent(BoxCollider).enabled = false;
        
        if (selectedSide == PlayerType.CAT) {
            this.playerA.getComponentInChildren(SkeletalAnimation).play('Cafe_Reaction');
            setTimeout(() => {
                this.playerA.getComponentInChildren(SkeletalAnimation).crossFade('Cafe_Idle', 1000);
            }, 2000);
        }
        else {
            this.playerB.getComponentInChildren(SkeletalAnimation).play('Cafe_Reaction');
            setTimeout(() => {
                this.playerB.getComponentInChildren(SkeletalAnimation).crossFade('Cafe_Idle', 1000);
            }, 2000);
        }
        
        this.selectedSide = PlayerType.NONE;
        return selectedSide;
        // while (true) {
        //     console.log("Choose your side: 1. CAT (Move First), 2. DOG");
        //     const key = await this.requestKeyDown();
        //     switch (key) {
        //         case KeyCode.DIGIT_1:
        //             return PlayerType.CAT;
        //         case KeyCode.DIGIT_2:
        //             return PlayerType.DOG;
        //     }
        //     console.log("Invalid input");
        // }
    }
    async requestStep(actionTile: number[]): Promise<number> {
        while (true) {
            console.log("Choose your steps: ", actionTile.join(", "));
            const key = await this.requestKeyDown();
            let stepChosen: number = 0;
            switch (key) {
                case KeyCode.DIGIT_1:
                    stepChosen = 1;
                    break;
                case KeyCode.DIGIT_2:
                    stepChosen = 2;
                    break;
                case KeyCode.DIGIT_3:
                    stepChosen = 3;
                    break;
            }
            if (actionTile.includes(stepChosen)) return stepChosen;
            console.log("Invalid input");
        }
    }

    selectedPos: [number, number] = [-1, -1];
    selectPos(x: number, y: number) {
        this.selectedPos = [x, y];
    }

    async requestMove(legalMoves: DIRECTION[]): Promise<DIRECTION> {

        const playerPos = this.game.piecePos[this.game.player]
        const enemyPos = this.game.piecePos[1 - this.game.player]

        const enemyAbove = enemyPos.y == playerPos.y - 1;
        const enemyBelow = enemyPos.y == playerPos.y + 1;
        const enemyLeft = enemyPos.x == playerPos.x - 1;
        const enemyRight = enemyPos.x == playerPos.x + 1;

        let legalPos: Record<number, string> = {}

        legalMoves.forEach((dir) => {
            if (dir == DIRECTION.UP) {
                legalPos[dir] = `${playerPos.x}:${playerPos.y-1 - (enemyAbove ? 1 : 0)}`;
                find(`Plane/Tile_${playerPos.x}:${playerPos.y-1 - (enemyAbove ? 1 : 0)}`)
                    .getChildByName('Highlight').active = true;
                console.log(legalPos)
            }
            else if (dir == DIRECTION.DOWN) {
                legalPos[dir] = `${playerPos.x}:${playerPos.y+1 + (enemyBelow ? 1 : 0)}`;
                find(`Plane/Tile_${playerPos.x}:${playerPos.y+1 + (enemyBelow ? 1 : 0)}`)
                    .getChildByName('Highlight').active = true;
            }
            else if (dir == DIRECTION.LEFT) {
                legalPos[dir] = `${playerPos.x-1 - (enemyLeft ? 1 : 0)}:${playerPos.y}`;
                find(`Plane/Tile_${playerPos.x-1 - (enemyLeft ? 1 : 0)}:${playerPos.y}`)
                    .getChildByName('Highlight').active = true;
            }
            else if (dir == DIRECTION.RIGHT) {
                legalPos[dir] = `${playerPos.x+1 + (enemyRight ? 1 : 0)}:${playerPos.y}`;
                find(`Plane/Tile_${playerPos.x+1 + (enemyRight ? 1 : 0)}:${playerPos.y}`)
                    .getChildByName('Highlight').active = true;
            }
        })

        let legalMovesStr = legalMoves.map((dir) => DIR_MAP[dir]).join(", ");
        let selectedMove: DIRECTION = DIRECTION.NONE;
        this.selectedPos = [-1, -1];

        while (true) {

            await new Promise((resolve) => setTimeout(resolve, 100));
            
            if (this.selectedPos[0] != -1) {
                if (Object.values(legalPos).includes(`${this.selectedPos[0]}:${this.selectedPos[1]}`)) {
                    const idx = Object.values(legalPos).indexOf(`${this.selectedPos[0]}:${this.selectedPos[1]}`);
                    selectedMove = parseInt(Object.keys(legalPos)[idx]);
                }
                else {
                    this.selectedPos = [-1, -1];
                }
            }

            // console.log("Legal moves: ", legalMovesStr);
            // const key = await this.requestKeyDown();
            // switch (key) {
            //     case KeyCode.ARROW_UP:
            //         if (legalMoves.includes(DIRECTION.UP)) {
            //             selectedMove = DIRECTION.UP;
            //         }
            //         break;
            //     case KeyCode.ARROW_DOWN:
            //         if (legalMoves.includes(DIRECTION.DOWN)) {
            //             selectedMove = DIRECTION.DOWN;
            //         }
            //         break;
            //     case KeyCode.ARROW_LEFT:
            //         if (legalMoves.includes(DIRECTION.LEFT)) {
            //             selectedMove = DIRECTION.LEFT;
            //         }
            //         break;
            //     case KeyCode.ARROW_RIGHT:
            //         if (legalMoves.includes(DIRECTION.RIGHT)) {
            //             selectedMove = DIRECTION.RIGHT;
            //         }
            //         break;
            // }
            if (selectedMove == DIRECTION.NONE) {
                console.log("Invalid input");
            }
            else {
                break
            }            
        }

        legalMoves.forEach((dir) => {
            if (dir == DIRECTION.UP) {
                find(`Plane/Tile_${playerPos.x}:${playerPos.y-1 - (enemyAbove ? 1 : 0)}`)
                    .getChildByName('Highlight').active = false;
            }
            else if (dir == DIRECTION.DOWN) {
                find(`Plane/Tile_${playerPos.x}:${playerPos.y+1 + (enemyBelow ? 1 : 0)}`)
                    .getChildByName('Highlight').active = false;
            }
            else if (dir == DIRECTION.LEFT) {
                find(`Plane/Tile_${playerPos.x-1 - (enemyLeft ? 1 : 0)}:${playerPos.y}`)
                    .getChildByName('Highlight').active = false;
            }
            else if (dir == DIRECTION.RIGHT) {
                find(`Plane/Tile_${playerPos.x+1 + (enemyRight ? 1 : 0)}:${playerPos.y}`)
                    .getChildByName('Highlight').active = false;
            }
        })

        this.selectedPos = [-1, -1];
        return selectedMove;

    }
    async requestHouse(possibleHouse: Point[]): Promise<number> {
        for (let i = 0; i < possibleHouse.length; i++) {
            if (possibleHouse[i].x != -1) {
                find(`Plane/Tile_${possibleHouse[i].x}:${possibleHouse[i].y}`).getChildByName('Highlight').active = true;
            }
        }

        while (true) {

            let houseChosen: number = -1;

            await new Promise((resolve) => setTimeout(resolve, 100));

            if (this.selectPos[0] != -1) {
                for (let i = 0; i < possibleHouse.length; i++) {
                    if (possibleHouse[i].x == this.selectedPos[0] && possibleHouse[i].y == this.selectedPos[1]) {
                        houseChosen = i;
                        break;
                    }
                }
                if (houseChosen == -1) {
                    this.selectedPos = [-1, -1];
                }
            }

            // const key = await this.requestKeyDown();
            // switch (key) {
            //     case KeyCode.KEY_A:
            //         houseChosen = HOUSE_MAPPING.indexOf("a");
            //         break;
            //     case KeyCode.KEY_B:
            //         houseChosen = HOUSE_MAPPING.indexOf("b");
            //         break;
            //     case KeyCode.KEY_C:
            //         houseChosen = HOUSE_MAPPING.indexOf("c");
            //         break;
            //     case KeyCode.KEY_D:
            //         houseChosen = HOUSE_MAPPING.indexOf("d");
            //         break;
            //     default:
            // }
            if (houseChosen == -1 || possibleHouse[houseChosen].x == -1) {
                // setting by state.checkHouse()
                console.log("Invalid house choice");
            } else {
                for (let i = 0; i < possibleHouse.length; i++) {
                    if (possibleHouse[i].x != -1) {
                        find(`Plane/Tile_${possibleHouse[i].x}:${possibleHouse[i].y}`).getChildByName('Highlight').active = false;
                    }
                }
                return houseChosen;
            }
        }
    }

    clickedButton: number = -1;
    buttonClick(event: any, customEventData: string) {
        this.clickedButton = parseInt(customEventData);
    }

    // game progress
    async moveAction(player: string, ai?: RandomPlayer): Promise<void> {
        if (player == "AI") {
            this.canvas.getChildByName("GameUI").getChildByName("Tip").getComponent(Label).string = `Player ${
                this.game.player == 0 ? "Cat" : "Dog"
            }'s turn`;
            // AI move
            let step = ai.getStep(this.game.actionTile[ai.player]);
            this.game.tileUpdate(ai.player, step);

            while (step--) {
                this.logDebug("AI chose step: ", step + 1);
                await new Promise((resolve) => setTimeout(resolve, 1000));
                this.game.makeMove(ai.getMove(this.game));

                if (this.gameEnd("AI", ai.player)) break;
            }
        } else {
            this.canvas.getChildByName("GameUI").getChildByName("Tip").getComponent(Label).string = `Player ${
                this.game.player == 0 ? "Cat" : "Dog"
            }'s turn, choose a step count:`;
            await new Promise((resolve) => setTimeout(resolve, 1000));

            this.canvas
                .getChildByName("GameUI")
                .getComponentsInChildren(Button)
                .forEach((element, idx) => {
                    if (this.game.actionTile[this.game.player].includes(idx + 1)) {
                        element.interactable = true;
                    } else {
                        element.interactable = false;
                    }
                });

            while (this.clickedButton == -1) {
                await new Promise((resolve) => setTimeout(resolve, 100));
            }
            this.PlayAudio.playClickSound();
            let step = this.clickedButton;

            this.clickedButton = -1;

            this.canvas
                .getChildByName("GameUI")
                .getComponentsInChildren(Button)
                .forEach((element, idx) => {
                    element.interactable = false;
                });

            // let step = await this.requestStep(this.game.actionTile[this.game.player]);
            this.game.tileUpdate(this.game.player, step);

            while (step--) {
                this.canvas.getChildByName("GameUI").getChildByName("Tip").getComponent(Label).string = `Player ${
                    this.game.player == 0 ? "Cat" : "Dog"
                }'s turn, ${step + 1} step left, choose a direction using arrow keys:`;

                this.game.printState();
                console.log(`You have ${step + 1} step left, please choose a direction using arrow keys:`);

                this.game.getLegalMoves();
                const move = await this.requestMove(this.game.legalMoves);
                this.logDebug("Player chose move: ", DIR_MAP[move]);
                this.game.makeMove(move);

                if (this.gameEnd("AI", this.game.player)) break;
            }
        }
    }
    async houseAction(player: string, ai?: RandomPlayer): Promise<void> {
        
        const possibleHouse = this.game.checkHouse();
        let houseChosen: number;
        if (possibleHouse.length == 0) {
            return;
        } 
            
        this.canvas.getChildByName("GameUI").getChildByName("Tip").getComponent(Label).string = `Player ${
            this.game.player == 0 ? "Cat" : "Dog"
        }'s turn, choose a house to build:`;
        if (player == "AI") {
            this.logDebug("AI's turn to build a house");
            houseChosen = ai.getHouseChoice(possibleHouse);
            await new Promise((resolve) => setTimeout(resolve, 1000));
            this.logDebug("AI chose house: ", HOUSE_MAPPING[houseChosen]);
        } else houseChosen = await this.requestHouse(possibleHouse);

        this.logDebug("ready to build house");
        this.game.buildHouse(possibleHouse, houseChosen);
    }
    gameEnd(player: string, playerType: PlayerType): boolean {
        
        if (this.game.checkGameEnd() == GameState.WIN) {
            let winner: string = playerType == PlayerType.CAT ? "Cat" : "Dog";
            console.log(`${winner} wins!`);
            this.PlayAudio.stopAllAudio();
            this.PlayAudio.playGameOver();

            this.canvas.getChildByName("GameUI").getChildByName("Tip").getComponent(Label).string = `${winner} wins!`;
            
            return true;
        }
        return false;
    }
    terminate(): void {
        this.isStarted = false;
        console.log("Game terminated");
    }
    // misc
    propertyLeft(player: PlayerType): void {
        if (player == PlayerType.NONE) return;
        if (player == PlayerType.CAT) {
            this.canvas.getChildByName('GameUI').getChildByName('CatTip').getComponent(Label).string = `CAT \nFootprints left: ${this.game.footprint[player]} \nHouses left: ${this.game.house[player]}`;
        }
        else {
            this.canvas.getChildByName('GameUI').getChildByName('DogTip').getComponent(Label).string = `DOG \nFootprints left: ${this.game.footprint[player]} \nHouses left: ${this.game.house[player]}`;
        }
        console.log(
            `Player ${player} has ${this.game.footprint[player]} footprints and ${this.game.house[player]} houses left!`
        );
    }
    logDebug(...data: any[]): void {
        if (this.DebugMode) {
            console.log(data);
        }
    }
    checkStarted(): boolean {
        return this.isStarted;
    }
    setRoomPath(path: any): void {
        this.roomPath = path;
        this.gameRef = this.db.ref(path + "/game");
    }
}
