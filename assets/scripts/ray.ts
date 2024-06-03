import { _decorator, Camera, Component, EventMouse, geometry, log, Node, PhysicsSystem } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('ray')
export class ray extends Component {

    @property(Camera)
    camera: Camera = null!;

    start() {
        this.node.on(Node.EventType.MOUSE_MOVE, this.onMouseDown, this, true);
    }

    onMouseDown(event: EventMouse) {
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
            console.log('hitPoint:', hitPoint);      
        }
    }

    update(deltaTime: number) {

    }
}


