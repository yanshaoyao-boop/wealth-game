# 大富翁模式用户体验升级设计方案

**创建日期**: 2026-02-17  
**设计者**: Antigravity AI  
**版本**: v1.0

---

## 一、项目背景

### 1.1 当前问题

1. **视野问题**：摇骰子时无法看到棋盘，需要滚动鼠标才能查看
2. **反馈不足**：骰子点数不够醒目，游戏日志不直观
3. **功能缺失**：缺少股市交易系统，游戏策略性不足
4. **事件频率**：随机事件触发过于频繁，影响游戏节奏

### 1.2 设计目标

1. 参考真实大富翁游戏布局，实现固定棋盘 + 浮动控制面板
2. 增加动态股市交易系统，提升游戏策略性
3. 优化骰子动画和事件反馈，提升视觉体验
4. 调整随机事件触发机制，改善游戏节奏

---

## 二、整体布局改造

### 2.1 布局结构

```
┌─────────────────────────────────────────┐
│  顶部状态栏（固定，z-index: 1000）         │
│  💰 现金 | 📊 资产 | 📈 股票行情           │
└─────────────────────────────────────────┘
┌─────────────────────────────────────────┐
│                                         │
│         棋盘区域（居中，始终可见）          │
│                                         │
│         [16格棋盘网格]                   │
│                                         │
└─────────────────────────────────────────┘
┌─────────────────────────────────────────┐
│  底部控制栏（固定，z-index: 1000）         │
│  🎲 掷骰子 | 💾 存档 | 🔊 音效 | 📜 日志   │
└─────────────────────────────────────────┘
```

### 2.2 关键改动

#### 顶部状态栏

- **位置**: `position: fixed; top: 0;`
- **高度**: 60px
- **内容**:
  - 左侧：玩家状态（现金、资产、净值）
  - 右侧：股票行情滚动显示
- **样式**: 渐变背景，半透明效果

#### 棋盘区域

- **位置**: `position: fixed; top: 60px; bottom: 80px;`
- **布局**: `display: flex; justify-content: center; align-items: center;`
- **特点**:
  - 居中显示，无需滚动
  - 自动缩放以适应视口
  - 移除原有的滚动容器

#### 底部控制栏

- **位置**: `position: fixed; bottom: 0;`
- **高度**: 80px
- **内容**:
  - 掷骰子按钮（主按钮，放大显示）
  - 存档、音效、日志等辅助按钮
- **样式**: 毛玻璃效果，深色背景

---

## 三、股市交易系统

### 3.1 股票池设计

| 股票名称 | 初始价格 | 波动范围 | 图标 | 描述 |
|---------|---------|---------|------|------|
| 科技股 | ¥10,000 | ±15% | 💻 | 高成长性，波动较大 |
| 地产股 | ¥8,000 | ±8% | 🏠 | 稳健型，波动较小 |
| 能源股 | ¥15,000 | ±20% | ⚡ | 高风险高收益 |
| 消费股 | ¥6,000 | ±10% | 🛒 | 中等风险 |

### 3.2 数据结构

```javascript
// 股票池定义
const STOCK_POOL = [
    {
        id: 'tech',
        name: '科技股',
        basePrice: 10000,
        currentPrice: 10000,
        volatility: 0.15,  // ±15%波动
        icon: '💻',
        trend: 'neutral'   // up/down/neutral
    },
    // ... 其他股票
];

// 玩家股票持仓
player.stocks = [
    {
        stockId: 'tech',
        shares: 2,           // 持有2股
        buyPrice: 10000,     // 买入价
        totalCost: 20000     // 总成本
    }
];
```

### 3.3 价格波动机制

**触发时机**: 每回合结束后

**波动公式**:

```javascript
updateStockPrices() {
    STOCK_POOL.forEach(stock => {
        // 生成随机波动（-volatility 到 +volatility）
        const change = (Math.random() * 2 - 1) * stock.volatility;
        
        // 计算新价格
        stock.currentPrice = Math.round(
            stock.currentPrice * (1 + change)
        );
        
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
```

### 3.4 股市格子交互

#### 首次到达股市格子

```
┌──────────────────────────┐
│   📈 欢迎来到股市！        │
│                          │
│   当前可购买的股票：       │
│   • 科技股 ¥12,500 ↑     │
│   • 地产股 ¥8,300 ↓      │
│   • 能源股 ¥15,000 →     │
│                          │
│   [购买] [不买了]         │
└──────────────────────────┘
```

