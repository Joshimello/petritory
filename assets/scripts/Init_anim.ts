// VideoController.js
import { _decorator, Component, VideoPlayer, director } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('VideoController')
export class VideoController extends Component {
    @property(VideoPlayer)
    videoPlayer = null;

    start() {
        this.videoPlayer.node.on('ready-to-play', this.onReadyToPlay, this);
        this.videoPlayer.node.on('error', this.onVideoError, this);
        this.videoPlayer.node.on('completed', this.onVideoCompleted, this);
    }

    onReadyToPlay() {
        console.log('Video is ready to play');
        // Try to play the video automatically
        this.videoPlayer.currentTime = 0.1;
        // Ensure the video starts playing
        this.videoPlayer.play();
    }

    onVideoError(err) {
        console.error('Error playing video:', err);
        // Handle video error (e.g., show a message to the user)
    }

    onVideoCompleted() {
        director.loadScene('offline');
        console.log('Video playback completed');
    }
}