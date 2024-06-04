import { DIRECTION, PlayerType, Point } from "../Constants";
import { State } from "../State";
// import { AIplayer } from "./AIplayer";

export class RandomPlayer {
    player: PlayerType;
    getStep(actionTile: number[]): number {
        // randomly select a step
        let step = Math.floor(Math.random() * actionTile.length);
        return actionTile[step];
    }
    getMove(state: State): DIRECTION {
        console.log("Random player makes a move");
        state.getLegalMoves();
        return state.legalMoves[Math.floor(Math.random() * state.legalMoves.length)];
    }
    getHouseChoice(possibleHouse: Point[]): number {
        const houseChosen = Math.floor(Math.random() * possibleHouse.length);
        console.log("Random player makes a house choice " + houseChosen)
        return houseChosen;
    }
}