/**
 * 梦想创业家 — 游戏数据文件
 * 包含所有场景、选项、随机事件的数据定义
 */

// ============================================================
// 人生阶段定义
// ============================================================
const STAGES = [
  {
    name: '学生时代',
    emoji: '🎒',
    ageRange: '13-15岁',
    description: '管理好你的零花钱，迈出理财第一步！',
    color: '#6C5CE7',
    bgGradient: 'linear-gradient(135deg, #6C5CE7 0%, #A29BFE 100%)'
  },
  {
    name: '兼职时代',
    emoji: '💼',
    ageRange: '16-18岁',
    description: '开始赚取自己的收入，学会预算规划。',
    color: '#0984E3',
    bgGradient: 'linear-gradient(135deg, #0984E3 0%, #74B9FF 100%)'
  },
  {
    name: '创业初期',
    emoji: '🚀',
    ageRange: '19-22岁',
    description: '勇敢迈出创业第一步，学会计算成本和利润。',
    color: '#00B894',
    bgGradient: 'linear-gradient(135deg, #00B894 0%, #55EFC4 100%)'
  },
  {
    name: '成长扩张',
    emoji: '📈',
    ageRange: '23-28岁',
    description: '将生意做大，学习投资和复利的力量。',
    color: '#FDCB6E',
    bgGradient: 'linear-gradient(135deg, #F39C12 0%, #FDCB6E 100%)'
  },
  {
    name: '商业大亨',
    emoji: '👑',
    ageRange: '29-35岁',
    description: '建立你的商业帝国，实现财务自由！',
    color: '#E17055',
    bgGradient: 'linear-gradient(135deg, #E17055 0%, #FAB1A0 100%)'
  }
];

// ============================================================
// 股市股票池定义
// ============================================================
const STOCK_POOL = [
  {
    id: 'tech',
    name: '科技股',
    basePrice: 10000,
    currentPrice: 10000,
    volatility: 0.15,
    icon: '💻',
    trend: 'neutral',
    description: '高成长性，波动较大'
  },
  {
    id: 'realestate',
    name: '地产股',
    basePrice: 8000,
    currentPrice: 8000,
    volatility: 0.08,
    icon: '🏠',
    trend: 'neutral',
    description: '稳健型，波动较小'
  },
  {
    id: 'energy',
    name: '能源股',
    basePrice: 15000,
    currentPrice: 15000,
    volatility: 0.20,
    icon: '⚡',
    trend: 'neutral',
    description: '高风险高收益'
  },
  {
    id: 'consumer',
    name: '消费股',
    basePrice: 6000,
    currentPrice: 6000,
    volatility: 0.10,
    icon: '🛒',
    trend: 'neutral',
    description: '中等风险'
  }
];

