/**
 * 梦想创业家 — UI 渲染与交互
 * 管理界面渲染、动画效果、用户交互
 */

const LIFESTYLE_LEVELS = [
    { threshold: 10000000, icon: '🚀', text: '商业巨鳄' },
    { threshold: 1000000, icon: '🚁', text: '亿万富翁' },
    { threshold: 500000, icon: '🏰', text: '豪宅主人' },
    { threshold: 100000, icon: '🏎️', text: '豪车一族' },
    { threshold: 50000, icon: '🚗', text: '中产阶级' },
    { threshold: 10000, icon: '🛵', text: '小有积蓄' },
    { threshold: 1000, icon: '🚲', text: '精打细算' },
    { threshold: 0, icon: '👟', text: '起步阶段' }
];

class GameUI {
    constructor(gameEngine) {
        this.engine = gameEngine;
        this.elements = {};
        this.isAnimating = false;
    }

    // 初始化：绑定 DOM 元素
    init() {
        this.elements = {
            // 页面容器
            startScreen: document.getElementById('start-screen'),
            gameScreen: document.getElementById('game-screen'),
            resultScreen: document.getElementById('result-screen'),
            eventOverlay: document.getElementById('event-overlay'),

            // 状态栏
            cashDisplay: document.getElementById('cash-display'),
            netWorthDisplay: document.getElementById('net-worth-display'),
            socialDisplay: document.getElementById('social-display'),
            abilityDisplay: document.getElementById('ability-display'), // 新增能力值显示
            lifestyleDisplay: document.getElementById('lifestyle-display'),
            stageDisplay: document.getElementById('stage-display'),
            roundDisplay: document.getElementById('round-display'),
            progressBar: document.getElementById('progress-bar'),
            progressText: document.getElementById('progress-text'),

            // 场景区域
            scenarioCard: document.getElementById('scenario-card'),
            scenarioEmoji: document.getElementById('scenario-emoji'),
            scenarioTitle: document.getElementById('scenario-title'),
            scenarioStory: document.getElementById('scenario-story'),
            optionsContainer: document.getElementById('options-container'),

            // 结果反馈
            feedbackCard: document.getElementById('feedback-card'),
            feedbackContent: document.getElementById('feedback-content'),
            feedbackTip: document.getElementById('feedback-tip'),
            nextBtn: document.getElementById('next-btn'),

            // 随机事件
            eventEmoji: document.getElementById('event-emoji'),
            eventTitle: document.getElementById('event-title'),
            eventDescription: document.getElementById('event-description'),
            eventEffect: document.getElementById('event-effect'),
            eventCloseBtn: document.getElementById('event-close-btn'),

            // 结算页面
            finalTitle: document.getElementById('final-title'),
            finalTitleDesc: document.getElementById('final-title-desc'),
            finalNetWorth: document.getElementById('final-net-worth'),
            finalTotalScore: document.getElementById('final-total-score'),
            scoreWealth: document.getElementById('score-wealth'),
            scoreWisdom: document.getElementById('score-wisdom'),
            scoreRisk: document.getElementById('score-risk'),
            scoreHappiness: document.getElementById('score-happiness'),
            barWealth: document.getElementById('bar-wealth'),
            barWisdom: document.getElementById('bar-wisdom'),
            barRisk: document.getElementById('bar-risk'),
            barHappiness: document.getElementById('bar-happiness'),
            finalTip: document.getElementById('final-tip'),
            highScoresList: document.getElementById('high-scores-list'),

            // 按钮
            startBtn: document.getElementById('start-btn'),
            restartBtn: document.getElementById('restart-btn'),
            restartBtn2: document.getElementById('restart-btn-2'),

            // Start Screen High Scores
            highScoreListStart: document.getElementById('start-high-scores'),

            // Classic mode controls
            classicSoundBtn: document.getElementById('classic-sound-btn'),
            classicHomeBtn: document.getElementById('classic-home-btn')
        };

        console.log('GameUI elements initialized');
        this.bindEvents();
    }

