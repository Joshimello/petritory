import { _decorator, Component, instantiate, Node, Prefab } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('Tile')
export class Tile extends Component {
    @property(Prefab)
    tile: Prefab = null!;

    start() {
        const table = [
          [0, 0, 0, 0],
          [0, 0, 0, 0],
          [0, 0, 0, 0],
          [0, 0, 0, 0]
        ]

        for (let i = 0; i < table.length; i++) {
          for (let j = 0; j < table[i].length; j++) {
            const tile = instantiate(this.tile);
            tile.setPosition(2*j+0, 0.5, 2*j+0);
            tile.setScale(0.1, 1, 0.1);
            this.node.addChild(tile);
          }
        }
    }

    update(deltaTime: number) {

    }
}