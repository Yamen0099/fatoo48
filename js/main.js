// Main Application Entry Point
class FatoomMemoryBook {
    constructor() {
        this.isLoggedIn = false;
        this.isBookOpened = false;
        this.currentPage = 1;
        this.totalPages = 6;
        this.images = [];
        this.init();
    }
    
    async init() {
        await this.loadStoredData();
        this.setupEventListeners();
        this.createParticleEffects();
        this.createFloatingHearts();
        this.createFireflies();
        this.createGoldenDust();
        this.createAuroraEffect();
        this.startBackgroundAnimation();
        
        // Hide loading screen after everything is ready
        setTimeout(() => {
            document.getElementById('loading-screen').style.opacity = '0';
            setTimeout(() => {
                document.getElementById('loading-screen').style.display = 'none';
            }, 1000);
        }, 2000);
    }
    
    async loadStoredData() {
        if (window.imageStorage) {
            const storedImages = await window.imageStorage.getAllImages();
            if (storedImages && storedImages.length > 0) {
                this.images = storedImages;
                this.totalPages = Math.max(6, this.images.length);
            } else {
                this.loadDefaultImages();
            }
        } else {
            this.loadDefaultImages();
        }
        
        // Load last page
        const lastPage = localStorage.getItem('lastPage');
        if (lastPage) {
            this.currentPage = parseInt(lastPage);
        }
    }
    
    loadDefaultImages() {
        this.images = [];
        for (let i = 1; i <= 6; i++) {
            this.images.push(`assets/images/photo${i}.jpg`);
        }
    }
    