    // 绑定事件
    bindEvents() {
        if (this.elements.startBtn) {
            this.elements.startBtn.addEventListener('click', () => this.startGame());
        }

        if (this.elements.nextBtn) {
            this.elements.nextBtn.addEventListener('click', () => this.proceedToNext());
        }

        if (this.elements.eventCloseBtn) {
            this.elements.eventCloseBtn.addEventListener('click', () => this.closeEventOverlay());
        }

        if (this.elements.restartBtn) {
            this.elements.restartBtn.addEventListener('click', () => this.restartGame());
        }
        if (this.elements.restartBtn2) {
            this.elements.restartBtn2.addEventListener('click', () => this.goHome());
        }

        // Classic mode controls
        if (this.elements.classicSoundBtn) {
            this.elements.classicSoundBtn.addEventListener('click', () => this.toggleSound());
        }
        if (this.elements.classicHomeBtn) {
            this.elements.classicHomeBtn.addEventListener('click', () => this.goHome());
        }

        // 显示历史最高分
        this.showStartScreenHighScores();
    }

    toggleSound() {
        if (window.soundManager) {
            const enabled = window.soundManager.toggle();
            if (this.elements.classicSoundBtn) {
                this.elements.classicSoundBtn.textContent = enabled ? '🔊 音效' : '🔇 静音';
                this.elements.classicSoundBtn.classList.toggle('muted', !enabled);
            }
        }
    }

    goHome() {
        if (confirm('确定要返回首页吗？当前进度将丢失。')) {
            this.engine.reset();
            this.showScreen('startScreen');
            // Reset mode selection
            const modeCards = document.querySelectorAll('.mode-card');
            modeCards.forEach(c => c.classList.remove('selected'));
            const modeSelection = document.getElementById('mode-selection');
            const playerSelection = document.getElementById('player-selection');
            const boardSettings = document.getElementById('board-settings');
            if (modeSelection) modeSelection.style.display = 'block';
            if (playerSelection) playerSelection.style.display = 'none';
            if (boardSettings) boardSettings.style.display = 'none';
        }
    }

    // ============================================================
    // 页面切换
    // ============================================================

    showScreen(screenName) {
        ['startScreen', 'gameScreen', 'resultScreen'].forEach(name => {
            if (this.elements[name]) this.elements[name].classList.remove('active');
        });
        if (this.elements[screenName]) this.elements[screenName].classList.add('active');
    }

    // ============================================================
    // 游戏流程
    // ============================================================

    startGame() {
        try {
            console.log('Using safe startGame...');
            this.engine.reset();
            this.showScreen('gameScreen');
            this.updateStageTheme();
            this.renderRound();
        } catch (e) {
            console.error('Start Game Error:', e);
            // alert('Start Game Error: ' + e.message); // Temporarily removing alert since basic flow works
        }
    }

    restartGame() {
        this.engine.reset();
        this.showScreen('gameScreen');
        this.updateStageTheme();
        this.renderRound();
    }

    // 渲染当前回合
    renderRound() {
        const scenario = this.engine.getCurrentScenario();
        const stage = this.engine.getCurrentStage();
        const state = this.engine.state;

        // 更新状态栏
        this.updateStatusBar();
        this.updateLifestyle();

        // 更新阶段主题
        this.updateStageTheme();

        // 清除之前的反馈
        this.elements.feedbackCard.style.display = 'none';
        this.elements.nextBtn.style.display = 'none';

        // 渲染场景卡片
        this.elements.scenarioEmoji.textContent = stage.emoji;

        // DEBUG: Adding option count to title
        const optionCount = scenario.options ? scenario.options.length : 0;
        this.elements.scenarioTitle.textContent = `${scenario.title} [Opts: ${optionCount}]`;

        this.elements.scenarioStory.textContent = scenario.story;

        // 触发动画
        this.elements.scenarioCard.classList.remove('animate-in');
        void this.elements.scenarioCard.offsetWidth;
        this.elements.scenarioCard.classList.add('animate-in');

        // 渲染选项按钮
        if (scenario.options && scenario.options.length > 0) {
            this.renderOptions(scenario.options);
        } else {
            console.error("No options found for scenario:", scenario.title);
            this.elements.optionsContainer.innerHTML = '<div style="color:red">No options available!</div>';
        }
    }

