# 开发指南

> "Perfection is achieved not when there is nothing more to add, but when there is nothing left to take away." - Antoine de Saint-Exupéry

## 核心开发原则

### 1. 实用优于优雅（Worse is Better）

**原则**：简单的实现比完美的设计更有价值。

```javascript
// ❌ 过度设计 - 3小时
class PhotoStorageAdapter {
  constructor(strategy: StorageStrategy) {...}
  async migrate(from: LegacyFormat, to: ModernFormat) {...}
}

// ✅ 实用主义 - 5分钟
backup.journeyPhotos = await AsyncStorage.getItem('journey_photos');
```

**判断标准**：
- 解决方案的复杂度是否匹配问题的重要性？
- 1小时能解决的问题，不要花3小时追求"优雅"

### 2. 识别真假问题

**真问题**：影响用户体验的实际痛点

| 真问题示例 | 用户影响 | 优先级 |
|-----------|---------|--------|
| 无法删除照片 | 操作受限 | 高 |
| 药物浓度计算错误 | 健康风险 | 最高 |
| 备份不包含照片 | 数据丢失 | 中 |

**假问题**：不影响用户的技术洁癖

| 假问题示例 | 实际影响 | 处理 |
|-----------|---------|------|
| 存储架构不统一 | 零 | 忽略 |
| 代码不够DRY | 零 | 忽略 |
| 没用设计模式 | 零 | 忽略 |

**决策公式**：
```
优先级 = 用户影响 × 发生频率 ÷ 解决成本
```

### 3. 最小改动原则（Minimal Change）

**原则**：能用补丁解决的，不要重构。

```javascript
// 场景：备份缺少照片

// ❌ 错误方案：重构整个存储系统
// - 3小时工作
// - 高风险
// - 可能引入bug

// ✅ 正确方案：5分钟补丁
exportBackup: async () => {
  const backup = {
    mainData: {...},
    journeyPhotos: await AsyncStorage.getItem('journey_photos') // 补丁
  };
}
```

### 4. 向后兼容（Never Break）

**铁律**：宁可丑陋，不可破坏。

```javascript
// ❌ 破坏性变更
interface Photo {
  date: Date;  // 从string改为Date，破坏现有数据
}

// ✅ 兼容性处理
interface Photo {
  date: Date | string;  // 兼容两种格式
}
// 或保持string，内部转换
```

**检查清单**：
- [ ] API是增加还是修改？
- [ ] 旧数据能被新代码读取吗？
- [ ] 新数据能被旧版本读取吗？（如果有旧版本）

### 5. Good Taste（消除特殊情况）

**原则**：好的设计没有特殊情况。

```javascript
// ❌ 充满特殊情况
if (isFirstPhoto) {
  // 特殊处理第一张
} else if (isLastPhoto) {
  // 特殊处理最后一张
} else {
  // 正常处理
}

// ✅ 统一处理
photos.forEach((photo, index) => {
  // 所有照片统一逻辑
});
```

**但是**：不要为了消除特殊情况而过度抽象！

## 项目特定指南

### 模块开发规范

#### Weight Management
```javascript
// 原则：真实数据，无默认值
// ❌ 不要
const defaultWeight = 150;

// ✅ 正确
const weight = userInput || null; // 宁可null也不要假数据
```

#### Injection Tracking
```javascript
// 支持未来计划
const injectionStatus = {
  COMPLETED: 'completed',
  PLANNED: 'planned',  // 为未来功能预留
  MISSED: 'missed'     // 扩展点
};
```

#### My Journey
```javascript
// 三级图片是特性，不是过度工程
const photoLevels = {
  thumbnail: 100,   // 列表快速加载
  preview: 800,     // 查看质量平衡
  full: 'original'  // 导出高质量
};
```

### 常见场景处理

#### 场景1：发现未使用的代码
```javascript
// Store.photos 从未使用

// ❌ 错误：立即删除
// 风险：可能有隐藏依赖

// ✅ 正确：注释并标记
// TODO: Store.photos未使用，3个月后（2025-03）评估删除
/* 
addPhoto: () => {...}  // 保留历史上下文
*/
```

#### 场景2：发现"更好"的实现
```javascript
// 发现新库可以"优化"代码

// 问自己：
// 1. 现有代码有问题吗？没有 → 不改
// 2. 用户会受益吗？不会 → 不改
// 3. 值得风险吗？不值得 → 不改
```