// ============================================================
// 场景数据：5个阶段 × 5个场景 = 25个场景（扩充版）
// ============================================================
const SCENARIOS = [
  // ===== 阶段0：学生时代 =====
  [
    {
      title: '零花钱的选择',
      story: '你收到了这个月的零花钱 ¥200。同学们都在讨论新出的限定版手机壳，看起来很酷。你会怎么处理这笔钱？',
      options: [
        {
          text: '💰 全部存进储蓄罐',
          description: '忍住诱惑，把钱存起来',
          effect: { cash: 200, wisdom: 3, risk: 1, happiness: 0 },
          tip: `💡 储蓄是财富积累的第一步。巴菲特在11岁时就开始投资了！`
        },
        {
          text: '📚 买书自我投资',
          description: '花 ¥50 买书学习理财知识',
          effect: { cash: -50, wisdom: 2, risk: 1, happiness: 1, ability: 1 },
          tip: `💡 知识就是力量！这¥50可能让你未来避开¥50000的坑。`
        },
        {
          text: '🎉 请同学们吃零食',
          description: '花 ¥200 请客，收获友谊',
          effect: { cash: -200, wisdom: 0, risk: -1, happiness: 3, social: 10 },
          tip: `💡 社交很重要，但如果每次都把钱花光，未来就没有投资的本钱了。不过人脉也是一种隐形资产哦！`
        }
      ]
    },
    {
      title: '校园摆摊计划',
      story: '学校要办跳蚤市场！你可以摆摊卖东西赚钱。但需要先投入一些成本来准备货品。你会怎么做？',
      options: [
        {
          text: '🧁 卖自制饼干',
          description: '投入 ¥50 买材料，预期收入 ¥150',
          effect: { cash: 100, wisdom: 3, risk: 1, happiness: 1, social: 5 },
          condition: { cash: 50 },
          tip: `💡 用小成本换大回报，这就是「投资回报率」的概念！投入¥50赚¥100，回报率200%！`
        },
        {
          text: '📚 卖旧书旧玩具',
          description: '不需要成本，预期收入 ¥60',
          effect: { cash: 60, wisdom: 1, risk: 2, happiness: 1 },
          tip: `💡 零成本也能做生意！不用的东西变现，就是「盘活闲置资产」。`
        },
        {
          text: '😴 不参加',
          description: '留在家里休息',
          effect: { cash: 0, wisdom: 0, risk: 0, happiness: 1 },
          tip: `💡 每一个赚钱的机会都是学习的机会。不行动就不会有收获。`
        }
      ]
    },
    {
      title: '压岁钱大作战',
      story: '过年了！你收到了 ¥2000 压岁钱 🧧。爸妈说这次让你自己决定怎么用。这可是一笔大额资金！',
      options: [
        {
          text: '🏦 存银行定期',
          description: '存一年定期，利率1.5%，到期拿 ¥2030',
          effect: { cash: 2030, wisdom: 3, risk: 2, happiness: 0 },
          tip: `💡 银行存款是最安全的理财方式。¥2000存一年多赚¥30，这就是「利息」的力量！`
        },
        {
          text: '📱 买平板电脑',
          description: '花 ¥1800 买平板，留 ¥200',
          effect: { cash: 200, wisdom: 0, risk: -1, happiness: 3 },
          tip: `💡 消费品买到手就在贬值。一年后这个平板可能只值¥1000了。`
        },
        {
          text: '📊 一半存银行一半买基金',
          description: '¥1000存银行，¥1000买指数基金',
          effect: { cash: 1000, wisdom: 2, risk: 1, happiness: 1, assets: 1000 },
          tip: `💡 这叫「分散投资」！不把鸡蛋放在同一个篮子里，既安全又有增长潜力。`
        }
      ]
    },
    {
      title: '社团活动',
      story: '学校有一个创业社团正在招新，你很感兴趣，但社费要交 ¥100。你也想去参加篮球社。',
      options: [
        {
          text: '💼 加入创业社团',
          description: '交 ¥100 社费，结识志同道合的朋友',
          effect: { cash: -100, wisdom: 2, social: 5, ability: 2 },
          condition: { cash: 100 },
          tip: `💡 优质的社群是获取信息和人脉的最佳场所。这¥100可能是你回报率最高的投资。`
        },
        {
          text: '🏀 加入篮球社',
          description: '交 ¥50 社费，锻炼身体',
          effect: { cash: -50, happiness: 3, social: 2 },
          condition: { cash: 50 },
          tip: `💡 身体是革命的本钱。但在创业初期，我们需要把更多资源投入到能产生复利的地方。`
        },
        {
          text: '🏠 都不参加',
          description: '省下钱来自己学习',
          effect: { cash: 0, wisdom: 1, ability: 1 },
          tip: `💡 独处是提升自我的好时机。但无论如何，不要停止学习。`
        }
      ]
    },
    {
      title: '学霸的秘密',
      story: '期末考试快到了，你发现班上的学霸在卖自己的笔记，每份 ¥30。听说他的笔记非常详细，能帮你提高成绩。',
      options: [
        {
          text: '📖 买学霸笔记',
          description: '花 ¥30 买笔记，提高学习效率',
          effect: { cash: -30, wisdom: 2, ability: 2 },
          tip: `💡 知识付费的本质是节省时间。用¥30换取别人一学期的学习成果，性价比很高！`
        },
        {
          text: '📝 自己整理笔记',
          description: '花时间自己整理，更深刻',
          effect: { cash: 0, wisdom: 3, ability: 1 },
          tip: `💡 自己动手整理知识，理解会更深刻。但时间成本也是成本。`
        },
        {
          text: '🤝 和学霸做朋友',
          description: '请学霸喝奶茶，换取免费指导',
          effect: { cash: -20, wisdom: 1, ability: 1, social: 5 },
          tip: `💡 人脉有时候比金钱更有价值。一杯奶茶换来一个学霸朋友，很划算！`
        }
      ]
    }
  ],

  // ===== 阶段1：兼职时代 =====
  [
    {
      title: '第一份兼职',
      story: '暑假到了，你有机会找一份兼职工作。有三个选择摆在你面前，每个都有不同的收入和成长空间。',
      options: [
        {
          text: '☕ 咖啡店店员',
          description: '月入 ¥2000，稳定但学不到太多',
          effect: { cash: 2000, wisdom: 1, risk: 1, happiness: 1 },
          tip: `💡 稳定收入是好事，但也要思考：这份工作能不能让你变得更值钱？`
        },
        {
          text: '🎨 做自媒体',
          description: '前期可能没收入，但成功了月入 ¥5000+',
          effect: { cash: 500, wisdom: 3, risk: 0, happiness: 2, assets: 300 },
          condition: { cash: 200 },
          tip: `💡 自媒体是一种「资产」——你创作的内容会持续带来收入，这就是「被动收入」的雏形。`
        },
        {
          text: '📖 参加编程培训',
          description: '花 ¥3000 学编程 (支持助学贷款)',
          effect: { cash: -3000, wisdom: 3, risk: 1, happiness: 0, ability: 5 },
          condition: { cash: -5000 },
          tip: `💡 投资自己是回报率最高的投资！学到的技能会让未来的收入翻倍。`
        }
      ]
    },
    {
      title: '理财第一课',
      story: '你存了 ¥5000。银行理财经理推荐了几种理财产品。你以前从没接触过投资，有点紧张又有点兴奋。',
      options: [
        {
          text: '🏦 全部买定期存款',
          description: '年利率1.5%，完全无风险',
          effect: { cash: -5000, wisdom: 1, risk: 2, happiness: 0, assets: 5075 },
          condition: { cash: 100 },
          tip: `💡 定期存款是最安全的选择。但通货膨胀率如果超过1.5%，你的钱实际上在「缩水」。`
        },
        {
          text: '📈 买指数基金',
          description: '预期年收益8%，但可能波动',
          effect: { cash: -5000, wisdom: 2, risk: 0, happiness: 1, assets: 5400 },
          condition: { cash: 500 },
          tip: `💡 指数基金分散了风险，是「躺平式投资」的好选择。长期持有，时间是你最好的朋友。`
        },
        {
          text: '⚡ 买热门股票',
          description: '可能大赚也可能大亏',
          effect: { cash: -5000, wisdom: 1, risk: -2, happiness: 2, assets: 3000 },
          condition: { cash: 500 },
          tip: `💡 高收益伴随着高风险。没有足够的知识就冲进股市，大概率会「交学费」。`
        }
      ]
    },
    {
      title: '意外的选择',
      story: '你的手机坏了📱！没有手机生活很不方便。但你刚给自己定了攒钱目标，手里的钱只够买新手机或者继续存钱。',
      options: [
        {
          text: '📱 买最新旗舰机',
          description: '花 ¥5000，体验拉满',
          effect: { cash: -5000, wisdom: 0, risk: -1, happiness: 3 },
          condition: { cash: 5000 },
          tip: `💡 区分「想要」和「需要」是理财的关键。最新款手机是「想要」，一部能用的手机是「需要」。`
        },
        {
          text: '📱 买性价比手机',
          description: '花 ¥1500，够用就行',
          effect: { cash: -1500, wisdom: 3, risk: 1, happiness: 2 },
          condition: { cash: 1500 },
          tip: `💡 聪明消费不是不花钱，而是把钱花在刀刃上。省下的¥3500可以继续钱生钱。`
        },
        {
          text: '🔧 修旧手机',
          description: '花 ¥300 修一修，再用半年',
          effect: { cash: -300, wisdom: 2, risk: 1, happiness: 1 },
          tip: `💡 延迟满足是富人的习惯。能修就不买新的，把钱留给更重要的目标。`
        }
      ]
    },
    {
      title: '职业选择',
      story: '有一家初创公司邀请你去实习，没有工资但能学到核心技术。另一家大厂给日薪 ¥200，但只能做螺丝钉。',
      options: [
        {
          text: '🚀 去初创公司实习',
          description: '0工资，高成长，接触核心业务',
          effect: { cash: 0, wisdom: 3, ability: 5, social: 2 },
          condition: { cash: 500 },
          tip: `💡 年轻时选择成长比选择薪水更重要。学到的本事是别人拿不走的。`
        },
        {
          text: '🏭 去大厂打工',
          description: '日薪 ¥200，履历好看但工作重复',
          effect: { cash: 6000, wisdom: 1, ability: 1, happiness: -1 },
          tip: `💡 大厂光环能给履历加分，但也要警惕成为大机器中的螺丝钉，丧失独立思考能力。`
        },
        {
          text: '📚 拒绝实习，专心考证',
          description: '花 ¥1000 考取金融分析师证书',
          effect: { cash: -1000, wisdom: 4, ability: 3 },
          condition: { cash: 1000 },
          tip: `💡 证书是能力的证明，也是敲门砖。在某些行业，它是必不可少的入场券。`
        }
      ]
    },
    {
      title: '副业探索',
      story: '你的主业收入稳定，但感觉不够用。朋友推荐了几个副业方向，你有些心动。',
      options: [
        {
          text: '💻 接外包项目',
          description: '利用专业技能接单，月入 ¥3000',
          effect: { cash: 3000, wisdom: 2, ability: 2 },
          condition: { ability: 3 },
          tip: `💡 技能变现是最靠谱的副业。你的专业能力越强，副业收入越高。`
        },
        {
          text: '🛒 做电商代理',
          description: '投入 ¥2000 做微商代理',
          effect: { cash: -2000, wisdom: 1, social: 3, assets: 1000 },
          condition: { cash: 2000 },
          tip: `💡 代理模式门槛低，但竞争激烈。选择好产品和团队是关键。`
        },
        {
          text: '📚 开网课分享',
          description: '把你的学习经验做成课程',
          effect: { cash: 500, wisdom: 3, ability: 1, social: 2 },
          tip: `💡 知识付费时代，每个人都有可以分享的经验。先从免费分享开始积累粉丝。`
        }
      ]
    }
  ],

  // ===== 阶段2：创业初期 =====
  [
    {
      title: '创业第一步',
      story: '大学毕业了！你攒了一笔启动资金，梦想开一家自己的店。但创业有风险，你需要做出选择。',
      options: [
        {
          text: '🧋 开奶茶店',
          description: '投入 ¥50000，市场成熟，竞争激烈',
          effect: { cash: -50000, wisdom: 2, risk: 0, happiness: 2, assets: 60000, flag: 'has_business' },
          condition: { cash: 50000 },
          tip: `💡 选择成熟市场意味着有稳定需求，但也需要差异化竞争。你的奶茶有什么特色？`
        },
        {
          text: '💻 做线上电商',
          description: '投入 ¥10000，成本低但需要学习',
          effect: { cash: -10000, wisdom: 3, risk: 1, happiness: 1, assets: 25000, flag: 'has_business' },
          condition: { cash: 10000 },
          tip: `💡 轻资产创业是现代企业家的聪明选择。低成本试错，快速迭代！`
        },
        {
          text: '🏢 先去大公司工作',
          description: '月薪 ¥8000，先学经验再创业',
          effect: { cash: 96000, wisdom: 2, risk: 2, happiness: 1 },
          tip: `💡 在创业之前积累行业经验和人脉，成功率会大大提高。这叫「先就业后创业」。`
        }
      ]
    },
    {
      title: '贷款的诱惑',
      story: '你的店生意还不错，但想要扩张需要更多资金。银行愿意贷给你 ¥100000，年利率6%。',
      options: [
        {
          text: '💳 全额贷款扩张',
          description: '借 ¥100000 开第二家店',
          effect: { cash: 100000, wisdom: 1, risk: -2, happiness: 2, assets: 50000 },
          tip: `💡 杠杆是双刃剑。借钱扩张能加速成长，但如果生意不好，还贷压力会拖垮你。`
        },
        {
          text: '💰 小额贷款 + 自有资金',
          description: '借 ¥30000，自己出 ¥30000',
          effect: { cash: -30000, wisdom: 3, risk: 1, happiness: 1, assets: 45000 },
          condition: { cash: 30000 },
          tip: `💡 控制负债比例是稳健经营的关键。最好把负债控制在总资产的30%以内。`
        },
        {
          text: '🚫 不贷款',
          description: '用利润慢慢积累资金',
          effect: { cash: 0, wisdom: 2, risk: 2, happiness: 0, assets: 10000 },
          tip: `💡 不借贷最安全，但可能错过发展的黄金期。有时候「慢就是快」，有时候需要勇气。`
        }
      ]
    },
    {
      title: '竞争对手来了',
      story: '一家连锁品牌在你隔壁开了家新店！😱 价格比你低，装修比你好看。你的客流量明显下降了。',
      options: [
        {
          text: '⭐ 提升品质做差异化',
          description: '投入 ¥20000 升级产品和服务',
          effect: { cash: -20000, wisdom: 3, risk: 1, happiness: 1, assets: 30000 },
          condition: { cash: 15000 },
          tip: `💡 差异化竞争是小企业对抗大品牌的法宝。找到你的独特价值！`
        },
        {
          text: '📉 降价竞争',
          description: '降价30%吸引顾客回来',
          effect: { cash: -5000, wisdom: 0, risk: -1, happiness: 1, assets: -10000 },
          tip: `💡 打价格战是最糟糕的策略。利润越来越薄，最终两败俱伤。`
        },
        {
          text: '🌐 转型线上',
          description: '投入 ¥15000 开拓外卖和线上渠道',
          effect: { cash: -15000, wisdom: 2, risk: 0, happiness: 2, assets: 25000 },
          condition: { cash: 5000 },
          tip: `💡 线上+线下的全渠道模式是未来趋势。危机也是转型的机会！`
        }
      ]
    },
    {
      title: '招聘困境',
      story: '你的店生意越来越好，一个人忙不过来了。需要招人，但好员工不好找。',
      options: [
        {
          text: '👨‍💼 招全职员工',
          description: '月薪 ¥5000，稳定但成本高',
          effect: { cash: -5000, wisdom: 2, happiness: 1, ability: 1 },
          tip: `💡 好的员工是资产，不是成本。投资对的人，回报会远超薪资。`
        },
        {
          text: '👨‍🎓 招兼职学生',
          description: '时薪 ¥20，灵活但培训成本高',
          effect: { cash: -2000, wisdom: 1, social: 3 },
          tip: `💡 兼职能节省成本，但频繁换人会影响服务质量和客户体验。`
        },
        {
          text: '🤖 引入自动化设备',
          description: '投入 ¥30000 买智能设备',
          effect: { cash: -30000, wisdom: 3, ability: 2, assets: 20000 },
          condition: { cash: 30000 },
          tip: `💡 自动化是长期投资。前期成本高，但能提升效率和稳定性。`
        }
      ]
    },
    {
      title: '供应链危机',
      story: '你的主要供应商突然涨价20%，这会严重压缩你的利润空间。你需要做出应对。',
      options: [
        {
          text: '🤝 接受涨价，维持关系',
          description: '利润下降，但供应链稳定',
          effect: { cash: -5000, wisdom: 1, risk: 1 },
          tip: `💡 稳定的供应链比低价更重要。但也要持续寻找备选方案。`
        },
        {
          text: '🔍 寻找新供应商',
          description: '花时间比价和谈判',
          effect: { cash: -1000, wisdom: 2, ability: 2, social: 2 },
          tip: `💡 不要把鸡蛋放在一个篮子里。多供应商策略能降低风险。`
        },
        {
          text: '🏭 自建供应链',
          description: '投入 ¥50000 建立自己的生产线',
          effect: { cash: -50000, wisdom: 3, ability: 3, assets: 40000 },
          condition: { cash: 50000 },
          tip: `💡 垂直整合能掌控更多环节，但需要大量资金和管理能力。`
        }
      ]
    }
  ],

  // ===== 阶段3：成长扩张 =====
  [
    {
      title: '投资组合',
      story: '你的生意稳定了，手上有 ¥200000 闲钱。是时候学习投资了！理财顾问给你推荐了三种投资方案。',
      options: [
        {
          text: '🏠 买一套小公寓出租',
          description: '首付 ¥200000，月租收入 ¥1500',
          effect: { cash: -200000, wisdom: 2, risk: 1, happiness: 1, assets: 250000 },
          condition: { cash: 200000 },
          tip: `💡 房产是一种实物资产，能产生稳定的租金收入（被动收入）。但流动性差，不容易快速变现。`
        },
        {
          text: '📊 分散投资',
          description: '股票40% + 基金30% + 债券20% + 现金10%',
          effect: { cash: -180000, wisdom: 3, risk: 1, happiness: 1, assets: 220000 },
          condition: { cash: 180000 },
          tip: `💡 资产配置是投资的核心！分散投资就像坐稳四条腿的椅子，任何一条腿断了都不会摔倒。`
        },
        {
          text: '🚀 全部投入加密货币',
          description: '高风险高回报，可能翻倍也可能归零',
          effect: { cash: -200000, wisdom: 0, risk: -3, happiness: 2, assets: 80000 },
          condition: { cash: 100000 },
          tip: `💡 把全部资金投入单一高风险资产，就像在赌博。聪明的投资者只用「输得起」的钱冒险。`
        }
      ]
    },
    {
      title: '复利的魔法',
      story: '你的投资产生了收益 ¥50000。现在你要做一个关键决定：是把收益取出来享受，还是继续投入让钱生钱？',
      options: [
        {
          text: '🔄 全部再投资',
          description: '利滚利，让复利发挥威力',
          effect: { cash: 0, wisdom: 3, risk: 1, happiness: 0, assets: 75000 },
          tip: `💡 爱因斯坦说复利是世界第八大奇迹。¥10000按年化10%计算，20年后变成¥67275！`
        },
        {
          text: '✂️ 取一半，投一半',
          description: '¥25000 享受生活，¥25000 继续投资',
          effect: { cash: 25000, wisdom: 2, risk: 1, happiness: 2, assets: 35000 },
          tip: `💡 平衡是理财的艺术。享受当下和投资未来同样重要。`
        },
        {
          text: '🎉 全部取出来旅游',
          description: '奖励自己一次豪华旅行',
          effect: { cash: 50000, wisdom: 0, risk: -1, happiness: 3 },
          tip: `💡 偶尔奖励自己没问题，但如果总是消费掉投资收益，你的财富永远不会指数增长。`
        }
      ]
    },
    {
      title: '合伙人提议',
      story: '你的大学同学提议合伙开一家科技公司。他有技术，你有资金和商业经验。但合伙生意风险不小...',
      options: [
        {
          text: '🤝 合伙创业',
          description: '投入 ¥150000，占股50%',
          effect: { cash: -150000, wisdom: 2, risk: -1, happiness: 2, assets: 200000 },
          tip: `💡 合伙创业需要明确的股权分配和退出机制。好朋友要做好「亲兄弟明算账」。`
        },
        {
          text: '💸 天使投资',
          description: '投入 ¥50000，占股15%，不参与经营',
          effect: { cash: -50000, wisdom: 3, risk: 1, happiness: 1, assets: 80000 },
          tip: `💡 天使投资是用少量资金换取潜在的高回报。关键是选对项目和团队。`
        },
        {
          text: '❌ 婉言谢绝',
          description: '专注自己的事业',
          effect: { cash: 0, wisdom: 1, risk: 2, happiness: 1 },
          tip: `💡 专注也是一种策略。巴菲特说：「当别人贪婪时，我恐惧。」不是每个机会都要抓。`
        },
        {
          text: '🤝 接受老同学的天使投资',
          description: '当年被你请客的同学现在发达了，决定无息借你 ¥50000！',
          effect: { cash: 50000, wisdom: 5, risk: 0, happiness: 5, social: 5 },
          condition: { social: 15 },
          tip: `💡 这就是这游戏里的因果律！当年的 ¥200 请客费，现在变成了 ¥50000 的天使投资。善待他人就是善待未来的自己。`
        }
      ]
    },
    {
      title: '品牌升级',
      story: '你的品牌在本地有了一定知名度，现在有机会进行品牌升级，但需要不小的投入。',
      options: [
        {
          text: '🎨 全面品牌升级',
          description: '投入 ¥80000 重新设计Logo、包装、店面',
          effect: { cash: -80000, wisdom: 2, happiness: 2, assets: 100000 },
          condition: { cash: 80000 },
          tip: `💡 品牌是无形资产。好的品牌能让产品溢价，带来长期收益。`
        },
        {
          text: '📱 数字化营销',
          description: '投入 ¥30000 做社交媒体推广',
          effect: { cash: -30000, wisdom: 2, social: 5, assets: 40000 },
          condition: { cash: 30000 },
          tip: `💡 数字化营销性价比高，能精准触达目标客户。`
        },
        {
          text: '⏳ 维持现状',
          description: '专注产品，让口碑自然传播',
          effect: { cash: 0, wisdom: 1, ability: 1 },
          tip: `💡 产品是最好的营销。如果产品足够好，客户会帮你传播。`
        }
      ]
    },
    {
      title: '人才争夺战',
      story: '一家大公司开出双倍薪资想挖走你的核心员工。他是你培养起来的骨干，走了会很麻烦。',
      options: [
        {
          text: '💰 匹配薪资留下他',
          description: '涨薪到与大厂持平',
          effect: { cash: -10000, wisdom: 2, happiness: 1, social: 3 },
          tip: `💡 核心员工是公司最宝贵的资产。但也要思考：他为什么想走？`
        },
        {
          text: '📈 给股权激励',
          description: '给他5%的公司股权',
          effect: { cash: 0, wisdom: 3, happiness: 2, social: 5 },
          tip: `💡 股权激励能让员工变成合伙人，利益绑定比薪资绑定更牢固。`
        },
        {
          text: '👋 祝福他离开',
          description: '好聚好散，保持联系',
          effect: { cash: 0, wisdom: 1, social: 5 },
          tip: `💡 有时候放手也是一种智慧。他可能成为你未来的人脉资源。`
        }
      ]
    }
  ],

  // ===== 阶段4：商业大亨 =====
  [
    {
      title: '多元化经营',
      story: '你的事业版图越来越大。现在有机会进入新领域。多元化能分散风险，但也可能分散精力。',
      options: [
        {
          text: '🏪 连锁化扩张',
          description: '把现有品牌开到10个城市',
          effect: { cash: -300000, wisdom: 2, risk: 0, happiness: 2, assets: 500000 },
          tip: `💡 做深一个赛道比什么都做要有效。麦当劳只卖汉堡，却成为全球最大的餐饮品牌。`
        },
        {
          text: '🌟 跨界投资',
          description: '同时投资餐饮、科技、教育三个领域',
          effect: { cash: -300000, wisdom: 2, risk: 1, happiness: 1, assets: 450000 },
          tip: `💡 多元化投资能分散风险。成功的企业家会用主业赚钱，用副业分散风险。`
        },
        {
          text: '🏖️ 半退休',
          description: '雇职业经理人管理，自己享受生活',
          effect: { cash: -100000, wisdom: 1, risk: 1, happiness: 3, assets: 200000 },
          tip: `💡 当你的资产能自己产生收入时，你就实现了「财务自由」。这才是终极目标！`
        }
      ]
    },
    {
      title: '经济寒冬',
      story: '全球经济下行 📉，你的资产缩水了30%。很多公司在裁员，市场一片恐慌。你需要做出关键决策。',
      options: [
        {
          text: '💎 逆势抄底',
          description: '用 ¥200000 抄底优质资产',
          effect: { cash: -200000, wisdom: 2, risk: -1, happiness: 1, assets: 350000 },
          tip: `💡 别人恐惧我贪婪。经济危机时优质资产被低估，是最好的投资时机——如果你有足够的现金。`
        },
        {
          text: '🛡️ 保守防御',
          description: '缩减开支，保留现金，等待复苏',
          effect: { cash: 50000, wisdom: 3, risk: 2, happiness: 0 },
          tip: `💡 保持充足的现金储备是度过经济危机的关键。活下来的企业才能迎接春天。`
        },
        {
          text: '😰 恐慌抛售',
          description: '卖掉大部分资产套现',
          effect: { cash: 300000, wisdom: 0, risk: -2, happiness: 1, assets: -400000 },
          tip: `💡 恐慌抛售是投资者最大的敌人。在最低点卖出，不仅亏钱，还失去了未来反弹的机会。`
        }
      ]
    },
    {
      title: '财富传承',
      story: '你已经成为成功的企业家 👑。现在要考虑如何让财富长久地保值增值，甚至传给下一代。',
      options: [
        {
          text: '🏛️ 建立家族基金',
          description: '设立信托基金，专业管理',
          effect: { cash: -200000, wisdom: 3, risk: 2, happiness: 2, assets: 300000 },
          tip: `💡 家族信托是富人保护和传承财富的工具。专业的事要交给专业的人。`
        },
        {
          text: '🎓 投资教育公益',
          description: '捐 ¥100000 建奖学金',
          effect: { cash: -100000, wisdom: 2, risk: 1, happiness: 3 },
          tip: `💡 真正的财富不只是银行账户的数字。回馈社会、帮助他人，这是最有意义的「投资」。`
        },
        {
          text: '🚗 奢侈消费',
          description: '买豪车豪宅，犒劳自己',
          effect: { cash: -500000, wisdom: 0, risk: -2, happiness: 3 },
          tip: `💡 奢侈品只会贬值，不会生钱。真正的大亨会把奢侈消费控制在总资产的5%以内。`
        }
      ]
    },
    {
      title: 'IPO抉择',
      story: '你的公司发展得很好，投行建议你考虑上市。上市能融资扩张，但也会失去部分控制权。',
      options: [
        {
          text: '📈 推动IPO上市',
          description: '融资 ¥500万，但稀释股权',
          effect: { cash: 500000, wisdom: 3, risk: 0, happiness: 2, assets: 300000 },
          tip: `💡 上市是把双刃剑。能获得资金和知名度，但也要面对监管和市场压力。`
        },
        {
          text: '🔒 保持私有',
          description: '维持控制权，稳步发展',
          effect: { cash: 0, wisdom: 2, risk: 1, happiness: 1, assets: 100000 },
          tip: `💡 很多伟大的公司选择不上市，保持独立性和长期主义。`
        },
        {
          text: '🤝 战略并购',
          description: '被大公司收购，套现离场',
          effect: { cash: 800000, wisdom: 1, happiness: 3 },
          tip: `💡 有时候卖掉公司是最好的选择。拿钱去做下一件事，或者享受生活。`
        }
      ]
    },
    {
      title: '人生下半场',
      story: '你已经实现了财务自由 💰。现在面临一个重要的人生选择：接下来要怎么度过？',
      options: [
        {
          text: '🌱 继续创业',
          description: '挑战新的领域，永不止步',
          effect: { cash: -200000, wisdom: 3, ability: 3, happiness: 1, assets: 300000 },
          tip: `💡 真正的企业家永远在路上。每一次创业都是新的冒险和学习。`
        },
        {
          text: '🎓 投身教育',
          description: '把经验传授给年轻人',
          effect: { cash: -50000, wisdom: 2, happiness: 3, social: 10 },
          tip: `💡 分享知识是最有意义的投资。你的经验能帮助更多人少走弯路。`
        },
        {
          text: '🌍 环游世界',
          description: '享受生活，看看这个世界',
          effect: { cash: -100000, wisdom: 1, happiness: 5 },
          tip: `💡 人生不只有赚钱。当你有足够的财富，是时候享受生活的美好了。`
        }
      ]
    }
  ]
];



