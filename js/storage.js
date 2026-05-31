// Storage Manager - IndexedDB and Local Storage
class StorageManager {
    constructor() {
        this.dbName = 'FatoomMemoryDB';
        this.dbVersion = 1;
        this.db = null;
        this.initDB();
    }

    async initDB() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, this.dbVersion);
            
            request.onerror = () => {
                console.error('Database error:', request.error);
                reject(request.error);
            };
            
            request.onsuccess = () => {
                this.db = request.result;
                console.log('Database connected');
                resolve(this.db);
            };
            
            request.onupgradeneeded = (event) => {
                const db = event.target.result;
                
                if (!db.objectStoreNames.contains('images')) {
                    const imageStore = db.createObjectStore('images', { 
                        keyPath: 'id', 
                        autoIncrement: true 
                    });
                    imageStore.createIndex('timestamp', 'timestamp', { unique: false });
                }
                
                if (!db.objectStoreNames.contains('settings')) {
                    db.createObjectStore('settings', { keyPath: 'key' });
                }
            };
        });
    }

    async saveImage(imageData) {
        await this.ensureDB();
        
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['images'], 'readwrite');
            const store = transaction.objectStore('images');
            
            const imageRecord = {
                data: imageData,
                timestamp: Date.now(),
                filename: `memory_${Date.now()}.jpg`
            };
            
            const request = store.add(imageRecord);
            
            request.onsuccess = () => {
                console.log('Image saved successfully');
                resolve(request.result);
            };
            
            request.onerror = () => {
                console.error('Error saving image:', request.error);
                reject(request.error);
            };
        });
    }

    async getAllImages() {
        await this.ensureDB();
        
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['images'], 'readonly');
            const store = transaction.objectStore('images');
            const index = store.index('timestamp');
            const images = [];
            
            const request = index.openCursor(null, 'prev');
            
            request.onsuccess = (event) => {
                const cursor = event.target.result;
                if (cursor) {
                    images.push(cursor.value.data);
                    cursor.continue();
                } else {
                    resolve(images);
                }
            };
            
            request.onerror = () => {
                console.error('Error loading images:', request.error);
                reject(request.error);
            };
        });
    }

    async deleteImage(id) {
        await this.ensureDB();
        
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['images'], 'readwrite');
            const store = transaction.objectStore('images');
            
            const request = store.delete(id);
            
            request.onsuccess = () => {
                console.log('Image deleted successfully');
                resolve();
            };
            
            request.onerror = () => {
                console.error('Error deleting image:', request.error);
                reject(request.error);
            };
        });
    }

    async clearAllImages() {
        await this.ensureDB();
        
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['images'], 'readwrite');
            const store = transaction.objectStore('images');
            
            const request = store.clear();
            
            request.onsuccess = () => {
                console.log('All images cleared');
                resolve();
            };
            
            request.onerror = () => {
                console.error('Error clearing images:', request.error);
                reject(request.error);
            };
        });
    }

    saveSetting(key, value) {
        localStorage.setItem(key, JSON.stringify(value));
        
        if (this.db) {
            const transaction = this.db.transaction(['settings'], 'readwrite');
            const store = transaction.objectStore('settings');
            store.put({ key: key, value: value });
        }
    }

    getSetting(key, defaultValue = null) {
        const localValue = localStorage.getItem(key);
        if (localValue !== null) {
            return JSON.parse(localValue);
        }
        return defaultValue;
    }

    async ensureDB() {
        if (!this.db) {
            await this.initDB();
        }
    }

    async exportData() {
        const images = await this.getAllImages();
        const data = {
            images: images,
            exportDate: new Date().toISOString(),
            version: '1.0'
        };
        
        const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `fatoom_memory_backup_${Date.now()}.json`;
        a.click();
        URL.revokeObjectURL(url);
    }

    async importData(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            
            reader.onload = async (e) => {
                try {
                    const data = JSON.parse(e.target.result);
                    if (data.images && Array.isArray(data.images)) {
                        await this.clearAllImages();
                        for (const image of data.images) {
                            await this.saveImage(image);
                        }
                        resolve({ success: true, count: data.images.length });
                    } else {
                        reject(new Error('Invalid data format'));
                    }
                } catch (error) {
                    reject(error);
                }
            };
            
            reader.onerror = () => reject(reader.error);
            reader.readAsText(file);
        });
    }

    getStorageInfo() {
        let totalImages = 0;
        let totalSize = 0;
        
        if (this.db) {
            const transaction = this.db.transaction(['images'], 'readonly');
            const store = transaction.objectStore('images');
            const request = store.openCursor();
            
            request.onsuccess = (event) => {
                const cursor = event.target.result;
                if (cursor) {
                    totalImages++;
                    if (cursor.value.data) {
                        totalSize += cursor.value.data.length;
                    }
                    cursor.continue();
                }
            };
        }
        
        return {
            imagesCount: totalImages,
            totalSizeMB: (totalSize / (1024 * 1024)).toFixed(2),
            localStorageUsed: (JSON.stringify(localStorage).length / 1024).toFixed(2) + 'KB'
        };
    }
}

// Initialize storage manager
window.imageStorage = new StorageManager();

// Auto-save current page on page turn
document.addEventListener('DOMContentLoaded', () => {
    const savedTheme = window.imageStorage.getSetting('theme', 'dark');
    if (savedTheme === 'light') {
        document.body.classList.add('light-theme');
    }
});

// Add storage info to admin panel
const storageInfoStyles = document.createElement('style');
storageInfoStyles.textContent = `
    .storage-info {
        margin-top: 20px;
        padding: 15px;
        background: rgba(0,0,0,0.3);
        border-radius: 10px;
        font-size: 12px;
    }
    
    .storage-info p {
        margin: 5px 0;
    }
    
    .export-import {
        display: flex;
        gap: 10px;
        margin-top: 15px;
    }
    
    .export-import button {
        flex: 1;
        padding: 8px;
        background: rgba(255,215,0,0.2);
        border: 1px solid #ffd700;
        border-radius: 5px;
        color: #ffd700;
        cursor: pointer;
        transition: all 0.3s ease;
    }
    
    .export-import button:hover {
        background: #ffd700;
        color: #000;
    }
`;
document.head.appendChild(storageInfoStyles);