    // 渲染选项
    renderOptions(options) {
        this.elements.optionsContainer.innerHTML = '';

        // 创建索引数组并打乱
        const indices = options.map((_, i) => i);
        for (let i = indices.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [indices[i], indices[j]] = [indices[j], indices[i]];
        }

        let hasAvailable = false;

        indices.forEach((originalIndex, displayIndex) => {
            const option = options[originalIndex];
            const checkResult = this.engine.checkCondition(option);
            const isLocked = !checkResult.available;
            const lockReason = checkResult.reason || '';

            if (!isLocked) hasAvailable = true;

            const btn = document.createElement('button');
            btn.className = 'option-btn';
            btn.style.animationDelay = `${displayIndex * 0.15}s`;
            if (isLocked) btn.classList.add('locked');

            btn.innerHTML = `
                <div class="option-text">${option.text}</div>
                <div class="option-desc">${option.description}</div>
                ${isLocked ? `<span class="lock-info">🔒 ${lockReason}</span>` : ''}
            `;

            if (!isLocked) {
                btn.addEventListener('click', () => this.handleChoice(originalIndex, displayIndex));
            } else {
                btn.disabled = true;
            }

            this.elements.optionsContainer.appendChild(btn);
        });

        // 兜底机制
        if (!hasAvailable) {
            const fallbackBtn = document.createElement('button');
            fallbackBtn.className = 'option-btn fallback-option';
            fallbackBtn.style.animationDelay = `${indices.length * 0.15}s`;

            fallbackBtn.innerHTML = `
                <div class="option-text">💪 咬牙坚持</div>
                <div class="option-desc">暂时没有好的选择，先打零工维持生活，等待机会。</div>
                <span class="lock-info" style="color: #fdcb6e;">🆘 紧急兜底选项</span>
            `;

            const fallbackDisplayIndex = indices.length;
            fallbackBtn.addEventListener('click', () => {
                const fallbackResult = this.engine.applyFallbackChoice();
                this.handleFallbackChoice(fallbackDisplayIndex, fallbackResult);
            });

            this.elements.optionsContainer.appendChild(fallbackBtn);
        }
    }

    // 处理玩家选择
    handleChoice(originalIndex, displayIndex) {
        if (this.isAnimating) return;
        this.isAnimating = true;

        const buttons = this.elements.optionsContainer.querySelectorAll('.option-btn');
        buttons.forEach((btn, idx) => {
            btn.disabled = true;
            if (idx === displayIndex) {
                btn.classList.add('selected');
            } else {
                btn.classList.add('not-selected');
            }
        });

        const result = this.engine.applyChoice(originalIndex);

        setTimeout(() => this.animateStatusUpdate(), 400);
        setTimeout(() => this.showFeedback(result), 600);
    }

    handleFallbackChoice(displayIndex, fallbackResult) {
        if (this.isAnimating) return;
        this.isAnimating = true;

        const buttons = this.elements.optionsContainer.querySelectorAll('.option-btn');
        buttons.forEach((btn, idx) => {
            btn.disabled = true;
            if (idx === displayIndex) {
                btn.classList.add('selected');
            } else {
                btn.classList.add('not-selected');
            }
        });

        const result = {
            cashChange: fallbackResult.cashChange,
            assetsChange: 0,
            option: {
                text: '💪 咬牙坚持',
                description: '暂时没有好的选择，先打零工维持生活。',
                effect: { cash: fallbackResult.cashChange, wisdom: 1, ability: 1 },
                tip: fallbackResult.tip
            }
        };

        setTimeout(() => this.animateStatusUpdate(), 400);
        setTimeout(() => this.showFeedback(result), 600);
    }

    // 显示反馈信息
    showFeedback(result) {
        const option = result.option;
        let feedbackHtml = '';

        if (result.cashChange > 0) {
            feedbackHtml += `<div class="feedback-change positive">💰 现金 +¥${this.formatNumber(result.cashChange)}</div>`;
        } else if (result.cashChange < 0) {
            feedbackHtml += `<div class="feedback-change negative">💰 现金 -¥${this.formatNumber(Math.abs(result.cashChange))}</div>`;
        }

        if (result.assetsChange > 0) {
            feedbackHtml += `<div class="feedback-change positive">📊 资产 +¥${this.formatNumber(result.assetsChange)}</div>`;
        } else if (result.assetsChange < 0) {
            feedbackHtml += `<div class="feedback-change negative">📊 资产 -¥${this.formatNumber(Math.abs(result.assetsChange))}</div>`;
        }

        if (result.option.effect.social) {
            const val = result.option.effect.social;
            feedbackHtml += `<div class="feedback-change ${val > 0 ? 'positive' : 'negative'}" style="color:${val > 0 ? '#fdcb6e' : ''}">🤝 人脉 ${val > 0 ? '+' : ''}${val}</div>`;
        }

        if (result.option.effect.ability) {
            const val = result.option.effect.ability;
            feedbackHtml += `<div class="feedback-change ${val > 0 ? 'positive' : 'negative'}" style="color:${val > 0 ? '#a29bfe' : ''}">🔥 能力 ${val > 0 ? '+' : ''}${val}</div>`;
        }

        this.elements.feedbackContent.innerHTML = feedbackHtml;
        this.elements.feedbackTip.textContent = option.tip;
        this.elements.feedbackCard.style.display = 'block';
        this.elements.nextBtn.style.display = 'block';

        this.isAnimating = false;
    }

