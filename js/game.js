/**
 * 梦想创业家 — 游戏核心引擎
 * 管理游戏状态、回合逻辑、计分系统
 */

class GameEngine {
    constructor() {
        this.reset();
    }

    // 重置游戏状态
    reset() {
        this.state = {
            currentStage: 0,
            currentRound: 0,
            cash: 500,            // 初始零花钱
            assets: 0,            // 投资资产
            totalRounds: 15,
            score: {
                wisdom: 0,          // 财商智慧
                risk: 10,           // 风险管理
                happiness: 5,       // 生活幸福
                social: 0,          // 人脉资源
                ability: 0          // 个人能力 (新增)
            },
            flags: {},            // 特殊状态标记 (如 has_business)
            history: [],          // 选择记录
            randomEvents: [],     // 触发的随机事件记录
            isFinished: false,
            shuffledScenarios: this.shuffleAllScenarios() // 新游戏重新洗牌场景
        };
    }

    // 获取当前阶段索引（每3回合一个阶段）
    getStageIndex() {
        return Math.floor(this.state.currentRound / 3);
    }

    // 获取当前阶段内的回合索引（0-2）
    getRoundInStage() {
        return this.state.currentRound % 3;
    }

    // 获取当前阶段信息
    getCurrentStage() {
        return STAGES[this.getStageIndex()];
    }

    // 获取当前场景 (从洗牌后的列表中获取)
    getCurrentScenario() {
        const stageIdx = this.getStageIndex();
        const roundIdx = this.getRoundInStage();
        // 如果没有洗牌过（旧存档兼容），则使用原始顺序
        if (!this.state.shuffledScenarios) {
            return SCENARIOS[stageIdx][roundIdx];
        }
        return this.state.shuffledScenarios[stageIdx][roundIdx];
    }

    // 洗牌所有阶段的场景
    shuffleAllScenarios() {
        // 深拷贝场景数据
        const clonedScenarios = JSON.parse(JSON.stringify(SCENARIOS));
        return clonedScenarios.map(stageScenarios => this.randomShuffle(stageScenarios));
    }

    // 随机打乱数组
    randomShuffle(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }

    // 校验选项条件（核心业务逻辑）
    checkCondition(option) {
        // 如果没有条件，直接通过
        if (!option.condition) return { available: true };

        // 1. 资金检查
        if (option.condition.cash !== undefined) {
            // 注意：这里我们允许负债逻辑的判断交由配置决定
            // 如果配置是正数（如3000），表示需要持有这么多现金
            // 如果配置是负数（如-5000），表示现金不能低于这个负值
            if (this.state.cash < option.condition.cash) {
                // 智能显示锁定原因
                const reason = option.condition.cash >= 0
                    ? `资金不足 (需 ¥${option.condition.cash})`
                    : `负债超限 (最多允许欠 ¥${Math.abs(option.condition.cash)})`;
                return {
                    available: false,
                    reason: reason
                };
            }
        }

        // 2. 人脉检查
        if (option.condition.social !== undefined) {
            const currentSocial = this.state.score.social || 0;
            if (currentSocial < option.condition.social) {
                return {
                    available: false,
                    reason: `人脉不足 (需 ${option.condition.social} 点)`
                };
            }
        }

        return { available: true };
    }

    // 检查随机事件条件
    checkEventCondition(event) {
        if (!event.condition) return true;

        // 检查标记 (Flag)
        if (event.condition.flag) {
            if (!this.state.flags[event.condition.flag]) return false;
        }

        // 检查资产
        if (event.condition.minAssets !== undefined) {
            if (this.state.assets < event.condition.minAssets) return false;
        }

        // 检查能力值
        if (event.condition.minAbility !== undefined) {
            if ((this.state.score.ability || 0) < event.condition.minAbility) return false;
        }
        if (event.condition.maxAbility !== undefined) {
            if ((this.state.score.ability || 0) > event.condition.maxAbility) return false;
        }

        // 检查现金门槛（防止扣钱事件在穷时触发）
        if (event.condition.minCash !== undefined) {
            if (this.state.cash < event.condition.minCash) return false;
        }

        return true;
    }