// ============================================================
// 称号系统
// ============================================================
const TITLES = [
  { minScore: 90, name: '🏆 商业传奇', description: '你是天生的商业奇才！巴菲特看了都点赞！', color: '#FFD700' },
  { minScore: 75, name: '💎 理财达人', description: '你的财商超越了90%的同龄人，前途无量！', color: '#E056A0' },
  { minScore: 60, name: '📈 投资新星', description: '你已经掌握了基本的理财技能，继续加油！', color: '#00B894' },
  { minScore: 40, name: '🌱 财富新手', description: '理财之路刚刚开始，再多试试不同的策略吧！', color: '#74B9FF' },
  { minScore: 0, name: '💸 月光族', description: '你把钱都花掉啦！不过没关系，再来一次试试？', color: '#FF7675' }
];

// ============================================================
// 财商小贴士（结算页面展示）
// ============================================================
const FINAL_TIPS = [
  '🌟 理财的第一课：先支付自己。每月拿到收入后，先存一笔再消费。',
  '🌟 复利是世界第八大奇迹。越早开始投资，时间越是你的朋友。',
  '🌟 不要把所有鸡蛋放在一个篮子里——这就是分散投资的智慧。',
  '🌟 区分「想要」和「需要」，是理财最基本也最重要的技能。',
  '🌟 投资自己的知识和技能，这种投资永远不会贬值。',
  '🌟 应急基金很重要！至少存够3-6个月的生活费以备不时之需。',
  '🌟 富人买入资产，穷人买入负债。想想你的钱花在了哪里？',
  '🌟 延迟满足是成功者的共同特质。今天的忍耐，换来明天的自由。'
];

