/* ===========================
   EDITOR.JS - MOOD BOARD EDITOR
   =========================== */

// Main Editor Application
class MoodBoardEditor {
    constructor() {
        this.canvas = document.getElementById('canvas');
        this.boardTitle = document.getElementById('boardTitle');
        this.items = [];
        this.selectedItem = null;
        this.boardId = null;
        this.canvasPosX = 0;
        this.canvasPosY = 0;
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.setupDragAndDrop();
        this.loadBoard();
        this.autoSave();
    }

    setupEventListeners() {
        // Image upload
        document.getElementById('uploadImageBtn').addEventListener('click', () => {
            document.getElementById('imageInput').click();
        });

        document.getElementById('imageInput').addEventListener('change', (e) => {
            this.handleImageUpload(e);
        });

        // Color
        document.getElementById('addColorBtn').addEventListener('click', () => {
            const color = document.getElementById('colorPicker').value;
            this.addColorItem(color);
        });

        // Text
        document.getElementById('addTextBtn').addEventListener('click', () => {
            const text = document.getElementById('textInput').value;
            if (text.trim()) {
                this.addTextItem(text);
                document.getElementById('textInput').value = '';
            } else {
                Toast.show('Please enter some text', 'error');
            }
        });

        // Text input Enter key
        document.getElementById('textInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                document.getElementById('addTextBtn').click();
            }
        });

        // Search images
        document.getElementById('searchImageBtn').addEventListener('click', () => {
            this.openSearchModal();
        });

        document.getElementById('closeSearchModal').addEventListener('click', () => {
            document.getElementById('searchModal').classList.remove('active');
        });

        document.getElementById('searchBtn').addEventListener('click', () => {
            this.searchImages();
        });

        document.getElementById('searchInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.searchImages();
            }
        });

        // Templates
        document.getElementById('templateSelect').addEventListener('change', (e) => {
            this.applyTemplate(e.target.value);
        });

        // Board actions
        document.getElementById('saveBtn').addEventListener('click', () => {
            this.saveBoard();
        });

        document.getElementById('exportBtn').addEventListener('click', () => {
            this.exportAsImage();
        });

        document.getElementById('clearBtn').addEventListener('click', () => {
            if (confirm('Clear all items? This cannot be undone.')) {
                this.clearCanvas();
            }
        });

        // Board title
        this.boardTitle.addEventListener('change', () => {
            this.autoSave();
        });

        // Canvas click to deselect
        this.canvas.addEventListener('click', (e) => {
            if (e.target === this.canvas) {
                this.deselectItem();
            }
        });

        // Context menu
        document.addEventListener('click', () => {
            document.getElementById('contextMenu').classList.remove('active');
        });
    }

    setupDragAndDrop() {
        this.canvas.addEventListener('dragover', (e) => {
            e.preventDefault();
            this.canvas.style.backgroundColor = 'rgba(255, 107, 107, 0.1)';
        });

        this.canvas.addEventListener('dragleave', () => {
            this.canvas.style.backgroundColor = '';
        });

        this.canvas.addEventListener('drop', (e) => {
            e.preventDefault();
            this.canvas.style.backgroundColor = '';
            this.handleCanvasDrop(e);
        });
    }

    handleCanvasDrop(e) {
        const files = e.dataTransfer.files;
        for (let file of files) {
            if (file.type.startsWith('image/')) {
                const reader = new FileReader();
                reader.onload = (event) => {
                    const x = e.clientX - this.canvas.getBoundingClientRect().left + this.canvas.scrollLeft;
                    const y = e.clientY - this.canvas.getBoundingClientRect().top + this.canvas.scrollTop;
                    this.addImageItem(event.target.result, x, y);
                };
                reader.readAsDataURL(file);
            }
        }
    }

    handleImageUpload(e) {
        const files = e.target.files;
        for (let file of files) {
            const reader = new FileReader();
            reader.onload = (event) => {
                this.addImageItem(event.target.result);
            };
            reader.readAsDataURL(file);
        }
    }

    addImageItem(src, x = Math.random() * 200, y = Math.random() * 200) {
        const item = this.createCanvasItem('image', {
            src,
            width: 250,
            height: 200,
            x,
            y
        });
        this.canvas.appendChild(item.element);
        this.items.push(item);
        this.canvas.classList.add('has-items');
        Toast.show('Image added', 'success');
        this.autoSave();
    }

    addColorItem(color) {
        const item = this.createCanvasItem('color', {
            color,
            width: 150,
            height: 150,
            x: Math.random() * 200 + 50,
            y: Math.random() * 200 + 50
        });
        this.canvas.appendChild(item.element);
        this.items.push(item);
        this.canvas.classList.add('has-items');
        Toast.show('Color added', 'success');
        this.autoSave();
    }

    addTextItem(text) {
        const item = this.createCanvasItem('text', {
            text,
            width: 200,
            height: 100,
            x: Math.random() * 200 + 50,
            y: Math.random() * 200 + 50,
            color: '#2D3436'
        });
        this.canvas.appendChild(item.element);
        this.items.push(item);
        this.canvas.classList.add('has-items');
        Toast.show('Text added', 'success');
        this.autoSave();
    }

    createCanvasItem(type, data) {
        const element = document.createElement('div');
        element.className = `canvas-item ${type}`;
        element.style.left = data.x + 'px';
        element.style.top = data.y + 'px';
        element.style.width = data.width + 'px';
        element.style.height = data.height + 'px';

        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'delete-btn';
        deleteBtn.textContent = '✕';
        deleteBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.deleteItem(item);
        });
        element.appendChild(deleteBtn);

        let content;
        if (type === 'image') {
            content = document.createElement('img');
            content.src = data.src;
        } else if (type === 'color') {
            element.style.backgroundColor = data.color;
            const colorCode = document.createElement('div');
            colorCode.textContent = data.color.toUpperCase();
            colorCode.style.cssText = `
                color: white;
                font-size: 0.8rem;
                font-weight: bold;
                text-shadow: 0 1px 3px rgba(0,0,0,0.5);
                pointer-events: none;
            `;
            element.appendChild(colorCode);
        } else if (type === 'text') {
            const textDiv = document.createElement('div');
            textDiv.className = 'text-content';
            textDiv.textContent = data.text;
            textDiv.contentEditable = 'true';
            textDiv.addEventListener('click', (e) => e.stopPropagation());
            element.appendChild(textDiv);
        }

        if (type === 'image') {
            element.appendChild(content);
        }

        const resizeHandle = document.createElement('div');
        resizeHandle.className = 'resize-handle';
        element.appendChild(resizeHandle);

        // Make draggable
        let isDragging = false;
        let startX, startY, startLeft, startTop;

        element.addEventListener('mousedown', (e) => {
            if (e.target.closest('.delete-btn') || e.target.closest('.resize-handle')) return;
            
            this.selectItem(item);
            isDragging = true;
            startX = e.clientX;
            startY = e.clientY;
            startLeft = element.offsetLeft;
            startTop = element.offsetTop;
            e.preventDefault();
        });

        document.addEventListener('mousemove', (e) => {
            if (!isDragging) return;
            const dx = e.clientX - startX;
            const dy = e.clientY - startY;
            element.style.left = (startLeft + dx) + 'px';
            element.style.top = (startTop + dy) + 'px';
        });

        document.addEventListener('mouseup', () => {
            isDragging = false;
            this.autoSave();
        });

        // Resize
        let isResizing = false;
        resizeHandle.addEventListener('mousedown', (e) => {
            e.stopPropagation();
            isResizing = true;
            const startX = e.clientX;
            const startY = e.clientY;
            const startWidth = element.offsetWidth;
            const startHeight = element.offsetHeight;

            const handleMouseMove = (e) => {
                const dx = e.clientX - startX;
                const dy = e.clientY - startY;
                const newWidth = Math.max(50, startWidth + dx);
                const newHeight = Math.max(50, startHeight + dy);
                element.style.width = newWidth + 'px';
                element.style.height = newHeight + 'px';
                element.classList.add('resizing');
            };

            const handleMouseUp = () => {
                document.removeEventListener('mousemove', handleMouseMove);
                document.removeEventListener('mouseup', handleMouseUp);
                isResizing = false;
                element.classList.remove('resizing');
                this.autoSave();
            };

            document.addEventListener('mousemove', handleMouseMove);
            document.addEventListener('mouseup', handleMouseUp);
        });

        // Right-click context menu
        element.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            this.showContextMenu(e, item, type);
        });

        const item = { type, data, element };
        return item;
    }

    selectItem(item) {
        this.deselectItem();
        this.selectedItem = item;
        item.element.classList.add('selected');
    }

    deselectItem() {
        if (this.selectedItem) {
            this.selectedItem.element.classList.remove('selected');
            this.selectedItem = null;
        }
    }

    deleteItem(item) {
        item.element.remove();
        this.items = this.items.filter(i => i !== item);
        if (this.items.length === 0) {
            this.canvas.classList.remove('has-items');
        }
        Toast.show('Item deleted', 'info');
        this.autoSave();
    }

    showContextMenu(e, item, type) {
        const contextMenu = document.getElementById('contextMenu');
        contextMenu.style.left = e.clientX + 'px';
        contextMenu.style.top = e.clientY + 'px';
        contextMenu.classList.add('active');

        const deleteItemBtn = document.getElementById('deleteItemBtn');
        const copyColorBtn = document.getElementById('copyColorBtn');

        deleteItemBtn.onclick = () => {
            this.deleteItem(item);
            contextMenu.classList.remove('active');
        };

        if (type === 'color') {
            copyColorBtn.style.display = 'block';
            copyColorBtn.onclick = () => {
                navigator.clipboard.writeText(item.data.color);
                Toast.show('Color copied to clipboard', 'success');
                contextMenu.classList.remove('active');
            };
        } else {
            copyColorBtn.style.display = 'none';
        }
    }

    openSearchModal() {
        document.getElementById('searchModal').classList.add('active');
        document.getElementById('searchInput').focus();
    }

    async searchImages() {
        const query = document.getElementById('searchInput').value;
        if (!query.trim()) {
            Toast.show('Enter a search term', 'error');
            return;
        }

        const searchResults = document.getElementById('searchResults');
        searchResults.innerHTML = '<p style="grid-column: 1/-1; text-align: center;">Searching...</p>';

        try {
            // Using Unsplash API (free tier)
            const response = await fetch(
                `https://api.unsplash.com/search/photos?query=${encodeURIComponent(query)}&per_page=12&client_id=YOUR_UNSPLASH_KEY`
            );

            if (!response.ok) {
                throw new Error('Search failed - Please use a valid Unsplash API key');
            }

            const data = await response.json();
            searchResults.innerHTML = '';

            if (data.results.length === 0) {
                searchResults.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: var(--text-light);">No results found</p>';
                return;
            }

            data.results.forEach(photo => {
                const resultItem = document.createElement('div');
                resultItem.className = 'search-result-item';
                const img = document.createElement('img');
                img.src = photo.urls.small;
                img.alt = photo.alt_description;
                resultItem.appendChild(img);

                resultItem.addEventListener('click', () => {
                    this.addImageItem(photo.urls.regular);
                    document.getElementById('searchModal').classList.remove('active');
                });

                searchResults.appendChild(resultItem);
            });
        } catch (error) {
            searchResults.innerHTML = `<p style="grid-column: 1/-1; text-align: center; color: var(--primary);">${error.message}</p>`;
        }
    }

    applyTemplate(templateName) {
        if (!templateName) return;

        const templates = {
            'dark-aesthetic': {
                colors: ['#1a1a1a', '#d4af37', '#800020', '#4a0e4e']
            },
            'nature': {
                colors: ['#2d5016', '#61876e', '#a4ac86', '#f4d9c7']
            },
            'futuristic': {
                colors: ['#0a0e27', '#0f52ba', '#00d9ff', '#ff006e']
            },
            'minimal': {
                colors: ['#ffffff', '#000000', '#cccccc', '#eeeeee']
            }
        };

        const template = templates[templateName];
        if (!template) return;

        this.clearCanvas();
        
        template.colors.forEach((color, index) => {
            setTimeout(() => {
                const item = this.createCanvasItem('color', {
                    color,
                    width: 120,
                    height: 120,
                    x: (index % 4) * 150 + 50,
                    y: Math.floor(index / 4) * 150 + 50
                });
                this.canvas.appendChild(item.element);
                this.items.push(item);
            }, index * 100);
        });

        this.canvas.classList.add('has-items');
        Toast.show(`Template "${templateName}" applied`, 'success');
        this.autoSave();
    }

    saveBoard() {
        const board = {
            id: this.boardId || new Date().getTime().toString(),
            title: this.boardTitle.value || 'Untitled Board',
            timestamp: new Date().toISOString(),
            items: this.items.map(item => ({
                type: item.type,
                data: item.data,
                position: {
                    x: item.element.offsetLeft,
                    y: item.element.offsetTop,
                    width: item.element.offsetWidth,
                    height: item.element.offsetHeight
                }
            }))
        };

        StorageManager.saveBoard(board);
        this.boardId = board.id;
        Toast.show('Board saved successfully!', 'success');
    }

    autoSave() {
        this.saveBoard();
    }

    loadBoard() {
        const boardId = sessionStorage.getItem('load_board_id');
        if (boardId) {
            const board = StorageManager.getBoard(boardId);
            if (board) {
                this.boardId = board.id;
                this.boardTitle.value = board.title;
                
                board.items.forEach(itemData => {
                    const item = this.createCanvasItem(itemData.type, {
                        ...itemData.data,
                        x: itemData.position.x,
                        y: itemData.position.y,
                        width: itemData.position.width,
                        height: itemData.position.height
                    });
                    item.element.style.width = itemData.position.width + 'px';
                    item.element.style.height = itemData.position.height + 'px';
                    this.canvas.appendChild(item.element);
                    this.items.push(item);
                });

                if (this.items.length > 0) {
                    this.canvas.classList.add('has-items');
                }
                
                sessionStorage.removeItem('load_board_id');
                Toast.show('Board loaded', 'success');
            }
        }
    }

    clearCanvas() {
        this.items.forEach(item => item.element.remove());
        this.items = [];
        this.canvas.classList.remove('has-items');
        this.deselectItem();
        this.autoSave();
        Toast.show('Canvas cleared', 'info');
    }

    async exportAsImage() {
        try {
            Toast.show('Preparing export...', 'info');
            
            // Create a canvas to render the board
            const htmlCanvas = document.createElement('canvas');
            const ctx = htmlCanvas.getContext('2d');
            
            const boardRect = this.canvas.getBoundingClientRect();
            htmlCanvas.width = this.canvas.scrollWidth;
            htmlCanvas.height = this.canvas.scrollHeight;

            // Draw background
            ctx.fillStyle = window.getComputedStyle(this.canvas).backgroundColor;
            ctx.fillRect(0, 0, htmlCanvas.width, htmlCanvas.height);

            // Draw items
            let loadedImages = 0;
            const totalImages = this.items.filter(i => i.type === 'image').length;

            this.items.forEach(item => {
                const rect = item.element.getBoundingClientRect();
                const x = item.element.offsetLeft;
                const y = item.element.offsetTop;
                const width = item.element.offsetWidth;
                const height = item.element.offsetHeight;

                if (item.type === 'color') {
                    ctx.fillStyle = item.data.color;
                    ctx.fillRect(x, y, width, height);
                    ctx.strokeStyle = 'rgba(0,0,0,0.1)';
                    ctx.lineWidth = 1;
                    ctx.strokeRect(x, y, width, height);
                } else if (item.type === 'text') {
                    ctx.fillStyle = '#2D3436';
                    ctx.font = '14px sans-serif';
                    ctx.fillText(item.data.text, x + 10, y + 20);
                } else if (item.type === 'image') {
                    const img = item.element.querySelector('img');
                    if (img && img.complete) {
                        ctx.drawImage(img, x, y, width, height);
                        loadedImages++;
                    }
                }
            });

            // Download
            htmlCanvas.toBlob(blob => {
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `${this.boardTitle.value || 'moodboard'}.png`;
                a.click();
                URL.revokeObjectURL(url);
                Toast.show('Board exported successfully!', 'success');
            }, 'image/png');

        } catch (error) {
            Toast.show('Export failed: ' + error.message, 'error');
        }
    }
}

// Initialize editor when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new MoodBoardEditor();
});
