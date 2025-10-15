class AudioManager {
    constructor() {
        this.audioContext = null;
        this.sounds = {};
        this.masterVolume = 0.3;
        this.enabled = true;
        this.init();
    }

    init() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.createSounds();
        } catch (error) {
            console.warn('音频上下文创建失败:', error);
            this.enabled = false;
        }
    }

    createSounds() {
        // 创建各种音效
        this.sounds = {
            move: this.createToneSound(200, 0.1, 'sine'),
            eat: this.createToneSound(400, 0.2, 'square'),
            levelUp: this.createToneSound(600, 0.3, 'triangle'),
            gameOver: this.createToneSound(150, 0.5, 'sawtooth'),
            click: this.createToneSound(300, 0.1, 'sine')
        };
    }

    createToneSound(frequency, duration, type = 'sine') {
        return {
            frequency,
            duration,
            type
        };
    }

    playSound(soundName, volume = 1) {
        if (!this.enabled || !this.audioContext || !this.sounds[soundName]) return;

        try {
            const sound = this.sounds[soundName];
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);

            oscillator.frequency.setValueAtTime(sound.frequency, this.audioContext.currentTime);
            oscillator.type = sound.type;

            gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
            gainNode.gain.linearRampToValueAtTime(
                this.masterVolume * volume,
                this.audioContext.currentTime + 0.01
            );
            gainNode.gain.exponentialRampToValueAtTime(
                0.001,
                this.audioContext.currentTime + sound.duration
            );

            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + sound.duration);
        } catch (error) {
            console.warn('播放音效失败:', error);
        }
    }

    playMoveSound() {
        this.playSound('move', 0.5);
    }

    playEatSound() {
        this.playSound('eat', 0.7);
        // 播放一个音阶效果
        setTimeout(() => this.playSound('eat', 0.5), 50);
        setTimeout(() => this.playSound('eat', 0.3), 100);
    }

    playLevelUpSound() {
        // 播放升级音效序列
        const notes = [400, 500, 600, 800];
        notes.forEach((freq, index) => {
            setTimeout(() => {
                this.playTone(freq, 0.15, 'triangle', 0.6 - index * 0.1);
            }, index * 100);
        });
    }

    playGameOverSound() {
        // 播放游戏结束音效序列
        const notes = [300, 250, 200, 150];
        notes.forEach((freq, index) => {
            setTimeout(() => {
                this.playTone(freq, 0.3, 'sawtooth', 0.8 - index * 0.1);
            }, index * 150);
        });
    }

    playTone(frequency, duration, type = 'sine', volume = 1) {
        if (!this.enabled || !this.audioContext) return;

        try {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);

            oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);
            oscillator.type = type;

            gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
            gainNode.gain.linearRampToValueAtTime(
                this.masterVolume * volume,
                this.audioContext.currentTime + 0.01
            );
            gainNode.gain.exponentialRampToValueAtTime(
                0.001,
                this.audioContext.currentTime + duration
            );

            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + duration);
        } catch (error) {
            console.warn('播放音调失败:', error);
        }
    }

    setVolume(volume) {
        this.masterVolume = Math.max(0, Math.min(1, volume));
    }

    toggle() {
        this.enabled = !this.enabled;
        if (this.enabled && this.audioContext && this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }
    }

    resumeAudioContext() {
        if (this.audioContext && this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }
    }
}