    proceedToNext() {
        if (this.isAnimating) return;

        this.engine.nextRound();

        if (!this.engine.state.isFinished) {
            const event = this.engine.tryRandomEvent();
            if (event) {
                this.showRandomEvent(event);
                return;
            }
        }

        this.afterEvent();
    }

    afterEvent() {
        if (this.engine.state.isFinished) {
            this.showResults();
        } else {
            const prevStage = Math.floor((this.engine.state.currentRound - 1) / 3);
            const curStage = this.engine.getStageIndex();
            if (curStage !== prevStage) {
                this.showStageTransition(curStage);
            } else {
                this.renderRound();
            }
        }
    }

    showRandomEvent(event) {
        this.elements.eventEmoji.textContent = event.emoji;
        this.elements.eventTitle.textContent = event.title;
        this.elements.eventDescription.textContent = event.description;

        let effectText = '';
        if (event.actualEffect.cash) {
            effectText += `💰 现金 ${event.actualEffect.cash > 0 ? '+' : ''}¥${this.formatNumber(event.actualEffect.cash)}  `;
        }
        if (event.actualEffect.assets) {
            effectText += `📊 资产 ${event.actualEffect.assets > 0 ? '+' : ''}¥${this.formatNumber(event.actualEffect.assets)}  `;
        }
        if (event.gambleResult) {
            effectText += event.gambleResult === 'win' ? `🎉 运气不错！赚了 ¥${this.formatNumber(event.gambleAmount)}` : `😅 运气不好，亏了...`;
        }

        this.elements.eventEffect.textContent = effectText;
        this.elements.eventOverlay.classList.add('show');
        this.animateStatusUpdate();
    }

    closeEventOverlay() {
        this.elements.eventOverlay.classList.remove('show');
        setTimeout(() => this.afterEvent(), 300);
    }

    showStageTransition(stageIndex) {
        const stage = STAGES[stageIndex];
        const transition = document.createElement('div');
        transition.className = 'stage-transition';
        transition.style.background = stage.bgGradient;
        transition.innerHTML = `
      <div class="stage-transition-content">
        <div class="stage-transition-emoji">${stage.emoji}</div>
        <div class="stage-transition-name">${stage.name}</div>
        <div class="stage-transition-age">${stage.ageRange}</div>
        <div class="stage-transition-desc">${stage.description}</div>
      </div>
    `;

        document.body.appendChild(transition);
        requestAnimationFrame(() => transition.classList.add('show'));
        setTimeout(() => {
            transition.classList.remove('show');
            setTimeout(() => {
                document.body.removeChild(transition);
                this.renderRound();
            }, 500);
        }, 2000);
    }

    showResults() {
        const finalScore = this.engine.calculateFinalScore();
        this.engine.saveHighScore(finalScore);
        this.showScreen('resultScreen');

        this.elements.finalTitle.textContent = finalScore.title.name;
        this.elements.finalTitle.style.color = finalScore.title.color;
        this.elements.finalTitleDesc.textContent = finalScore.title.description;

        this.animateNumber(this.elements.finalNetWorth, finalScore.netWorth, '¥');
        this.animateNumber(this.elements.finalTotalScore, finalScore.total, '', '分');

        setTimeout(() => {
            this.animateBar(this.elements.barWealth, this.elements.scoreWealth, finalScore.wealth, 40);
            this.animateBar(this.elements.barWisdom, this.elements.scoreWisdom, finalScore.wisdom, 30);
            this.animateBar(this.elements.barRisk, this.elements.scoreRisk, finalScore.risk, 15);
            this.animateBar(this.elements.barHappiness, this.elements.scoreHappiness, finalScore.happiness, 15);
        }, 500);

        this.elements.finalTip.textContent = this.engine.getRandomTip();
        this.renderHighScores();
    }

