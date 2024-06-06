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

    selected: boolean = false;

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

            if (collider.node.name == 'PlayerA' && !this.selected) {
                collider.node.getChildByName('Atsuko')?.getComponent(SkeletalAnimation).play('Cafe_Reaction');
                this.gameManager.getComponent(GameManager).versusAI(PlayerType.CAT);
                this.selected = true;
                setTimeout(() => {
                    collider.node.getChildByName('Atsuko')?.getComponent(SkeletalAnimation).crossFade('Cafe_Idle');
                }, 2000);
            }
            else if (collider.node.name == 'PlayerB' && !this.selected) {
                collider.node.getChildByName('Azusa')?.getComponent(SkeletalAnimation).play('Cafe_Reaction');
                this.gameManager.getComponent(GameManager).versusAI(PlayerType.DOG);
                this.selected = true;
                setTimeout(() => {
                    collider.node.getChildByName('Azusa')?.getComponent(SkeletalAnimation).crossFade('Cafe_Idle');
                }, 2000);
            }
        }
    }

    update(deltaTime: number) {

    }
}