#### 再次到达股市格子

```
┌──────────────────────────┐
│   📊 股市交易中心          │
│                          │
│   您持有的股票：           │
│   • 科技股 2股            │
│     买入价: ¥10,000/股    │
│     现价: ¥12,500/股      │
│     [卖出] 预计收益：+¥5,000 │
│                          │
│   可购买的股票：           │
│   • 地产股 ¥8,300 ↓      │
│     [买入]               │
│                          │
│   [关闭]                 │
└──────────────────────────┘
```

### 3.5 股票行情显示

**位置**: 顶部状态栏右侧

**样式**:

```
📈 股票行情：
科技股 ¥12,500 ↑  |  地产股 ¥8,300 ↓  |  能源股 ¥15,000 →
```

**颜色标记**:

- 绿色 ↑ : 上涨
- 红色 ↓ : 下跌
- 灰色 → : 持平

---

## 四、骰子动画与结果提示

### 4.1 动画流程

1. **点击骰子按钮**
   - 骰子图标开始2D翻转/抖动
   - 持续时间：0.8秒
   - 动画：`@keyframes diceRoll`

2. **动画结束**
   - 屏幕中央弹出大号点数弹窗
   - 背景：半透明黑色遮罩
   - 动画：`modalSlideIn + iconBounce`

3. **点数显示**
   - 点数字号：100px
   - 显示时间：1秒
   - 自动消失后，棋子开始移动

### 4.2 点数弹窗设计

```html
<div class="dice-result-modal">
    <div class="modal-overlay"></div>
    <div class="modal-content">
        <div class="modal-icon">🎲</div>
        <div class="dice-number">6</div>
        <div class="dice-text">掷出了 6 点！</div>
    </div>
</div>
```

**CSS关键样式**:

```css
.dice-result-modal .modal-content {
    background: linear-gradient(135deg, #f59e0b, #ef4444);
    padding: 60px 40px;
}

.dice-number {
    font-size: 100px;
    font-weight: bold;
    color: white;
    text-shadow: 0 5px 20px rgba(0,0,0,0.5);
}

@keyframes diceRoll {
    0% { transform: rotate(0deg) scale(1); }
    25% { transform: rotate(90deg) scale(1.2); }
    50% { transform: rotate(180deg) scale(1); }
    75% { transform: rotate(270deg) scale(1.2); }
    100% { transform: rotate(360deg) scale(1); }
}
```

---

## 五、事件结果可视化系统

### 5.1 混合型弹窗策略

#### 重要事件（需手动确认）

- 购买/出售资产
- 股票交易
- 破产/游戏结束
- 特殊成就解锁

**特点**:

- 必须点击"确定"按钮才能继续
- 弹窗内容详细，包含收益/损失明细
- 按钮样式醒目

#### 普通事件（自动关闭）

- 获得小额收入（< ¥1,000）
- 支付小额费用（< ¥1,000）
- 普通随机事件

**特点**:

- 显示2秒后自动消失
- 弹窗内容简洁
- 底部显示倒计时提示

### 5.2 弹窗示例

#### 购买资产（重要事件）

```
┌──────────────────────────┐
│   🏠 购买资产              │
│                          │
│   您购买了：市区公寓       │
│   花费：¥50,000           │
│   年收益：¥3,000          │
│                          │
│   剩余现金：¥25,000       │
│                          │
│   [确定]                 │
└──────────────────────────┘
```

#### 股票交易（重要事件）

```
┌──────────────────────────┐
│   📈 卖出成功！            │
│                          │
│   卖出：科技股 2股         │
│   买入价：¥10,000/股      │
│   卖出价：¥12,500/股      │
│                          │
│   💰 获得收益：+¥5,000    │
│                          │
│   [太棒了！]              │
└──────────────────────────┘
```

#### 获得收入（普通事件）

```
┌──────────────────────────┐
│   💰 意外之财！            │
│                          │
│   您获得了 ¥500           │
│                          │
│   (2秒后自动关闭)         │
└──────────────────────────┘
```

#### 支付费用（普通事件）

```
┌──────────────────────────┐
│   💸 突发支出              │
│                          │
│   医疗费用：-¥800         │
│                          │
│   (2秒后自动关闭)         │
└──────────────────────────┘
```

### 5.3 弹窗系统实现