    updateStatusBar() {
        const state = this.engine.state;
        const stage = this.engine.getCurrentStage();
        const cash = state.cash;

        if (this.elements.cashDisplay) {
            this.elements.cashDisplay.textContent = `¥${cash < 0 ? '-' : ''}${this.formatNumber(cash)}`;
            if (cash < 0) this.elements.cashDisplay.classList.add('negative');
            else this.elements.cashDisplay.classList.remove('negative');
        }

        if (this.elements.netWorthDisplay) this.elements.netWorthDisplay.textContent = `¥${this.formatNumber(this.engine.getNetWorth())}`;
        if (this.elements.socialDisplay) this.elements.socialDisplay.textContent = `🤝 ${state.score.social || 0}`;
        if (this.elements.abilityDisplay) this.elements.abilityDisplay.textContent = `🔥 ${state.score.ability || 0}`;
        if (this.elements.stageDisplay) this.elements.stageDisplay.textContent = `${stage.emoji} ${stage.name}`;
        if (this.elements.roundDisplay) this.elements.roundDisplay.textContent = `${stage.ageRange}`;

        this.updateProgressBar();
    }

    updateStageTheme() {
        const stage = this.engine.getCurrentStage();
        document.documentElement.style.setProperty('--stage-color', stage.color);
        document.documentElement.style.setProperty('--stage-gradient', stage.bgGradient);
    }

    animateStatusUpdate() {
        this.updateStatusBar();
        if (this.elements.cashDisplay) {
            this.elements.cashDisplay.classList.add('bounce');
            setTimeout(() => this.elements.cashDisplay.classList.remove('bounce'), 500);
        }
        this.updateLifestyle();
    }

    updateLifestyle() {
        if (!this.elements.lifestyleDisplay) return;
        const netWorth = this.engine.getNetWorth();
        const level = LIFESTYLE_LEVELS.find(l => netWorth >= l.threshold) || LIFESTYLE_LEVELS[LIFESTYLE_LEVELS.length - 1];
        this.elements.lifestyleDisplay.innerHTML = `
            <span class="lifestyle-icon">${level.icon}</span>
            <span class="lifestyle-text">${level.text}</span>
        `;
    }

    updateProgressBar() {
        if (!this.elements.progressBar) return;
        const state = this.engine.state;
        const progress = ((state.currentRound) / state.totalRounds) * 100;
        this.elements.progressBar.style.width = `${progress}%`;
        this.elements.progressText.textContent = `${state.currentRound + 1} / ${state.totalRounds}`;
    }

    animateNumber(element, target, prefix = '', suffix = '') {
        if (!element) return;
        const duration = 1500;
        const start = 0;
        const startTime = performance.now();
        const animate = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(2, -10 * progress);
            const current = Math.round(start + (target - start) * eased);
            element.textContent = `${prefix}${this.formatNumber(current)}${suffix}`;
            if (progress < 1) requestAnimationFrame(animate);
        };
        requestAnimationFrame(animate);
    }

    animateBar(barEl, scoreEl, value, maxValue) {
        if (!barEl) return;
        const percentage = (value / maxValue) * 100;
        barEl.style.width = `${percentage}%`;
        scoreEl.textContent = `${value}/${maxValue}`;
    }

    formatNumber(num) {
        if (num === undefined || num === null) return '0';
        return Math.abs(num).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    }

    showStartScreenHighScores() {
        const scores = this.engine.getHighScores();
        const container = document.getElementById('start-high-scores');
        if (scores.length === 0 || !container) return;
        container.innerHTML = '<h3>🏅 历史最高分</h3>';
        scores.slice(0, 3).forEach((s, i) => {
            const medals = ['🥇', '🥈', '🥉'];
            container.innerHTML += `
        <div class="high-score-item">
          <span>${medals[i]} ${s.title}</span>
          <span>${s.score}分 | ¥${this.formatNumber(s.netWorth)}</span>
        </div>`;
        });
    }

    renderHighScores() {
        const scores = this.engine.getHighScores();
        if (!this.elements.highScoresList) return;
        this.elements.highScoresList.innerHTML = '';
        scores.forEach((s, i) => {
            const medals = ['🥇', '🥈', '🥉', '4️⃣', '5️⃣'];
            this.elements.highScoresList.innerHTML += `
        <div class="high-score-item">
          <span>${medals[i]} ${s.title}</span>
          <span>${s.score}分 | ¥${this.formatNumber(s.netWorth)}</span>
          <span class="high-score-date">${s.date}</span>
        </div>`;
        });
    }
}

let gameConfig = {
    mode: null,
    playerCount: 1,
    boardSize: 'medium'
};

