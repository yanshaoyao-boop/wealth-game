class SoundManager {
    constructor() {
        this.enabled = true;
        this.volume = 0.3;
        this.audioContext = null;
        this.initialized = false;
    }

    init() {
        if (this.initialized) return;
        
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.initialized = true;
        } catch (e) {
            console.warn('Web Audio API not supported');
            this.enabled = false;
        }
    }

    toggle() {
        this.enabled = !this.enabled;
        return this.enabled;
    }

    setVolume(vol) {
        this.volume = Math.max(0, Math.min(1, vol));
    }

    playTone(frequency, duration, type = 'sine', volume = this.volume) {
        if (!this.enabled || !this.audioContext) return;
        
        try {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.frequency.value = frequency;
            oscillator.type = type;
            
            gainNode.gain.setValueAtTime(volume, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);
            
            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + duration);
        } catch (e) {
            console.warn('Sound playback failed:', e);
        }
    }

    playDice() {
        if (!this.enabled) return;
        this.init();
        
        for (let i = 0; i < 3; i++) {
            setTimeout(() => {
                this.playTone(200 + Math.random() * 400, 0.05, 'square', 0.15);
            }, i * 50);
        }
    }

    playMove() {
        if (!this.enabled) return;
        this.init();
        this.playTone(400, 0.08, 'sine', 0.2);
    }

    playPositive() {
        if (!this.enabled) return;
        this.init();
        
        this.playTone(523, 0.1, 'sine', 0.2);
        setTimeout(() => this.playTone(659, 0.1, 'sine', 0.2), 100);
        setTimeout(() => this.playTone(784, 0.15, 'sine', 0.25), 200);
    }

    playNegative() {
        if (!this.enabled) return;
        this.init();
        
        this.playTone(300, 0.15, 'sawtooth', 0.15);
        setTimeout(() => this.playTone(200, 0.2, 'sawtooth', 0.15), 150);
    }

    playPurchase() {
        if (!this.enabled) return;
        this.init();
        
        this.playTone(800, 0.05, 'sine', 0.2);
        setTimeout(() => this.playTone(1000, 0.1, 'sine', 0.2), 50);
        setTimeout(() => this.playTone(1200, 0.15, 'sine', 0.15), 100);
    }

    playLevelUp() {
        if (!this.enabled) return;
        this.init();
        
        const notes = [523, 587, 659, 784, 880, 988, 1047];
        notes.forEach((note, i) => {
            setTimeout(() => this.playTone(note, 0.1, 'sine', 0.15), i * 80);
        });
    }

    playGameOver() {
        if (!this.enabled) return;
        this.init();
        
        this.playTone(392, 0.3, 'sine', 0.2);
        setTimeout(() => this.playTone(349, 0.3, 'sine', 0.2), 300);
        setTimeout(() => this.playTone(330, 0.3, 'sine', 0.2), 600);
        setTimeout(() => this.playTone(262, 0.5, 'sine', 0.25), 900);
    }

    playClick() {
        if (!this.enabled) return;
        this.init();
        this.playTone(600, 0.03, 'sine', 0.1);
    }

    playSave() {
        if (!this.enabled) return;
        this.init();
        
        this.playTone(440, 0.1, 'sine', 0.15);
        setTimeout(() => this.playTone(550, 0.1, 'sine', 0.15), 100);
    }

    playLoad() {
        if (!this.enabled) return;
        this.init();
        
        this.playTone(550, 0.1, 'sine', 0.15);
        setTimeout(() => this.playTone(440, 0.1, 'sine', 0.15), 100);
    }
}

window.soundManager = new SoundManager();

window.safePlaySound = function(method, ...args) {
    try {
        if (window.soundManager && typeof window.soundManager[method] === 'function') {
            window.soundManager[method](...args);
        }
    } catch (e) {
        console.warn('Sound playback failed:', e);
    }
};
