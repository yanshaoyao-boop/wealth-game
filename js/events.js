/**
 * 事件池数据 - 按格子类型分类
 * 独立模块：js/events.js
 */

// ============================================================
// 机遇格事件 (Opportunity) - 正向收益事件
// ============================================================
const OPPORTUNITY_EVENTS = [
    {
        id: 'opp_1',
        emoji: '🎁',
        title: '意外之财',
        description: '你中了一个小奖！获得 ¥500 奖金。',
        effect: { cash: 500 }
    },
    {
        id: 'opp_2',
        emoji: '📈',
        title: '投资回报',
        description: '你之前的投资涨了15%！',
        effect: { assetsPercent: 15 },
        condition: { minAssets: 1000 }
    },
    {
        id: 'opp_3',
        emoji: '🌟',
        title: '贵人相助',
        description: '一位前辈介绍了一个好机会，你的生意迎来转机！',
        effect: { cash: 2000, wisdom: 1 },
        condition: { flag: 'has_business' }
    },
    {
        id: 'opp_4',
        emoji: '🏆',
        title: '商业大奖',
        description: '你的店铺获得了「最佳新锐品牌」奖！品牌知名度大增。',
        effect: { cash: 3000, happiness: 1 },
        condition: { flag: 'has_business' }
    },
    {
        id: 'opp_5',
        emoji: '💡',
        title: '灵感一现',
        description: '你想到了一个绝妙的商业点子，吸引了一批新客户！',
        effect: { cash: 1500, wisdom: 1 }
    },
    {
        id: 'opp_6',
        emoji: '🚀',
        title: '技能变现',
        description: '你利用业余时间接了个大单，这得益于你出色的个人能力！',
        effect: { cash: 5000, happiness: 2 },
        condition: { minAbility: 10 }
    },
    {
        id: 'opp_7',
        emoji: '💰',
        title: '年终奖金',
        description: '公司发了年终奖，你拿到了一笔可观的收入！',
        effect: { cash: 3000, happiness: 1 }
    },
    {
        id: 'opp_8',
        emoji: '🤝',
        title: '人脉变现',
        description: '通过朋友介绍，你获得了一个高薪兼职机会。',
        effect: { cash: 2000, wisdom: 1 },
        condition: { minSocial: 10 }
    }
];

// ============================================================
// 风险格事件 (Risk) - 负面事件
// ============================================================
const RISK_EVENTS = [
    {
        id: 'risk_1',
        emoji: '🏥',
        title: '意外支出',
        description: '突然生病了，医药费花了 ¥800。这就是为什么要有应急基金！',
        effect: { cash: -800 }
    },
    {
        id: 'risk_2',
        emoji: '📉',
        title: '市场波动',
        description: '股市大跌，你的投资缩水了10%。',
        effect: { assetsPercent: -10 },
        condition: { minAssets: 1000 }
    },
    {
        id: 'risk_3',
        emoji: '🔧',
        title: '设备故障',
        description: '店里的设备坏了，维修费 ¥1500。',
        effect: { cash: -1500 },
        condition: { flag: 'has_business' }
    },
    {
        id: 'risk_4',
        emoji: '🌧️',
        title: '淡季来临',
        description: '行业进入淡季，这个月收入减少了。',
        effect: { cash: -1000 },
        condition: { flag: 'has_business' }
    },
    {
        id: 'risk_5',
        emoji: '💸',
        title: '通货膨胀',
        description: '物价上涨，你的购买力下降了。现金贬值 ¥500。',
        effect: { cash: -500 }
    },
    {
        id: 'risk_6',
        emoji: '🚫',
        title: '工作失误',
        description: '由于能力不足，搞砸了一个项目，被扣除奖金。',
        effect: { cash: -1000, happiness: -1 },
        condition: { maxAbility: 5 }
    },
    {
        id: 'risk_7',
        emoji: '⚡',
        title: '突发罚款',
        description: '因为违反了某项规定，被罚款 ¥500。',
        effect: { cash: -500 }
    },
    {
        id: 'risk_8',
        emoji: '📱',
        title: '手机丢失',
        description: '你的手机丢了，需要花 ¥2000 买新的。',
        effect: { cash: -2000, happiness: -1 }
    }
];

// ============================================================
// 成长格事件 (Growth) - 能力/智慧提升事件
// ============================================================
const GROWTH_EVENTS = [
    {
        id: 'growth_1',
        emoji: '📚',
        title: '学习机会',
        description: '有一个顶级的理财课程，学费 ¥2000。投资自己永远值得！',
        effect: { cash: -2000, wisdom: 2, ability: 3 },
        condition: { minCash: 2000 },
        isChoice: true,
        canDecline: true
    },
    {
        id: 'growth_2',
        emoji: '🎓',
        title: '职业培训',
        description: '公司提供免费职业培训，你的能力提升了！',
        effect: { ability: 2, wisdom: 1 }
    },
    {
        id: 'growth_3',
        emoji: '📖',
        title: '读书会',
        description: '参加了一个读书会，学到了很多理财知识。',
        effect: { wisdom: 2, happiness: 1 }
    },
    {
        id: 'growth_4',
        emoji: '💪',
        title: '健身计划',
        description: '开始坚持健身，身体是革命的本钱！',
        effect: { cash: -500, happiness: 2 },
        condition: { minCash: 500 },
        isChoice: true,
        canDecline: true
    },
    {
        id: 'growth_5',
        emoji: '🌐',
        title: '行业峰会',
        description: '参加了一场行业峰会，开阔了眼界，结识了新朋友。',
        effect: { cash: -1000, wisdom: 2, social: 5 },
        condition: { minCash: 1000 },
        isChoice: true,
        canDecline: true
    },
    {
        id: 'growth_6',
        emoji: '🏆',
        title: '技能认证',
        description: '通过了一项专业认证考试，能力大幅提升！',
        effect: { cash: -1500, ability: 5 },
        condition: { minCash: 1500 },
        isChoice: true,
        canDecline: true
    }
];