document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM Ready in ui.js');

    // Global exposure for safety
    const engine = new GameEngine();
    const ui = new GameUI(engine);
    window.gameEngine = engine;
    window.uiManager = ui;

    ui.init();

    const modeCards = document.querySelectorAll('.mode-card');
    const startScreen = document.getElementById('start-screen');
    const gameScreen = document.getElementById('game-screen');
    const monopolyScreen = document.getElementById('monopoly-screen');
    const modeSelection = document.getElementById('mode-selection');
    const playerSelection = document.getElementById('player-selection');
    const boardSettings = document.getElementById('board-settings');

    // Safety check
    if (!startScreen || !gameScreen || modeCards.length === 0) {
        console.warn("UI elements missing in DOMContentLoaded");
    }

    let monopolyGame = null;

    modeCards.forEach(card => {
        card.addEventListener('click', (e) => {
            e.stopPropagation(); // Prevent bubbling

            const mode = card.dataset.mode;
            modeCards.forEach(c => c.classList.remove('selected'));
            card.classList.add('selected');
            gameConfig.mode = mode;

            console.log('Mode clicked:', mode);

            if (mode === 'classic') {
                try {
                    startScreen.classList.remove('active');
                    gameScreen.classList.add('active');
                    ui.startGame();
                } catch (err) {
                    console.error("Failed to start classic mode:", err);
                    alert("启动经典模式失败: " + err.message);
                }
            } else if (mode === 'monopoly') {
                modeSelection.style.display = 'none';
                if (playerSelection) playerSelection.style.display = 'block';
                initPlayerSelection();
            }
        });
    });

    function initPlayerSelection() {
        const playerCountCards = document.querySelectorAll('.player-count-card');
        const selectedPlayers = document.getElementById('selected-players');
        const playerInfoList = document.getElementById('player-info-list');

        playerCountCards.forEach(card => {
            card.addEventListener('click', () => {
                playerCountCards.forEach(c => c.classList.remove('selected'));
                card.classList.add('selected');

                gameConfig.playerCount = parseInt(card.dataset.count);

                if (selectedPlayers) selectedPlayers.style.display = 'block';
                if (playerInfoList) {
                    playerInfoList.innerHTML = '';
                    for (let i = 0; i < gameConfig.playerCount; i++) {
                        const config = window.PLAYER_CONFIGS ? window.PLAYER_CONFIGS[i] : { name: 'Player ' + (i + 1), gradient: '#666', icon: '👤' };
                        const infoItem = document.createElement('div');
                        infoItem.className = 'player-info-item';
                        infoItem.innerHTML = `
                            <div class="player-info-color" style="background: ${config.gradient}"></div>
                            <div class="player-info-name">${config.name}</div>
                            <div class="player-info-icon">${config.icon}</div>
                        `;
                        playerInfoList.appendChild(infoItem);
                    }
                }

                setTimeout(() => {
                    if (playerSelection) playerSelection.style.display = 'none';
                    if (boardSettings) boardSettings.style.display = 'block';
                    initBoardSettings();
                }, 500);
            });
        });
    }

    function initBoardSettings() {
        const boardSizeCards = document.querySelectorAll('.board-size-card');
        const startGameBtn = document.getElementById('start-game-btn');

        boardSizeCards.forEach(card => {
            card.addEventListener('click', () => {
                boardSizeCards.forEach(c => c.classList.remove('selected'));
                card.classList.add('selected');

                gameConfig.boardSize = card.dataset.size;
                if (startGameBtn) startGameBtn.style.display = 'block';
            });
        });

        if (startGameBtn) {
            startGameBtn.addEventListener('click', () => {
                console.log('=== Start Game button clicked ===');
                console.log('gameConfig:', gameConfig);
                
                startScreen.classList.remove('active');
                monopolyScreen.classList.add('active');

                if (!monopolyGame) {
                    console.log('Creating new MonopolyGame instance...');
                    if (window.MonopolyGame) {
                        // 使用配置创建游戏实例
                        monopolyGame = new window.MonopolyGame({
                            playerCount: gameConfig.playerCount,
                            boardSize: gameConfig.boardSize
                        });
                        console.log('MonopolyGame instance created:', monopolyGame);
                        monopolyGame.init();
                        console.log('MonopolyGame.init() called');
                    } else {
                        alert("大富翁模式组件未加载！");
                    }
                } else {
                    console.log('Resetting existing MonopolyGame...');
                    monopolyGame.reset({
                        playerCount: gameConfig.playerCount,
                        boardSize: gameConfig.boardSize
                    });
                }
            });
        }
    }

    const style = document.createElement('style');
    style.textContent = `
        .mode-card.selected {
            border-color: #6C5CE7 !important;
            background: rgba(108, 92, 231, 0.2) !important;
            transform: scale(1.02);
        }
    `;
    document.head.appendChild(style);
});
