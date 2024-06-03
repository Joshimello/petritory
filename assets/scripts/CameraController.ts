import { _decorator, Component, Node, Camera, EventMouse, input, Input, Vec3, Quat, EventKeyboard, KeyCode } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('CameraController')
export class CameraController extends Component {

    @property(Camera)
    mainCamera: Camera | null = null;

    private isDragging: boolean = false;
    private lastMousePos: Vec3 = new Vec3();

    private isAltPressed: boolean = false;
    private isRightMousePressed: boolean = false;

    private movement: Vec3 = new Vec3();

    onEnable() {
        // 注册鼠标事件
        input.on(Input.EventType.MOUSE_DOWN, this.onMouseDown, this);
        input.on(Input.EventType.MOUSE_MOVE, this.onMouseMove, this);
        input.on(Input.EventType.MOUSE_UP, this.onMouseUp, this);
        input.on(Input.EventType.MOUSE_WHEEL, this.onMouseWheel, this);
        // 注册键盘事件
        input.on(Input.EventType.KEY_DOWN, this.onKeyDown, this);
        input.on(Input.EventType.KEY_UP, this.onKeyUp, this);
    }

    onDisable() {
        // 注销鼠标事件
        input.off(Input.EventType.MOUSE_DOWN, this.onMouseDown, this);
        input.off(Input.EventType.MOUSE_MOVE, this.onMouseMove, this);
        input.off(Input.EventType.MOUSE_UP, this.onMouseUp, this);
        input.off(Input.EventType.MOUSE_WHEEL, this.onMouseWheel, this);
        // 注销键盘事件
        input.off(Input.EventType.KEY_DOWN, this.onKeyDown, this);
        input.off(Input.EventType.KEY_UP, this.onKeyUp, this);
    }

    onMouseDown(event: EventMouse) {
        if (event.getButton() === EventMouse.BUTTON_RIGHT) {
            this.isRightMousePressed = true;
        }
        if (event.getButton() === EventMouse.BUTTON_LEFT && this.isAltPressed) {
            this.isDragging = true;
        }
        this.lastMousePos.set(event.getLocationX(), event.getLocationY(), 0);
        console.log('onMouseDown');
    }

    onMouseMove(event: EventMouse) {
        const deltaX = event.getDeltaX();
        const deltaY = event.getDeltaY();

        if (this.isAltPressed && this.isDragging) {
            console.log(`Alt + Left Mouse Drag - deltaX: ${deltaX}, deltaY: ${deltaY}`);
            this.rotateCameraAroundCenter(deltaX, deltaY);
        } else if (this.isRightMousePressed) {
            console.log(`Right Mouse Drag - deltaX: ${deltaX}, deltaY: ${deltaY}`);
            this.rotateCamera(deltaX, deltaY);
        }

        this.lastMousePos.set(event.getLocationX(), event.getLocationY(), 0);
    }

    onMouseUp(event: EventMouse) {
        if (event.getButton() === EventMouse.BUTTON_RIGHT) {
            this.isRightMousePressed = false;
        }
        if (event.getButton() === EventMouse.BUTTON_LEFT) {
            this.isDragging = false;
        }
        console.log('onMouseUp');
    }

    onMouseWheel(event: EventMouse) {
        if (!this.mainCamera) return;

        const zoomSpeed = 0.01;  // 调整缩放速度
        const delta = -event.getScrollY();
        
        // 获取相机的前向向量
        const forward = this.mainCamera.node.forward.clone();
        
        // 调整前向向量的缩放速度
        const movement = forward.multiplyScalar(delta * zoomSpeed);
        
        // 获取当前相机位置
        const cameraPosition = this.mainCamera.node.getPosition().clone();
        
        // 移动相机位置
        cameraPosition.subtract(movement);
        
        // 设置新的相机位置
        this.mainCamera.node.setPosition(cameraPosition);
    }