```javascript
class ModalManager {
    constructor() {
        this.modal = document.getElementById('game-modal');
        this.autoCloseTimer = null;
    }
    
    /**
     * 显示弹窗
     * @param {Object} config - 弹窗配置
     * @param {string} config.icon - 图标emoji
     * @param {string} config.title - 标题
     * @param {string} config.body - 内容（支持HTML）
     * @param {Array} config.buttons - 按钮配置
     * @param {string} config.type - 'auto' | 'confirm'
     * @param {number} config.autoCloseDelay - 自动关闭延迟（毫秒）
     */
    show(config) {
        // 设置内容
        this.modal.querySelector('.modal-icon').textContent = config.icon;
        this.modal.querySelector('.modal-title').textContent = config.title;
        this.modal.querySelector('.modal-body').innerHTML = config.body;
        
        // 生成按钮
        const actionsContainer = this.modal.querySelector('.modal-actions');
        actionsContainer.innerHTML = '';
        
        if (config.type === 'auto') {
            // 自动关闭型：显示倒计时
            const countdown = document.createElement('div');
            countdown.className = 'auto-close-hint';
            countdown.textContent = `${config.autoCloseDelay / 1000}秒后自动关闭`;
            actionsContainer.appendChild(countdown);
            
            this.autoCloseTimer = setTimeout(() => {
                this.hide();
            }, config.autoCloseDelay);
        } else {
            // 手动确认型：显示按钮
            config.buttons.forEach(btn => {
                const button = document.createElement('button');
                button.className = `modal-btn ${btn.type || 'primary'}`;
                button.textContent = btn.text;
                button.onclick = () => {
                    if (btn.callback) btn.callback();
                    this.hide();
                };
                actionsContainer.appendChild(button);
            });
        }
        
        // 显示弹窗
        this.modal.classList.add('active');
    }
    
    hide() {
        this.modal.classList.remove('active');
        if (this.autoCloseTimer) {
            clearTimeout(this.autoCloseTimer);
            this.autoCloseTimer = null;
        }
    }
}
```

---

## 六、随机事件触发机制优化

### 6.1 当前问题

- 随机事件通过特定格子触发，频率不可控
- 可能导致连续多次触发或长时间不触发

### 6.2 新机制设计

**触发规则**: 每3回合触发一次随机事件

**实现方式**:

```javascript
class MonopolyGame {
    constructor() {
        // ... 其他初始化
        this.eventRoundCounter = 0;  // 回合计数器
        this.EVENT_TRIGGER_INTERVAL = 3;  // 触发间隔
    }
    
    endTurn() {
        // 回合结束逻辑
        this.eventRoundCounter++;
        
        // 检查是否触发随机事件
        if (this.eventRoundCounter % this.EVENT_TRIGGER_INTERVAL === 0) {
            this.triggerRandomEvent();
        }
        
        // 更新股票价格
        this.updateStockPrices();
        
        // 切换到下一个玩家
        this.nextPlayer();
    }
    
    triggerRandomEvent() {
        // 从事件池中随机抽取
        const poolType = this.getRandomPoolType();
        const events = window.EVENT_POOLS[poolType];
        const event = events[Math.floor(Math.random() * events.length)];
        
        // 显示事件弹窗
        this.showEventModal(event);
    }
}
```

### 6.3 事件弹窗示例

```
┌──────────────────────────┐
│   🎁 随机事件！            │
│                          │
│   投资回报                │
│   您之前的投资涨了15%！    │
│                          │
│   💰 获得：¥2,000         │
│                          │
│   [确定]                 │
└──────────────────────────┘
```

---

## 七、技术实现细节

### 7.1 HTML结构调整

#### 顶部状态栏

```html
<div class="monopoly-top-bar">
    <div class="player-status">
        <span class="status-item">
            <span class="status-icon">💰</span>
            <span class="status-label">现金</span>
            <span class="status-value" id="top-cash">¥50,000</span>
        </span>
        <span class="status-item">
            <span class="status-icon">📊</span>
            <span class="status-label">资产</span>
            <span class="status-value" id="top-assets">¥120,000</span>
        </span>
        <span class="status-item">
            <span class="status-icon">💎</span>
            <span class="status-label">净值</span>
            <span class="status-value" id="top-networth">¥170,000</span>
        </span>
    </div>
    
    <div class="stock-ticker">
        <span class="ticker-label">📈 股市行情：</span>
        <div class="ticker-items" id="stock-ticker">
            <!-- 动态生成 -->
        </div>
    </div>
</div>
```

#### 底部控制栏

