// Paint Pro - Основной модуль приложения
import { CanvasEngine } from './engine.js';
import { ToolManager } from './tools.js';
import { ThemeManager } from './themes.js';

class PaintPro {
    constructor() {
        this.init();
        this.localization = new LocalizationManager();
    }

    async init() {
        console.log('🚀 Paint Pro инициализируется...');
        
        // Инициализация менеджеров
        this.themeManager = new ThemeManager();
        this.canvasEngine = new CanvasEngine();
        this.toolManager = new ToolManager(this.canvasEngine);
        
        // Загрузка сохраненных настроек
        await this.loadSettings();
        await this.localization.loadLanguage(this.settings.language);
        
        // Настройка интерфейса
        this.setupUI();
        
        // Настройка событий
        this.setupEvents();
        
        // Запуск приложения
        this.startApp();
        
        // Регистрация Service Worker для PWA
        this.registerServiceWorker();
        
        console.log('✅ Paint Pro готов к работе!');
    }

    async loadSettings() {
        // Загрузка сохраненных настроек из localStorage
        const savedTheme = localStorage.getItem('paintPro_theme') || 'purple-dark';
        const savedSettings = localStorage.getItem('paintPro_settings');
        
        if (savedSettings) {
            try {
                this.settings = JSON.parse(savedSettings);
            } catch (e) {
                this.settings = this.getDefaultSettings();
            }
        } else {
            this.settings = this.getDefaultSettings();
        }
        
        // Применяем сохраненную тему
        await this.themeManager.applyTheme(savedTheme);
    }

    getDefaultSettings() {
        return {
            brushSize: 10,
            brushOpacity: 100,
            brushHardness: 80,
            brushType: 'round',
            currentColor: '#7C3AED',
            secondaryColor: '#FFFFFF',
            gridEnabled: false,
            rulersEnabled: true,
            guidesEnabled: false,
            symmetryEnabled: false,
            symmetryType: 'vertical',
            autoSave: true,
            autoSaveInterval: 60000, // 1 минута
            performanceMode: 'balanced',
            language: 'ru'
        };
    }

    setupUI() {
        // Скрываем загрузочный экран
        setTimeout(() => {
            document.getElementById('loading-screen').style.opacity = '0';
            setTimeout(() => {
                document.getElementById('loading-screen').style.display = 'none';
                document.getElementById('app').style.opacity = '1';
            }, 500);
        }, 1000);

        // Обновляем значения интерфейса из настроек
        this.updateUIFromSettings();
        this.addLanguageSelector();
    }

