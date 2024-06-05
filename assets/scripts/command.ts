import { _decorator, Component, Node, Prefab, instantiate, Tween, tween, Vec3, EventKeyboard, KeyCode, input, Input } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('Command')
export class Command extends Component {
    @property({ type: Prefab })
    labelPrefab: Prefab | null = null;

    onLoad(): void {
        input.on(Input.EventType.KEY_DOWN, this.onKeyDown, this);
    }

    onKeyDown(event: EventKeyboard) {
        // 按下鍵盤 1 鍵
        switch(event.keyCode){
            case KeyCode.DIGIT_1:
                this.showFloatingLabel();
        }
    }

    showFloatingLabel() {
        // 確保 labelPrefab 已經被賦值
        if (this.labelPrefab) {
            // 實例化 Label 節點
            const labelNode = instantiate(this.labelPrefab);
            this.node.addChild(labelNode);

            // 設置初始位置
            labelNode.setPosition(0, 0, 0);

            // 創建漂浮動畫
            const moveUp = tween(labelNode)
                .by(1, { position: new Vec3(0, 100, 0) }) // 向上漂浮 100 像素
                //.by(1, { position: new Vec3(0, -100, 0) }) // 向下漂浮 100 像素
                .start();

            // 延遲 2 秒後銷毀節點
            this.scheduleOnce(() => {
                labelNode.removeFromParent();
                labelNode.destroy();
            }, 2);
        }
    }
}