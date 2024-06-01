import { _decorator, Component, find, Node } from "cc";
import { State } from "./State";
const { ccclass, property } = _decorator;

@ccclass("Auth")
export class Auth extends Component {
    private isGameReady: any;
    private playerId: number;
    private activePlayers: number = 0;

    // database
    private db: any = firebase.database();
    private activePlayersRef: any = this.db.ref("activePlayers/");
    private playersRef: any = this.db.ref("players/");
    private gameReadyRef: any = this.db.ref("game/isReady");

    onLoad(): void {
        // database listeners
        this.gameReadyRef.on("value", (snapshot: any) => {
            this.isGameReady = snapshot.val();
            console.log((this.isGameReady ? "Game ready." : "Waiting for another player to join."));
        });

        this.playersRef.on("value", (snapshot: any) => {
            const players = snapshot.val();
            this.activePlayers = Object.keys(players).length - 1; // exclude dummy
            this.activePlayersRef.set(this.activePlayers);

            // players left
            this.isGameReady = this.activePlayers == 2 ? true : false;
            this.gameReadyRef.set(this.isGameReady);
        });

        // login
        firebase.auth().onAuthStateChanged(async (user: any) => {
            if (user) {
                // check if room is full (limit to 2 players)
                await this.activePlayersRef.once("value", (snapshot: any) => {
                    this.activePlayers = snapshot.val();
                });

                const playerRef = this.db.ref("players/" + user.uid);
                if (this.activePlayers < 2) {
                    this.playerId = this.activePlayers;
                    console.log(`Player${this.playerId} has signed in.`);
                    playerRef.set({
                        name: "Player" + this.activePlayers,
                        id: this.activePlayers,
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

    getPlayerId(): number {
        return this.playerId;
    }
}
