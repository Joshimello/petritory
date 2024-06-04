import { _decorator, Component, instantiate, Node, Prefab } from "cc";
import { Auth } from "./Auth";
import { State } from "./game-logic/State";
import { BoxContent } from "./game-logic/Constants";
import { GameManager } from "./game-logic/GameManager";
const { ccclass, property } = _decorator;

const posTable = [-3.75, -1.25, 1.25, 3.75];

@ccclass("ActorController")
export class ActorController extends Component {
    @property(State)
    state: State = null!;
    @property()
    offline: boolean = true;
    // char nodes
    @property(Node)
    plane: Node = null!;
    @property(Node)
    playerA: Node = null!;
    @property(Node)
    playerB: Node = null!;
    @property(Prefab)
    tile: Prefab = null!;

    private playerAId: number = 0;
    private playerBId: number = 1;
    private playerId: number = 0;
    private tileList: Node[] = [];
    private boardState: BoxContent[][] = [];

    // database
    private db: any = firebase.database();
    private gameRef: any = this.db.ref("game");

    onLoad(): void {
        if (!this.offline)
            this.gameRef.on("value", (snapshot: any) => {
                this.boardState = snapshot.val().board;
            });
    }

    start() {
        for (let j = 0; j < 4; j++) {
            for (let i = 0; i < 4; i++) {
                let tile = instantiate(this.tile);
                tile.setPosition(posTable[i], 0, posTable[j]);
                this.plane.addChild(tile);
                this.tileList.push(tile);
            }
        }
    }

    update(deltaTime: number) {
        if (this.offline) this.boardState = this.state.board;
        for (let j = 0; j < 4; j++) {
            // console.log(JSON.stringify(this.state[i])+" "+ i); // stringify是將物件轉成字串，可以印在同一行，+i 是為了不要讓一樣的兩行被省
            for (let i = 0; i < 4; i++) {
                // set player position
                switch (this.boardState[i][j].player) {
                    case this.playerAId:
                        this.playerA.setPosition(posTable[i], 1, posTable[j]);
                        break;
                    case this.playerBId:
                        this.playerB.setPosition(posTable[i], 1, posTable[j]);
                        break;
                    default:
                        break;
                }

                let tilePos = i + j * 4;
                switch (this.boardState[i][j].footprint) {
                    case this.playerAId:
                        this.tileList[tilePos].getChildByName("FootprintA").active = true;
                        this.tileList[tilePos].getChildByName("FootprintB").active = false;
                        break;
                    case this.playerBId:
                        this.tileList[tilePos].getChildByName("FootprintB").active = true;
                        this.tileList[tilePos].getChildByName("FootprintA").active = false;
                        break;
                    default:
                        this.tileList[tilePos].getChildByName("FootprintA").active = false;
                        this.tileList[tilePos].getChildByName("FootprintB").active = false;
                        break;
                }
                switch (this.boardState[i][j].house) {
                    case this.playerAId:
                        this.tileList[tilePos].getChildByName("HouseA").active = true;
                        this.tileList[tilePos].getChildByName("HouseB").active = false;
                        break;
                    case this.playerBId:
                        this.tileList[tilePos].getChildByName("HouseB").active = true;
                        this.tileList[tilePos].getChildByName("HouseA").active = false;
                        break;
                    default:
                        this.tileList[tilePos].getChildByName("HouseA").active = false;
                        this.tileList[tilePos].getChildByName("HouseB").active = false;
                        break;
                }
            }
        }
    }
}