    addLanguageSelector() {
    const settingsMenu = document.querySelector('.dropdown-menu');
    if (settingsMenu) {
        const languageItem = document.createElement('div');
        languageItem.className = 'language-selector';
        languageItem.innerHTML = `
            <a href="#" class="menu-item" id="language-toggle">
                <i class="fas fa-globe"></i> Язык
            </a>
            <div class="language-dropdown" id="language-dropdown">
                <div class="language-option" data-lang="ru">
                    <img src="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAyNCAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3QgeD0iMCIgeT0iMCIgd2lkdGg9IjI0IiBoZWlnaHQ9IjUiIGZpbGw9IiNDMTA3MEYiLz4KPHJlY3QgeD0iMCIgeT0iNSIgd2lkdGg9IjI0IiBoZWlnaHQ9IjUiIGZpbGw9IiNmZmZmZmYiLz4KPHJlY3QgeD0iMCIgeT0iMTAiIHdpZHRoPSIyNCIgaGVpZ2h0PSI1IiBmaWxsPSIjMDA1M0JCIi8+Cjwvc3ZnPgo=" class="language-flag">
                    <span>Русский</span>
                </div>
                <div class="language-option" data-lang="en">
                    <img src="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAyNCAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjI0IiBoZWlnaHQ9IjE2IiBmaWxsPSIjMDAyNDdGIi8+CjxwYXRoIGQ9Ik0wIDBIMjRWMTZIMFYwWiIgZmlsbD0idXJsKCNwYWludDBfbGluZWFyXzBfMSkiLz4KPHBhdGggZD0iTTMuMiAwSDYuNEwyNCAxNC40VjE2SDIwLjhMMCAxLjZWMHoiIGZpbGw9IndoaXRlIi8+CjxwYXRoIGQ9Ik0wIDE2VjE0LjRMMjAuOCAwSDI0VjEuNkwzLjIgMTZIMHoiIGZpbGw9IndoaXRlIi8+CjxwYXRoIGQ9Ik00IDBINy4yTDI0IDE0LjRWMTZIMjAuOEw0IDEuNlYwWiIgZmlsbD0iI0MxMDcwRiIvPgo8cGF0aCBkPSJNMCAxNlYxNC40TDIwLjggMEgyNFYxLjZMMy4yIDE2SDBaIiBmaWxsPSIjQzEwNzBGIi8+CjxkZWZzPgo8bGluZWFyR3JhZGllbnQgaWQ9InBhaW50MF9saW5lYXJfMF8xIiB4MT0iMjQiIHkxPSIxNiIgeDI9IjI0IiB5Mj0iMCIgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiPgo8c3RvcCBzdG9wLWNvbG9yPSIjZmZmZmZmIi8+CjxzdG9wIG9mZnNldD0iMC41IiBzdG9wLWNvbG9yPSIjZmZmZmZmIiBzdG9wLW9wYWNpdHk9IjAiLz4KPC9saW5lYXJHcmFkaWVudD4KPC9kZWZzPgo8L3N2Zz4K" class="language-flag">
                    <span>English</span>
                </div>
                <div class="language-option" data-lang="es">
                    <img src="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAyNCAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3QgeD0iMCIgeT0iMCIgd2lkdGg9IjI0IiBoZWlnaHQ9IjUuMzMiIGZpbGw9IiNEMjQwRTEiLz4KPHJlY3QgeD0iMCIgeT0iNS4zMyIgd2lkdGg9IjI0IiBoZWlnaHQ9IjUuMzQiIGZpbGw9IiNGRkNDMDAiLz4KPHJlY3QgeD0iMCIgeT0iMTAuNjciIHdpZHRoPSIyNCIgaGVpZ2h0PSI1LjMzIiBmaWxsPSIjREIyNDBFIi8+CjxyZWN0IHg9IjcuMiIgeT0iMCIgd2lkdGg9IjkuNiIgaGVpZ2h0PSIxNiIgZmlsbD0iI0ZGMDAwMCIvPgo8L3N2Zz4K" class="language-flag">
                    <span>Español</span>
                </div>
            </div>
        `;
        
        settingsMenu.insertBefore(languageItem, settingsMenu.firstChild);
        
        // Обработчик выбора языка
        document.getElementById('language-toggle').addEventListener('click', (e) => {
            e.preventDefault();
            const dropdown = document.getElementById('language-dropdown');
            dropdown.classList.toggle('show');
        });
        
        document.querySelectorAll('.language-option').forEach(option => {
            option.addEventListener('click', async (e) => {
                e.preventDefault();
                const lang = option.dataset.lang;
                await this.switchLanguage(lang);
                
                // Закрываем dropdown
                document.getElementById('language-dropdown').classList.remove('show');
                
                // Обновляем активный элемент
                document.querySelectorAll('.language-option').forEach(opt => {
                    opt.classList.remove('active');
                });
                option.classList.add('active');
            });
        });
        
        // Закрытие dropdown при клике вне его
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.language-selector')) {
                document.getElementById('language-dropdown').classList.remove('show');
            }
        });
    }
}

    updateUIFromSettings() {
        // Обновляем слайдеры кисти
        document.getElementById('brush-size').value = this.settings.brushSize;
        document.getElementById('brush-size-value').textContent = `${this.settings.brushSize}px`;
        
        document.getElementById('brush-opacity').value = this.settings.brushOpacity;
        document.getElementById('opacity-value').textContent = `${this.settings.brushOpacity}%`;
        
        document.getElementById('brush-hardness').value = this.settings.brushHardness;
        document.getElementById('hardness-value').textContent = `${this.settings.brushHardness}%`;
        
        document.getElementById('brush-type').value = this.settings.brushType;
        
        // Обновляем цвета
        this.updateColorUI(this.settings.currentColor);
    }

    updateColorUI(color) {
        const colorElem = document.getElementById('current-color');
        if (colorElem) {
            colorElem.style.backgroundColor = color;
        }
        
        // Обновляем значение HEX
        const hexInput = document.getElementById('color-hex');
        if (hexInput) {
            hexInput.value = color.toUpperCase();
        }
        
        // Обновляем слайдеры RGB
        const rgb = this.hexToRgb(color);
        if (rgb) {
            document.getElementById('color-r').value = rgb.r;
            document.getElementById('color-g').value = rgb.g;
            document.getElementById('color-b').value = rgb.b;
        }
    }

    hexToRgb(hex) {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16)
        } : null;
    }

    setupEvents() {
        // События инструментов
        document.querySelectorAll('.tool-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const tool = e.currentTarget.dataset.tool;
                this.toolManager.setCurrentTool(tool);
                
                // Обновляем активную кнопку
                document.querySelectorAll('.tool-btn').forEach(b => b.classList.remove('active'));
                e.currentTarget.classList.add('active');
                
                // Обновляем курсор
                this.updateCursor(tool);
                
                // Показываем уведомление
                this.showNotification(`Выбран инструмент: ${this.getToolName(tool)}`, 'info');
            });
        });

        // События настроек кисти
        document.getElementById('brush-size').addEventListener('input', (e) => {
            const size = e.target.value;
            document.getElementById('brush-size-value').textContent = `${size}px`;
            this.toolManager.setBrushSize(size);
            this.settings.brushSize = size;
            this.saveSettings();
        });

        document.getElementById('brush-opacity').addEventListener('input', (e) => {
            const opacity = e.target.value;
            document.getElementById('opacity-value').textContent = `${opacity}%`;
            this.toolManager.setBrushOpacity(opacity / 100);
            this.settings.brushOpacity = opacity;
            this.saveSettings();
        });

        document.getElementById('brush-hardness').addEventListener('input', (e) => {
            const hardness = e.target.value;
            document.getElementById('hardness-value').textContent = `${hardness}%`;
            this.toolManager.setBrushHardness(hardness / 100);
            this.settings.brushHardness = hardness;
            this.saveSettings();
        });

        document.getElementById('brush-type').addEventListener('change', (e) => {
            const type = e.target.value;
            this.toolManager.setBrushType(type);
            this.settings.brushType = type;
            this.saveSettings();
        });

        // События цвета
        document.getElementById('color-hex').addEventListener('change', (e) => {
            let color = e.target.value;
            if (!color.startsWith('#')) {
                color = '#' + color;
            }
            if (/^#[0-9A-F]{6}$/i.test(color)) {
                this.updateColorUI(color);
                this.toolManager.setCurrentColor(color);
                this.settings.currentColor = color;
                this.saveSettings();
            }
        });

        // События темы
        document.getElementById('theme-toggle').addEventListener('click', () => {
            this.themeManager.toggleTheme();
        });

        document.getElementById('theme-editor-btn').addEventListener('click', () => {
            this.openThemeEditor();
        });

        // События сохранения/загрузки
        document.getElementById('save-btn').addEventListener('click', () => {
            this.saveProject();
        });

        document.getElementById('export-image').addEventListener('click', () => {
            this.exportImage();
        });

        // События истории
        document.getElementById('undo-btn').addEventListener('click', () => {
            this.canvasEngine.undo();
        });

        document.getElementById('redo-btn').addEventListener('click', () => {
            this.canvasEngine.redo();
        });

        // События слоев
        document.getElementById('add-layer').addEventListener('click', () => {
            this.canvasEngine.addLayer();
        });

        // Событие изменения логотипа
        document.getElementById('logo').addEventListener('contextmenu', (e) => {
            e.preventDefault();
            this.showLogoContextMenu(e.clientX, e.clientY);
        });

        // Drag and drop для файлов
        this.setupDragAndDrop();
        
        // Горячие клавиши
        this.setupHotkeys();
        
        // Автосохранение
        if (this.settings.autoSave) {
            this.setupAutoSave();
        }
    }

    updateCursor(tool) {
        const canvas = document.getElementById('main-canvas');
        canvas.className = ''; // Сбрасываем классы
        
        switch(tool) {
            case 'brush':
            case 'pencil':
                canvas.classList.add('cursor-brush');
                break;
            case 'eraser':
                canvas.classList.add('cursor-eraser');
                break;
            case 'eyedropper':
                canvas.classList.add('cursor-eyedropper');
                break;
            default:
                canvas.style.cursor = 'default';
        }
    }

    getToolName(tool) {
        const toolNames = {
            'brush': 'Кисть',
            'pencil': 'Карандаш',
            'eraser': 'Ластик',
            'fill': 'Заливка',
            'text': 'Текст',
            'shape': 'Фигуры',
            'line': 'Линия',
            'selection': 'Выделение',
            'eyedropper': 'Пипетка',
            'gradient': 'Градиент',
            'stamp': 'Штамп',
            'symmetry': 'Симметрия'
        };
        return toolNames[tool] || tool;
    }

    openThemeEditor() {
        const modal = document.getElementById('theme-editor-modal');
        modal.classList.add('active');
        
        // Закрытие модального окна
        modal.querySelector('.modal-close').addEventListener('click', () => {
            modal.classList.remove('active');
        });
        
        // Клик вне модального окна
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('active');
            }
        });
        
        // Выбор готовой темы
        document.querySelectorAll('.theme-preset').forEach(preset => {
            preset.addEventListener('click', () => {
                document.querySelectorAll('.theme-preset').forEach(p => p.classList.remove('active'));
                preset.classList.add('active');
                
                const theme = preset.dataset.theme;
                this.themeManager.applyTheme(theme);
            });
        });
        
        // Сохранение пользовательской темы
        document.getElementById('save-theme').addEventListener('click', () => {
            const bgColor = document.getElementById('theme-bg').value;
            const surfaceColor = document.getElementById('theme-surface').value;
            const primaryColor = document.getElementById('theme-primary').value;
            const accentColor = document.getElementById('theme-accent').value;
            
            this.themeManager.createCustomTheme(bgColor, surfaceColor, primaryColor, accentColor);
            this.showNotification('Тема успешно сохранена!', 'success');
        });
    }

    async switchLanguage(lang) {
    const success = await this.localization.setLanguage(lang);
    if (success) {
        this.settings.language = lang;
        this.saveSettings();
        this.showNotification('languageChanged', 'success');
    }
}

    async saveProject() {
        try {
            const projectData = {
                canvas: this.canvasEngine.getCanvasData(),
                settings: this.settings,
                layers: this.canvasEngine.getLayers(),
                timestamp: new Date().toISOString()
            };
            
            // Сохраняем в IndexedDB
            await this.saveToIndexedDB('paintPro_projects', projectData);
            
            this.showNotification('Проект сохранен', 'success');
        } catch (error) {
            console.error('Ошибка сохранения:', error);
            this.showNotification('Ошибка сохранения', 'error');
        }
    }

    async exportImage() {
        try {
            const canvas = document.getElementById('main-canvas');
            const dataUrl = canvas.toDataURL('image/png');
            
            // Создаем временную ссылку для скачивания
            const link = document.createElement('a');
            link.download = `paint-pro-${Date.now()}.png`;
            link.href = dataUrl;
            link.click();
            
            this.showNotification('Изображение экспортировано', 'success');
        } catch (error) {
            console.error('Ошибка экспорта:', error);
            this.showNotification('Ошибка экспорта', 'error');
        }
    }

    showLogoContextMenu(x, y) {
        const menu = document.getElementById('logo-context-menu');
        menu.style.left = `${x}px`;
        menu.style.top = `${y}px`;
        menu.classList.add('active');
        
        // Закрытие меню при клике вне его
        const closeMenu = () => {
            menu.classList.remove('active');
            document.removeEventListener('click', closeMenu);
        };
        
        setTimeout(() => {
            document.addEventListener('click', closeMenu);
        }, 100);
        
        // Обработка выбора пунктов меню
        document.getElementById('change-logo').addEventListener('click', (e) => {
            e.preventDefault();
            this.changeLogo();
            menu.classList.remove('active');
        });
        
        document.getElementById('reset-logo').addEventListener('click', (e) => {
            e.preventDefault();
            this.resetLogo();
            menu.classList.remove('active');
        });
        
        document.getElementById('export-logo').addEventListener('click', (e) => {
            e.preventDefault();
            this.exportLogo();
            menu.classList.remove('active');
        });
    }

    changeLogo() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        
        input.onchange = async (e) => {
            const file = e.target.files[0];
            if (file) {
                try {
                    const logoData = await this.readFileAsDataURL(file);
                    this.setCustomLogo(logoData);
                    this.showNotification('Логотип успешно изменен', 'success');
                } catch (error) {
                    console.error('Ошибка загрузки логотипа:', error);
                    this.showNotification('Ошибка загрузки логотипа', 'error');
                }
            }
        };
        
        input.click();
    }
    updateMouseCoordinates(x, y) {
    const coordsElement = document.getElementById('mouse-coords');
    if (coordsElement) {
        coordsElement.textContent = `X: ${Math.round(x)}, Y: ${Math.round(y)}`;
    }
}

    setCustomLogo(logoData) {
        // Сохраняем логотип в localStorage
        localStorage.setItem('paintPro_customLogo', logoData);
        
        // Обновляем логотип в интерфейсе
        this.updateLogoInUI(logoData);
    }

    updateLogoInUI(logoData) {
        const logoElement = document.getElementById('logo');
        if (logoData) {
            // Создаем элемент img для логотипа
            const img = document.createElement('img');
            img.src = logoData;
            img.style.width = '32px';
            img.style.height = '32px';
            img.style.borderRadius = '8px';
            
            // Заменяем иконку кисти на изображение
            const icon = logoElement.querySelector('i');
            if (icon) {
                icon.style.display = 'none';
            }
            
            // Удаляем старый логотип, если есть
            const oldImg = logoElement.querySelector('img');
            if (oldImg) {
                oldImg.remove();
            }
            
            logoElement.insertBefore(img, logoElement.firstChild);
        } else {
            // Возвращаем стандартную иконку
            const img = logoElement.querySelector('img');
            if (img) {
                img.remove();
            }
            
            const icon = logoElement.querySelector('i');
            if (icon) {
                icon.style.display = 'block';
            }
        }
    }

    resetLogo() {
        localStorage.removeItem('paintPro_customLogo');
        this.updateLogoInUI(null);
        this.showNotification('Логотип сброшен', 'info');
    }

    exportLogo() {
        // Экспортируем текущий логотип
        const logoElement = document.getElementById('logo');
        const img = logoElement.querySelector('img');
        
        if (img) {
            const link = document.createElement('a');
            link.download = `paint-pro-logo-${Date.now()}.png`;
            link.href = img.src;
            link.click();
        } else {
            this.showNotification('Используется стандартный логотип', 'info');
        }
    }

    readFileAsDataURL(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => resolve(e.target.result);
            reader.onerror = (e) => reject(e);
            reader.readAsDataURL(file);
        });
    }

    setupDragAndDrop() {
        const canvasContainer = document.getElementById('canvas-container');
        
        canvasContainer.addEventListener('dragover', (e) => {
            e.preventDefault();
            canvasContainer.classList.add('drag-over');
        });
        
        canvasContainer.addEventListener('dragleave', () => {
            canvasContainer.classList.remove('drag-over');
        });
        
        canvasContainer.addEventListener('drop', async (e) => {
            e.preventDefault();
            canvasContainer.classList.remove('drag-over');
            
            const files = Array.from(e.dataTransfer.files);
            const imageFiles = files.filter(file => file.type.startsWith('image/'));
            
            if (imageFiles.length > 0) {
                try {
                    const file = imageFiles[0];
                    const imgData = await this.readFileAsDataURL(file);
                    await this.canvasEngine.loadImage(imgData);
                    this.showNotification(`Изображение загружено: ${file.name}`, 'success');
                } catch (error) {
                    console.error('Ошибка загрузки изображения:', error);
                    this.showNotification('Ошибка загрузки изображения', 'error');
                }
            }
        });
    }

    setupHotkeys() {
        document.addEventListener('keydown', (e) => {
            // Ctrl + Z - отменить
            if (e.ctrlKey && e.key === 'z') {
                e.preventDefault();
                this.canvasEngine.undo();
            }
            
            // Ctrl + Y - повторить
            if (e.ctrlKey && e.key === 'y') {
                e.preventDefault();
                this.canvasEngine.redo();
            }
            
            // Ctrl + S - сохранить
            if (e.ctrlKey && e.key === 's') {
                e.preventDefault();
                this.saveProject();
            }
            
            // B - кисть
            if (e.key === 'b' || e.key === 'B') {
                e.preventDefault();
                this.toolManager.setCurrentTool('brush');
                this.updateActiveToolButton('brush');
            }
            
            // E - ластик
            if (e.key === 'e' || e.key === 'E') {
                e.preventDefault();
                this.toolManager.setCurrentTool('eraser');
                this.updateActiveToolButton('eraser');
            }
            
            // I - пипетка
            if (e.key === 'i' || e.key === 'I') {
                e.preventDefault();
                this.toolManager.setCurrentTool('eyedropper');
                this.updateActiveToolButton('eyedropper');
            }
            
            // T - текст
            if (e.key === 't' || e.key === 'T') {
                e.preventDefault();
                this.toolManager.setCurrentTool('text');
                this.updateActiveToolButton('text');
            }
            
            // M - выделение
            if (e.key === 'm' || e.key === 'M') {
                e.preventDefault();
                this.toolManager.setCurrentTool('selection');
                this.updateActiveToolButton('selection');
            }
        });
    }

    updateActiveToolButton(tool) {
        document.querySelectorAll('.tool-btn').forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.tool === tool) {
                btn.classList.add('active');
            }
        });
        this.updateCursor(tool);
    }

    setupAutoSave() {
        setInterval(() => {
            if (this.settings.autoSave) {
                this.saveProject();
                console.log('🔄 Автосохранение выполнено');
            }
        }, this.settings.autoSaveInterval);
    }

    showNotification(message, type = 'info') {
        const container = document.getElementById('notification-container');
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        
        container.appendChild(notification);
        
        // Удаляем уведомление через 5 секунд
        setTimeout(() => {
            notification.style.opacity = '0';
            setTimeout(() => notification.remove(), 300);
        }, 5000);
    }

    async saveToIndexedDB(storeName, data) {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open('PaintProDB', 1);
            
            request.onerror = () => reject(request.error);
            
            request.onsuccess = (event) => {
                const db = event.target.result;
                const transaction = db.transaction([storeName], 'readwrite');
                const store = transaction.objectStore(storeName);
                
                const saveRequest = store.put(data, 'current_project');
                
                saveRequest.onsuccess = () => resolve();
                saveRequest.onerror = () => reject(saveRequest.error);
            };
            
            request.onupgradeneeded = (event) => {
                const db = event.target.result;
                if (!db.objectStoreNames.contains(storeName)) {
                    db.createObjectStore(storeName);
                }
            };
        });
    }

    saveSettings() {
        localStorage.setItem('paintPro_settings', JSON.stringify(this.settings));
    }

    startApp() {
        // Запускаем мониторинг производительности
        this.startPerformanceMonitoring();
        
        // Загружаем сохраненный логотип, если есть
        const savedLogo = localStorage.getItem('paintPro_customLogo');
        if (savedLogo) {
            this.updateLogoInUI(savedLogo);
        }
        
        // Обновляем информацию о документе
        this.updateDocumentInfo();
        
        console.log('🎨 Paint Pro запущен!');
    }

    startPerformanceMonitoring() {
        let frameCount = 0;
        let lastTime = performance.now();
        
        const updateFPS = () => {
            frameCount++;
            const currentTime = performance.now();
            
            if (currentTime >= lastTime + 1000) {
                const fps = Math.round((frameCount * 1000) / (currentTime - lastTime));
                document.getElementById('fps-counter').textContent = `${fps} FPS`;
                
                frameCount = 0;
                lastTime = currentTime;
            }
            
            requestAnimationFrame(updateFPS);
        };
        
        updateFPS();
    }

    updateDocumentInfo() {
        const canvas = document.getElementById('main-canvas');
        document.getElementById('document-size').textContent = 
            `${canvas.width}×${canvas.height}`;
    }

    async registerServiceWorker() {
        if ('serviceWorker' in navigator) {
            try {
                const registration = await navigator.serviceWorker.register('/service-worker.js');
                console.log('Service Worker зарегистрирован:', registration);
                
                // Проверяем, можно ли установить PWA
                if (registration.installing) {
                    console.log('PWA устанавливается...');
                }
            } catch (error) {
                console.error('Ошибка регистрации Service Worker:', error);
            }
        }
    }
}

// Запуск приложения при загрузке страницы
window.addEventListener('DOMContentLoaded', () => {
    // Создаем экземпляр приложения
    window.paintPro = new PaintPro();
    
    // Показываем подсказку при первом запуске
    if (!localStorage.getItem('paintPro_firstLaunch')) {
        setTimeout(() => {
            window.paintPro.showNotification(
                'Добро пожаловать в Paint Pro! Используйте Ctrl+S для сохранения, Ctrl+Z для отмены.',
                'info'
            );
            localStorage.setItem('paintPro_firstLaunch', 'true');
        }, 2000);
    }
});

// Экспорт для использования в других модулях
export { PaintPro };