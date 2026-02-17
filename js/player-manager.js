const PLAYER_CONFIGS = [
    {
        id: 1,
        name: '玩家一',
        color: '#ff6b6b',
        gradient: 'linear-gradient(135deg, #ff6b6b, #ee5a6f)',
        icon: '🔴',
        pieceEmoji: '1️⃣'
    },
    {
        id: 2,
        name: '玩家二',
        color: '#4ecdc4',
        gradient: 'linear-gradient(135deg, #4ecdc4, #44a08d)',
        icon: '🔵',
        pieceEmoji: '2️⃣'
    },
    {
        id: 3,
        name: '玩家三',
        color: '#f9ca24',
        gradient: 'linear-gradient(135deg, #f9ca24, #f0932b)',
        icon: '🟡',
        pieceEmoji: '3️⃣'
    }
];

class PlayerManager {
    constructor() {
        this.players = [];
        this.currentPlayerIndex = 0;
        this.playerCount = 1;
    }

    initializePlayers(count, startAge = 22, startCash = 50000) {
        this.playerCount = Math.min(Math.max(count, 1), 3);
        this.players = [];
        this.currentPlayerIndex = 0;

        for (let i = 0; i < this.playerCount; i++) {
            const config = PLAYER_CONFIGS[i];
            this.players.push({
                id: config.id,
                name: config.name,
                color: config.color,
                gradient: config.gradient,
                icon: config.icon,
                pieceEmoji: config.pieceEmoji,
                state: {
                    position: 0,
                    age: startAge,
                    cash: startCash,
                    assets: [],
                    history: [],
                    score: {
                        wisdom: 5,
                        ability: 5,
                        happiness: 10,
                        risk: 0
                    }
                },
                stats: {
                    totalEarned: 0,
                    totalSpent: 0,
                    assetsPurchased: 0,
                    eventsTriggered: 0,
                    roundsCompleted: 0,
                    highestCash: startCash
                },
                isCurrentTurn: i === 0,
                isGameOver: false
            });
        }

        return this.players;
    }

    getCurrentPlayer() {
        return this.players[this.currentPlayerIndex];
    }

    getPlayerByIndex(index) {
        return this.players[index];
    }

    getPlayerById(id) {
        return this.players.find(p => p.id === id);
    }

    getAllPlayers() {
        return this.players;
    }

    getActivePlayers() {
        return this.players.filter(p => !p.isGameOver);
    }

    nextTurn() {
        const startIndex = this.currentPlayerIndex;
        
        do {
            this.currentPlayerIndex = (this.currentPlayerIndex + 1) % this.playerCount;
            const nextPlayer = this.getCurrentPlayer();
            
            if (!nextPlayer.isGameOver) {
                this.players.forEach(p => p.isCurrentTurn = false);
                nextPlayer.isCurrentTurn = true;
                return nextPlayer;
            }
        } while (this.currentPlayerIndex !== startIndex);

        return null;
    }

    setCurrentPlayerState(state) {
        const player = this.getCurrentPlayer();
        if (player) {
            player.state = { ...player.state, ...state };
            
            if (state.cash !== undefined && state.cash > player.stats.highestCash) {
                player.stats.highestCash = state.cash;
            }
        }
    }

    addPlayerHistory(entry) {
        const player = this.getCurrentPlayer();
        if (player) {
            player.state.history.push({
                ...entry,
                timestamp: Date.now()
            });
        }
    }

    updatePlayerStats(statsUpdate) {
        const player = this.getCurrentPlayer();
        if (player) {
            player.stats = { ...player.stats, ...statsUpdate };
        }
    }

    setPlayerGameOver(playerId, reason = '') {
        const player = this.getPlayerById(playerId);
        if (player) {
            player.isGameOver = true;
            player.gameOverReason = reason;
        }
    }

    checkAllGameOver() {
        return this.getActivePlayers().length === 0;
    }

    getWinner() {
        const activePlayers = this.getActivePlayers();
        
        if (activePlayers.length === 1) {
            return activePlayers[0];
        }

        if (this.checkAllGameOver()) {
            return this.players.reduce((winner, player) => {
                const winnerNetWorth = winner ? this.calculateNetWorth(winner) : 0;
                const playerNetWorth = this.calculateNetWorth(player);
                return playerNetWorth > winnerNetWorth ? player : winner;
            }, null);
        }

        return null;
    }

    calculateNetWorth(player, stocks = null) {
        // 计算资产价值
        const assetValue = player.state.assets.reduce((sum, asset) => sum + (asset.price || 0), 0);
        
        // 计算股票价值
        let stockValue = 0;
        if (player.state.stocks && player.state.stocks.length > 0 && stocks) {
            stockValue = player.state.stocks.reduce((sum, holding) => {
                const stock = stocks.find(s => s.id === holding.stockId);
                if (stock) {
                    return sum + (stock.currentPrice * holding.shares);
                }
                return sum;
            }, 0);
        }
        
        return player.state.cash + assetValue + stockValue;
    }

    calculateTotalScore(player) {
        const netWorth = this.calculateNetWorth(player);
        const scoreMultiplier = (
            player.state.score.wisdom * 1000 +
            player.state.score.ability * 1000 +
            player.state.score.happiness * 500
        );
        
        return {
            netWorth,
            scoreMultiplier,
            total: netWorth + scoreMultiplier,
            breakdown: {
                cash: player.state.cash,
                assets: player.state.assets.reduce((sum, a) => sum + a.price, 0),
                wisdom: player.state.score.wisdom,
                ability: player.state.score.ability,
                happiness: player.state.score.happiness
            }
        };
    }

    getRankings() {
        return this.players
            .map(player => ({
                player,
                score: this.calculateTotalScore(player)
            }))
            .sort((a, b) => b.score.total - a.score.total);
    }

    serialize() {
        return {
            playerCount: this.playerCount,
            currentPlayerIndex: this.currentPlayerIndex,
            players: this.players.map(p => ({
                ...p,
                state: p.state,
                stats: p.stats
            }))
        };
    }

    deserialize(data) {
        this.playerCount = data.playerCount;
        this.currentPlayerIndex = data.currentPlayerIndex;
        this.players = data.players.map(p => {
            const config = PLAYER_CONFIGS[p.id - 1];
            return {
                ...p,
                color: config.color,
                gradient: config.gradient,
                icon: config.icon,
                pieceEmoji: config.pieceEmoji
            };
        });
    }
}

window.PLAYER_CONFIGS = PLAYER_CONFIGS;
window.PlayerManager = PlayerManager;
