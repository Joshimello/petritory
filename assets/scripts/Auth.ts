import { _decorator, Component, find, Node } from "cc";
import { State } from "./State";
import { StateMachine } from "./StateMachine";
const { ccclass, property } = _decorator;

type BoxContent = {
    p: number, //player
    f: number, //footprint
    h: number //house
}

//state is an array of 16 elements, each element is an BoxContent object
type state = BoxContent[][];

@ccclass("Auth")
export class Auth extends Component {
    @property(State)
    state: State = null!;

    private db: any = firebase.database();

    private activePlayers: number = 0;
    public playerId: number;
    private boardState: state = [];

    protected onLoad(): any {
        const activePlayersRef = this.db.ref("activePlayers/");
        const playersRef = this.db.ref("players/");

        // update number of active players
        playersRef.on("value", (snapshot: any) => {
            const players = snapshot.val();
            if (!players) this.activePlayers = 0;
            else this.activePlayers = Object.keys(players).length;
            activePlayersRef.set(this.activePlayers);
        });

        // login
        firebase.auth().onAuthStateChanged(async (user: any) => {
            if (user) {
                const playerRef = this.db.ref("players/" + user.uid);

                // check if room is full (limit to 2 players)
                await activePlayersRef.once("value", (snapshot: any) => {
                    this.activePlayers = snapshot.val();
                });
                if (this.activePlayers < 2) {
                    playerRef.set({
                        name: "Player" + this.activePlayers,
                        id: this.activePlayers,
                    });
                    this.playerId = this.activePlayers - 1;
                    console.log(`Player${this.playerId} is signed in.`);
                } else console.log("Room is full.");

                playerRef.onDisconnect().remove();
            } else {
                console.log("No user is signed in.");
            }
        });

        firebase
            .auth()
            .signInAnonymously()
            .catch((error: any) => {
                const errorCode = error.code;
                const errorMessage = error.message;
                console.log("Error code: " + errorCode);
                console.log("Error message: " + errorMessage);
            });
    }

    update(dt: number) {
        this.boardState = this.state.getState();

        const boardRef = this.db.ref("board");
        boardRef.set(this.boardState);
    }

    getPlayerId(): number {
        return this.playerId;
    }

    getActivePlayers(): number {
        return this.activePlayers;
    }
    getBoardState(): state {
        return this.boardState;
    }
}