    setupEventListeners() {
        const loginBtn = document.getElementById('login-btn');
        const usernameInput = document.getElementById('username');
        const passwordInput = document.getElementById('password');
        const adminBtn = document.getElementById('admin-btn');
        const closeAdmin = document.getElementById('close-admin');
        const uploadArea = document.getElementById('upload-area');
        const imageUpload = document.getElementById('image-upload');
        
        if (loginBtn) {
            loginBtn.addEventListener('click', () => this.handleLogin());
        }
        
        if (usernameInput && passwordInput) {
            usernameInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') this.handleLogin();
            });
            passwordInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') this.handleLogin();
            });
        }
        
        if (adminBtn) {
            adminBtn.addEventListener('click', () => this.showAdminPanel());
        }
        
        if (closeAdmin) {
            closeAdmin.addEventListener('click', () => this.hideAdminPanel());
        }
        
        if (uploadArea) {
            uploadArea.addEventListener('click', () => {
                if (imageUpload) imageUpload.click();
            });
        }
        
        if (imageUpload) {
            imageUpload.addEventListener('change', (e) => this.handleImageUpload(e));
        }
        
        // Drag and drop for upload
        if (uploadArea) {
            uploadArea.addEventListener('dragover', (e) => {
                e.preventDefault();
                uploadArea.style.borderColor = '#ffd700';
                uploadArea.style.transform = 'scale(1.02)';
            });
            
            uploadArea.addEventListener('dragleave', (e) => {
                e.preventDefault();
                uploadArea.style.borderColor = '#daa520';
                uploadArea.style.transform = 'scale(1)';
            });
            
            uploadArea.addEventListener('drop', (e) => {
                e.preventDefault();
                const file = e.dataTransfer.files[0];
                if (file && file.type.startsWith('image/')) {
                    this.uploadImage(file);
                }
                uploadArea.style.borderColor = '#daa520';
                uploadArea.style.transform = 'scale(1)';
            });
        }
    }
    
    handleLogin() {
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        
        if (username === 'fato' && password === 'fato') {
            this.loginSuccess();
        } else {
            this.loginFailed();
        }
    }
    
    loginSuccess() {
        const loginScreen = document.getElementById('login-screen');
        anime({
            targets: loginScreen,
            opacity: [1, 0],
            duration: 800,
            easing: 'easeOutCubic',
            complete: () => {
                loginScreen.style.display = 'none';
                this.startPortalSequence();
            }
        });
    }
    
    loginFailed() {
        const loginScreen = document.getElementById('login-screen');
        const loginContainer = document.querySelector('.login-container');
        
        // Shake animation
        loginContainer.classList.add('shake');
        
        // Play error sound
        const errorSound = document.getElementById('error-sound');
        if (errorSound) {
            errorSound.currentTime = 0;
            errorSound.play().catch(e => console.log('Audio play failed:', e));
        }
        
        // Visual feedback
        const inputs = document.querySelectorAll('.input-group input');
        inputs.forEach(input => {
            input.style.borderColor = '#ff4444';
            input.style.boxShadow = '0 0 20px rgba(255, 68, 68, 0.5)';
        });
        
        setTimeout(() => {
            loginContainer.classList.remove('shake');
            inputs.forEach(input => {
                input.style.borderColor = 'rgba(255, 215, 0, 0.3)';
                input.style.boxShadow = 'none';
            });
        }, 500);
        
        // Clear password field
        document.getElementById('password').value = '';
    }
    
    startPortalSequence() {
        const portalScreen = document.getElementById('portal-screen');
        portalScreen.classList.remove('hidden');
        
        if (window.PortalEffect) {
            window.PortalEffect.start();
        }
        
        // Play portal sound
        const portalSound = document.getElementById('portal-sound');
        if (portalSound) {
            portalSound.currentTime = 0;
            portalSound.play().catch(e => console.log('Audio play failed:', e));
        }
        
        // After 8 seconds, show main app
        setTimeout(() => {
            portalScreen.classList.add('hidden');
            this.showMainApp();
        }, 8000);
    }
    
    showMainApp() {
        const mainApp = document.getElementById('main-app');
        mainApp.classList.remove('hidden');
        
        // Start background music
        if (window.audioManager) {
            window.audioManager.play();
        }
        
        // Initialize book
        setTimeout(() => {
            if (window.BookManager) {
                window.BookManager.init(this.images);
            }
        }, 500);
        
        // Animate book entrance
        const bookContainer = document.getElementById('book-container');
        gsap.from(bookContainer, {
            duration: 1.5,
            scale: 0,
            rotationY: 180,
            opacity: 0,
            ease: 'back.out(1.7)'
        });
    }
    
    createParticleEffects() {
        const canvas = document.getElementById('bg-canvas');
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        
        const particles = [];
        const particleCount = 100;
        
        for (let i = 0; i < particleCount; i++) {
            particles.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                radius: Math.random() * 3 + 1,
                alpha: Math.random() * 0.5 + 0.2,
                speedX: (Math.random() - 0.5) * 0.5,
                speedY: (Math.random() - 0.5) * 0.5,
                color: `hsl(${Math.random() * 60 + 40}, 100%, 50%)`
            });
        }
        
        function animateParticles() {
            if (!canvas || !ctx) return;
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            particles.forEach(p => {
                p.x += p.speedX;
                p.y += p.speedY;
                
                if (p.x < 0) p.x = canvas.width;
                if (p.x > canvas.width) p.x = 0;
                if (p.y < 0) p.y = canvas.height;
                if (p.y > canvas.height) p.y = 0;
                
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
                ctx.fillStyle = p.color;
                ctx.shadowBlur = 10;
                ctx.shadowColor = p.color;
                ctx.fill();
            });
            
            requestAnimationFrame(animateParticles);
        }
        
        animateParticles();
        
        window.addEventListener('resize', () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        });
    }
    
    createFloatingHearts() {
        const container = document.getElementById('hearts-container');
        if (!container) return;
        
        setInterval(() => {
            const heart = document.createElement('div');
            heart.className = 'heart';
            heart.innerHTML = ['❤️', '💖', '💗', '💓', '💕'][Math.floor(Math.random() * 5)];
            heart.style.left = Math.random() * 100 + '%';
            heart.style.animationDuration = Math.random() * 10 + 8 + 's';
            heart.style.animationDelay = Math.random() * 5 + 's';
            heart.style.fontSize = Math.random() * 20 + 15 + 'px';
            container.appendChild(heart);
            
            setTimeout(() => {
                heart.remove();
            }, 10000);
        }, 2000);
    }
    
    createFireflies() {
        const container = document.getElementById('fireflies-container');
        if (!container) return;
        
        for (let i = 0; i < 30; i++) {
            const firefly = document.createElement('div');
            firefly.className = 'firefly';
            firefly.style.left = Math.random() * 100 + '%';
            firefly.style.top = Math.random() * 100 + '%';
            firefly.style.animationDelay = Math.random() * 8 + 's';
            firefly.style.animationDuration = Math.random() * 10 + 5 + 's';
            container.appendChild(firefly);
        }
    }
    
    createGoldenDust() {
        const container = document.getElementById('golden-dust');
        if (!container) return;
        
        for (let i = 0; i < 50; i++) {
            const dust = document.createElement('div');
            dust.style.position = 'absolute';
            dust.style.width = '2px';
            dust.style.height = '2px';
            dust.style.backgroundColor = '#ffd700';
            dust.style.borderRadius = '50%';
            dust.style.left = Math.random() * 100 + '%';
            dust.style.top = Math.random() * 100 + '%';
            dust.style.opacity = Math.random() * 0.5 + 0.2;
            dust.style.animation = `float ${Math.random() * 10 + 8}s ease infinite`;
            container.appendChild(dust);
        }
    }
    
    createAuroraEffect() {
        const aurora = document.getElementById('aurora');
        if (aurora) {
            setInterval(() => {
                const hue1 = Math.sin(Date.now() * 0.0005) * 30 + 180;
                const hue2 = Math.sin(Date.now() * 0.0003 + 2) * 30 + 300;
                aurora.style.background = `linear-gradient(125deg, 
                    hsla(${hue1}, 80%, 50%, 0.15), 
                    hsla(${hue2}, 80%, 50%, 0.15),
                    hsla(${hue1 + 60}, 80%, 50%, 0.1))`;
            }, 100);
        }
    }
    
    startBackgroundAnimation() {
        const bgImage = document.getElementById('bg-image');
        if (bgImage) {
            setInterval(() => {
                const scale = 1.05 + Math.sin(Date.now() * 0.0005) * 0.02;
                bgImage.style.transform = `scale(${scale})`;
            }, 100);
        }
    }
    
    showAdminPanel() {
        const panel = document.getElementById('admin-panel');
        if (panel) {
            panel.classList.remove('hidden');
            gsap.from('.admin-content', {
                duration: 0.5,
                scale: 0.8,
                opacity: 0,
                ease: 'back.out(1.2)'
            });
        }
    }
    
    hideAdminPanel() {
        const panel = document.getElementById('admin-panel');
        if (panel) {
            panel.classList.add('hidden');
        }
    }
    
    async handleImageUpload(event) {
        const file = event.target.files[0];
        if (file && file.type.startsWith('image/')) {
            await this.uploadImage(file);
        }
    }
    
    async uploadImage(file) {
        const reader = new FileReader();
        reader.onload = async (e) => {
            const imageData = e.target.result;
            
            if (window.imageStorage) {
                await window.imageStorage.saveImage(imageData);
                const allImages = await window.imageStorage.getAllImages();
                
                if (window.BookManager && typeof window.BookManager.updatePages === 'function') {
                    window.BookManager.updatePages(allImages);
                }
                
                this.showNotification('تم إضافة الصورة بنجاح! ✨');
                this.hideAdminPanel();
            }
        };
        reader.readAsDataURL(file);
    }
    
    showNotification(message) {
        const notification = document.createElement('div');
        notification.textContent = message;
        notification.style.position = 'fixed';
        notification.style.top = '50%';
        notification.style.left = '50%';
        notification.style.transform = 'translate(-50%, -50%)';
        notification.style.backgroundColor = 'rgba(0,0,0,0.9)';
        notification.style.color = '#ffd700';
        notification.style.padding = '20px 40px';
        notification.style.borderRadius = '50px';
        notification.style.fontSize = '18px';
        notification.style.fontWeight = 'bold';
        notification.style.zIndex = '10000';
        notification.style.border = '2px solid #ffd700';
        notification.style.boxShadow = '0 0 30px rgba(255,215,0,0.5)';
        notification.style.animation = 'fadeInOut 2s ease';
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 2000);
    }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.app = new FatoomMemoryBook();
});

// Add CSS animation for notification
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeInOut {
        0% { opacity: 0; transform: translate(-50%, -50%) scale(0.8); }
        15% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
        85% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
        100% { opacity: 0; transform: translate(-50%, -50%) scale(0.8); }
    }
`;
document.head.appendChild(style);