#### 场景3：代码审查反馈
```javascript
// 反馈："这里可以用策略模式"

// 回应判断树：
if (当前代码有bug) {
  修复bug;
} else if (性能问题) {
  先测量，后优化;
} else {
  "现有代码工作良好，暂不重构";
}
```

## 技术决策框架

### 第一步：验证问题

```javascript
function shouldSolve(problem) {
  // 1. 量化影响
  const affectedUsers = countAffectedUsers();
  
  // 2. 评估频率
  const frequency = getOccurrenceRate();
  
  // 3. 估算成本
  const cost = estimateDevHours();
  
  // 4. 计算ROI
  return (affectedUsers * frequency) / cost > THRESHOLD;
}
```

### 第二步：选择方案

| 复杂度 | 时间 | 选择倾向 |
|--------|------|----------|
| 5分钟补丁 | < 1小时 | 强烈推荐 |
| 小重构 | 1-4小时 | 谨慎考虑 |
| 大重构 | > 4小时 | 通常拒绝 |

### 第三步：实施原则

1. **先让它工作**（Make it work）
2. **再让它正确**（Make it right）
3. **最后优化**（Make it fast）- 通常不需要

## 调试技巧

### 快速定位问题
```javascript
// 1. 二分法
console.log('=== CHECKPOINT 1 ===');
// 代码块A
console.log('=== CHECKPOINT 2 ===');
// 代码块B

// 2. 数据快照
console.log('DATA:', JSON.stringify(data, null, 2));

// 3. 性能测量
console.time('operation');
// 操作
console.timeEnd('operation');
```

### 常见问题速查

| 症状 | 可能原因 | 快速修复 |
|------|---------|----------|
| 照片不显示 | 路径错误 | 检查FileSystem路径 |
| 浓度为0 | 无注射记录 | 检查injections数组 |
| 数据丢失 | AsyncStorage清除 | 检查storage keys |

## 代码风格

### 命名规范
```javascript
// 功能 > 技术
handleDeletePhoto()  // ✅ 清晰
onPress()           // ❌ 太泛

// 明确 > 简短
getConcentrationForDate()  // ✅ 明确
getConc()                  // ❌ 不清晰
```

### 注释原则
```javascript
// ❌ 无用注释
// 增加1
count += 1;

// ✅ 解释为什么
// Mounjaro半衰期132小时（不是168）
const halfLife = medication === 'Mounjaro' ? 132 : 168;
```

## 性能优化

### 原则：先测量，后优化

```javascript
// ❌ 过早优化
const memoizedComponent = React.memo(
  useMemo(
    useCallback(...) // 过度优化
  )
);

// ✅ 按需优化
// 1. 先实现功能
// 2. 发现性能问题
// 3. 测量瓶颈
// 4. 针对性优化
```

### 实际优化案例

```javascript
// My Journey的三级图片
// 问题：原图太大，加载慢
// 测量：原图3MB，加载2秒
// 解决：三级系统
// 结果：预览800x800，加载0.2秒
```

## 测试策略

### 关键路径优先
```javascript
// 必须测试
- 用户注册流程
- 数据保存/恢复
- 浓度计算准确性

// 可选测试
- UI动画
- 样式细节
```

### 实用测试
```javascript
// ❌ 测试实现细节
expect(component.state.loading).toBe(true);

// ✅ 测试用户行为
expect(screen.getByText('Loading...')).toBeInTheDocument();
```

## 常见反模式

### 1. 完美主义瘫痪
```
症状：反复重构，永不发布
治疗："比够用好一点就是最好"
```

### 2. 抽象上瘾
```
症状：5层抽象解决2个用例
治疗：Rule of Three - 第3次才抽象
```

### 3. 未来恐惧症
```
症状：为不存在的需求预留接口
治疗：YAGNI - You Aren't Gonna Need It
```

## 问题决策树

```
遇到问题
├─ 影响用户？
│  ├─ 是 → 立即修复
│  └─ 否 → 记录后忽略
│
├─ 现有代码工作？
│  ├─ 是 → 不要改
│  └─ 否 → 最小改动修复
│
└─ 想重构？
   ├─ 解决真问题？→ 考虑
   └─ 只是更"优雅"？→ 拒绝
```

## 座右铭

> "Make it work, make it right, make it fast" - Kent Beck

> "Premature optimization is the root of all evil" - Donald Knuth

> "Worse is Better" - Richard P. Gabriel

> "The best code is no code at all" - Jeff Atwood

---

*记住：我们是在构建产品，不是艺术品。用户价值永远高于代码优雅。*

*最后更新：2024-12-20*