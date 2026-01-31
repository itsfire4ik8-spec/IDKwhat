// Canvas Engine - Движок рисования
class CanvasEngine {
    constructor() {
        this.canvas = document.getElementById('main-canvas');
        this.tempCanvas = document.getElementById('temp-canvas');
        this.gridCanvas = document.getElementById('grid-canvas');
        
        this.ctx = this.canvas.getContext('2d', { alpha: true });
        this.tempCtx = this.tempCanvas.getContext('2d', { alpha: true });
        this.gridCtx = this.gridCanvas.getContext('2d', { alpha: true });
        
        this.layers = [];
        this.currentLayerIndex = 0;
        this.history = [];
        this.historyIndex = -1;
        this.maxHistorySteps = 100;
        
        this.isDrawing = false;
        this.lastX = 0;
        this.lastY = 0;
        
        this.zoomLevel = 1;
        this.offsetX = 0;
        this.offsetY = 0;
        
        this.gridSize = 20;
        this.gridEnabled = false;
        this.rulersEnabled = true;
        
        this.init();
    }

    init() {
        this.setupCanvas();
        this.setupEvents();
        this.createDefaultLayer();
        this.drawGrid();
    }

    setupCanvas() {
        // Настраиваем размеры canvas
        const dpr = window.devicePixelRatio || 1;
        const rect = this.canvas.getBoundingClientRect();
        
        this.canvas.width = rect.width * dpr;
        this.canvas.height = rect.height * dpr;
        this.tempCanvas.width = rect.width * dpr;
        this.tempCanvas.height = rect.height * dpr;
        this.gridCanvas.width = rect.width * dpr;
        this.gridCanvas.height = rect.height * dpr;
        
        this.ctx.scale(dpr, dpr);
        this.tempCtx.scale(dpr, dpr);
        this.gridCtx.scale(dpr, dpr);
        
        // Очищаем canvas
        this.clearCanvas();
    }

    setupEvents() {
        // События мыши
        this.canvas.addEventListener('mousedown', this.handleMouseDown.bind(this));
        this.canvas.addEventListener('mousemove', this.handleMouseMove.bind(this));
        this.canvas.addEventListener('mouseup', this.handleMouseUp.bind(this));
        this.canvas.addEventListener('mouseout', this.handleMouseOut.bind(this));
        
        // События касания (для мобильных устройств)
        this.canvas.addEventListener('touchstart', this.handleTouchStart.bind(this));
        this.canvas.addEventListener('touchmove', this.handleTouchMove.bind(this));
        this.canvas.addEventListener('touchend', this.handleTouchEnd.bind(this));
        
        // События колеса мыши для масштабирования
        this.canvas.addEventListener('wheel', this.handleWheel.bind(this));
        
        // Перерисовка при изменении размера окна
        window.addEventListener('resize', this.handleResize.bind(this));
    }

    createDefaultLayer() {
        const defaultLayer = {
            id: Date.now().toString(),
            name: 'Слой 1',
            visible: true,
            opacity: 1,
            blendMode: 'source-over',
            canvas: document.createElement('canvas'),
            ctx: null,
            x: 0,
            y: 0,
            width: this.canvas.width,
            height: this.canvas.height
        };
        
        defaultLayer.canvas.width = this.canvas.width;
        defaultLayer.canvas.height = this.canvas.height;
        defaultLayer.ctx = defaultLayer.canvas.getContext('2d');
        
        this.layers.push(defaultLayer);
        this.currentLayerIndex = 0;
        
        // Обновляем UI слоев
        this.updateLayersUI();
    }

    addLayer() {
        const newLayer = {
            id: Date.now().toString(),
            name: `Слой ${this.layers.length + 1}`,
            visible: true,
            opacity: 1,
            blendMode: 'source-over',
            canvas: document.createElement('canvas'),
            ctx: null,
            x: 0,
            y: 0,
            width: this.canvas.width,
            height: this.canvas.height
        };
        
        newLayer.canvas.width = this.canvas.width;
        newLayer.canvas.height = this.canvas.height;
        newLayer.ctx = newLayer.canvas.getContext('2d');
        
        this.layers.push(newLayer);
        this.currentLayerIndex = this.layers.length - 1;
        
        this.updateLayersUI();
        this.saveToHistory('Добавлен новый слой');
        
        return newLayer;
    }

