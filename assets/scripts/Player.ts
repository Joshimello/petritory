import { _decorator, Component, Node, Prefab, instantiate, Animation } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('Player')
export class Player extends Component {
    @property(Node)
    characterDisplay1: Node = null;

    @property(Node)
    characterDisplay2: Node = null;

    @property([Prefab])
    characterPrefabs: Prefab[] = [];

    private currentCharacter1: Node = null;
    private currentCharacter2: Node = null;

    onLoad() {
        if(globalThis.selectedCharacterIndex1 != undefined || globalThis.selectedCharacterIndex2 != undefined){
        const selectedCharacterIndex1 = globalThis.selectedCharacterIndex1;
        const selectedCharacterIndex2 = globalThis.selectedCharacterIndex2;
        this.setCharacterIndex(this.characterDisplay1, selectedCharacterIndex1, 'currentCharacter1');
        this.setCharacterIndex(this.characterDisplay2, selectedCharacterIndex2, 'currentCharacter2');
        }
    }

    setCharacterIndex(displayNode: Node, index: number, currentCharacterProperty: string) {

        displayNode.removeAllChildren();

        const characterPrefab = this.characterPrefabs[index];
        this[currentCharacterProperty] = instantiate(characterPrefab);
        displayNode.addChild(this[currentCharacterProperty]);
  
        this.playDefaultAnimation(this[currentCharacterProperty]);
    }

    playDefaultAnimation(character: Node) {
        const animation = character.getComponent(Animation);
        if (animation) {
            animation.play();
        }
    }
}
