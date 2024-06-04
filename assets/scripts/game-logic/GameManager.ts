import { _decorator, Component, EventKeyboard, Input, input, KeyCode } from "cc";
import { State } from "./State";
import { DIR_MAP, DIRECTION, GameMode, GameState, HOUSE_MAPPING, PlayerType, Point } from "./Constants";
import { RandomPlayer } from "./ai/RandomPlayer";
const { ccclass, property } = _decorator;

@ccclass("GameManager")
export class GameManager extends Component {
    @property()
    DebugMode: boolean = false;

    private mode: GameMode = GameMode.NONE;

    private choosingAction: boolean = false;
    private choosingDir: boolean = false;
    private choosingHouse: boolean = false;
    private actionChosen: number = -1;
    private dirChosen: DIRECTION = -1;
    private houseChosen: number = -1;

    onLoad(): void {
        // listen to game state change (online)
    }

    async start() {
        this.mode = await this.requestGameMode();
        this.runGame();
    }

    runGame(): void {
        console.log("Game started");
        let game: State = new State();

        this.logDebug("Game mode: ", this.mode);
        switch (this.mode) {
            case GameMode.PVE:
                this.versusAI(game);
                break;
            case GameMode.PVP:
                this.versusPlayer(game);
                break;
        }
    }

    async versusAI(game: State) {
        const playerChosen = await this.requestPlayerSide();
        console.log("Player chose ", playerChosen == PlayerType.CAT ? "CAT" : "DOG");

        const ai = new RandomPlayer();
        ai.player = 1 - playerChosen;
        // ai plays first if player chose DOG
        if (ai.player == PlayerType.CAT) {
            console.log("AI plays first");
            await this.moveAction(game, "AI", ai);
            game.switchPlayer();
        }

        while (game.gameState != GameState.WIN) {
            console.log("Player", game.player, "'s turn");
            this.propertyLeft(game, playerChosen);
            // piece move
            await this.moveAction(game, "Player");
            if (this.gameEnd(game, "Player", playerChosen)) break;
            // house building
            await this.houseAction(game, "Player");
            if (this.gameEnd(game, "Player", playerChosen)) break;

            // switch player
            game.switchPlayer();

            // AI's turn
            this.propertyLeft(game, 1 - playerChosen);
            await this.moveAction(game, "AI", ai);
            if (this.gameEnd(game, "AI", 1 - playerChosen)) break;
            await this.houseAction(game, "AI", ai);
            if (this.gameEnd(game, "AI", 1 - playerChosen)) break;

            // switch player
            game.switchPlayer();
        }
    }

    async versusPlayer(game: State) {
        while (game.gameState != GameState.WIN) {
            console.log("Player ", game.player, "'s turn");
            this.propertyLeft(game, game.player);
            // piece move
            await this.moveAction(game, "Player");
            if (this.gameEnd(game, "Player", game.player)) break;
            // house building
            await this.houseAction(game, "Player");
            if (this.gameEnd(game, "Player", game.player)) break;

            // switch player
            game.switchPlayer();
        }
    }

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
    async requestPlayerSide(): Promise<PlayerType> {
        while (true) {
            console.log("Choose your side: 1. CAT (Move First), 2. DOG");
            const key = await this.requestKeyDown();
            switch (key) {
                case KeyCode.DIGIT_1:
                    return PlayerType.CAT;
                case KeyCode.DIGIT_2:
                    return PlayerType.DOG;
            }
            console.log("Invalid input");
        }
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
    async requestMove(legalMoves: DIRECTION[]): Promise<DIRECTION> {
        let legalMovesStr = legalMoves.map((dir) => DIR_MAP[dir]).join(", ");
        while (true) {
            console.log("Legal moves: ", legalMovesStr);
            const key = await this.requestKeyDown();
            switch (key) {
                case KeyCode.ARROW_UP:
                    if (legalMoves.includes(DIRECTION.UP)) {
                        return DIRECTION.UP;
                    }
                    break;
                case KeyCode.ARROW_DOWN:
                    if (legalMoves.includes(DIRECTION.DOWN)) {
                        return DIRECTION.DOWN;
                    }
                    break;
                case KeyCode.ARROW_LEFT:
                    if (legalMoves.includes(DIRECTION.LEFT)) {
                        return DIRECTION.LEFT;
                    }
                    break;
                case KeyCode.ARROW_RIGHT:
                    if (legalMoves.includes(DIRECTION.RIGHT)) {
                        return DIRECTION.RIGHT;
                    }
                    break;
            }
            console.log("Invalid input");
        }
    }
    async requestHouse(possibleHouse: Point[]): Promise<number> {
        while (true) {
            const key = await this.requestKeyDown();
            let houseChosen: number = -1;
            switch (key) {
                case KeyCode.KEY_A:
                    houseChosen = HOUSE_MAPPING.indexOf("a");
                    break;
                case KeyCode.KEY_B:
                    houseChosen = HOUSE_MAPPING.indexOf("b");
                    break;
                case KeyCode.KEY_C:
                    houseChosen = HOUSE_MAPPING.indexOf("c");
                    break;
                case KeyCode.KEY_D:
                    houseChosen = HOUSE_MAPPING.indexOf("d");
                    break;
                default:
            }
            if (houseChosen == -1 || possibleHouse[houseChosen].x == -1) {
                // setting by state.checkHouse()
                console.log("Invalid house choice");
            } else {
                return houseChosen;
            }
        }
    }
    // game progress
    async moveAction(game: State, player: string, ai?: RandomPlayer): Promise<void> {
        if (player == "AI") {
            // AI move
            let step = ai.getStep(game.actionTile[ai.player]);
            game.tileUpdate(ai.player, step);

            while (step--) {
                this.logDebug("AI chose step: ", step + 1);
                await new Promise((resolve) => setTimeout(resolve, 1000));
                game.makeMove(ai.getMove(game));
            }
        } else {
            let step = await this.requestStep(game.actionTile[game.player]);
            game.tileUpdate(game.player, step);

            while (step--) {
                game.printState();
                console.log(`You have ${step + 1} step left, please choose a direction using arrow keys:`);

                game.getLegalMoves();
                const move = await this.requestMove(game.legalMoves);
                this.logDebug("Player chose move: ", DIR_MAP[move]);
                game.makeMove(move);
            }
        }
    }
    async houseAction(game: State, player: string, ai?: RandomPlayer): Promise<void> {
        const possibleHouse = game.checkHouse();
        let houseChosen: number;
        if (possibleHouse.length == 0) return;
        if (player == "AI") {
            this.logDebug("AI's turn to build a house");
            houseChosen = ai.getHouseChoice(possibleHouse);
            await new Promise((resolve) => setTimeout(resolve, 1000));
            this.logDebug("AI chose house: ", HOUSE_MAPPING[houseChosen])
        }
        else houseChosen = await this.requestHouse(possibleHouse);

        this.logDebug("ready to build house")
        game.buildHouse(possibleHouse, houseChosen);
    }
    gameEnd(game: State, player: string, playerType: PlayerType): boolean {
        if (game.checkGameEnd() == GameState.WIN) {
            let winner: string = playerType == PlayerType.CAT ? "Cat" : "Dog";
            console.log(`${winner} wins!`);
            return true;
        }
        return false;
    }
    // misc
    propertyLeft(game: State, player: PlayerType): void {
        console.log(`Player ${player} has ${game.footprint[player]} footprints and ${game.house[player]} houses left!`);
    }
    logDebug(...data: any[]): void {
        if (this.DebugMode) {
            console.log(data);
        }
    }
}
