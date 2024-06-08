import { _decorator, Component, Node, AudioSource, assert,input,KeyCode, Input, SystemEvent, EventKeyboard } from 'cc';
const { ccclass, property } = _decorator;

<<<<<<< HEAD
@ccclass("playAudio")
export class playAudio extends Component { 
=======
@ccclass("AudioController")
export class AudioController extends Component { 
>>>>>>> d4648649712614a6e88d086255d3bd1228b51fb4

    @property(AudioSource)
    public menu_bgm: AudioSource = null!

    @property(AudioSource)
    public game_bgm: AudioSource = null!

    @property(AudioSource)
    public click_sound: AudioSource = null!

    @property(AudioSource)
    public footstep_sound: AudioSource = null!

    @property(AudioSource)
    public move_sound: AudioSource = null!

    @property(AudioSource)
    public house_sound: AudioSource = null!

    @property(AudioSource)
    public game_over: AudioSource = null!

    @property(AudioSource)
    public game_start: AudioSource = null!

    onLoad () {
        // Get the AudioSource components
        const audioSources = this.node.getComponents(AudioSource);
        // Check if it contains AudioSource, if not, output an error message
        assert(audioSources.length >= 8);
        // Assign the components to the global variables
        this.menu_bgm = audioSources[0];
        this.game_bgm = audioSources[1];
        this.click_sound = audioSources[2];
        this.footstep_sound = audioSources[3];
        this.move_sound = audioSources[4];
        this.house_sound = audioSources[5];
        this.game_over = audioSources[6];
        this.game_start = audioSources[7];
        // input.on(Input.EventType.KEY_DOWN, this.onKeyDown, this);
    }

    playMenuBGM() {
        this.menu_bgm.play();
    }
    playGameBGM() {
        this.game_bgm.play();
    }
    playClickSound() {
        this.click_sound.playOneShot(this.click_sound.clip, 1);
    }
    playFootstepSound() {
        this.footstep_sound.playOneShot(this.footstep_sound.clip, 1);
    }
    playMoveSound() {
        this.move_sound.playOneShot(this.move_sound.clip, 1);
    }
    playHouseSound() {
        this.house_sound.playOneShot(this.house_sound.clip, 1);
    }
    playGameOver() {
        this.game_over.playOneShot(this.game_over.clip, 1);
    }
    playGameStart() {
        this.game_start.playOneShot(this.game_start.clip, 1);
    }

    stopAllAudio() {
        this.menu_bgm.stop();
        this.game_bgm.stop();
        this.click_sound.stop();
        this.footstep_sound.stop();
        this.move_sound.stop();
        this.house_sound.stop();
        this.game_over.stop();
        this.game_start.stop();
    }

<<<<<<< HEAD
    // start() {
    //     this.stopAllAudio();
    // }

=======
>>>>>>> d4648649712614a6e88d086255d3bd1228b51fb4
    // onKeyDown(event: EventKeyboard) {
    //     this.stopAllAudio();
    //     this.menu_bgm.stop();
    //     switch(event.keyCode) {
    //         case KeyCode.DIGIT_1:
    //             this.playMenuBGM();
    //             break;
    //         case KeyCode.DIGIT_2:
    //             this.playGameBGM();
    //             break;
    //         case KeyCode.DIGIT_3:
    //             this.playClickSound();
    //             break;
    //         case KeyCode.DIGIT_4:
    //             this.playFootstepSound();
    //             break;
    //         case KeyCode.DIGIT_5:
    //             this.playMoveSound();
    //             break;
    //         case KeyCode.DIGIT_6:
    //             this.playHouseSound();
    //             break;
    //         case KeyCode.DIGIT_7:
    //             this.playGameOver();
    //             break;
    //         case KeyCode.DIGIT_8:
    //             this.playGameStart();
    //             break;
    //         default:
    //             break;
    //     }
    // }
}