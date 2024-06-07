import { _decorator, Component, Node, Prefab, instantiate } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('Player')
export class Player extends Component {
    @property(Node)
    characterNode: Node = null;

    setCharacter(characterPrefab: Prefab) {
        this.characterNode.removeAllChildren();
        const character = instantiate(characterPrefab);
        this.characterNode.addChild(character);
    }
}



