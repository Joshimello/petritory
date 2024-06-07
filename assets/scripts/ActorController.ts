import { _decorator, Component, instantiate, math, Node, Prefab, SkeletalAnimation } from "cc";
import { Auth } from "./Auth";
import { State } from "./game-logic/State";
import { BoxContent } from "./game-logic/Constants";
import { GameManager } from "./game-logic/GameManager";
const { ccclass, property } = _decorator;

const posTable = [-3.75, -1.25, 1.25, 3.75];
const easeFactor = 0.1;

function lerp(start, end, t) {
    return start + t * (end - start);
}

function ease(t, ease) {
    return -ease * t * t + (1 + ease) * t;
}

@ccclass("ActorController")
export class ActorController extends Component {
    @property(GameManager)
    gameMgr: GameManager = null!;
    @property(State)
    state: State = null!;
    @property(Auth)
    auth?: Auth = null!;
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

    private isArrive: boolean = false;

    // database
    private offline: boolean = true;
    private db: any = null;
    private gameRef: any;

    onLoad(): void {
        // listen to game state change (online)
    }

    start() {
        for (let j = 0; j < 4; j++) {
            for (let i = 0; i < 4; i++) {
                let tile = instantiate(this.tile);
                tile.name = `Tile_${i}:${j}`;
                tile.setPosition(posTable[i], 0, posTable[j]);
                this.plane.addChild(tile);
                this.tileList.push(tile);
            }
        }
    }

    update(deltaTime: number) {
        if (this.offline) this.boardState = this.state.board;
        else if (this.db == null) {
            this.offline = false;
            this.db = firebase.database();
            const roomPath = "rooms/" + this.auth.getRoomRef();
            this.gameRef = this.db.ref(roomPath + "/game");
            this.gameRef.on("value", (snapshot: any) => {
                this.boardState = snapshot.val().board;
            });
        }
        for (let j = 0; j < 4; j++) {
            // console.log(JSON.stringify(this.state[i])+" "+ i); // stringify是將物件轉成字串，可以印在同一行，+i 是為了不要讓一樣的兩行被省
            for (let i = 0; i < 4; i++) {
                let targetX = posTable[i];
                let targetZ = posTable[j];

                // set player position
                switch (this.boardState[i][j].player) {
                    case this.playerAId:
                        const currentPosA = this.playerA.position;
                        const newX_A = lerp(currentPosA.x, targetX, easeFactor);
                        const newZ_A = lerp(currentPosA.z, targetZ, easeFactor);
                        this.playerA.setPosition(newX_A, 1, newZ_A);
                        this.playerA.lookAt(this.playerB.position);

                        // this.playerA.getChildByName('Atsuko').getComponent(SkeletalAnimation).play('Cafe_Walk');
                        // set player rotation base on walking

                        break;
                    case this.playerBId:
                        const currentPosB = this.playerB.position;
                        const newX_B = lerp(currentPosB.x, targetX, easeFactor);
                        const newZ_B = lerp(currentPosB.z, targetZ, easeFactor);
                        this.playerB.setPosition(newX_B, 1, newZ_B);
                        this.playerB.lookAt(this.playerA.position);

                        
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
