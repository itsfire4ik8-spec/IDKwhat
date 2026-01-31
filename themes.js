// Theme Manager - Управление темами
class ThemeManager {
    constructor() {
        this.currentTheme = 'purple-dark';
        this.customThemes = [];
        this.loadThemes();
    }

    loadThemes() {
        // Загружаем сохраненные темы из localStorage
        const savedThemes = localStorage.getItem('paintPro_customThemes');
        if (savedThemes) {
            try {
                this.customThemes = JSON.parse(savedThemes);
            } catch (e) {
                this.customThemes = [];
            }
        }

        // Загружаем текущую тему
        const savedTheme = localStorage.getItem('paintPro_currentTheme');
        if (savedTheme) {
            this.currentTheme = savedTheme;
        }
    }

    saveThemes() {
        localStorage.setItem('paintPro_customThemes', JSON.stringify(this.customThemes));
        localStorage.setItem('paintPro_currentTheme', this.currentTheme);
    }

    applyTheme(themeName) {
        const theme = this.getTheme(themeName);
        if (!theme) return;

        this.currentTheme = themeName;
        
        // Применяем CSS переменные
        Object.keys(theme.colors).forEach(colorName => {
            document.documentElement.style.setProperty(
                `--${colorName}`,
                theme.colors[colorName]
            );
        });

        // Обновляем тему в body
        document.body.classList.remove('theme-dark', 'theme-light');
        document.body.classList.add(`theme-${theme.type}`);

        // Обновляем иконку темы
        this.updateThemeIcon(theme.type);

        // Сохраняем настройки
        this.saveThemes();

        // Показываем уведомление
        this.showThemeNotification(theme.name);
    }

    getTheme(themeName) {
        // Предопределенные темы
        const predefinedThemes = {
            'purple-dark': {
                name: 'Фиолетовая темная',
                type: 'dark',
                colors: {
                    'primary-color': '#7c3aed',
                    'secondary-color': '#a855f7',
                    'accent-color': '#8b5cf6',
                    'bg-primary': '#0f0f23',
                    'bg-secondary': '#1a1a2e',
                    'bg-tertiary': '#24243e',
                    'text-primary': '#f1f5f9',
                    'text-secondary': '#94a3b8',
                    'text-tertiary': '#64748b',
                    'border-color': 'rgba(255, 255, 255, 0.1)',
                    'shadow-color': 'rgba(0, 0, 0, 0.3)'
                }
            },
            'blue-light': {
                name: 'Голубая светлая',
                type: 'light',
                colors: {
                    'primary-color': '#3b82f6',
                    'secondary-color': '#60a5fa',
                    'accent-color': '#93c5fd',
                    'bg-primary': '#f8fafc',
                    'bg-secondary': '#ffffff',
                    'bg-tertiary': '#f1f5f9',
                    'text-primary': '#1e293b',
                    'text-secondary': '#64748b',
                    'text-tertiary': '#94a3b8',
                    'border-color': 'rgba(0, 0, 0, 0.1)',
                    'shadow-color': 'rgba(0, 0, 0, 0.1)'
                }
            },
            'green-dark': {
                name: 'Зеленая темная',
                type: 'dark',
                colors: {
                    'primary-color': '#10b981',
                    'secondary-color': '#34d399',
                    'accent-color': '#6ee7b7',
                    'bg-primary': '#0f1f15',
                    'bg-secondary': '#1a2c22',
                    'bg-tertiary': '#24382f',
                    'text-primary': '#f1f5f9',
                    'text-secondary': '#94a3b8',
                    'text-tertiary': '#64748b',
                    'border-color': 'rgba(255, 255, 255, 0.1)',
                    'shadow-color': 'rgba(0, 0, 0, 0.3)'
                }
            },
            'sunset': {
                name: 'Закат',
                type: 'dark',
                colors: {
                    'primary-color': '#ff6b6b',
                    'secondary-color': '#ffa726',
                    'accent-color': '#ffca3a',
                    'bg-primary': '#1a0b2e',
                    'bg-secondary': '#2a1b3e',
                    'bg-tertiary': '#3a2c4e',
                    'text-primary': '#f1f5f9',
                    'text-secondary': '#94a3b8',
                    'text-tertiary': '#64748b',
                    'border-color': 'rgba(255, 255, 255, 0.1)',
                    'shadow-color': 'rgba(0, 0, 0, 0.3)'
                }
            }
        };

        if (predefinedThemes[themeName]) {
            return predefinedThemes[themeName];
        }

        // Ищем в пользовательских темах
        return this.customThemes.find(theme => theme.id === themeName);
    }

    createCustomTheme(bgColor, surfaceColor, primaryColor, accentColor) {
        // Определяем тип темы (темная/светлая) на основе яркости фона
        const bgBrightness = this.getColorBrightness(bgColor);
        const themeType = bgBrightness > 128 ? 'light' : 'dark';
        
        // Создаем цветовую схему на основе выбранных цветов
        const colors = this.generateColorScheme(bgColor, surfaceColor, primaryColor, accentColor, themeType);
        
        const newTheme = {
            id: `custom-${Date.now()}`,
            name: `Моя тема ${this.customThemes.length + 1}`,
            type: themeType,
            colors: colors,
            createdAt: new Date().toISOString(),
            custom: true
        };

        this.customThemes.push(newTheme);
        this.saveThemes();
        this.applyTheme(newTheme.id);

        return newTheme;
    }

