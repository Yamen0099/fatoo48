// Audio Manager - Background Music with Controls
class AudioManager {
    constructor() {
        this.audio = null;
        this.isPlaying = false;
        this.volume = 0.7;
        this.fadeInterval = null;
        this.init();
    }

    init() {
        this.createAudioElement();
        this.setupControls();
        this.loadSettings();
    }

    createAudioElement() {
        this.audio = new Audio('assets/audio/YAMEN.mp3');
        this.audio.loop = true;
        this.audio.volume = this.volume;
        this.audio.preload = 'auto';
        
        this.audio.addEventListener('canplay', () => {
            console.log('Audio ready to play');
        });
        
        this.audio.addEventListener('error', (e) => {
            console.error('Audio loading error:', e);
        });
    }

    setupControls() {
        const playPauseBtn = document.getElementById('play-pause');
        const volumeSlider = document.getElementById('volume-slider');
        
        if (playPauseBtn) {
            playPauseBtn.addEventListener('click', () => this.togglePlayPause());
        }
        
        if (volumeSlider) {
            volumeSlider.addEventListener('input', (e) => {
                this.setVolume(parseInt(e.target.value) / 100);
            });
        }
    }

    play() {
        if (!this.audio) return;
        
        const playPromise = this.audio.play();
        
        if (playPromise !== undefined) {
            playPromise.then(() => {
                this.isPlaying = true;
                this.updatePlayPauseIcon();
                this.startVisualizer();
                this.fadeIn();
            }).catch(error => {
                console.log('Auto-play was prevented:', error);
                this.showPlayPrompt();
            });
        }
    }

    pause() {
        if (!this.audio) return;
        
        this.fadeOut(() => {
            this.audio.pause();
            this.isPlaying = false;
            this.updatePlayPauseIcon();
            this.stopVisualizer();
        });
    }

    togglePlayPause() {
        if (this.isPlaying) {
            this.pause();
        } else {
            this.play();
        }
    }

    setVolume(value) {
        this.volume = Math.max(0, Math.min(1, value));
        if (this.audio) {
            this.audio.volume = this.volume;
        }
        this.saveSettings();
        this.updateVolumeIcon();
    }

    fadeIn() {
        if (this.fadeInterval) clearInterval(this.fadeInterval);
        
        let currentVolume = 0;
        this.audio.volume = 0;
        
        this.fadeInterval = setInterval(() => {
            if (currentVolume < this.volume) {
                currentVolume += 0.02;
                this.audio.volume = Math.min(currentVolume, this.volume);
            } else {
                clearInterval(this.fadeInterval);
                this.fadeInterval = null;
            }
        }, 50);
    }

    fadeOut(callback) {
        if (this.fadeInterval) clearInterval(this.fadeInterval);
        
        let currentVolume = this.audio.volume;
        
        this.fadeInterval = setInterval(() => {
            if (currentVolume > 0) {
                currentVolume -= 0.05;
                this.audio.volume = Math.max(0, currentVolume);
            } else {
                clearInterval(this.fadeInterval);
                this.fadeInterval = null;
                if (callback) callback();
            }
        }, 30);
    }

    updatePlayPauseIcon() {
        const btn = document.getElementById('play-pause');
        if (!btn) return;
        
        const icon = btn.querySelector('i');
        if (icon) {
            icon.className = this.isPlaying ? 'fas fa-pause' : 'fas fa-play';
        }
    }

    updateVolumeIcon() {
        const volumeIcon = document.querySelector('.volume-control i');
        if (!volumeIcon) return;
        
        if (this.volume === 0) {
            volumeIcon.className = 'fas fa-volume-mute';
        } else if (this.volume < 0.5) {
            volumeIcon.className = 'fas fa-volume-down';
        } else {
            volumeIcon.className = 'fas fa-volume-up';
        }
    }

    startVisualizer() {
        const visualizer = document.querySelector('.audio-visualizer');
        if (!visualizer) return;
        
        const bars = visualizer.querySelectorAll('span');
        
        this.visualizerInterval = setInterval(() => {
            if (this.isPlaying) {
                bars.forEach(bar => {
                    const height = Math.random() * 25 + 5;
                    bar.style.height = `${height}px`;
                });
            }
        }, 100);
    }

    stopVisualizer() {
        if (this.visualizerInterval) {
            clearInterval(this.visualizerInterval);
        }
        
        const bars = document.querySelectorAll('.audio-visualizer span');
        bars.forEach(bar => {
            bar.style.height = '10px';
        });
    }

    showPlayPrompt() {
        const prompt = document.createElement('div');
        prompt.className = 'play-prompt glassmorphic';
        prompt.innerHTML = `
            <i class="fas fa-music"></i>
            <p>اضغط هنا لتشغيل الموسيقى</p>
            <button id="enable-audio">تشغيل</button>
        `;
        
        document.body.appendChild(prompt);
        
        const enableBtn = document.getElementById('enable-audio');
        if (enableBtn) {
            enableBtn.addEventListener('click', () => {
                this.play();
                prompt.remove();
            });
        }
        
        setTimeout(() => {
            if (prompt.parentNode) {
                prompt.remove();
            }
        }, 5000);
    }

    saveSettings() {
        localStorage.setItem('audioVolume', this.volume);
        localStorage.setItem('audioEnabled', this.isPlaying);
    }

    loadSettings() {
        const savedVolume = localStorage.getItem('audioVolume');
        if (savedVolume !== null) {
            this.volume = parseFloat(savedVolume);
            if (this.audio) {
                this.audio.volume = this.volume;
            }
            const volumeSlider = document.getElementById('volume-slider');
            if (volumeSlider) {
                volumeSlider.value = this.volume * 100;
            }
            this.updateVolumeIcon();
        }
    }
}

// Initialize audio manager
window.audioManager = new AudioManager();

// Add play prompt styles
const promptStyles = document.createElement('style');
promptStyles.textContent = `
    .play-prompt {
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        padding: 30px;
        text-align: center;
        z-index: 10000;
        border-radius: 20px;
        min-width: 300px;
        animation: slideUp 0.5s ease;
    }
    
    .play-prompt i {
        font-size: 48px;
        color: #ffd700;
        margin-bottom: 15px;
    }
    
    .play-prompt p {
        margin-bottom: 20px;
        font-size: 18px;
    }
    
    .play-prompt button {
        background: linear-gradient(135deg, #ffd700, #daa520);
        border: none;
        padding: 10px 30px;
        border-radius: 50px;
        font-size: 16px;
        font-weight: bold;
        cursor: pointer;
        transition: transform 0.3s ease;
    }
    
    .play-prompt button:hover {
        transform: scale(1.05);
    }
    
    @keyframes slideUp {
        from {
            opacity: 0;
            transform: translate(-50%, -40%);
        }
        to {
            opacity: 1;
            transform: translate(-50%, -50%);
        }
    }
`;
document.head.appendChild(promptStyles);
