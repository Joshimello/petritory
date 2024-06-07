import { _decorator, Component, Node, Button, Prefab, instantiate, director, Animation } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('Select')
export class Select extends Component {
    @property(Button)
    leftButton1: Button = null;

    @property(Button)
    rightButton1: Button = null;

    @property(Button)
    leftButton2: Button = null;

    @property(Button)
    rightButton2: Button = null;

    @property(Button)
    playButton: Button = null;

    @property(Node)
    characterDisplay1: Node = null;

    @property(Node)
    characterDisplay2: Node = null;

    @property([Prefab])
    characterPrefabs: Prefab[] = [];

    private currentCharacterIndex1: number = 0;
    private currentCharacterIndex2: number = 0;

    onLoad() {
        this.loadCharacter1(this.currentCharacterIndex1);
        this.loadCharacter2(this.currentCharacterIndex2);

        this.leftButton1.node.on('click', this.onLeftButton1Clicked, this);
        this.rightButton1.node.on('click', this.onRightButton1Clicked, this);
        this.leftButton2.node.on('click', this.onLeftButton2Clicked, this);
        this.rightButton2.node.on('click', this.onRightButton2Clicked, this);
        this.playButton.node.on('click', this.onPlayButtonClicked, this);
    }

    loadCharacter1(index: number) {
        this.characterDisplay1.removeAllChildren();
        const character = instantiate(this.characterPrefabs[index]);
        this.characterDisplay1.addChild(character);
        this.playDefaultAnimation(character);
    }

    loadCharacter2(index: number) {
        this.characterDisplay2.removeAllChildren();
        const character = instantiate(this.characterPrefabs[index]);
        this.characterDisplay2.addChild(character);
        this.playDefaultAnimation(character);
    }

    playDefaultAnimation(character: Node) {
        // 假設 Animation 組件在角色節點上
        const animation = character.getComponent(Animation);
        if (animation) {
            // 播放預設動畫（例如 "idle"）
            animation.play("Idle_A");
            console.log("play default animation");
        }
        console.log(animation);
    }

    onLeftButton1Clicked() {
        this.currentCharacterIndex1 = (this.currentCharacterIndex1 - 1 + this.characterPrefabs.length) % this.characterPrefabs.length;
        this.loadCharacter1(this.currentCharacterIndex1);
    }

    onRightButton1Clicked() {
        this.currentCharacterIndex1 = (this.currentCharacterIndex1 + 1) % this.characterPrefabs.length;
        this.loadCharacter1(this.currentCharacterIndex1);
    }

    onLeftButton2Clicked() {
        this.currentCharacterIndex2 = (this.currentCharacterIndex2 - 1 + this.characterPrefabs.length) % this.characterPrefabs.length;
        this.loadCharacter2(this.currentCharacterIndex2);
    }

    onRightButton2Clicked() {
        this.currentCharacterIndex2 = (this.currentCharacterIndex2 + 1) % this.characterPrefabs.length;
        this.loadCharacter2(this.currentCharacterIndex2);
    }

    onPlayButtonClicked() {
        const selectedCharacterPrefab1 = this.characterPrefabs[this.currentCharacterIndex1];
        const selectedCharacterPrefab2 = this.characterPrefabs[this.currentCharacterIndex2];
        
        director.loadScene('offline-character', () => {
            const offlineScene = director.getScene();
            const playerNode1 = offlineScene.getChildByName('Player1');
            const playerNode2 = offlineScene.getChildByName('Player2');

            playerNode1.getComponent('Player').setCharacter(selectedCharacterPrefab1);
            playerNode2.getComponent('Player').setCharacter(selectedCharacterPrefab2);
        });
    }
}
