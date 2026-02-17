const ACHIEVEMENTS = [
    {
        id: 'first_steps',
        name: '迈出第一步',
        description: '完成第一次掷骰子',
        icon: '🎲',
        condition: (state) => state.history && state.history.length > 0,
        reward: { wisdom: 1 }
    },
    {
        id: 'first_asset',
        name: '小有资产',
        description: '购买第一项资产',
        icon: '🏠',
        condition: (state) => state.assets && state.assets.length > 0,
        reward: { wisdom: 2, ability: 1 }
    },
    {
        id: 'asset_collector',
        name: '资产收藏家',
        description: '拥有3项以上资产',
        icon: '💎',
        condition: (state) => state.assets && state.assets.length >= 3,
        reward: { wisdom: 3, happiness: 2 }
    },
    {
        id: 'millionaire',
        name: '百万富翁',
        description: '净资产达到100万',
        icon: '💰',
        condition: (state) => {
            const netWorth = state.cash + (state.assets || []).reduce((sum, a) => sum + a.price, 0);
            return netWorth >= 1000000;
        },
        reward: { wisdom: 5, ability: 3, happiness: 5 }
    },
    {
        id: 'ten_millionaire',
        name: '千万富翁',
        description: '净资产达到1000万',
        icon: '👑',
        condition: (state) => {
            const netWorth = state.cash + (state.assets || []).reduce((sum, a) => sum + a.price, 0);
            return netWorth >= 10000000;
        },
        reward: { wisdom: 10, ability: 5, happiness: 10 }
    },
    {
        id: 'wise_investor',
        name: '智慧投资者',
        description: '智慧值达到20',
        icon: '🧠',
        condition: (state) => state.score && state.score.wisdom >= 20,
        reward: { ability: 3 }
    },
    {
        id: 'skilled_master',
        name: '能力大师',
        description: '能力值达到20',
        icon: '🔥',
        condition: (state) => state.score && state.score.ability >= 20,
        reward: { wisdom: 3 }
    },
    {
        id: 'happy_life',
        name: '幸福人生',
        description: '幸福值达到30',
        icon: '😊',
        condition: (state) => state.score && state.score.happiness >= 30,
        reward: { wisdom: 2, ability: 2 }
    },
    {
        id: 'risk_taker',
        name: '冒险家',
        description: '风险值达到-10（高风险）',
        icon: '⚡',
        condition: (state) => state.score && state.score.risk <= -10,
        reward: { happiness: 5 }
    },
    {
        id: 'cautious_investor',
        name: '稳健投资者',
        description: '风险值达到10以上（低风险）',
        icon: '🛡️',
        condition: (state) => state.score && state.score.risk >= 10,
        reward: { wisdom: 3 }
    },
    {
        id: 'young_achiever',
        name: '青年才俊',
        description: '30岁前净资产达到50万',
        icon: '🌟',
        condition: (state) => {
            if (state.age > 30) return false;
            const netWorth = state.cash + (state.assets || []).reduce((sum, a) => sum + a.price, 0);
            return netWorth >= 500000;
        },
        reward: { wisdom: 5, ability: 5, happiness: 3 }
    },
    {
        id: 'passive_income_master',
        name: '被动收入大师',
        description: '年被动收入超过5万',
        icon: '📈',
        condition: (state) => {
            const passiveIncome = (state.assets || []).reduce((sum, a) => sum + (a.income || 0), 0);
            return passiveIncome >= 50000;
        },
        reward: { wisdom: 5, happiness: 5 }
    },
    {
        id: 'business_empire',
        name: '商业帝国',
        description: '拥有5项以上商业资产',
        icon: '🏢',
        condition: (state) => {
            const businessAssets = (state.assets || []).filter(a => a.type === 'business');
            return businessAssets.length >= 5;
        },
        reward: { wisdom: 8, ability: 8, happiness: 5 }
    },
    {
        id: 'diversified_portfolio',
        name: '多元化投资',
        description: '同时拥有股票、房产和商业资产',
        icon: '📊',
        condition: (state) => {
            const assets = state.assets || [];
            const hasStock = assets.some(a => a.type === 'stock');
            const hasProperty = assets.some(a => a.type === 'property');
            const hasBusiness = assets.some(a => a.type === 'business');
            return hasStock && hasProperty && hasBusiness;
        },
        reward: { wisdom: 5, ability: 3 }
    },
    {
        id: 'financial_freedom',
        name: '财务自由',
        description: '被动收入超过年度生活费',
        icon: '🏖️',
        condition: (state) => {
            const passiveIncome = (state.assets || []).reduce((sum, a) => sum + (a.income || 0), 0);
            const livingCost = 12000;
            return passiveIncome >= livingCost;
        },
        reward: { wisdom: 10, ability: 5, happiness: 15 }
    }
];

class AchievementManager {
    constructor() {
        this.unlocked = new Set();
        this.loadProgress();
    }

    loadProgress() {
        try {
            const saved = localStorage.getItem('wealthGame_achievements');
            if (saved) {
                this.unlocked = new Set(JSON.parse(saved));
            }
        } catch (e) {
            console.warn('Failed to load achievements:', e);
        }
    }

    saveProgress() {
        try {
            localStorage.setItem('wealthGame_achievements', JSON.stringify([...this.unlocked]));
        } catch (e) {
            console.warn('Failed to save achievements:', e);
        }
    }

    check(state) {
        const newUnlocks = [];
        
        for (const achievement of ACHIEVEMENTS) {
            if (!this.unlocked.has(achievement.id) && achievement.condition(state)) {
                this.unlocked.add(achievement.id);
                newUnlocks.push(achievement);
            }
        }
        
        if (newUnlocks.length > 0) {
            this.saveProgress();
        }
        
        return newUnlocks;
    }

    isUnlocked(id) {
        return this.unlocked.has(id);
    }

    getAll() {
        return ACHIEVEMENTS.map(a => ({
            ...a,
            unlocked: this.unlocked.has(a.id)
        }));
    }

    getUnlocked() {
        return ACHIEVEMENTS.filter(a => this.unlocked.has(a.id));
    }

    getProgress() {
        return {
            unlocked: this.unlocked.size,
            total: ACHIEVEMENTS.length,
            percentage: Math.round((this.unlocked.size / ACHIEVEMENTS.length) * 100)
        };
    }

    reset() {
        this.unlocked = new Set();
        localStorage.removeItem('wealthGame_achievements');
    }
}

window.ACHIEVEMENTS = ACHIEVEMENTS;
window.achievementManager = new AchievementManager();