    updateLayersUI() {
        const layersList = document.getElementById('layers-list');
        if (!layersList) return;
        
        layersList.innerHTML = '';
        
        this.layers.forEach((layer, index) => {
            const layerItem = document.createElement('div');
            layerItem.className = `layer-item ${index === this.currentLayerIndex ? 'active' : ''}`;
            layerItem.dataset.layerId = layer.id;
            
            layerItem.innerHTML = `
                <div class="layer-thumbnail"></div>
                <div class="layer-info">
                    <div class="layer-name">${layer.name}</div>
                    <div class="layer-props">${Math.round(layer.opacity * 100)}%</div>
                </div>
                <div class="layer-actions">
                    <button class="btn-icon btn-sm"><i class="fas fa-eye"></i></button>
                </div>
            `;
            
            // Клик по слою
            layerItem.addEventListener('click', (e) => {
                if (!e.target.closest('.layer-actions')) {
                    this.setCurrentLayer(index);
                }
            });
            
            // Обновляем миниатюру
            setTimeout(() => {
                const thumbnail = layerItem.querySelector('.layer-thumbnail');
                if (thumbnail && layer.canvas) {
                    thumbnail.style.backgroundImage = `url(${layer.canvas.toDataURL()})`;
                    thumbnail.style.backgroundSize = 'cover';
                }
            }, 100);
            
            layersList.appendChild(layerItem);
        });
    }

    setCurrentLayer(index) {
        if (index >= 0 && index < this.layers.length) {
            this.currentLayerIndex = index;
            this.updateLayersUI();
        }
    }

    getCurrentLayer() {
        return this.layers[this.currentLayerIndex];
    }

