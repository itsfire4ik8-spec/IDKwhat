// Система локализации
class LocalizationManager {
    constructor() {
        this.currentLanguage = 'ru';
        this.translations = {};
        this.loaded = false;
    }

    async loadLanguage(lang) {
        try {
            const response = await fetch(`locales/${lang}.json`);
            this.translations[lang] = await response.json();
            
            if (lang === this.currentLanguage) {
                this.applyTranslations();
            }
            
            return true;
        } catch (error) {
            console.error(`Failed to load language: ${lang}`, error);
            
            // Загружаем английский как fallback
            if (lang !== 'en') {
                return this.loadLanguage('en');
            }
            
            return false;
        }
    }

    setLanguage(lang) {
        if (this.translations[lang]) {
            this.currentLanguage = lang;
            this.applyTranslations();
            localStorage.setItem('paintPro_language', lang);
            return true;
        }
        return false;
    }

    applyTranslations() {
        const t = this.translations[this.currentLanguage];
        if (!t) return;

        // Обновляем текст в интерфейсе
        this.updateElementText('#save-btn span', t.app.save);
        this.updateElementText('#export-image i + span', t.app.export);
        this.updateElementText('#open-project i + span', t.app.open);
        this.updateElementText('#new-project i + span', t.app.new);
        
        // Обновляем заголовки панелей
        this.updateElementText('.layers-panel .panel-title', t.layers.title);
        this.updateElementText('.history-panel .panel-title', t.history.title);
        this.updateElementText('.colors-panel .panel-title', t.colors.title);
        
        // Обновляем подсказки инструментов
        document.querySelectorAll('.tool-btn').forEach(btn => {
            const tool = btn.dataset.tool;
            if (t.tools[tool]) {
                btn.title = t.tools[tool];
                const toolTip = btn.querySelector('.tool-tip');
                if (toolTip) {
                    toolTip.textContent = t.tools[tool];
                }
            }
        });
    }

    updateElementText(selector, text) {
        const element = document.querySelector(selector);
        if (element) {
            element.textContent = text;
        }
    }

    translate(key, params = {}) {
        const keys = key.split('.');
        let value = this.translations[this.currentLanguage];
        
        for (const k of keys) {
            if (value && value[k]) {
                value = value[k];
            } else {
                // Fallback на английский
                value = this.getFallbackTranslation(key);
                break;
            }
        }
        
        if (typeof value === 'string') {
            return this.replaceParams(value, params);
        }
        
        return key;
    }

    getFallbackTranslation(key) {
        const keys = key.split('.');
        let value = this.translations['en'];
        
        for (const k of keys) {
            if (value && value[k]) {
                value = value[k];
            } else {
                return key;
            }
        }
        
        return value;
    }

    replaceParams(text, params) {
        return text.replace(/\{(\w+)\}/g, (match, param) => {
            return params[param] || match;
        });
    }
}

// Добавьте в класс PaintPro:
class PaintPro {
    constructor() {
        this.localization = new LocalizationManager();
        this.init();
    }

    async init() {
        // Загружаем язык по умолчанию
        const savedLang = localStorage.getItem('paintPro_language') || 'ru';
        await this.localization.loadLanguage(savedLang);
        
        // Инициализация остального кода...
    }

    // Обновленный метод showNotification:
    showNotification(messageKey, type = 'info', params = {}) {
        const message = this.localization.translate(`notifications.${messageKey}`, params);
        // ... остальной код
    }
}