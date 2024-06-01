import { _decorator, Component, instantiate, Node, Prefab } from "cc";
import { Auth } from "./Auth";
import { State } from "./State";
import { StateMachine } from "./StateMachine";
const { ccclass, property } = _decorator;

type BoxContent = {
    p: number; //player
    f: number; //footprint
    h: number; //house
};

//state is an array of 16 elements, each element is an BoxContent object
type state = BoxContent[][];

const posTable = [-3.75, -1.25, 1.25, 3.75];

@ccclass("ActorController")
export class ActorController extends Component {
    @property(Auth)
    auth: Auth = null!;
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
    private curState: state = [];

    // database
    private db: any = firebase.database();
    private gameRef: any = this.db.ref("game");

    onLoad(): void {
        this.gameRef.on("value", (snapshot: any) => {
            this.curState = snapshot.val().board;
        });    
    }

    start() {
        if (!this.auth) {
            console.error("Auth component is not set");
            return;
        }
        this.playerId = this.auth.getPlayerId();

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
        for (let j = 0; j < 4; j++) {
            // console.log(JSON.stringify(this.state[i])+" "+ i); // stringify是將物件轉成字串，可以印在同一行，+i 是為了不要讓一樣的兩行被省
            for (let i = 0; i < 4; i++) {
                // set player position
                switch (this.curState[i][j].p) {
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
                switch (this.curState[i][j].f) {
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
                switch (this.curState[i][j].h) {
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
