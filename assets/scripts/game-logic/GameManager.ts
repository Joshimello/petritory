import { _decorator, Component, EventKeyboard, Input, input, KeyCode } from "cc";
import { State } from "./State";
import { DIRECTION, GameMode } from "./Constants";
const { ccclass, property } = _decorator;

@ccclass("GameManager")
export class GameManager extends Component {
    private mode: GameMode = GameMode.NONE;

    private choosingAction: boolean = false;
    private choosingDir: boolean = false;
    private choosingHouse: boolean = false;
    private actionChosen: number = -1;
    private dirChosen: DIRECTION = -1;
    private houseChosen: number = -1;

    onLoad(): void {
        input.on(Input.EventType.KEY_DOWN, this.requestGameMode, this);    
    }

    async start() {
        this.mode = await this.requestGameMode();
        this.runGame();
    }

    runGame(): void {
        let game: State = new State();
    }

    versusAI(game: State): void {
    }

    versusPlayer(game: State): void {
        
    }

    async requestGameMode(e : EventKeyboard): Promise<GameMode> {
        return new Promise<GameMode>((resolve) => {
            let mode: GameMode = GameMode.NONE;
            while (mode == GameMode.NONE) {
                mode = this.getGameMode();
            }
            resolve(mode);
        });
    }
}