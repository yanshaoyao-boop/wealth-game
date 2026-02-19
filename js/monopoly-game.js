class MonopolyGame {
    constructor(config = {}) {
        this.config = {
            playerCount: config.playerCount || 1,
            boardSize: config.boardSize || 'medium'
        };

        this.playerManager = new PlayerManager();
        this.board = null;
        this.playerPieces = [];
        this.assetOptions = this.initAssetOptions();

        this.elements = {
            screen: document.getElementById('monopoly-screen'),
            board: document.getElementById('monopoly-board'),
            diceBtn: document.getElementById('floating-dice-btn'),
            // 新布局顶部状态栏
            topStats: {
                cash: document.getElementById('top-cash'),
                assets: document.getElementById('top-assets'),
                networth: document.getElementById('top-networth')
            },
            stockTicker: document.getElementById('stock-ticker'),
            logPanel: document.getElementById('game-log-panel'),
            log: document.getElementById('log-content')
        };

        // 弹窗管理器
        this.modalManager = new ModalManager();

        // 股票系统
        this.stocks = this.initStocks();
        this.eventRoundCounter = 0;
    }

    initStocks() {
        // 复制股票池数据，避免修改原始数据
        if (typeof STOCK_POOL !== 'undefined') {
            return STOCK_POOL.map(stock => ({ ...stock }));
        }
        return [];
    }

    initAssetOptions() {
        return [
            { name: '奶茶店股份', price: 5000, income: 500, type: 'business', risk: 1 },
            { name: '指数基金', price: 10000, income: 800, type: 'stock', risk: 2 },
            { name: '市区公寓', price: 50000, income: 3000, type: 'property', risk: 0 },
            { name: '科技股', price: 20000, income: 2500, type: 'stock', risk: 4 },
            { name: '天使投资', price: 100000, income: 15000, type: 'business', risk: 5 },
            { name: '商铺', price: 80000, income: 5000, type: 'property', risk: 1 },
            { name: '债券基金', price: 30000, income: 1500, type: 'stock', risk: 0 },
            { name: '创业公司', price: 150000, income: 20000, type: 'business', risk: 5 }
        ];
    }

    init() {
        console.log('=== MonopolyGame.init() started ===');
        console.log('config:', this.config);

        // 检查DOM元素是否存在
        console.log('Checking DOM elements...');
        console.log('  screen:', !!this.elements.screen);
        console.log('  board:', !!this.elements.board);
        console.log('  diceBtn:', !!this.elements.diceBtn);

        try {
            this.board = new Board({ gridSize: this.config.boardSize });
            console.log('Board created:', this.board);
            console.log('Board tiles count:', this.board.tiles ? this.board.tiles.length : 0);

            this.playerManager.initializePlayers(this.config.playerCount);
            console.log('Players initialized');

            this.renderBoard();
            console.log('Board rendered');

            this.createPlayerPieces();
            console.log('Player pieces created');

            this.renderPlayersStatusPanel();
            console.log('Status panel rendered');

            this.createTurnIndicator();
            console.log('Turn indicator created');

            this.updateUI();
            console.log('UI updated');

            this.bindEvents();
            console.log('Events bound');

            this.addLog('🚀 游戏开始！');
            this.addLog(`📋 棋盘: ${this.board.getBoardInfo().gridName} (${this.board.totalTiles}格)`);
            this.addLog(`👥 玩家: ${this.config.playerCount}人`);

            const currentPlayer = this.playerManager.getCurrentPlayer();
            this.addLog(`🎯 ${currentPlayer.name}的回合`);

            // 初始化股票行情显示
            this.updateStockTicker();
            console.log('=== MonopolyGame.init() completed ===');
        } catch (error) {
            console.error('Error during init():', error);
            console.error('Stack:', error.stack);
        }
    }

    reset(config = {}) {
        this.config = {
            playerCount: config.playerCount || 1,
            boardSize: config.boardSize || 'medium'
        };

        this.board = new Board({ gridSize: this.config.boardSize });
        this.playerManager.initializePlayers(this.config.playerCount);
        this.playerPieces = [];

        this.renderBoard();
        this.createPlayerPieces();
        this.renderPlayersStatusPanel();
        this.createTurnIndicator();
        this.updateUI();
        this.bindEvents();

        this.elements.log.innerHTML = '';
        this.addLog('🔄 新游戏开始！');
        this.addLog(`📋 棋盘: ${this.board.getBoardInfo().gridName} (${this.board.totalTiles}格)`);

        const currentPlayer = this.playerManager.getCurrentPlayer();
        this.addLog(`🎯 ${currentPlayer.name}的回合`);
    }

    bindEvents() {
        // 掷骰子按钮 - 防止重复绑定
        if (this.elements.diceBtn) {
            const newBtn = this.elements.diceBtn.cloneNode(true);
            this.elements.diceBtn.parentNode.replaceChild(newBtn, this.elements.diceBtn);
            this.elements.diceBtn = newBtn;

            this.elements.diceBtn.addEventListener('click', () => {
                if (!this.playerManager.getCurrentPlayer().state.isRolling) {
                    this.rollDice();
                }
            });
        }

        const saveBtn = document.getElementById('save-btn');
        const soundBtn = document.getElementById('sound-btn');
        const logToggleBtn = document.getElementById('log-toggle-btn');
        const logCloseBtn = document.getElementById('log-close-btn');

        if (saveBtn) {
            saveBtn.onclick = () => this.saveGame();
        }
        if (soundBtn) {
            soundBtn.onclick = () => {
                if (window.soundManager) {
                    const enabled = window.soundManager.toggle();
                    const icon = soundBtn.querySelector('.btn-icon');
                    if (icon) {
                        icon.textContent = enabled ? '🔊' : '🔇';
                    }
                    soundBtn.classList.toggle('muted', !enabled);
                }
            };
        }
        if (logToggleBtn) {
            logToggleBtn.onclick = () => this.toggleLogPanel();
        }
        if (logCloseBtn) {
            logCloseBtn.onclick = () => this.hideLogPanel();
        }
    }

    toggleLogPanel() {
        if (this.elements.logPanel) {
            this.elements.logPanel.classList.toggle('active');
        }
    }

    hideLogPanel() {
        if (this.elements.logPanel) {
            this.elements.logPanel.classList.remove('active');
        }
    }

    renderBoard() {
        console.log('=== renderBoard called ===');
        console.log('Board element:', this.elements.board);
        console.log('Board object:', this.board);
        console.log('Board tiles:', this.board ? this.board.tiles : 'no board');
        console.log('Board totalTiles:', this.board ? this.board.totalTiles : 'N/A');

        if (!this.elements.board) {
            console.error('Board element not found!');
            return;
        }

        if (!this.board || !this.board.tiles || this.board.tiles.length === 0) {
            console.error('Board tiles not initialized!');
            return;
        }

        this.elements.board.innerHTML = '';

        const totalTiles = this.board.totalTiles;
        const positions = this.calculateBoardPositions(totalTiles);
        console.log('totalTiles:', totalTiles, 'positions:', positions.length);

        this.board.tiles.forEach((tile, index) => {
            const tileElement = document.createElement('div');
            tileElement.className = `tile ${tile.rarity || ''}`;
            tileElement.dataset.type = tile.type;
            tileElement.dataset.position = index;
            tileElement.style.setProperty('--tile-color', tile.color);

            const pos = positions[index];
            if (pos) {
                tileElement.style.gridColumn = pos.column;
                tileElement.style.gridRow = pos.row;
            }

            const nameParts = tile.name.split(' ');
            const emoji = nameParts[0];
            const name = nameParts.slice(1).join(' ');

            tileElement.innerHTML = `
                <div class="tile-number">#${tile.id}</div>
                <div class="tile-icon">${emoji}</div>
                <div class="tile-name">${name}</div>
            `;
            this.elements.board.appendChild(tileElement);
        });

        console.log('Tiles rendered:', this.elements.board.children.length);

        const center = document.createElement('div');
        center.className = 'board-center';
        center.style.gridColumn = '2 / 7';
        center.style.gridRow = '2 / 7';
        center.innerHTML = `
            <div class="board-center-title">财富人生</div>
            <div class="board-center-info">
                <p>一圈 = 一年</p>
                <p>目标: 财务自由</p>
            </div>
        `;
        this.elements.board.appendChild(center);

        const piecesContainer = document.createElement('div');
        piecesContainer.className = 'player-pieces-container';
        piecesContainer.id = 'player-pieces-container';
        this.elements.board.appendChild(piecesContainer);
    }

    calculateBoardPositions(totalTiles) {
        const positions = [];
        const gridSize = 7;

        const topCount = 7;
        const rightCount = 5;
        const bottomCount = 7;
        const leftCount = 5;

        for (let i = 0; i < totalTiles; i++) {
            let column, row;

            if (i < topCount) {
                column = i + 1;
                row = 1;
            } else if (i < topCount + rightCount) {
                const idx = i - topCount;
                column = 7;
                row = idx + 2;
            } else if (i < topCount + rightCount + bottomCount) {
                const idx = i - topCount - rightCount;
                column = 6 - idx;
                row = 7;
            } else if (i < topCount + rightCount + bottomCount + leftCount) {
                const idx = i - topCount - rightCount - bottomCount;
                column = 1;
                row = 6 - idx;
            } else {
                const extraIdx = i - 24;
                const cycleLength = topCount + rightCount + bottomCount + leftCount;
                const cyclePos = extraIdx % cycleLength;

                if (cyclePos < topCount) {
                    column = cyclePos + 1;
                    row = 1;
                } else if (cyclePos < topCount + rightCount) {
                    const idx = cyclePos - topCount;
                    column = 7;
                    row = idx + 2;
                } else if (cyclePos < topCount + rightCount + bottomCount) {
                    const idx = cyclePos - topCount - rightCount;
                    column = 6 - idx;
                    row = 7;
                } else {
                    const idx = cyclePos - topCount - rightCount - bottomCount;
                    column = 1;
                    row = 6 - idx;
                }
            }

            positions.push({ column, row });
        }

        return positions;
    }

    createPlayerPieces() {
        const container = document.getElementById('player-pieces-container');
        if (!container) return;

        container.innerHTML = '';
        this.playerPieces = [];

        this.playerManager.getAllPlayers().forEach((player, index) => {
            const piece = document.createElement('div');
            piece.className = `multi-player-piece ${player.isCurrentTurn ? 'active' : ''}`;
            piece.id = `player-piece-${player.id}`;
            piece.style.background = player.gradient;
            piece.style.color = 'white';
            piece.textContent = player.id;
            piece.style.zIndex = 10 + index;

            const offset = index * 8;
            piece.style.transform = `translate(${offset}px, ${offset}px)`;

            container.appendChild(piece);
            this.playerPieces.push(piece);
        });

        requestAnimationFrame(() => {
            this.playerManager.getAllPlayers().forEach((player) => {
                this.updatePiecePosition(player.id, player.state.position);
            });
        });
    }

    updatePiecePosition(playerId, pos) {
        const piece = document.getElementById(`player-piece-${playerId}`);
        const tile = this.elements.board.querySelector(`.tile[data-position="${pos}"]`);

        if (tile && piece) {
            const rect = tile.getBoundingClientRect();
            const boardRect = this.elements.board.getBoundingClientRect();

            if (rect.width === 0 || rect.height === 0 || boardRect.width === 0) {
                requestAnimationFrame(() => this.updatePiecePosition(playerId, pos));
                return;
            }

            const x = (rect.left - boardRect.left) + (rect.width / 2) - 12;
            const y = (rect.top - boardRect.top) + (rect.height / 2) - 12;

            const playerIndex = this.playerManager.getPlayerById(playerId).id - 1;
            const offset = playerIndex * 6;

            piece.style.left = `${x + offset}px`;
            piece.style.top = `${y + offset}px`;
        }
    }

    renderPlayersStatusPanel() {
        let panel = document.getElementById('players-status-panel');
        if (!panel) {
            panel = document.createElement('div');
            panel.id = 'players-status-panel';
            panel.className = 'players-status-panel';
            this.elements.screen.insertBefore(panel, this.elements.screen.firstChild);
        }

        panel.innerHTML = '';

        this.playerManager.getAllPlayers().forEach(player => {
            const card = document.createElement('div');
            card.className = `player-status-card ${player.isCurrentTurn ? 'active' : ''}`;
            card.id = `player-status-${player.id}`;
            card.style.setProperty('--player-color', player.color);

            const netWorth = this.playerManager.calculateNetWorth(player);

            card.innerHTML = `
                <div class="player-status-header">
                    <div class="player-status-icon" style="background: ${player.gradient}">${player.id}</div>
                    <div class="player-status-name">${player.name}</div>
                </div>
                <div class="player-status-stats">
                    <div class="player-stat-item">年龄: <span class="player-stat-value">${player.state.age}</span></div>
                    <div class="player-stat-item">现金: <span class="player-stat-value">¥${player.state.cash.toLocaleString()}</span></div>
                    <div class="player-stat-item">资产: <span class="player-stat-value">${player.state.assets.length}</span></div>
                    <div class="player-stat-item">净值: <span class="player-stat-value">¥${netWorth.toLocaleString()}</span></div>
                </div>
            `;

            panel.appendChild(card);
        });
    }

    createTurnIndicator() {
        let indicator = document.getElementById('turn-indicator');
        if (!indicator) {
            indicator = document.createElement('div');
            indicator.id = 'turn-indicator';
            indicator.className = 'turn-indicator';
            document.body.appendChild(indicator);
        }
        this.updateTurnIndicator();
    }

    updateTurnIndicator() {
        const indicator = document.getElementById('turn-indicator');
        const currentPlayer = this.playerManager.getCurrentPlayer();

        if (indicator && currentPlayer) {
            indicator.innerHTML = `
                <div class="turn-indicator-dot" style="background: ${currentPlayer.color}"></div>
                <div class="turn-indicator-text">${currentPlayer.name}的回合</div>
            `;
        }
    }

    rollDice() {
        const currentPlayer = this.playerManager.getCurrentPlayer();
        if (currentPlayer.state.isRolling) return;

        currentPlayer.state.isRolling = true;

        // 隐藏浮动按钮
        if (this.elements.diceBtn) {
            this.elements.diceBtn.classList.add('hidden');
        }

        // this.elements.diceBtn.disabled = true; // This is handled by the 'hidden' class now
        this.elements.diceBtn.classList.add('rolling');

        // 添加骰子滚动动画类
        const diceIcon = this.elements.diceBtn.querySelector('.btn-icon');
        if (diceIcon) {
            diceIcon.classList.add('dice-rolling');
        }

        window.safePlaySound('playDice');

        let rollCount = 0;
        const dice1 = Math.floor(Math.random() * 6) + 1;
        const dice2 = Math.floor(Math.random() * 6) + 1;
        const totalSteps = dice1 + dice2;

        const rollInterval = setInterval(() => {
            rollCount++;
            if (rollCount >= 8) {
                clearInterval(rollInterval);
                this.elements.diceBtn.classList.remove('rolling');
                if (diceIcon) {
                    diceIcon.classList.remove('dice-rolling');
                }

                const steps = Math.floor(Math.random() * 6) + 1;
                this.addLog(`🎲 ${currentPlayer.name}掷出了 ${steps} 点`);

                // 显示骰子结果弹窗
                this.modalManager.showDiceResult(steps, () => {
                    this.movePiece(steps);
                });
            }
        }, 100);
    }

    movePiece(steps) {
        const currentPlayer = this.playerManager.getCurrentPlayer();
        const oldPos = currentPlayer.state.position;
        let currentStep = 0;

        const interval = setInterval(() => {
            if (currentPlayer.isGameOver) {
                clearInterval(interval);
                return;
            }

            if (currentStep < steps) {
                const prevPosition = currentPlayer.state.position;
                currentPlayer.state.position = (currentPlayer.state.position + 1) % this.board.totalTiles;

                const piece = document.getElementById(`player-piece-${currentPlayer.id}`);
                if (piece) {
                    piece.classList.add('moving');
                    window.safePlaySound('playMove');
                }

                this.updatePiecePosition(currentPlayer.id, currentPlayer.state.position);

                setTimeout(() => {
                    if (piece) piece.classList.remove('moving');
                }, 300);

                if (prevPosition === this.board.totalTiles - 1 && currentPlayer.state.position === 0) {
                    this.passStart();
                    if (currentPlayer.isGameOver) {
                        clearInterval(interval);
                        return;
                    }
                }
                currentStep++;
            } else {
                clearInterval(interval);
                const piece = document.getElementById(`player-piece-${currentPlayer.id}`);
                if (piece) {
                    piece.classList.add('celebrating');
                    setTimeout(() => {
                        piece.classList.remove('celebrating');
                        this.handleTileArrival();
                    }, 600);
                } else {
                    this.handleTileArrival();
                }
            }
        }, 250);
    }

    passStart() {
        const currentPlayer = this.playerManager.getCurrentPlayer();
        currentPlayer.state.age++;

        const salary = 20000 + currentPlayer.state.score.ability * 1000;
        currentPlayer.state.cash += salary;

        let passiveIncome = 0;
        currentPlayer.state.assets.forEach(asset => {
            passiveIncome += asset.income || 0;
        });
        currentPlayer.state.cash += passiveIncome;

        this.addLog(`🎂 ${currentPlayer.name}迎来${currentPlayer.state.age}岁！`);
        this.addLog(`💰 年薪 +¥${salary.toLocaleString()}`);
        if (passiveIncome > 0) {
            this.addLog(`📈 被动收入 +¥${passiveIncome.toLocaleString()}`);
        }

        currentPlayer.stats.roundsCompleted++;

        if (currentPlayer.state.age >= 60) {
            this.endGame(currentPlayer);
        }

        this.updateUI();
    }

    handleTileArrival() {
        const currentPlayer = this.playerManager.getCurrentPlayer();
        const tile = this.board.getTile(currentPlayer.state.position);

        this.highlightCurrentTile(currentPlayer.state.position);

        currentPlayer.stats.eventsTriggered++;

        switch (tile.effect) {
            case 'salary':
                this.handleStart();
                break;
            case 'opportunity':
                this.triggerEventFromPool('opportunity');
                break;
            case 'risk':
                this.triggerEventFromPool('risk');
                break;
            case 'asset':
                this.showAssetPurchaseModal();
                break;
            case 'growth':
                this.handleGrowth();
                break;
            case 'life':
                this.handleLife();
                break;
            case 'bonus':
                this.handleBonus(tile);
                break;
            case 'penalty':
                this.handlePenalty(tile);
                break;
            case 'random_event':
                this.triggerEventFromPool('life');
                break;
            case 'teleport':
                this.handleTeleport();
                break;
            case 'jackpot':
                this.handleJackpot(tile);
                break;
            case 'stock':
                this.handleStockMarket();
                break;
            default:
                this.endTurn();
        }
    }

    handleStockMarket() {
        const currentPlayer = this.playerManager.getCurrentPlayer();

        // 获取玩家持有的股票
        const playerStocks = currentPlayer.state.stocks || [];

        // 构建股票交易界面内容
        let body = '';

        // 显示持有的股票
        if (playerStocks.length > 0) {
            body += '<div style="margin-bottom: 20px; text-align: left;">';
            body += '<div style="font-weight: bold; margin-bottom: 10px;">📊 您持有的股票：</div>';

            playerStocks.forEach(holding => {
                const stock = this.stocks.find(s => s.id === holding.stockId);
                if (stock) {
                    const profit = (stock.currentPrice - holding.buyPrice) * holding.shares;
                    const profitClass = profit >= 0 ? 'up' : 'down';
                    const profitSign = profit >= 0 ? '+' : '';
                    body += `<div style="background: rgba(255,255,255,0.1); padding: 10px; border-radius: 8px; margin-bottom: 8px;">`;
                    body += `<div style="display: flex; justify-content: space-between; align-items: center;">`;
                    body += `<span>${stock.icon} ${stock.name} ${holding.shares}股</span>`;
                    body += `<span class="${profitClass}">${profitSign}¥${profit.toLocaleString()}</span>`;
                    body += `</div>`;
                    body += `<div style="font-size: 12px; opacity: 0.7; margin-top: 4px;">`;
                    body += `买入价: ¥${holding.buyPrice.toLocaleString()} | 现价: ¥${stock.currentPrice.toLocaleString()}`;
                    body += `</div>`;
                    body += `</div>`;
                }
            });
            body += '</div>';
        }

        // 显示可购买的股票
        body += '<div style="text-align: left;">';
        body += '<div style="font-weight: bold; margin-bottom: 10px;">📈 可购买的股票：</div>';

        this.stocks.forEach(stock => {
            const trendIcon = stock.trend === 'up' ? '↑' : stock.trend === 'down' ? '↓' : '→';
            const trendClass = stock.trend;
            const canAfford = currentPlayer.state.cash >= stock.currentPrice;

            body += `<div style="background: rgba(255,255,255,0.05); padding: 10px; border-radius: 8px; margin-bottom: 8px; ${canAfford ? '' : 'opacity: 0.5;'}">`;
            body += `<div style="display: flex; justify-content: space-between; align-items: center;">`;
            body += `<span>${stock.icon} ${stock.name}</span>`;
            body += `<span class="${trendClass}">¥${stock.currentPrice.toLocaleString()} ${trendIcon}</span>`;
            body += `</div>`;
            body += `<div style="font-size: 12px; opacity: 0.7; margin-top: 4px;">${stock.description}</div>`;
            body += `</div>`;
        });
        body += '</div>';

        // 显示可用现金
        body += `<div style="margin-top: 15px; padding-top: 15px; border-top: 1px solid rgba(255,255,255,0.1);">`;
        body += `💰 可用现金: ¥${currentPlayer.state.cash.toLocaleString()}`;
        body += `</div>`;

        // 准备按钮
        const buttons = [
            {
                text: '买入股票',
                type: 'primary',
                callback: () => this.showStockBuyModal()
            }
        ];

        if (playerStocks.length > 0) {
            buttons.push({
                text: '卖出股票',
                type: 'secondary',
                callback: () => this.showStockSellModal()
            });
        }

        buttons.push({
            text: '离开',
            type: 'secondary',
            callback: () => this.endTurn()
        });

        this.modalManager.show({
            icon: '📈',
            title: '股市交易中心',
            body,
            type: 'confirm',
            buttons
        });
    }

    showStockBuyModal() {
        const currentPlayer = this.playerManager.getCurrentPlayer();

        // 找出可以买得起的股票
        const affordableStocks = this.stocks.filter(s => currentPlayer.state.cash >= s.currentPrice);

        if (affordableStocks.length === 0) {
            this.modalManager.showAuto('💸', '资金不足', '您的现金不足以购买任何股票', 2000, () => {
                this.handleStockMarket();
            });
            return;
        }

        let body = '<div style="text-align: left;">选择要购买的股票：</div>';

        const buttons = affordableStocks.map(stock => ({
            text: `${stock.icon} ${stock.name} - ¥${stock.currentPrice.toLocaleString()}`,
            type: 'primary',
            callback: () => this.buyStock(stock.id)
        }));

        buttons.push({
            text: '返回',
            type: 'secondary',
            callback: () => this.handleStockMarket()
        });

        this.modalManager.show({
            icon: '💰',
            title: '买入股票',
            body,
            type: 'confirm',
            buttons
        });
    }

    buyStock(stockId) {
        const currentPlayer = this.playerManager.getCurrentPlayer();
        const stock = this.stocks.find(s => s.id === stockId);

        if (!stock || currentPlayer.state.cash < stock.currentPrice) {
            this.handleStockMarket();
            return;
        }

        // 初始化股票持仓数组
        if (!currentPlayer.state.stocks) {
            currentPlayer.state.stocks = [];
        }

        // 扣除现金
        currentPlayer.state.cash -= stock.currentPrice;

        // 添加股票持仓
        const existingHolding = currentPlayer.state.stocks.find(s => s.stockId === stockId);
        if (existingHolding) {
            // 更新现有持仓
            const totalShares = existingHolding.shares + 1;
            const totalCost = existingHolding.totalCost + stock.currentPrice;
            existingHolding.shares = totalShares;
            existingHolding.buyPrice = Math.round(totalCost / totalShares);
            existingHolding.totalCost = totalCost;
        } else {
            // 新建持仓
            currentPlayer.state.stocks.push({
                stockId: stock.id,
                shares: 1,
                buyPrice: stock.currentPrice,
                totalCost: stock.currentPrice
            });
        }

        this.addLog(`📈 ${currentPlayer.name}买入${stock.name} 1股，花费¥${stock.currentPrice.toLocaleString()}`);
        this.updateUI(); // 立即更新顶部状态栏

        this.modalManager.showAuto('✅', '购买成功', `成功买入${stock.name} 1股`, 1500, () => {
            this.handleStockMarket();
        });
    }

    showStockSellModal() {
        const currentPlayer = this.playerManager.getCurrentPlayer();
        const playerStocks = currentPlayer.state.stocks || [];

        if (playerStocks.length === 0) {
            this.handleStockMarket();
            return;
        }

        let body = '<div style="text-align: left;">选择要卖出的股票：</div>';

        const buttons = [];

        playerStocks.forEach(holding => {
            const stock = this.stocks.find(s => s.id === holding.stockId);
            if (stock) {
                const profit = (stock.currentPrice - holding.buyPrice) * holding.shares;
                const profitClass = profit >= 0 ? 'up' : 'down';
                const profitText = profit >= 0 ? `+¥${profit.toLocaleString()}` : `-¥${Math.abs(profit).toLocaleString()}`;

                buttons.push({
                    text: `${stock.icon} ${stock.name} ${holding.shares}股 (${profitText})`,
                    type: profit >= 0 ? 'primary' : 'secondary',
                    callback: () => this.sellStock(holding.stockId)
                });
            }
        });

        buttons.push({
            text: '返回',
            type: 'secondary',
            callback: () => this.handleStockMarket()
        });

        this.modalManager.show({
            icon: '💰',
            title: '卖出股票',
            body,
            type: 'confirm',
            buttons
        });
    }

    sellStock(stockId) {
        const currentPlayer = this.playerManager.getCurrentPlayer();
        const stock = this.stocks.find(s => s.id === stockId);
        const holdingIndex = currentPlayer.state.stocks.findIndex(s => s.stockId === stockId);

        if (!stock || holdingIndex === -1) {
            this.handleStockMarket();
            return;
        }

        const holding = currentPlayer.state.stocks[holdingIndex];
        const totalValue = stock.currentPrice * holding.shares;
        const profit = (stock.currentPrice - holding.buyPrice) * holding.shares;

        // 增加现金
        currentPlayer.state.cash += totalValue;

        // 移除持仓
        currentPlayer.state.stocks.splice(holdingIndex, 1);

        const profitText = profit >= 0 ? `盈利¥${profit.toLocaleString()}` : `亏损¥${Math.abs(profit).toLocaleString()}`;
        this.addLog(`📈 ${currentPlayer.name}卖出${stock.name} ${holding.shares}股，${profitText}`);
        this.updateUI(); // 立即更新顶部状态栏

        this.modalManager.showAuto('✅', '卖出成功', `成功卖出${stock.name} ${holding.shares}股，获得¥${totalValue.toLocaleString()}`, 1500, () => {
            this.handleStockMarket();
        });
    }

    handleBonus(tile) {
        const currentPlayer = this.playerManager.getCurrentPlayer();
        const [min, max] = tile.bonusRange || [500, 5000];
        const bonus = Math.floor(Math.random() * (max - min)) + min;

        currentPlayer.state.cash += bonus;
        currentPlayer.stats.totalEarned += bonus;

        this.showCustomModal('🎁', '意外奖励！',
            `恭喜！你获得了 ¥${bonus.toLocaleString()} 的奖励！`,
            '太棒了',
            () => {
                this.addLog(`🎁 ${currentPlayer.name}获得奖励 ¥${bonus.toLocaleString()}`);
                window.safePlaySound('playPositive');
                this.endTurn();
            }
        );
    }

    handlePenalty(tile) {
        const currentPlayer = this.playerManager.getCurrentPlayer();
        const [min, max] = tile.penaltyRange || [200, 3000];
        const penalty = Math.floor(Math.random() * (max - min)) + min;

        const actualPenalty = Math.min(penalty, currentPlayer.state.cash);
        currentPlayer.state.cash -= actualPenalty;
        currentPlayer.stats.totalSpent += actualPenalty;

        this.showCustomModal('💸', '意外支出',
            `需要支付 ¥${actualPenalty.toLocaleString()} 的费用`,
            '知道了',
            () => {
                this.addLog(`💸 ${currentPlayer.name}支付 ¥${actualPenalty.toLocaleString()}`);
                window.safePlaySound('playNegative');
                this.endTurn();
            }
        );
    }

    handleTeleport() {
        const currentPlayer = this.playerManager.getCurrentPlayer();
        const newPosition = Math.floor(Math.random() * (this.board.totalTiles - 1)) + 1;
        const oldPosition = currentPlayer.state.position;

        currentPlayer.state.position = newPosition;

        this.showCustomModal('🌀', '时空传送！',
            `你被传送到了第 ${newPosition} 格！`,
            '继续',
            () => {
                this.addLog(`🌀 ${currentPlayer.name}从${oldPosition}格传送到${newPosition}格`);
                this.updatePiecePosition(currentPlayer.id, newPosition);
                this.handleTileArrival();
            }
        );
    }

    handleJackpot(tile) {
        const currentPlayer = this.playerManager.getCurrentPlayer();
        const [min, max] = tile.jackpotRange || [10000, 50000];
        const jackpot = Math.floor(Math.random() * (max - min)) + min;

        currentPlayer.state.cash += jackpot;
        currentPlayer.stats.totalEarned += jackpot;

        this.showCustomModal('💎', '🎉 大奖！🎉',
            `恭喜！你中了头奖！获得 ¥${jackpot.toLocaleString()}！`,
            '太幸运了！',
            () => {
                this.addLog(`💎 ${currentPlayer.name}中大奖 ¥${jackpot.toLocaleString()}！`);
                window.safePlaySound('playLevelUp');
                this.endTurn();
            }
        );
    }

    highlightCurrentTile(position) {
        this.elements.board.querySelectorAll('.tile').forEach(t => {
            t.classList.remove('current');
        });
        const currentTile = this.elements.board.querySelector(`.tile[data-position="${position}"]`);
        if (currentTile) {
            currentTile.classList.add('current');
        }
    }

    triggerEventFromPool(poolType) {
        const eventPool = window.EVENT_POOLS[poolType];
        if (!eventPool || eventPool.length === 0) {
            this.endTurn();
            return;
        }

        const validEvents = eventPool.filter(event => this.checkEventCondition(event));
        if (validEvents.length === 0) {
            this.addLog('📭 暂无合适的事件触发');
            this.endTurn();
            return;
        }

        const event = validEvents[Math.floor(Math.random() * validEvents.length)];

        if (event.isChoice && event.canDecline) {
            this.showChoiceEventModal(event);
        } else {
            this.showEventModal(event.emoji, event.title, event.description, () => {
                this.applyEventEffect(event);
                this.endTurn();
            });
        }
    }

    checkEventCondition(event) {
        if (!event.condition) return true;

        const currentPlayer = this.playerManager.getCurrentPlayer();
        if (event.condition.minCash !== undefined && currentPlayer.state.cash < event.condition.minCash) return false;
        if (event.condition.minAssets !== undefined && currentPlayer.state.assets.length < event.condition.minAssets) return false;
        if (event.condition.minAge !== undefined && currentPlayer.state.age < event.condition.minAge) return false;
        if (event.condition.maxAge !== undefined && currentPlayer.state.age > event.condition.maxAge) return false;
        if (event.condition.minAbility !== undefined && currentPlayer.state.score.ability < event.condition.minAbility) return false;
        if (event.condition.maxAbility !== undefined && currentPlayer.state.score.ability > event.condition.maxAbility) return false;
        if (event.condition.minSocial !== undefined && (currentPlayer.state.score.social || 0) < event.condition.minSocial) return false;
        if (event.condition.flag && !currentPlayer.state.flags?.[event.condition.flag]) return false;

        return true;
    }

    showChoiceEventModal(event) {
        this.showCustomModal(
            event.emoji,
            event.title,
            event.description,
            '接受',
            () => {
                this.applyEventEffect(event);
                this.addLog(`✅ 你选择了接受：${event.title}`);
                this.endTurn();
            },
            '拒绝',
            () => {
                this.addLog(`⏭️ 你选择了拒绝：${event.title}`);
                this.endTurn();
            }
        );
    }

    applyEventEffect(event) {
        const currentPlayer = this.playerManager.getCurrentPlayer();

        if (event.effect) {
            if (event.effect.cash) {
                currentPlayer.state.cash += event.effect.cash;
                if (event.effect.cash > 0) {
                    currentPlayer.stats.totalEarned += event.effect.cash;
                } else {
                    currentPlayer.stats.totalSpent += Math.abs(event.effect.cash);
                }
            }
            if (event.effect.wisdom) currentPlayer.state.score.wisdom += event.effect.wisdom;
            if (event.effect.ability) currentPlayer.state.score.ability += event.effect.ability;
            if (event.effect.happiness) currentPlayer.state.score.happiness += event.effect.happiness;
            if (event.effect.risk) currentPlayer.state.score.risk += event.effect.risk;
        }

        if (event.effect && event.effect.cash > 0) {
            window.safePlaySound('playPositive');
        } else if (event.effect && event.effect.cash < 0) {
            window.safePlaySound('playNegative');
        }

        this.updateUI();
    }

    showAssetPurchaseModal() {
        const currentPlayer = this.playerManager.getCurrentPlayer();

        // 构建可购买的资产列表
        let body = '<div style="text-align: left; margin-bottom: 15px;">选择要购买的资产：</div>';
        body += '<div style="max-height: 300px; overflow-y: auto;">';

        const affordableAssets = this.assetOptions.filter(asset => currentPlayer.state.cash >= asset.price);

        if (affordableAssets.length === 0) {
            body += '<div style="text-align: center; color: rgba(255,255,255,0.6); padding: 20px;">资金不足以购买任何资产</div>';
        } else {
            affordableAssets.forEach(asset => {
                body += `<div style="background: rgba(255,255,255,0.1); padding: 12px; border-radius: 8px; margin-bottom: 10px; text-align: left;">`;
                body += `<div style="font-weight: bold; margin-bottom: 5px;">${asset.name}</div>`;
                body += `<div style="font-size: 13px; opacity: 0.8; display: flex; gap: 15px; flex-wrap: wrap;">`;
                body += `<span>价格: ¥${asset.price.toLocaleString()}</span>`;
                body += `<span>月收入: ¥${asset.income.toLocaleString()}</span>`;
                body += `<span>风险: ${'⚠️'.repeat(asset.risk)}</span>`;
                body += `</div>`;
                body += `</div>`;
            });
        }

        body += '</div>';
        body += `<div style="margin-top: 15px; padding-top: 15px; border-top: 1px solid rgba(255,255,255,0.1); text-align: left;">`;
        body += `💰 当前现金: ¥${currentPlayer.state.cash.toLocaleString()}`;
        body += `</div>`;

        // 准备按钮
        const buttons = affordableAssets.map(asset => ({
            text: `购买 ${asset.name}`,
            type: 'primary',
            callback: () => {
                if (currentPlayer.state.cash >= asset.price) {
                    currentPlayer.state.cash -= asset.price;
                    currentPlayer.state.assets.push({ ...asset });
                    currentPlayer.stats.assetsPurchased++;
                    currentPlayer.stats.totalSpent += asset.price;

                    this.addLog(`🏪 ${currentPlayer.name}购买了${asset.name}`);
                    window.safePlaySound('playPurchase');
                    this.updateUI();

                    // 重新显示资产市场
                    this.showAssetPurchaseModal();
                }
            }
        }));

        buttons.push({
            text: '离开市场',
            type: 'secondary',
            callback: () => this.endTurn()
        });

        this.modalManager.show({
            icon: '🏪',
            title: '资产市场',
            body,
            type: 'confirm',
            buttons
        });
    }

    handleGrowth() {
        const currentPlayer = this.playerManager.getCurrentPlayer();
        const cost = 500;
        this.showCustomModal('📚', '进修学习', `花费 ¥${cost} 参加高端培训，提升能力和智慧。`,
            '参加培训',
            () => {
                if (currentPlayer.state.cash >= cost) {
                    currentPlayer.state.cash -= cost;
                    currentPlayer.state.score.wisdom += 2;
                    currentPlayer.state.score.ability += 2;
                    currentPlayer.stats.totalSpent += cost;
                    this.addLog(`📚 ${currentPlayer.name}完成培训，能力+2，智慧+2`);
                    window.safePlaySound('playPositive');
                } else {
                    this.addLog('❌ 现金不足，无法参加培训');
                }
                this.endTurn();
            },
            '算了',
            () => this.endTurn()
        );
    }

    handleLife() {
        const currentPlayer = this.playerManager.getCurrentPlayer();
        const cost = 300;
        this.showCustomModal('🎉', '享受生活', `花费 ¥${cost} 放松身心，提升幸福感。`,
            '享受一下',
            () => {
                if (currentPlayer.state.cash >= cost) {
                    currentPlayer.state.cash -= cost;
                    currentPlayer.state.score.happiness += 3;
                    currentPlayer.stats.totalSpent += cost;
                    this.addLog(`🎉 ${currentPlayer.name}享受生活，幸福+3`);
                    window.safePlaySound('playPositive');
                } else {
                    this.addLog('❌ 现金不足');
                }
                this.endTurn();
            },
            '下次吧',
            () => this.endTurn()
        );
    }

    handleStart() {
        const currentPlayer = this.playerManager.getCurrentPlayer();
        this.addLog(`💰 ${currentPlayer.name}到达起点`);
        this.endTurn();
    }

    endTurn() {
        this.updateUI();
        this.checkAchievements();

        const currentPlayer = this.playerManager.getCurrentPlayer();
        currentPlayer.state.isRolling = false;

        // 回合计数器增加
        this.eventRoundCounter++;

        // 每3回合触发一次随机事件
        if (this.eventRoundCounter % 3 === 0) {
            this.triggerRandomEvent(() => {
                this.proceedToNextTurn();
            });
            return; // 暂停，等待事件结束
        }

        this.proceedToNextTurn();
    }

    proceedToNextTurn() {
        const currentPlayer = this.playerManager.getCurrentPlayer();

        // 更新股票价格
        this.updateStockPrices();
        this.updateStockTicker();

        const nextPlayer = this.playerManager.nextTurn();

        if (!nextPlayer) {
            this.showVictoryScreen();
            return;
        }

        if (nextPlayer.id !== currentPlayer.id) {
            this.addLog(`🎯 轮到${nextPlayer.name}`);
            this.updateTurnIndicator();
            this.renderPlayersStatusPanel();

            this.playerPieces.forEach((piece, index) => {
                const player = this.playerManager.getPlayerByIndex(index);
                if (player) {
                    piece.classList.toggle('active', player.isCurrentTurn);
                }
            });
        }

        if (!nextPlayer.isGameOver) {
            // 显示浮动按钮
            if (this.elements.diceBtn) {
                this.elements.diceBtn.classList.remove('hidden');
                this.elements.diceBtn.disabled = false;
            }
        }
    }

    updateStockPrices() {
        if (!this.stocks || this.stocks.length === 0) return;

        this.stocks.forEach(stock => {
            // 生成随机波动（-volatility 到 +volatility）
            const change = (Math.random() * 2 - 1) * stock.volatility;

            // 计算新价格
            stock.currentPrice = Math.round(stock.currentPrice * (1 + change));

            // 限制价格范围：不低于基础价的50%，不高于300%
            stock.currentPrice = Math.max(
                stock.basePrice * 0.5,
                Math.min(stock.basePrice * 3, stock.currentPrice)
            );

            // 更新趋势标记
            if (change > 0.05) stock.trend = 'up';
            else if (change < -0.05) stock.trend = 'down';
            else stock.trend = 'neutral';
        });
    }

    updateStockTicker() {
        if (!this.elements.stockTicker || !this.stocks) return;

        this.elements.stockTicker.innerHTML = this.stocks.map(stock => {
            const trendIcon = stock.trend === 'up' ? '↑' : stock.trend === 'down' ? '↓' : '→';
            return `<span class="ticker-item ${stock.trend}">${stock.icon} ¥${stock.currentPrice.toLocaleString()} ${trendIcon}</span>`;
        }).join('');
    }

    triggerRandomEvent(callback) {
        const pools = ['opportunity', 'risk', 'life'];
        const poolType = pools[Math.floor(Math.random() * pools.length)];
        const eventPool = window.EVENT_POOLS[poolType];

        if (!eventPool || eventPool.length === 0) {
            if (callback) callback();
            return;
        }

        const event = eventPool[Math.floor(Math.random() * eventPool.length)];

        // TODO: 这里需要真正处理事件效果（加钱/扣钱），暂时只显示文案
        this.modalManager.showAuto('🎁', '随机事件！', event.description, 2000, () => {
            this.addLog(`🎁 随机事件: ${event.description}`);
            if (callback) callback();
        });
    }

    updateUI() {
        const currentPlayer = this.playerManager.getCurrentPlayer();
        if (!currentPlayer) return;

        const netWorth = this.playerManager.calculateNetWorth(currentPlayer, this.stocks);

        // 更新顶部状态栏
        if (this.elements.topStats.cash) {
            this.elements.topStats.cash.textContent = `¥${currentPlayer.state.cash.toLocaleString()}`;
        }
        if (this.elements.topStats.assets) {
            // 计算总资产价值（包括资产和股票）
            const totalAssets = currentPlayer.state.assets.reduce((sum, a) => sum + (a.price || 0), 0);
            const stockValue = currentPlayer.state.stocks ? currentPlayer.state.stocks.reduce((sum, holding) => {
                const stock = this.stocks.find(s => s.id === holding.stockId);
                return sum + (stock ? stock.currentPrice * holding.shares : 0);
            }, 0) : 0;
            this.elements.topStats.assets.textContent = `¥${(totalAssets + stockValue).toLocaleString()}`;
        }
        if (this.elements.topStats.networth) {
            this.elements.topStats.networth.textContent = `¥${netWorth.toLocaleString()}`;
        }

        this.renderPlayersStatusPanel();
    }

    addLog(message) {
        if (!this.elements.log) return;

        const entry = document.createElement('div');
        entry.className = 'log-entry';

        const time = new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
        entry.innerHTML = `<span class="log-time">${time}</span>${message}`;

        this.elements.log.insertBefore(entry, this.elements.log.firstChild);

        while (this.elements.log.children.length > 50) {
            this.elements.log.removeChild(this.elements.log.lastChild);
        }
    }

    showCustomModal(emoji, title, desc, confirmText, confirmCallback, cancelText, cancelCallback) {
        const buttons = [{
            text: confirmText,
            type: 'primary',
            callback: confirmCallback
        }];

        if (cancelText) {
            buttons.push({
                text: cancelText,
                type: 'secondary',
                callback: cancelCallback
            });
        }

        this.modalManager.show({
            icon: emoji,
            title,
            body: desc,
            type: 'confirm',
            buttons
        });
    }

    showEventModal(emoji, title, desc, callback) {
        this.modalManager.show({
            icon: emoji,
            title,
            body: desc,
            type: 'confirm',
            buttons: [{
                text: '知道了',
                type: 'primary',
                callback
            }]
        });
    }

    endGame(player) {
        player.isGameOver = true;
        player.gameOverReason = '达到60岁退休';
        this.addLog(`🏁 ${player.name}达到60岁，游戏结束！`);

        if (this.playerManager.checkAllGameOver()) {
            this.showVictoryScreen();
        }
    }

    showVictoryScreen() {
        const rankings = this.playerManager.getRankings();
        const winner = rankings[0];

        const victoryScreen = document.createElement('div');
        victoryScreen.className = 'victory-screen';
        victoryScreen.innerHTML = `
            <div class="victory-card">
                <div class="victory-title">🏆 游戏结束 🏆</div>
                <div class="victory-winner">
                    <div class="winner-icon">${winner.player.icon}</div>
                    <div class="winner-name">${winner.player.name} 获胜！</div>
                </div>
                <div class="victory-rankings">
                    ${rankings.map((r, i) => `
                        <div class="ranking-item ${i === 0 ? 'winner' : ''}">
                            <div class="ranking-position">${i === 0 ? '🥇' : i === 1 ? '🥈' : '🥉'}</div>
                            <div class="ranking-player-color" style="background: ${r.player.gradient}"></div>
                            <div class="ranking-player-name">${r.player.name}</div>
                            <div class="ranking-score">¥${r.score.total.toLocaleString()}</div>
                        </div>
                    `).join('')}
                </div>
                <div class="victory-actions">
                    <button class="victory-btn primary" id="play-again-btn">再来一局</button>
                    <button class="victory-btn secondary" id="back-home-btn">返回首页</button>
                </div>
            </div>
        `;

        document.body.appendChild(victoryScreen);
        window.safePlaySound('playLevelUp');

        document.getElementById('play-again-btn').addEventListener('click', () => {
            victoryScreen.remove();
            this.reset(this.config);
        });

        document.getElementById('back-home-btn').addEventListener('click', () => {
            victoryScreen.remove();
            document.getElementById('monopoly-screen').classList.remove('active');
            document.getElementById('start-screen').classList.add('active');
            document.getElementById('mode-selection').style.display = 'block';
            document.getElementById('player-selection').style.display = 'none';
            document.getElementById('board-settings').style.display = 'none';
        });
    }

    saveGame() {
        const saveData = {
            config: this.config,
            board: {
                gridSize: this.board.config.gridSize,
                tiles: this.board.tiles,
                totalTiles: this.board.totalTiles
            },
            playerManager: this.playerManager.serialize(),
            timestamp: Date.now()
        };

        try {
            localStorage.setItem('wealthGame_multiplayer_save', JSON.stringify(saveData));
            this.addLog('💾 游戏已保存！');
            this.showNotification('存档成功！', 'success');
            window.safePlaySound('playSave');
        } catch (e) {
            console.error('Save failed:', e);
            this.showNotification('存档失败！', 'error');
        }
    }

    loadGame() {
        try {
            const saved = localStorage.getItem('wealthGame_multiplayer_save');
            if (!saved) {
                this.showNotification('没有找到存档！', 'warning');
                return;
            }

            const saveData = JSON.parse(saved);

            this.config = saveData.config;
            this.board = new Board({ gridSize: saveData.board.gridSize });
            this.board.tiles = saveData.board.tiles;
            this.board.totalTiles = saveData.board.totalTiles;

            this.playerManager.deserialize(saveData.playerManager);
            this.config.playerCount = this.playerManager.playerCount;

            this.renderBoard();
            this.createPlayerPieces();
            this.renderPlayersStatusPanel();
            this.createTurnIndicator();
            this.bindEvents();
            this.updateUI();

            requestAnimationFrame(() => {
                this.playerManager.getAllPlayers().forEach(player => {
                    this.updatePiecePosition(player.id, player.state.position);
                });
            });

            this.elements.log.innerHTML = '';
            this.addLog('📂 存档已加载！');
            this.showNotification('读档成功！', 'success');
            window.safePlaySound('playLoad');

        } catch (e) {
            console.error('Load failed:', e);
            this.showNotification('读档失败！存档可能已损坏。', 'error');
        }
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `game-notification ${type}`;
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            left: 50%;
            transform: translateX(-50%);
            padding: 12px 24px;
            border-radius: 8px;
            font-size: 1rem;
            z-index: 10000;
            animation: slideDown 0.3s ease;
            ${type === 'success' ? 'background: #00B894; color: white;' : ''}
            ${type === 'error' ? 'background: #E17055; color: white;' : ''}
            ${type === 'warning' ? 'background: #FDCB6E; color: #333;' : ''}
            ${type === 'info' ? 'background: #6C5CE7; color: white;' : ''}
        `;

        document.body.appendChild(notification);
        setTimeout(() => {
            notification.style.animation = 'slideUp 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 2000);
    }

    checkAchievements() {
        const currentPlayer = this.playerManager.getCurrentPlayer();
        const gameState = {
            ...currentPlayer.state,
            history: currentPlayer.state.history,
            assets: currentPlayer.state.assets
        };

        const newAchievements = window.achievementManager.check(gameState);

        for (const achievement of newAchievements) {
            this.showAchievementUnlock(achievement);

            if (achievement.reward) {
                if (achievement.reward.wisdom) currentPlayer.state.score.wisdom += achievement.reward.wisdom;
                if (achievement.reward.ability) currentPlayer.state.score.ability += achievement.reward.ability;
                if (achievement.reward.happiness) currentPlayer.state.score.happiness += achievement.reward.happiness;
            }

            this.addLog(`🏆 解锁成就: ${achievement.name}！`);
            window.safePlaySound('playLevelUp');
        }

        if (newAchievements.length > 0) {
            this.updateUI();
        }
    }

    showAchievementUnlock(achievement) {
        const popup = document.createElement('div');
        popup.className = 'achievement-popup';
        popup.innerHTML = `
            <div class="achievement-content">
                <div class="achievement-icon">${achievement.icon}</div>
                <div class="achievement-info">
                    <div class="achievement-title">🏆 成就解锁！</div>
                    <div class="achievement-name">${achievement.name}</div>
                    <div class="achievement-desc">${achievement.description}</div>
                </div>
            </div>
        `;
        popup.style.cssText = `
            position: fixed;
            top: 80px;
            right: 20px;
            background: linear-gradient(135deg, #2d3436, #636e72);
            border: 2px solid #FDCB6E;
            border-radius: 12px;
            padding: 16px;
            z-index: 10001;
            animation: achievementSlide 0.5s ease;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.4);
        `;

        document.body.appendChild(popup);
        setTimeout(() => {
            popup.style.animation = 'achievementFade 0.5s ease';
            setTimeout(() => popup.remove(), 500);
        }, 3000);
    }
}

window.MonopolyGame = MonopolyGame;
