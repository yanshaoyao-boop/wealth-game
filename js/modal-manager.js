/**
 * 弹窗管理器
 * 支持重要事件（手动确认）和普通事件（自动关闭）两种模式
 */
class ModalManager {
    constructor() {
        this.modal = document.getElementById('game-modal');
        this.autoCloseTimer = null;
        this.onCloseCallback = null;
    }

    /**
     * 显示弹窗
     * @param {Object} config - 弹窗配置
     * @param {string} config.icon - 图标emoji
     * @param {string} config.title - 标题
     * @param {string} config.body - 内容（支持HTML）
     * @param {Array} config.buttons - 按钮配置 [{text, type, callback}]
     * @param {string} config.type - 'auto' | 'confirm'
     * @param {number} config.autoCloseDelay - 自动关闭延迟（毫秒）
     * @param {Function} config.onClose - 关闭回调
     */
    show(config) {
        // 清除之前的定时器
        if (this.autoCloseTimer) {
            clearTimeout(this.autoCloseTimer);
            this.autoCloseTimer = null;
        }

        this.onCloseCallback = config.onClose || null;

        // 设置内容
        const iconEl = this.modal.querySelector('#modal-icon');
        const titleEl = this.modal.querySelector('#modal-title');
        const bodyEl = this.modal.querySelector('#modal-body');
        const actionsEl = this.modal.querySelector('#modal-actions');

        if (iconEl) iconEl.textContent = config.icon || '📋';
        if (titleEl) titleEl.textContent = config.title || '提示';
        if (bodyEl) bodyEl.innerHTML = config.body || '';

        // 生成按钮
        if (actionsEl) {
            actionsEl.innerHTML = '';

            if (config.type === 'auto') {
                // 自动关闭型：显示倒计时
                const countdown = document.createElement('div');
                countdown.className = 'auto-close-hint';
                const delay = config.autoCloseDelay || 2000;
                countdown.textContent = `${delay / 1000}秒后自动关闭`;
                actionsEl.appendChild(countdown);

                this.autoCloseTimer = setTimeout(() => {
                    this.hide();
                }, delay);
            } else {
                // 手动确认型：显示按钮
                const buttons = config.buttons || [{ text: '确定', type: 'primary' }];
                buttons.forEach(btn => {
                    const button = document.createElement('button');
                    button.className = `modal-btn ${btn.type || 'primary'}`;
                    button.textContent = btn.text;
                    button.onclick = () => {
                        if (btn.callback) btn.callback();
                        this.hide();
                    };
                    actionsEl.appendChild(button);
                });
            }
        }

        // 显示弹窗
        this.modal.classList.add('active');
    }

    /**
     * 隐藏弹窗
     */
    hide() {
        if (this.autoCloseTimer) {
            clearTimeout(this.autoCloseTimer);
            this.autoCloseTimer = null;
        }

        this.modal.classList.remove('active');

        if (this.onCloseCallback) {
            this.onCloseCallback();
            this.onCloseCallback = null;
        }
    }

    /**
     * 显示骰子结果
     * @param {number} number - 骰子点数
     * @param {Function} onComplete - 动画完成回调
     */
    showDiceResult(number, onComplete) {
        const diceModal = document.getElementById('dice-result-modal');
        const numberEl = document.getElementById('dice-number');
        const textEl = diceModal.querySelector('.dice-text');

        if (numberEl) numberEl.textContent = number;
        if (textEl) textEl.textContent = `掷出了 ${number} 点！`;

        diceModal.classList.add('active');

        // 播放音效
        window.safePlaySound('playDice');

        // 1秒后自动关闭
        setTimeout(() => {
            diceModal.classList.remove('active');
            if (onComplete) onComplete();
        }, 1000);
    }

    /**
     * 显示重要事件（需要手动确认）
     * @param {string} icon - 图标
     * @param {string} title - 标题
     * @param {string} body - 内容
     * @param {string} buttonText - 按钮文字
     * @param {Function} callback - 点击回调
     */
    showImportant(icon, title, body, buttonText = '确定', callback) {
        this.show({
            icon,
            title,
            body,
            type: 'confirm',
            buttons: [{
                text: buttonText,
                type: 'primary',
                callback
            }]
        });
    }

    /**
     * 显示普通事件（自动关闭）
     * @param {string} icon - 图标
     * @param {string} title - 标题
     * @param {string} body - 内容
     * @param {number} delay - 关闭延迟（毫秒）
     * @param {Function} onClose - 关闭回调
     */
    showAuto(icon, title, body, delay = 2000, onClose) {
        this.show({
            icon,
            title,
            body,
            type: 'auto',
            autoCloseDelay: delay,
            onClose
        });
    }
}

// 导出到全局
window.ModalManager = ModalManager;