```html
<div class="monopoly-bottom-bar">
    <button class="control-btn primary" id="dice-btn">
        <span class="btn-icon">🎲</span>
        <span class="btn-text">掷骰子</span>
    </button>
    
    <button class="control-btn" id="save-btn">
        <span class="btn-icon">💾</span>
        <span class="btn-text">存档</span>
    </button>
    
    <button class="control-btn" id="sound-btn">
        <span class="btn-icon">🔊</span>
        <span class="btn-text">音效</span>
    </button>
    
    <button class="control-btn" id="log-toggle-btn">
        <span class="btn-icon">📜</span>
        <span class="btn-text">日志</span>
    </button>
</div>
```

#### 棋盘容器

```html
<div class="monopoly-board-container">
    <div id="monopoly-board">
        <!-- 棋盘网格 -->
    </div>
</div>
```

#### 通用弹窗

```html
<div class="game-modal" id="game-modal">
    <div class="modal-overlay"></div>
    <div class="modal-content">
        <div class="modal-icon" id="modal-icon">🎲</div>
        <div class="modal-title" id="modal-title">标题</div>
        <div class="modal-body" id="modal-body">内容</div>
        <div class="modal-actions" id="modal-actions">
            <!-- 动态生成按钮 -->
        </div>
    </div>
</div>
```

### 7.2 CSS样式关键点

#### 顶部状态栏

```css
.monopoly-top-bar {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    height: 60px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0 20px;
    z-index: 1000;
    box-shadow: 0 2px 10px rgba(0,0,0,0.2);
}

.player-status {
    display: flex;
    gap: 20px;
}

.status-item {
    display: flex;
    align-items: center;
    gap: 8px;
    color: white;
    font-size: 14px;
}

.status-value {
    font-weight: bold;
    font-size: 16px;
}

.stock-ticker {
    display: flex;
    align-items: center;
    gap: 10px;
    color: white;
}

.ticker-items {
    display: flex;
    gap: 15px;
}

.ticker-item {
    display: flex;
    align-items: center;
    gap: 5px;
    font-size: 14px;
}

.ticker-item.up { color: #4ade80; }
.ticker-item.down { color: #f87171; }
.ticker-item.neutral { color: #94a3b8; }
```

#### 底部控制栏

```css
.monopoly-bottom-bar {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    height: 80px;
    background: rgba(15, 23, 42, 0.95);
    backdrop-filter: blur(10px);
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 20px;
    padding: 0 20px;
    z-index: 1000;
    box-shadow: 0 -2px 10px rgba(0,0,0,0.2);
}

.control-btn {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 5px;
    padding: 10px 20px;
    background: rgba(255,255,255,0.1);
    border: 2px solid rgba(255,255,255,0.2);
    border-radius: 12px;
    color: white;
    cursor: pointer;
    transition: all 0.3s ease;
}

.control-btn.primary {
    background: linear-gradient(135deg, #f59e0b, #ef4444);
    border-color: #f59e0b;
    transform: scale(1.1);
}

.control-btn:hover {
    transform: translateY(-3px);
    box-shadow: 0 5px 15px rgba(255,255,255,0.3);
}

.btn-icon {
    font-size: 24px;
}

.btn-text {
    font-size: 12px;
    font-weight: 600;
}
```

#### 棋盘容器

```css
.monopoly-board-container {
    position: fixed;
    top: 60px;  /* 顶部状态栏高度 */
    bottom: 80px;  /* 底部控制栏高度 */
    left: 0;
    right: 0;
    display: flex;
    justify-content: center;
    align-items: center;
    overflow: hidden;  /* 防止滚动 */
    background: linear-gradient(135deg, #0f172a, #1e293b);
}

#monopoly-board {
    max-width: 90%;
    max-height: 90%;
}
```

#### 通用弹窗

