import { _decorator, Camera, Component, DirectionalLight, DirectionalLightComponent, EventMouse, geometry, log, Node, PhysicsSystem, SkeletalAnimation } from 'cc';
const { ccclass, property } = _decorator;
import { GameManager } from './game-logic/GameManager';
import { PlayerType } from './game-logic/Constants';

@ccclass('ray')
export class ray extends Component {
    @property(Camera)
    camera: Camera = null!;
    @property(Node)
    gameManager: Node = null!;

    start() {

        this.node.on(Node.EventType.MOUSE_DOWN, this.onMouseMove, this, true);
    }

    onMouseMove(event: EventMouse) {
        let ray = new geometry.Ray();
        this.camera.screenPointToRay(event.getLocationX(), event.getLocationY(), ray);

        const mask = 0xffffffff;
        const maxDistance = 10000000;
        const queryTrigger = true;
        
        if (PhysicsSystem.instance.raycastClosest(ray, mask, maxDistance, queryTrigger)) {
            const raycastClosestResult = PhysicsSystem.instance.raycastClosestResult;
            const hitPoint = raycastClosestResult.hitPoint
            const hitNormal = raycastClosestResult.hitNormal;
            const collider = raycastClosestResult.collider;
            const distance = raycastClosestResult.distance;       
            // console.log('hitPoint:', hitPoint);

            if (collider.node.name == 'PlayerA') {
                this.gameManager.getComponent(GameManager).selectSide(PlayerType.CAT);
            }
            else if (collider.node.name == 'PlayerB') {
                this.gameManager.getComponent(GameManager).selectSide(PlayerType.DOG);
            }
            else if (collider.node.name == 'TileBody') {
                const [x, y] = collider.node.parent.name.split('_')[1].split(':').map(Number);
                // console.log('x:', x, 'y:', y);
                this.gameManager.getComponent(GameManager).selectPos(x, y);
            }
        }
    }

    update(deltaTime: number) {

    }
}


