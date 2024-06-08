import { _decorator, Camera, Component, DirectionalLight, DirectionalLightComponent, EventMouse, geometry, log, math, Node, PhysicsSystem, Quat, SkeletalAnimation, Vec2, Vec3 } from 'cc';
const { ccclass, property } = _decorator;
import { GameManager } from './game-logic/GameManager';
import { PlayerType } from './game-logic/Constants';
import { OrbitControls } from './orbitcontrol';

@ccclass('ray')
export class ray extends Component {
    @property(Camera)
    camera: Camera = null!;
    @property(Node)
    gameManager: Node = null!;

    mouseDown: boolean = false;

    start() {
        this.node.on(Node.EventType.MOUSE_WHEEL, this.onMouseWheel, this, true);
        this.node.on(Node.EventType.MOUSE_DOWN, this.onMouseDown, this, true);
        this.node.on(Node.EventType.MOUSE_MOVE, this.onMouseMove, this, true);
        this.node.on(Node.EventType.MOUSE_UP, this.onMouseUp, this, true);
    }

    onMouseWheel(event: EventMouse) {
        if (!this.camera) return;
        const zoomSpeed = 0.01;  // 调整缩放速度
        const delta = -event.getScrollY();
        const forward = this.camera.node.forward.clone();
        const movement = forward.multiplyScalar(delta * zoomSpeed);
        const cameraPosition = this.camera.node.getPosition().clone();
        cameraPosition.subtract(movement);
        this.camera.node.setPosition(cameraPosition);
    }

    onMouseMove(event: EventMouse) {
        if (this.mouseDown) {
            const deltaX = event.getDeltaX();
            const deltaY = event.getDeltaY();
            this.rotateCameraAroundCenter(-deltaX, deltaY);
        }
    }

    onMouseUp(event: EventMouse) {
        this.mouseDown = false;
    }

    onMouseDown(event: EventMouse) {
        this.mouseDown = true;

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

    rotateCameraAroundCenter(deltaX: number, deltaY: number) {
        if (!this.camera) return;

        const cameraNode = this.camera.node;
        const center = new Vec3(-640, -360, 0);  // 假设棋盘中心点为世界坐标系的原点

        const sensitivity = 0.005; // 调整灵敏度

        // 绕Y轴旋转
        this.rotateAround(center, new Vec3(0, 1, 0), deltaX * sensitivity, true);
        // 绕相机左右方向向量旋转
        const right = cameraNode.right.clone();
        this.rotateAround(center, right, deltaY * sensitivity, true);
    }

    rotateAround(center: Vec3, axis: Vec3, angle: number, isLimit: boolean = false) {
        const cameraNode = this.camera.node;
        const pos = cameraNode.getPosition().clone();
        const dir = Vec3.subtract(new Vec3(), pos, center);
        const rot = Quat.fromAxisAngle(new Quat(), axis, angle);

        Vec3.transformQuat(dir, dir, rot);
        const newPos = Vec3.add(new Vec3(), center, dir);

        const currentRot = cameraNode.getRotation().clone();
        Quat.multiply(currentRot, rot, currentRot);

        if (isLimit) {
            const euler = new Vec3();
            Quat.toEuler(euler, currentRot);
            if (euler.x < -90 || euler.x > -1) return;
        }

        cameraNode.setPosition(newPos);
        cameraNode.setRotation(currentRot);
    }

    update(deltaTime: number) {

    }
}