```css
.game-modal {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 9999;
    display: none;
    justify-content: center;
    align-items: center;
}

.game-modal.active {
    display: flex;
}

.modal-overlay {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.7);
    backdrop-filter: blur(5px);
}

.modal-content {
    position: relative;
    background: linear-gradient(135deg, #1e293b, #334155);
    border-radius: 20px;
    padding: 40px;
    max-width: 500px;
    width: 90%;
    box-shadow: 0 20px 60px rgba(0,0,0,0.5);
    animation: modalSlideIn 0.3s ease;
    color: white;
    text-align: center;
}

@keyframes modalSlideIn {
    from {
        opacity: 0;
        transform: translateY(-50px) scale(0.9);
    }
    to {
        opacity: 1;
        transform: translateY(0) scale(1);
    }
}

.modal-icon {
    font-size: 80px;
    margin-bottom: 20px;
    animation: iconBounce 0.6s ease;
}

@keyframes iconBounce {
    0%, 100% { transform: scale(1); }
    50% { transform: scale(1.2); }
}

.modal-title {
    font-size: 28px;
    font-weight: bold;
    margin-bottom: 15px;
    color: #fbbf24;
}

.modal-body {
    font-size: 16px;
    line-height: 1.6;
    margin-bottom: 25px;
    color: #e2e8f0;
}

.modal-actions {
    display: flex;
    gap: 15px;
    justify-content: center;
}

.modal-btn {
    padding: 12px 30px;
    border-radius: 10px;
    border: none;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.3s ease;
}

.modal-btn.primary {
    background: linear-gradient(135deg, #10b981, #059669);
    color: white;
}

.modal-btn.secondary {
    background: rgba(255,255,255,0.1);
    color: white;
    border: 2px solid rgba(255,255,255,0.3);
}

.modal-btn:hover {
    transform: translateY(-2px);
    box-shadow: 0 5px 15px rgba(0,0,0,0.3);
}
```

#### 骰子结果弹窗特殊样式

```css
.dice-result-modal .modal-content {
    background: linear-gradient(135deg, #f59e0b, #ef4444);
    padding: 60px 40px;
}

.dice-result-modal .modal-icon {
    font-size: 120px;
    animation: diceRoll 0.8s ease;
}

@keyframes diceRoll {
    0% { transform: rotate(0deg) scale(1); }
    25% { transform: rotate(90deg) scale(1.2); }
    50% { transform: rotate(180deg) scale(1); }
    75% { transform: rotate(270deg) scale(1.2); }
    100% { transform: rotate(360deg) scale(1); }
}

.dice-number {
    font-size: 100px;
    font-weight: bold;
    color: white;
    text-shadow: 0 5px 20px rgba(0,0,0,0.5);
    margin: 20px 0;
}
```

### 7.3 JavaScript核心方法

#### 股票价格更新

```javascript
updateStockPrices() {
    STOCK_POOL.forEach(stock => {
        // 生成随机波动
        const change = (Math.random() * 2 - 1) * stock.volatility;
        
        // 计算新价格
        stock.currentPrice = Math.round(
            stock.currentPrice * (1 + change)
        );
        
        // 限制价格范围
        stock.currentPrice = Math.max(
            stock.basePrice * 0.5,
            Math.min(stock.basePrice * 3, stock.currentPrice)
        );
        
        // 更新趋势
        if (change > 0.05) stock.trend = 'up';
        else if (change < -0.05) stock.trend = 'down';
        else stock.trend = 'neutral';
    });
    
    // 更新UI显示
    this.renderStockTicker();
}
```

#### 股市格子处理

```javascript
handleStockMarketTile() {
    const player = this.getCurrentPlayer();
    const playerStocks = player.stocks || [];
    
    if (playerStocks.length > 0) {
        // 有持仓，显示交易界面
        this.showStockTradingModal(playerStocks);
    } else {
        // 无持仓，显示购买界面
        this.showStockPurchaseModal();
    }
}
```

#### 随机事件检查

```javascript
checkRandomEvent() {
    this.eventRoundCounter++;
    
    if (this.eventRoundCounter % this.EVENT_TRIGGER_INTERVAL === 0) {
        const poolType = this.getRandomPoolType();
        const events = window.EVENT_POOLS[poolType];
        const event = events[Math.floor(Math.random() * events.length)];
        
        this.showEventModal(event, {
            type: 'confirm',
            buttons: [
                {
                    text: '确定',
                    type: 'primary',
                    callback: () => {
                        this.applyEventEffect(event);
                    }
                }
            ]
        });
    }
}
```

#### 骰子动画

```javascript
rollDice() {
    // 禁用按钮
    this.elements.diceBtn.disabled = true;
    
    // 播放骰子翻转动画
    this.elements.diceBtn.classList.add('rolling');
    
    setTimeout(() => {
        // 生成点数
        const points = Math.floor(Math.random() * 6) + 1;
        
        // 显示点数弹窗
        this.showDiceResultModal(points);
        
        // 移除动画
        this.elements.diceBtn.classList.remove('rolling');
        
        // 1秒后开始移动
        setTimeout(() => {
            this.movePiece(points);
            this.elements.diceBtn.disabled = false;
        }, 1000);
    }, 800);
}

showDiceResultModal(points) {
    const modal = this.modalManager;
    modal.show({
        icon: '🎲',
        title: '',
        body: `<div class="dice-number">${points}</div><div>掷出了 ${points} 点！</div>`,
        type: 'auto',
        autoCloseDelay: 1000
    });
}
```