// ============================================================
// 生活格事件 (Life) - 幸福/消费事件
// ============================================================
const LIFE_EVENTS = [
    {
        id: 'life_1',
        emoji: '🎉',
        title: '朋友聚会',
        description: '老朋友组织了一次聚会，花 ¥500 聚一聚吧！',
        effect: { cash: -500, happiness: 3, social: 3 },
        condition: { minCash: 500 },
        isChoice: true,
        canDecline: true
    },
    {
        id: 'life_2',
        emoji: '✈️',
        title: '说走就走的旅行',
        description: '来一场短途旅行放松一下，花费 ¥2000。',
        effect: { cash: -2000, happiness: 5 },
        condition: { minCash: 2000 },
        isChoice: true,
        canDecline: true
    },
    {
        id: 'life_3',
        emoji: '🎂',
        title: '生日派对',
        description: '今天是你的生日！朋友们为你准备了惊喜派对。',
        effect: { happiness: 3, social: 2 }
    },
    {
        id: 'life_4',
        emoji: '🎬',
        title: '电影之夜',
        description: '周末去看了一场期待已久的电影，花了 ¥100。',
        effect: { cash: -100, happiness: 2 }
    },
    {
        id: 'life_5',
        emoji: '🍜',
        title: '美食探索',
        description: '发现了一家超棒的餐厅，请家人吃了一顿大餐。',
        effect: { cash: -300, happiness: 2 }
    },
    {
        id: 'life_6',
        emoji: '🎮',
        title: '游戏时间',
        description: '买了心仪已久的游戏，放松一下！',
        effect: { cash: -400, happiness: 2 },
        condition: { minCash: 400 },
        isChoice: true,
        canDecline: true
    }
];

// ============================================================
// 资产格事件 (Asset) - 资产相关事件
// ============================================================
const ASSET_EVENTS = [
    {
        id: 'asset_1',
        emoji: '🎲',
        title: '投资机会',
        description: '朋友推荐了一个投资项目：投 ¥1000，50%机会赚 ¥3000，50%机会亏光。',
        effect: { cash: -1000 },
        gamble: { win: 3000, lose: -1000, chance: 0.5 },
        condition: { minCash: 1000 },
        isChoice: true,
        canDecline: true
    },
    {
        id: 'asset_2',
        emoji: '🏠',
        title: '房产机会',
        description: '有一套性价比很高的二手房，首付只需 ¥30000。',
        effect: { cash: -30000, assets: 50000 },
        condition: { minCash: 30000 },
        isChoice: true,
        canDecline: true
    },
    {
        id: 'asset_3',
        emoji: '📊',
        title: '基金定投',
        description: '银行推荐了一个稳健的基金定投计划，每月投入 ¥1000。',
        effect: { cash: -1000, assets: 1200 },
        condition: { minCash: 1000 },
        isChoice: true,
        canDecline: true
    },
    {
        id: 'asset_4',
        emoji: '💎',
        title: '收藏品升值',
        description: '你之前收藏的物品升值了！',
        effect: { assetsPercent: 20 },
        condition: { minAssets: 5000 }
    }
];

// ============================================================
// 综合事件池 - 按格子类型索引
// ============================================================
const EVENT_POOLS = {
    opportunity: OPPORTUNITY_EVENTS,
    risk: RISK_EVENTS,
    growth: GROWTH_EVENTS,
    life: LIFE_EVENTS,
    asset: ASSET_EVENTS
};

// 兼容旧版本：保留 RANDOM_EVENTS（合并所有事件）
const RANDOM_EVENTS = [
    ...OPPORTUNITY_EVENTS,
    ...RISK_EVENTS,
    ...GROWTH_EVENTS.filter(e => !e.isChoice),
    ...LIFE_EVENTS.filter(e => !e.isChoice),
    ...ASSET_EVENTS.filter(e => !e.isChoice)
];

// 导出供其他模块使用
window.EVENT_POOLS = EVENT_POOLS;
window.RANDOM_EVENTS = RANDOM_EVENTS;
window.OPPORTUNITY_EVENTS = OPPORTUNITY_EVENTS;
window.RISK_EVENTS = RISK_EVENTS;
window.GROWTH_EVENTS = GROWTH_EVENTS;
window.LIFE_EVENTS = LIFE_EVENTS;
window.ASSET_EVENTS = ASSET_EVENTS;