    generateColorScheme(bgColor, surfaceColor, primaryColor, accentColor, themeType) {
        // Базовые цвета
        const colors = {
            'primary-color': primaryColor,
            'secondary-color': this.adjustColor(primaryColor, 20),
            'accent-color': accentColor,
            'bg-primary': bgColor,
            'bg-secondary': surfaceColor,
            'bg-tertiary': this.adjustColor(surfaceColor, themeType === 'dark' ? 10 : -10),
        };

        // Генерируем цвета текста на основе фона
        const textPrimary = this.getContrastColor(bgColor);
        const textSecondary = this.adjustColor(textPrimary, themeType === 'dark' ? -30 : 30);
        const textTertiary = this.adjustColor(textPrimary, themeType === 'dark' ? -50 : 50);

        colors['text-primary'] = textPrimary;
        colors['text-secondary'] = textSecondary;
        colors['text-tertiary'] = textTertiary;

        // Цвета границ и теней
        colors['border-color'] = themeType === 'dark' 
            ? 'rgba(255, 255, 255, 0.1)' 
            : 'rgba(0, 0, 0, 0.1)';
        
        colors['shadow-color'] = themeType === 'dark'
            ? 'rgba(0, 0, 0, 0.3)'
            : 'rgba(0, 0, 0, 0.1)';

        return colors;
    }

    getColorBrightness(hexColor) {
        // Конвертируем HEX в RGB
        const r = parseInt(hexColor.slice(1, 3), 16);
        const g = parseInt(hexColor.slice(3, 5), 16);
        const b = parseInt(hexColor.slice(5, 7), 16);
        
        // Формула яркости
        return (r * 299 + g * 587 + b * 114) / 1000;
    }

    getContrastColor(hexColor) {
        const brightness = this.getColorBrightness(hexColor);
        return brightness > 128 ? '#1e293b' : '#f1f5f9';
    }

    adjustColor(hexColor, percent) {
        // Конвертируем HEX в RGB
        let r = parseInt(hexColor.slice(1, 3), 16);
        let g = parseInt(hexColor.slice(3, 5), 16);
        let b = parseInt(hexColor.slice(5, 7), 16);

        // Корректируем цвет
        r = Math.max(0, Math.min(255, r + (r * percent / 100)));
        g = Math.max(0, Math.min(255, g + (g * percent / 100)));
        b = Math.max(0, Math.min(255, b + (b * percent / 100)));

        // Конвертируем обратно в HEX
        return `#${Math.round(r).toString(16).padStart(2, '0')}${Math.round(g).toString(16).padStart(2, '0')}${Math.round(b).toString(16).padStart(2, '0')}`;
    }

    toggleTheme() {
        const currentTheme = this.getTheme(this.currentTheme);
        if (!currentTheme) return;

        const newThemeType = currentTheme.type === 'dark' ? 'light' : 'dark';
        
        // Находим подходящую тему противоположного типа
        const availableThemes = [...this.customThemes, ...Object.entries({
            'purple-dark': this.getTheme('purple-dark'),
            'blue-light': this.getTheme('blue-light'),
            'green-dark': this.getTheme('green-dark'),
            'sunset': this.getTheme('sunset')
        }).map(([id, theme]) => ({ ...theme, id }))];

        const oppositeTheme = availableThemes.find(theme => theme.type === newThemeType);
        
        if (oppositeTheme) {
            this.applyTheme(oppositeTheme.id);
        }
    }

    updateThemeIcon(themeType) {
        const themeToggle = document.getElementById('theme-toggle');
        if (themeToggle) {
            const icon = themeToggle.querySelector('i');
            if (icon) {
                icon.className = themeType === 'dark' ? 'fas fa-moon' : 'fas fa-sun';
                themeToggle.title = themeType === 'dark' ? 'Переключить на светлую тему' : 'Переключить на темную тему';
            }
        }
    }

    showThemeNotification(themeName) {
        // Создаем временное уведомление
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.innerHTML = `
            <i class="fas fa-palette"></i>
            <span>Тема изменена на: ${themeName}</span>
        `;
        
        document.body.appendChild(notification);
        
        // Анимация появления
        setTimeout(() => notification.classList.add('show'), 10);
        
        // Удаляем через 3 секунды
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    getAvailableThemes() {
        const predefined = {
            'purple-dark': 'Фиолетовая темная',
            'blue-light': 'Голубая светлая',
            'green-dark': 'Зеленая темная',
            'sunset': 'Закат'
        };

        const customThemes = this.customThemes.reduce((acc, theme) => {
            acc[theme.id] = theme.name;
            return acc;
        }, {});

        return { ...predefined, ...customThemes };
    }
}

// Экспорт класса
export { ThemeManager };