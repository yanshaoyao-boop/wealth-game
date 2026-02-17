class Board {
    constructor(config = {}) {
        this.config = {
            gridSize: config.gridSize || 'medium',
            customTiles: config.customTiles || null,
            seed: config.seed || Date.now()
        };

        this.gridSizes = {
            small: { tiles: 16, name: '小型棋盘' },
            medium: { tiles: 24, name: '中型棋盘' },
            large: { tiles: 32, name: '大型棋盘' },
            xlarge: { tiles: 40, name: '超大型棋盘' }
        };

        this.totalTiles = this.gridSizes[this.config.gridSize].tiles;
        this.tiles = this.generateTiles();
        this.specialTiles = [];
    }

    generateTiles() {
        const tiles = [];
        const totalTiles = this.totalTiles;

        tiles.push({
            id: 0,
            type: 'start',
            name: '💰 起点',
            description: '新的一年！领取年度收入',
            color: '#00b894',
            effect: 'salary',
            isSpecial: true
        });

        const tileTypes = this.getTileTypeDistribution(totalTiles - 1);
        const shuffledTypes = this.seededShuffle(tileTypes, this.config.seed);

        for (let i = 1; i < totalTiles; i++) {
            const tileType = shuffledTypes[i - 1];
            const tile = this.createTileByType(i, tileType);
            tiles.push(tile);
        }

        return tiles;
    }

    getTileTypeDistribution(totalCount) {
        const distribution = [];

        const typeWeights = {
            opportunity: { weight: 18, variants: ['机遇', '好运', '机会', '幸运'] },
            risk: { weight: 14, variants: ['风险', '危机', '意外', '挑战'] },
            asset: { weight: 14, variants: ['资产', '投资', '商铺', '地产'] },
            growth: { weight: 10, variants: ['成长', '学习', '培训', '进修'] },
            life: { weight: 10, variants: ['生活', '休闲', '娱乐', '度假'] },
            bonus: { weight: 8, variants: ['奖励', '奖金', '礼物', '惊喜'] },
            penalty: { weight: 6, variants: ['罚款', '税务', '支出', '损失'] },
            event: { weight: 6, variants: ['事件', '奇遇', '机缘', '变故'] },
            teleport: { weight: 3, variants: ['传送', '捷径', '快车道', '时空门'] },
            jackpot: { weight: 3, variants: ['大奖', '头奖', '宝藏', '黄金点'] },
            stock: { weight: 8, variants: ['股市', '交易所', '股票', '证券'] }
        };

        for (const [type, config] of Object.entries(typeWeights)) {
            const typeCount = Math.round((config.weight / 100) * totalCount);
            for (let i = 0; i < typeCount; i++) {
                distribution.push({ type, variants: config.variants });
            }
        }

        while (distribution.length < totalCount) {
            distribution.push({ type: 'opportunity', variants: ['机遇', '好运'] });
        }

        return distribution.slice(0, totalCount);
    }

    createTileByType(id, tileConfig) {
        const { type, variants } = tileConfig;
        const variant = variants[Math.floor(Math.random() * variants.length)];

        const tileDefinitions = {
            opportunity: {
                emoji: '🍀',
                color: '#55efc4',
                description: '触发赚钱机会，可能获得意外收入',
                effect: 'opportunity',
                rarity: 'common'
            },
            risk: {
                emoji: '⚠️',
                color: '#ff7675',
                description: '遭遇风险事件，可能损失金钱',
                effect: 'risk',
                rarity: 'common'
            },
            asset: {
                emoji: '🏪',
                color: '#74b9ff',
                description: '可以购买或出售资产',
                effect: 'asset',
                rarity: 'uncommon'
            },
            growth: {
                emoji: '📚',
                color: '#a29bfe',
                description: '投资自我，提升能力属性',
                effect: 'growth',
                rarity: 'uncommon'
            },
            life: {
                emoji: '🎉',
                color: '#ffeaa7',
                description: '享受生活，提升幸福感',
                effect: 'life',
                rarity: 'common'
            },
            bonus: {
                emoji: '🎁',
                color: '#00cec9',
                description: '获得额外奖励！',
                effect: 'bonus',
                rarity: 'rare',
                bonusRange: [500, 5000]
            },
            penalty: {
                emoji: '💸',
                color: '#fd79a8',
                description: '支付罚款或额外支出',
                effect: 'penalty',
                rarity: 'uncommon',
                penaltyRange: [200, 3000]
            },
            event: {
                emoji: '🎲',
                color: '#fdcb6e',
                description: '触发随机特殊事件',
                effect: 'random_event',
                rarity: 'rare'
            },
            teleport: {
                emoji: '🌀',
                color: '#e056fd',
                description: '传送到随机位置',
                effect: 'teleport',
                rarity: 'epic'
            },
            jackpot: {
                emoji: '💎',
                color: '#f9ca24',
                description: '大奖格子！可能获得巨额奖励',
                effect: 'jackpot',
                rarity: 'legendary',
                jackpotRange: [10000, 50000]
            },
            stock: {
                emoji: '📈',
                color: '#00d2d3',
                description: '股市交易中心，可以买卖股票',
                effect: 'stock',
                rarity: 'uncommon'
            }
        };

        const def = tileDefinitions[type];

        return {
            id,
            type,
            name: `${def.emoji} ${variant}`,
            description: def.description,
            color: def.color,
            effect: def.effect,
            rarity: def.rarity,
            isSpecial: def.rarity === 'rare' || def.rarity === 'epic' || def.rarity === 'legendary',
            bonusRange: def.bonusRange,
            penaltyRange: def.penaltyRange,
            jackpotRange: def.jackpotRange
        };
    }

    seededShuffle(array, seed) {
        const result = [...array];
        let m = result.length;

        const random = this.seededRandom(seed);

        while (m) {
            const i = Math.floor(random() * m--);
            [result[m], result[i]] = [result[i], result[m]];
        }

        return result;
    }

    seededRandom(seed) {
        let s = seed;
        return function () {
            s = Math.sin(s) * 10000;
            return s - Math.floor(s);
        };
    }

    getTile(position) {
        return this.tiles[position % this.totalTiles];
    }

    calculateNewPosition(currentPos, steps) {
        return (currentPos + steps) % this.totalTiles;
    }

    checkPassedStart(oldPos, newPos, steps) {
        return (oldPos + steps) >= this.totalTiles;
    }

    getTilesByType(type) {
        return this.tiles.filter(tile => tile.type === type);
    }

    getSpecialTiles() {
        return this.tiles.filter(tile => tile.isSpecial);
    }

    getBoardInfo() {
        return {
            totalTiles: this.totalTiles,
            gridSize: this.config.gridSize,
            gridName: this.gridSizes[this.config.gridSize].name,
            specialTileCount: this.getSpecialTiles().length,
            typeDistribution: this.getTypeStats()
        };
    }

    getTypeStats() {
        const stats = {};
        this.tiles.forEach(tile => {
            stats[tile.type] = (stats[tile.type] || 0) + 1;
        });
        return stats;
    }
}

window.Board = Board;
