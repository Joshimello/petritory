import { PlayerType } from "../Constants";

export interface AIplayer {
    player: PlayerType;
    makeMove(): void;
}