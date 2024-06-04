// VideoController.js
import { _decorator, Component, VideoPlayer, director } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('VideoController')
export class VideoController extends Component {
    @property(VideoPlayer)
    videoPlayer = null;

    start() {
        // 設置視頻從0.1秒開始播放
        this.videoPlayer.currentTime = 0.1;
        this.videoPlayer.play();

        // 監聽視頻播放完畢事件
        this.videoPlayer.node.on('completed', this.onVideoCompleted, this);
    }

    onVideoCompleted() {
        // 跳轉到主菜單場景
        director.loadScene('mainMenu');
    }
}