---

## 八、实现优先级与工作量评估

### 阶段一：布局改造（2-3小时）

**任务**:

1. 创建顶部状态栏HTML和CSS
2. 创建底部控制栏HTML和CSS
3. 调整棋盘容器为固定居中布局
4. 移除原有滚动逻辑

**文件修改**:

- `index.html`: 添加顶部和底部栏结构
- `css/monopoly.css`: 新增布局样式
- `js/monopoly-game.js`: 调整初始化逻辑

### 阶段二：弹窗系统（2-3小时）

**任务**:

1. 创建通用弹窗组件HTML
2. 实现弹窗管理器类（ModalManager）
3. 实现骰子结果动画
4. 实现混合型弹窗逻辑

**文件修改**:

- `index.html`: 添加弹窗结构
- `css/monopoly.css`: 添加弹窗样式和动画
- `js/modal-manager.js`: 新建弹窗管理器
- `js/monopoly-game.js`: 集成弹窗系统

### 阶段三：股市系统（3-4小时）

**任务**:

1. 定义股票数据结构（STOCK_POOL）
2. 实现股票价格波动逻辑
3. 创建股市格子类型
4. 实现股票交易界面
5. 实现顶部股票行情显示

**文件修改**:

- `js/data.js`: 添加股票池定义
- `js/board.js`: 添加股市格子类型
- `js/monopoly-game.js`: 添加股票交易逻辑
- `css/monopoly.css`: 添加股票界面样式

### 阶段四：随机事件优化（1小时）

**任务**:

1. 添加回合计数器
2. 修改事件触发逻辑为每3回合
3. 调整事件弹窗样式

**文件修改**:

- `js/monopoly-game.js`: 修改事件触发机制

### 总工作量：8-11小时

---

## 九、测试要点

### 9.1 布局测试

- [ ] 顶部状态栏固定显示，不随页面滚动
- [ ] 底部控制栏固定显示，不随页面滚动
- [ ] 棋盘始终居中可见，无需滚动
- [ ] 不同屏幕尺寸下布局正常

### 9.2 股市系统测试

- [ ] 股票价格每回合正常波动
- [ ] 股票行情显示正确（价格、趋势）
- [ ] 首次到达股市格子显示购买界面
- [ ] 再次到达股市格子显示交易界面
- [ ] 买入股票后持仓正确显示
- [ ] 卖出股票后收益计算正确

### 9.3 骰子动画测试

- [ ] 点击骰子后动画正常播放
- [ ] 点数弹窗居中显示，字号醒目
- [ ] 弹窗1秒后自动消失
- [ ] 棋子移动流畅

### 9.4 弹窗系统测试

- [ ] 重要事件弹窗需要手动确认
- [ ] 普通事件弹窗2秒后自动关闭
- [ ] 弹窗内容显示正确
- [ ] 弹窗动画流畅

### 9.5 随机事件测试

- [ ] 每3回合触发一次随机事件
- [ ] 事件内容从事件池随机抽取
- [ ] 事件效果正确应用

---

## 十、后续优化建议

### 10.1 移动端适配

- 响应式布局调整
- 触摸手势支持
- 弹窗尺寸优化

### 10.2 音效增强

- 骰子滚动音效
- 股票交易音效
- 事件触发音效

### 10.3 数据持久化

- 股票价格历史记录
- 玩家交易历史
- 成就系统集成

### 10.4 多人模式优化

- 玩家回合指示器
- 实时排行榜
- 对战模式

---

## 十一、附录

### 11.1 参考资料

- 真实大富翁游戏界面设计
- 股票交易系统设计模式
- 游戏UI/UX最佳实践

### 11.2 相关文件清单

- `index.html`: 主HTML文件
- `css/monopoly.css`: 大富翁模式样式
- `css/board.css`: 棋盘样式
- `js/monopoly-game.js`: 大富翁游戏逻辑
- `js/board.js`: 棋盘生成逻辑
- `js/data.js`: 游戏数据定义
- `js/modal-manager.js`: 弹窗管理器（新建）

### 11.3 版本历史

- v1.0 (2026-02-17): 初始设计方案

---

**设计完成日期**: 2026-02-17  
**预计实施时间**: 8-11小时  
**下一步**: 创建详细实现计划，开始阶段一开发