    // 应用选项效果
    applyChoice(optionIndex) {
        const scenario = this.getCurrentScenario();
        const option = scenario.options[optionIndex];
        const effect = option.effect;

        // 应用资金变化
        if (effect.cash !== undefined) {
            this.state.cash += effect.cash;
        }

        // 应用资产变化
        if (effect.assets !== undefined) {
            this.state.assets += effect.assets;
        }

        // 应用评分变化
        if (effect.wisdom !== undefined) this.state.score.wisdom += effect.wisdom;
        if (effect.risk !== undefined) this.state.score.risk += effect.risk;
        if (effect.happiness !== undefined) this.state.score.happiness += effect.happiness;
        if (effect.social !== undefined) this.state.score.social += effect.social;
        if (effect.ability !== undefined) this.state.score.ability += effect.ability; // 处理能力值

        // 处理特殊标记 (Flag)
        if (effect.flag) {
            this.state.flags[effect.flag] = true;
        }


        // 记录历史
        this.state.history.push({
            round: this.state.currentRound,
            stage: this.getStageIndex(),
            scenario: scenario.title,
            choice: option.text,
            tip: option.tip
        });

        return {
            option,
            cashChange: effect.cash || 0,
            assetsChange: effect.assets || 0
        };
    }

    // ===== 兜底选项：当所有选项都被锁定时的紧急措施 =====
    applyFallbackChoice() {
        const stageIdx = this.getStageIndex();
        const scenario = this.getCurrentScenario();

        // 根据阶段给予不同金额的紧急资金
        const emergencyCash = [500, 2000, 10000, 30000, 50000][stageIdx] || 1000;

        this.state.cash += emergencyCash;
        this.state.score.wisdom += 1; // 逆境也是一种成长
        if (this.state.score.ability !== undefined) {
            this.state.score.ability += 1;
        }

        // 记录历史
        this.state.history.push({
            round: this.state.currentRound,
            stage: stageIdx,
            scenario: scenario.title,
            choice: '💪 咬牙坚持（兜底）',
            tip: '💡 人生总有低谷期，咬牙坚持就能看到转机。逆境也是成长的养分。'
        });

        return {
            cashChange: emergencyCash,
            assetsChange: 0,
            tip: '💡 人生总有低谷期，咬牙坚持就能看到转机。逆境也是成长的养分。'
        };
    }

    // 触发随机事件（机制升级：每两回合保底触发一次，平时50%概率）
    tryRandomEvent() {
        // 计算距离上次触发的回合数
        const lastEventRound = this.state.randomEvents.length > 0
            ? this.state.randomEvents[this.state.randomEvents.length - 1].triggeredRound
            : -1;
        const roundsSinceLast = this.state.currentRound - lastEventRound;

        // 概率判断：如果距离上次超过2回合（即每2次必定有1次），强制触发。否则 50% 概率。
        const shouldTrigger = (roundsSinceLast >= 2) || (Math.random() < 0.5);

        if (!shouldTrigger) return null;

        const validEvents = RANDOM_EVENTS.filter(e => this.checkEventCondition(e));
        if (validEvents.length === 0) return null;

        const event = validEvents[Math.floor(Math.random() * validEvents.length)];
        const result = { ...event, actualEffect: {}, triggeredRound: this.state.currentRound };

        // 应用随机事件效果
        if (event.effect.cash) {
            this.state.cash += event.effect.cash;
            result.actualEffect.cash = event.effect.cash;
        }

        if (event.effect.assetsPercent) {
            const change = Math.round(this.state.assets * event.effect.assetsPercent / 100);
            this.state.assets += change;
            result.actualEffect.assets = change;
        }

        if (event.effect.wisdom) {
            this.state.score.wisdom += event.effect.wisdom;
        }

        if (event.effect.happiness) {
            this.state.score.happiness += event.effect.happiness;
        }

        if (event.effect.ability) {
            this.state.score.ability = (this.state.score.ability || 0) + event.effect.ability;
        }

        // 处理人脉效果
        if (event.effect.social) {
            this.state.score.social = (this.state.score.social || 0) + event.effect.social;
        }

        // 处理赌博型事件
        if (event.gamble) {
            const won = Math.random() < event.gamble.chance;
            if (won) {
                this.state.cash += event.gamble.win;
                result.gambleResult = 'win';
                result.gambleAmount = event.gamble.win;
            } else {
                result.gambleResult = 'lose';
                result.gambleAmount = event.gamble.lose;
            }
        }

        // 确保资产不为负（允许现金负债）
        // if (this.state.cash < 0) this.state.cash = 0;
        if (this.state.assets < 0) this.state.assets = 0;

        this.state.randomEvents.push(result);
        return result;
    }

