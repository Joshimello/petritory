import { _decorator, Component, find, Label, Node } from "cc";
import { GameManager } from "./game-logic/GameManager";
const { ccclass, property } = _decorator;

@ccclass("Auth")
export class Auth extends Component {
    @property(GameManager)
    gameMgr: GameManager = null!;
    @property(Label)
    loadText: Label = null!;

    private roomRef: string = "test";
    private isReady: boolean = false;
    private isFull: boolean = false;
    private playerId: number;
    private playersNum: number = 0;

    // database (using 'test' room)
    private db: any = firebase.database();
    // private activePlayersRef: any = this.db.ref("activePlayers/");
    private roomPlayersRef: any = this.db.ref("rooms/test/players");
    private isReadyRef: any = this.db.ref("rooms/test/isReady");
    private isFullRef: any = this.db.ref("rooms/test/isFull");
    private isPlayingRef: any = this.db.ref("rooms/test/isPlaying");

    onLoad(): void {
        this.roomPlayersRef.on("value", (snapshot: any) => {
            const players = snapshot.val();
            this.playersNum = Object.keys(players).length - 1;     // exclude dummy
            // this.activePlayersRef.set(this.activePlayers);

            // players left
            this.isReady = this.playersNum == 2 ? true : false;
            // for ready action implementation
            this.isReadyRef.set(this.isReady);
            this.isFullRef.set(this.isReady);
        });
    }

    onEnable(): void {
        // database listeners
        this.isReadyRef.on("value", (snapshot: any) => {
            this.isReady = snapshot.val();
            this.loadText.string = this.isReady ? "Game Ready." : "Waiting for another player to join.";
            
            this.isPlayingRef.set(this.isReady);
            if (this.isReady) {
                this.gameMgr.setRoomPath("rooms/" + this.roomRef);

                this.gameMgr.runGame(this.playerId);
            }
            else if (this.gameMgr.checkStarted()) {
                this.gameMgr.terminate();
                this.isFullRef.set(false);
                this.isPlayingRef.set(false);
            }
        });

        // login
        firebase.auth().onAuthStateChanged(async (user: any) => {
            if (user) {
                // check if room is full (limit to 2 players)
                await this.isFullRef.once("value", (snapshot: any) => {
                    this.isFull = snapshot.val();
                });

                const playerRef = this.db.ref("rooms/test/players/" + user.uid);
                if (!this.isFull) {
                    this.playerId = this.playersNum;
                    console.log(`Player${this.playerId} has signed in.`);
                    playerRef.set({
                        name: "Player" + this.playersNum,
                        id: this.playersNum,
                    });
                } else console.log("Room is full.");

                playerRef.onDisconnect().remove();
            } else console.log("No user is signed in.");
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

    getRoomRef(): string {
        return this.roomRef;
    }
    getPlayerId(): number {
        return this.playerId;
    }
}