// ============================================================
// 随机事件池 (Monopoly Mode)
// ============================================================
window.EVENT_POOLS = {
  opportunity: [
    {
      title: '意外之财',
      description: '你在旧衣服口袋里发现了 ¥500！',
      emoji: '🍀',
      effect: { cash: 500, happiness: 1 },
      rarity: 'common'
    },
    {
      title: '中奖啦',
      description: '超市抽奖中了二等奖，获得 ¥1,000 购物卡。',
      emoji: '🎉',
      effect: { cash: 1000, happiness: 2 },
      rarity: 'uncommon'
    },
    {
      title: '兼职收入',
      description: '帮邻居照看宠物，获得了 ¥800 报酬。',
      emoji: '🐶',
      effect: { cash: 800, social: 1 },
      rarity: 'common'
    },
    {
      title: '投资回报',
      description: '你的一个小额投资获得了回报 ¥2,000。',
      emoji: '📈',
      effect: { cash: 2000, wisdom: 1 },
      rarity: 'rare'
    },
    {
      title: '退税',
      description: '因为政策调整，你获得了一笔 ¥1,500 的退税。',
      emoji: '💰',
      effect: { cash: 1500 },
      rarity: 'uncommon'
    }
  ],
  risk: [
    {
      title: '违章停车',
      description: '因为违章停车，被罚款 ¥200。',
      emoji: '👮',
      effect: { cash: -200, happiness: -1 },
      rarity: 'common'
    },
    {
      title: '生病就医',
      description: '突发感冒去医院，花费 ¥500。',
      emoji: '🏥',
      effect: { cash: -500, happiness: -1 },
      rarity: 'common'
    },
    {
      title: '手机摔碎',
      description: '手机屏幕碎了，维修费用 ¥1,200。',
      emoji: '📱',
      effect: { cash: -1200, happiness: -2 },
      rarity: 'uncommon'
    },
    {
      title: '丢钱包',
      description: '不小心丢了钱包，损失现金 ¥800。',
      emoji: '💸',
      effect: { cash: -800, happiness: -2 },
      rarity: 'uncommon'
    },
    {
      title: '请客吃饭',
      description: '朋友聚会，如果你不买单就太尴尬了... 花费 ¥1,000。',
      emoji: '🍻',
      effect: { cash: -1000, social: 2 },
      rarity: 'common'
    }
  ],
  life: [
    {
      title: '读一本好书',
      description: '静下心来读完一本书，智慧 +1。',
      emoji: '📚',
      effect: { wisdom: 1, happiness: 1 },
      rarity: 'common'
    },
    {
      title: '健身运动',
      description: '去健身房挥洒汗水，心情舒畅，健康 +1。',
      emoji: '💪',
      effect: { ability: 1, happiness: 1 },
      rarity: 'common'
    },
    {
      title: '看电影',
      description: '看了一场精彩的电影，心情大好。',
      emoji: '🎬',
      effect: { happiness: 2, cash: -100 },
      rarity: 'common'
    },
    {
      title: '做义工',
      description: '参加社区义工活动，结识了新朋友。',
      emoji: '🤝',
      effect: { social: 2, happiness: 1 },
      rarity: 'uncommon'
    },
    {
      title: '冥想',
      description: '通过冥想放松身心，焦虑减少。',
      emoji: '🧘',
      effect: { risk: -1, wisdom: 1 },
      rarity: 'uncommon'
    }
  ]
};

