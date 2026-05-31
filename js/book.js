// Book Manager - local flipbook viewer fallback
class BookManager {
    constructor() {
        this.currentPage = 1;
        this.totalPages = 0;
        this.images = [];
        this.isOpen = false;
        this.bookCover = null;
        this.flipContainer = null;
    }

    init(images) {
        this.images = images || [];
        this.totalPages = Math.max(6, this.images.length);
        this.currentPage = 1;
        this.bookCover = document.getElementById('book-cover');
        this.createBook();
        this.setupBookEvents();
        this.loadLastPage();
        this.renderPage();
    }

    createBook() {
        const bookContainer = document.getElementById('book-container');
        if (!bookContainer) return;

        let flipContainer = document.getElementById('flipbook');
        if (!flipContainer) {
            flipContainer = document.createElement('div');
            flipContainer.id = 'flipbook';
            flipContainer.className = 'simple-flipbook hidden';
            bookContainer.appendChild(flipContainer);
        }

        flipContainer.innerHTML = `
            <div class="simple-page">
                <img id="flipbook-image" src="${this.images[0] || 'assets/images/photo1.jpg'}" alt="Memory 1">
                <div class="page-controls">
                    <button id="prev-page" type="button" aria-label="Previous page">❮</button>
                    <button id="next-page" type="button" aria-label="Next page">❯</button>
                </div>
            </div>
            <button id="close-book" class="close-book" aria-label="Close book">✕</button>
        `;

        this.flipContainer = flipContainer;
        this.attachFlipControls();
    }

    attachFlipControls() {
        if (!this.flipContainer) return;

        const prevButton = this.flipContainer.querySelector('#prev-page');
        const nextButton = this.flipContainer.querySelector('#next-page');
        const closeButton = this.flipContainer.querySelector('#close-book');

        if (prevButton) {
            prevButton.addEventListener('click', () => {
                this.prevPage();
                this.playPageTurnSound();
            });
        }

        if (nextButton) {
            nextButton.addEventListener('click', () => {
                this.nextPage();
                this.playPageTurnSound();
            });
        }

        if (closeButton) {
            closeButton.addEventListener('click', () => this.closeBook());
        }
    }

    setupBookEvents() {
        if (this.bookCover) {
            this.bookCover.addEventListener('click', () => this.openBook());
        }

        document.addEventListener('keydown', (e) => {
            if (!this.isOpen) return;

            if (e.key === 'ArrowLeft') {
                this.prevPage();
                this.playPageTurnSound();
            } else if (e.key === 'ArrowRight') {
                this.nextPage();
                this.playPageTurnSound();
            } else if (e.key === 'Escape') {
                this.closeBook();
            }
        });
    }

    openBook() {
        if (this.isOpen) return;

        this.isOpen = true;
        if (this.bookCover) {
            this.bookCover.style.display = 'none';
        }
        if (this.flipContainer) {
            this.flipContainer.classList.remove('hidden');
            gsap.from(this.flipContainer, {
                duration: 0.8,
                scale: 0.95,
                opacity: 0,
                ease: 'back.out(1.2)'
            });
        }
        this.playBookOpenSound();
        this.renderPage();
    }

    closeBook() {
        if (!this.isOpen) return;

        this.isOpen = false;
        if (this.bookCover) {
            this.bookCover.style.display = 'block';
        }
        if (this.flipContainer) {
            this.flipContainer.classList.add('hidden');
        }
    }

    updatePages(images) {
        this.images = images || [];
        this.totalPages = Math.max(6, this.images.length);
        if (this.currentPage > this.totalPages) {
            this.currentPage = this.totalPages;
        }
        this.renderPage();
    }

    loadLastPage() {
        const lastPage = localStorage.getItem('lastPage');
        if (lastPage) {
            const parsed = parseInt(lastPage, 10);
            if (!isNaN(parsed) && parsed >= 1 && parsed <= this.totalPages) {
                this.currentPage = parsed;
            }
        }
    }

    renderPage() {
        const imageElement = document.getElementById('flipbook-image');
        const pageSource = this.images[this.currentPage - 1] || 'assets/images/photo1.jpg';

        if (imageElement) {
            imageElement.src = pageSource;
            imageElement.alt = `Memory ${this.currentPage}`;
        }

        this.updatePageInfo();
        this.saveCurrentPage();
    }

    nextPage() {
        if (this.currentPage < this.totalPages) {
            this.currentPage += 1;
        } else {
            this.currentPage = 1;
        }
        this.renderPage();
    }

    prevPage() {
        if (this.currentPage > 1) {
            this.currentPage -= 1;
        } else {
            this.currentPage = this.totalPages;
        }
        this.renderPage();
    }

    updatePageInfo() {
        const currentPageSpan = document.getElementById('current-page');
        const totalPagesSpan = document.getElementById('total-pages');

        if (currentPageSpan) {
            currentPageSpan.textContent = this.currentPage;
        }
        if (totalPagesSpan) {
            totalPagesSpan.textContent = this.totalPages;
        }
    }

    saveCurrentPage() {
        localStorage.setItem('lastPage', this.currentPage);
    }

    playPageTurnSound() {
        const sound = document.getElementById('page-turn-sound');
        if (sound) {
            sound.currentTime = 0;
            sound.play().catch(e => console.log('Audio play failed:', e));
        }

        this.createPageTurnEffect();
    }

    playBookOpenSound() {
        const sound = document.getElementById('book-open-sound');
        if (sound) {
            sound.currentTime = 0;
            sound.play().catch(e => console.log('Audio play failed:', e));
        }
    }

    createPageTurnEffect() {
        const effect = document.createElement('div');
        effect.style.position = 'fixed';
        effect.style.top = '50%';
        effect.style.left = '50%';
        effect.style.width = '100px';
        effect.style.height = '100px';
        effect.style.transform = 'translate(-50%, -50%)';
        effect.style.borderRadius = '50%';
        effect.style.backgroundColor = 'rgba(255, 215, 0, 0.3)';
        effect.style.pointerEvents = 'none';
        effect.style.zIndex = '1000';
        effect.style.animation = 'ripple 0.6s ease-out';

        document.body.appendChild(effect);

        setTimeout(() => {
            effect.remove();
        }, 600);
    }
}

// Initialize the fallback book manager globally
window.BookManager = new BookManager();