    // 进入下一回合
    nextRound() {
        this.state.currentRound++;
        if (this.state.currentRound >= this.state.totalRounds) {
            this.state.isFinished = true;
        }
        // 随着阶段推进，资产自然增长（模拟被动收入）
        if (this.state.assets > 0 && this.getStageIndex() >= 2) {
            const growth = Math.round(this.state.assets * 0.05);
            this.state.assets += growth;
        }
    }

    // 获取净资产
    getNetWorth() {
        return this.state.cash + this.state.assets;
    }

    // 计算最终得分（满分100）
    calculateFinalScore() {
        const netWorth = this.getNetWorth();
        const score = this.state.score;

        // 净资产得分（40分）- 基于最终净资产
        let wealthScore;
        if (netWorth >= 1000000) wealthScore = 40;
        else if (netWorth >= 500000) wealthScore = 35;
        else if (netWorth >= 200000) wealthScore = 30;
        else if (netWorth >= 100000) wealthScore = 25;
        else if (netWorth >= 50000) wealthScore = 20;
        else if (netWorth >= 10000) wealthScore = 15;
        else if (netWorth >= 5000) wealthScore = 10;
        else wealthScore = 5;

        // 财商智慧得分（30分）
        const maxWisdom = 45;  // 每回合最多3分 × 15回合
        let wisdomScore = Math.round((Math.min(score.wisdom, maxWisdom) / maxWisdom) * 30);

        // 风险管理得分（15分）
        const maxRisk = 25;  // 初始10 + 最多15加分
        let riskScore = Math.round((Math.max(0, Math.min(score.risk, maxRisk)) / maxRisk) * 15);

        // 生活幸福得分（15分）
        const maxHappiness = 35; // 初始5 + 最多30加分
        let happinessScore = Math.round((Math.min(score.happiness, maxHappiness) / maxHappiness) * 15);

        const totalScore = wealthScore + wisdomScore + riskScore + happinessScore;

        return {
            total: Math.min(totalScore, 100),
            wealth: wealthScore,
            wisdom: wisdomScore,
            risk: riskScore,
            happiness: happinessScore,
            netWorth: netWorth,
            title: this.getTitle(totalScore)
        };
    }

    // 根据分数获取称号
    getTitle(score) {
        for (const title of TITLES) {
            if (score >= title.minScore) {
                return title;
            }
        }
        return TITLES[TITLES.length - 1];
    }

    // 获取一条随机的结算小贴士
    getRandomTip() {
        return FINAL_TIPS[Math.floor(Math.random() * FINAL_TIPS.length)];
    }

    // 保存最高分到 LocalStorage
    saveHighScore(score) {
        const highScores = JSON.parse(localStorage.getItem('dreamEntrepreneur_highScores') || '[]');
        highScores.push({
            score: score.total,
            netWorth: score.netWorth,
            title: score.title.name,
            date: new Date().toLocaleDateString('zh-CN')
        });
        highScores.sort((a, b) => b.score - a.score);
        // 只保留前5个最高分
        localStorage.setItem('dreamEntrepreneur_highScores', JSON.stringify(highScores.slice(0, 5)));
    }

    // 读取最高分
    getHighScores() {
        return JSON.parse(localStorage.getItem('dreamEntrepreneur_highScores') || '[]');
    }
}

window.GameEngine = GameEngine;
