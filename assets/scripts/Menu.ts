import { _decorator, Component, Node, tween, Vec3, Button } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('Menu')
export class Menu extends Component {
    @property(Node)
    cube: Node = null; // 立方体节点

    @property(Button)
    signInButton: Button = null; // Sign In 按钮

    @property(Button)
    signUpButton: Button = null; // Sign Up 按钮

    start() {
        // 添加按钮点击事件监听
        this.signInButton.node.on(Button.EventType.CLICK, this.onSignInClick, this);
        this.signUpButton.node.on(Button.EventType.CLICK, this.onSignUpClick, this);
    }

    onSignInClick() {
        // 旋转立方体到SignIn界面
        this.rotateCubeTo(new Vec3(0, -90, 0));
    }

    onSignUpClick() {
        // 旋转立方体到SignUp界面
        this.rotateCubeTo(new Vec3(0, 90, 0));
    }

    rotateCubeTo(rotation: Vec3) {
        tween(this.cube)
            .to(1.0, { eulerAngles: rotation }, { easing: 'sineInOut' })
            .start();
    }
}
