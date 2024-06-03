/* import { _decorator, Component, ParticleSystem2D, director } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('WaveEffect')
export class WaveEffect extends Component {

    @property(ParticleSystem2D)
    particleSystem: ParticleSystem2D = null;

    @property
    newScene: string = '';

    @property
    maxEmissionRate: number = 100;  // 最大发射速率

    @property
    maxParticles: number = 1000;  // 最大粒子总数

    @property
    duration: number = 5;  // 粒子效果持续时间

    private elapsedTime: number = 0;
    private initialEmissionRate: number = 10;
    private initialTotalParticles: number = 100;

    start() {
        // 确保粒子系统在开始时启动
        this.particleSystem.resetSystem();
        this.schedule(this.updateParticleProperties, 0.1);  // 每0.1秒更新一次发射速率和粒子总数
    }

    updateParticleProperties(dt: number) {
        this.elapsedTime += dt;
        if (this.elapsedTime < this.duration) {
            let timeRatio = this.elapsedTime / this.duration;

            // 更新发射速率
            let newRate = this.initialEmissionRate + (this.maxEmissionRate - this.initialEmissionRate) * timeRatio;
            this.particleSystem.emissionRate = newRate;

            // 更新粒子总数
            let newTotalParticles = this.initialTotalParticles + (this.maxParticles - this.initialTotalParticles) * timeRatio;
            this.particleSystem.totalParticles = Math.floor(newTotalParticles);
        } else {
            this.particleSystem.stopSystem();  // 停止粒子系统
            this.unschedule(this.updateParticleProperties);  // 停止更新发射速率和粒子总数
            this.scheduleOnce(this.switchScene, 0.5);  // 0.5秒后转换场景
        }
    }

    switchScene() {
        director.loadScene(this.newScene);
    }
}
 */

import { _decorator, Component, ParticleSystem2D, Sprite, SpriteFrame, director } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('WaveEffect')
export class WaveEffect extends Component {

    @property(ParticleSystem2D)
    particleSystem: ParticleSystem2D = null;

    @property(Sprite)
    background: Sprite = null;

    @property(SpriteFrame)
    newBackground: SpriteFrame = null;

    @property
    newScene: string = '';

    @property
    maxEmissionRate: number = 100;  // 最大发射速率

    @property
    maxParticles: number = 1000;  // 最大粒子总数

    @property
    duration: number = 5;  // 粒子效果持续时间

    private elapsedTime: number = 0;
    private initialEmissionRate: number = 10;
    private initialTotalParticles: number = 100;

    private backgroundSwitched: boolean = false;

    start() {
        // 确保粒子系统在开始时启动
        this.particleSystem.resetSystem();
        this.schedule(this.updateParticleProperties, 0.1);  // 每0.1秒更新一次发射速率和粒子总数
    }

    updateParticleProperties(dt: number) {
        this.elapsedTime += dt;
        if (this.elapsedTime < this.duration - 2.0) {
            let timeRatio = this.elapsedTime / this.duration;

            // 更新发射速率
            let newRate = this.initialEmissionRate + (this.maxEmissionRate - this.initialEmissionRate) * timeRatio;
            this.particleSystem.emissionRate = newRate;

            // 更新粒子总数
            let newTotalParticles = this.initialTotalParticles + (this.maxParticles - this.initialTotalParticles) * timeRatio;
            this.particleSystem.totalParticles = Math.floor(newTotalParticles);
        } else {
            if (!this.backgroundSwitched) {
                this.backgroundSwitched = true;
                this.background.spriteFrame = this.newBackground; // 在剩余0.5秒时更改背景图片
            }

            if (this.elapsedTime >= this.duration) {
                // 停止粒子系统
                this.particleSystem.stopSystem();
                this.unschedule(this.updateParticleProperties);  // 停止更新发射速率和粒子总数
                this.scheduleOnce(this.switchScene, 0);  // 0.5秒后转换场景
            }
        }
    }

    switchScene() {
        director.loadScene(this.newScene);
    }
}