    onKeyDown(event: EventKeyboard) {
        if (!this.mainCamera) return;

        switch (event.keyCode) {
            case KeyCode.KEY_W:
                this.movement.z = -1;
                break;
            case KeyCode.KEY_S:
                this.movement.z = 1;
                break;
            case KeyCode.KEY_A:
                this.movement.x = -1;
                break;
            case KeyCode.KEY_D:
                this.movement.x = 1;
                break;
            case KeyCode.KEY_Q:
                this.movement.y = -1;
                break;
            case KeyCode.KEY_E:
                this.movement.y = 1;
                break;
            case KeyCode.ALT_LEFT:
            case KeyCode.ALT_RIGHT:
                this.isAltPressed = true;
                break;
        }
    }

    onKeyUp(event: EventKeyboard) {
        switch (event.keyCode) {
            case KeyCode.KEY_W:
            case KeyCode.KEY_S:
                this.movement.z = 0;
                break;
            case KeyCode.KEY_A:
            case KeyCode.KEY_D:
                this.movement.x = 0;
                break;
            case KeyCode.KEY_Q:
            case KeyCode.KEY_E:
                this.movement.y = 0;
                break;
            case KeyCode.ALT_LEFT:
            case KeyCode.ALT_RIGHT:
                this.isAltPressed = false;
                break;
        }
    }

    update(deltaTime: number) {
        if (this.isRightMousePressed) {
            const moveDirection = this.movement.clone().multiplyScalar(deltaTime);
            this.moveCameraAroundCenter(moveDirection);
        }
    }

    rotateCamera(deltaX: number, deltaY: number) {
        if (!this.mainCamera) return;

        const euler = this.mainCamera.node.eulerAngles.clone();

        const sensitivity = 0.1;
        euler.y -= deltaX * sensitivity;
        euler.x -= deltaY * sensitivity;

        euler.x = Math.max(-90, Math.min(90, euler.x));

        const quat = new Quat();
        Quat.fromEuler(quat, euler.x, euler.y, euler.z);
        this.mainCamera.node.setRotation(quat);
    }

    rotateCameraAroundCenter(deltaX: number, deltaY: number) {
        if (!this.mainCamera) return;

        const cameraPos = this.mainCamera.node.getPosition();
        const center = new Vec3(0, 0, 0);

        const euler = this.mainCamera.node.eulerAngles.clone();
        const sensitivity = 0.05;
        euler.y -= deltaX * sensitivity;
        euler.x -= deltaY * sensitivity;
        euler.x = Math.max(-90, Math.min(90, euler.x));
        const quat = new Quat();
        Quat.fromEuler(quat, euler.x, euler.y, euler.z);

        const offset = cameraPos.subtract(center);
        const rotatedOffset = new Vec3();
        Vec3.transformQuat(rotatedOffset, offset, quat);
        const newPosition = center.add(rotatedOffset);
        
        this.mainCamera.node.setPosition(newPosition);
        this.mainCamera.node.setRotation(quat);
    }

    moveCameraAroundCenter(direction: Vec3) {
        if (!this.mainCamera) return;

        const moveSpeed = 10;
        const cameraPosition = this.mainCamera.node.getPosition();
        const center = new Vec3(0, 0, 0);  // 假设视图中心点为世界坐标系的原点

        const forward = new Vec3();
        Vec3.subtract(forward, cameraPosition, center);
        forward.normalize();

        const right = new Vec3();
        Vec3.cross(right, Vec3.UP, forward);
        right.normalize();

        const up = Vec3.UP.clone();

        const moveDirection = new Vec3();
        moveDirection.add(forward.multiplyScalar(direction.z));
        moveDirection.add(right.multiplyScalar(direction.x));
        moveDirection.add(up.multiplyScalar(direction.y));

        const newPosition = cameraPosition.add(moveDirection.multiplyScalar(moveSpeed));
        this.mainCamera.node.setPosition(newPosition);
    }
}
