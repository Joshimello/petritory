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
        // 获取全局变量中的角色索引
        const selectedCharacterIndex1 = globalThis.selectedCharacterIndex1;
        const selectedCharacterIndex2 = globalThis.selectedCharacterIndex2;

        // 初始化角色显示
        this.setCharacterIndex(this.characterDisplay1, selectedCharacterIndex1, 'currentCharacter1');
        this.setCharacterIndex(this.characterDisplay2, selectedCharacterIndex2, 'currentCharacter2');
    }

    setCharacterIndex(displayNode: Node, index: number, currentCharacterProperty: string) {

        displayNode.removeAllChildren();
        
        // 加载新角色
        const characterPrefab = this.characterPrefabs[index];
        this[currentCharacterProperty] = instantiate(characterPrefab);
        displayNode.addChild(this[currentCharacterProperty]);
    
        // 播放默认动画（如果有）
        this.playDefaultAnimation(this[currentCharacterProperty]);
    }

    playDefaultAnimation(character: Node) {
        const animation = character.getComponent(Animation);
        if (animation) {
            animation.play();
        }
    }
}