    drawGrid() {
        if (!this.gridEnabled) {
            this.gridCtx.clearRect(0, 0, this.gridCanvas.width, this.gridCanvas.height);
            return;
        }
        
        const ctx = this.gridCtx;
        const width = this.gridCanvas.width;
        const height = this.gridCanvas.height;
        const size = this.gridSize * this.zoomLevel;
        
        ctx.clearRect(0, 0, width, height);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.lineWidth = 1;
        
        // Вертикальные линии
        for (let x = 0; x <= width; x += size) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, height);
            ctx.stroke();
        }
        
        // Горизонтальные линии
        for (let y = 0; y <= height; y += size) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(width, y);
            ctx.stroke();
        }
    }

    clearCanvas() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.tempCtx.clearRect(0, 0, this.tempCanvas.width, this.tempCanvas.height);
        this.gridCtx.clearRect(0, 0, this.gridCanvas.width, this.gridCanvas.height);
    }

    render() {
        // Очищаем основной canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Отрисовываем все видимые слои
        this.layers.forEach(layer => {
            if (layer.visible) {
                this.ctx.globalAlpha = layer.opacity;
                this.ctx.globalCompositeOperation = layer.blendMode;
                this.ctx.drawImage(layer.canvas, 0, 0);
            }
        });
        
        // Сбрасываем настройки
        this.ctx.globalAlpha = 1;
        this.ctx.globalCompositeOperation = 'source-over';
        
        // Отрисовываем временный canvas поверх
        this.ctx.drawImage(this.tempCanvas, 0, 0);
    }

    saveToHistory(action) {
        // Удаляем историю после текущего индекса
        if (this.historyIndex < this.history.length - 1) {
            this.history = this.history.slice(0, this.historyIndex + 1);
        }
        
        // Сохраняем состояние всех слоев
        const state = this.layers.map(layer => ({
            id: layer.id,
            data: layer.canvas.toDataURL()
        }));
        
        this.history.push({
            action,
            state,
            timestamp: Date.now()
        });
        
        // Ограничиваем размер истории
        if (this.history.length > this.maxHistorySteps) {
            this.history.shift();
        }
        
        this.historyIndex = this.history.length - 1;
        
        // Обновляем UI истории
        this.updateHistoryUI();
    }

    undo() {
        if (this.historyIndex > 0) {
            this.historyIndex--;
            this.restoreFromHistory();
        }
    }

    redo() {
        if (this.historyIndex < this.history.length - 1) {
            this.historyIndex++;
            this.restoreFromHistory();
        }
    }

    restoreFromHistory() {
        if (this.historyIndex >= 0 && this.historyIndex < this.history.length) {
            const historyItem = this.history[this.historyIndex];
            
            historyItem.state.forEach(layerState => {
                const layer = this.layers.find(l => l.id === layerState.id);
                if (layer) {
                    const img = new Image();
                    img.onload = () => {
                        layer.ctx.clearRect(0, 0, layer.canvas.width, layer.canvas.height);
                        layer.ctx.drawImage(img, 0, 0);
                        this.render();
                    };
                    img.src = layerState.data;
                }
            });
            
            this.updateHistoryUI();
        }
    }

    updateHistoryUI() {
        const historyList = document.getElementById('history-list');
        if (!historyList) return;
        
        historyList.innerHTML = '';
        
        this.history.forEach((item, index) => {
            const historyItem = document.createElement('div');
            historyItem.className = `history-item ${index === this.historyIndex ? 'active' : ''}`;
            historyItem.textContent = `${index + 1}. ${item.action}`;
            historyItem.title = new Date(item.timestamp).toLocaleString();
            
            historyItem.addEventListener('click', () => {
                this.historyIndex = index;
                this.restoreFromHistory();
            });
            
            historyList.appendChild(historyItem);
        });
        
        // Прокручиваем к текущему элементу
        historyList.scrollTop = historyList.scrollHeight;
    }

    // Обработчики событий
    handleMouseDown(e) {
        const rect = this.canvas.getBoundingClientRect();
        this.lastX = (e.clientX - rect.left) / this.zoomLevel;
        this.lastY = (e.clientY - rect.top) / this.zoomLevel;
        this.isDrawing = true;
    }

    handleMouseMove(e) {
        if (!this.isDrawing) return;
        
        const rect = this.canvas.getBoundingClientRect();
        const x = (e.clientX - rect.left) / this.zoomLevel;
        const y = (e.clientY - rect.top) / this.zoomLevel;
        
        // Обновляем координаты в статус баре
        document.getElementById('mouse-coords').textContent = `X: ${Math.round(x)}, Y: ${Math.round(y)}`;
        
        // Здесь будет логика рисования в зависимости от инструмента
        // (реализуется в ToolManager)
    }

    handleMouseUp() {
        if (this.isDrawing) {
            this.isDrawing = false;
            // Сохраняем в историю после завершения рисования
            this.saveToHistory('Рисование');
        }
    }

    handleMouseOut() {
        this.isDrawing = false;
    }

    handleTouchStart(e) {
        e.preventDefault();
        if (e.touches.length === 1) {
            const touch = e.touches[0];
            const rect = this.canvas.getBoundingClientRect();
            this.lastX = (touch.clientX - rect.left) / this.zoomLevel;
            this.lastY = (touch.clientY - rect.top) / this.zoomLevel;
            this.isDrawing = true;
        }
    }

    handleTouchMove(e) {
        e.preventDefault();
        if (this.isDrawing && e.touches.length === 1) {
            const touch = e.touches[0];
            const rect = this.canvas.getBoundingClientRect();
            const x = (touch.clientX - rect.left) / this.zoomLevel;
            const y = (touch.clientY - rect.top) / this.zoomLevel;
            
            // Обновляем координаты
            document.getElementById('mouse-coords').textContent = `X: ${Math.round(x)}, Y: ${Math.round(y)}`;
        }
    }

    handleTouchEnd(e) {
        e.preventDefault();
        this.handleMouseUp();
    }

    handleWheel(e) {
        e.preventDefault();
        
        const rect = this.canvas.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        
        const zoomFactor = e.deltaY > 0 ? 0.9 : 1.1;
        const newZoom = Math.max(0.1, Math.min(5, this.zoomLevel * zoomFactor));
        
        // Масштабирование относительно позиции мыши
        this.offsetX = mouseX - (mouseX - this.offsetX) * (newZoom / this.zoomLevel);
        this.offsetY = mouseY - (mouseY - this.offsetY) * (newZoom / this.zoomLevel);
        
        this.zoomLevel = newZoom;
        
        // Обновляем UI
        document.getElementById('zoom-level').textContent = `${Math.round(this.zoomLevel * 100)}%`;
        document.getElementById('zoom-display').textContent = `${Math.round(this.zoomLevel * 100)}%`;
        
        // Перерисовываем сетку
        this.drawGrid();
    }

    handleResize() {
        this.setupCanvas();
        this.drawGrid();
        this.render();
    }

    async loadImage(dataUrl) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => {
                const layer = this.getCurrentLayer();
                if (layer) {
                    // Очищаем слой
                    layer.ctx.clearRect(0, 0, layer.canvas.width, layer.canvas.height);
                    
                    // Рисуем изображение с сохранением пропорций
                    const scale = Math.min(
                        layer.canvas.width / img.width,
                        layer.canvas.height / img.height
                    );
                    
                    const width = img.width * scale;
                    const height = img.height * scale;
                    const x = (layer.canvas.width - width) / 2;
                    const y = (layer.canvas.height - height) / 2;
                    
                    layer.ctx.drawImage(img, x, y, width, height);
                    this.render();
                    this.saveToHistory('Загрузка изображения');
                    resolve();
                }
            };
            img.onerror = reject;
            img.src = dataUrl;
        });
    }

    getCanvasData() {
        return this.canvas.toDataURL('image/png');
    }

    getLayers() {
        return this.layers.map(layer => ({
            ...layer,
            data: layer.canvas.toDataURL()
        }));
    }
}

// Экспорт класса
export { CanvasEngine };