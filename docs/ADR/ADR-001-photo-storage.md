# ADR-001: My Journey照片独立存储决策

## 状态
**已实施** - 2024年12月

## 背景

在开发My Journey功能时，需要决定照片的存储方案。发现系统中存在两个照片相关的存储位置：

1. **Store.photos[]** - 主Store中的数组，已定义但从未使用
2. **journey_photos** - 独立的AsyncStorage键，My Journey实际使用

需要决定：
- 是否将My Journey迁移到Store.photos？
- 是否统一两个存储系统？
- 如何处理备份和数据导出？

## 决策

**保持journey_photos作为独立的AsyncStorage键，不与主Store整合。**

## 详细分析

### 考虑的方案

#### 方案A：整合到主Store ❌
```javascript
// 将所有数据统一到 glp1-tracker-data
{
  user: {...},
  injections: [...],
  photos: [
    {
      id, date, 
      thumbnailUri,  // 需要扩展Store.Photo接口
      previewUri,    // 需要扩展Store.Photo接口
      fullUri,       // 需要扩展Store.Photo接口
      weight
    }
  ]
}
```

**成本分析**：
- 开发时间：3小时
- 需要数据迁移逻辑
- 需要扩展Photo接口
- 风险：可能丢失现有照片

**收益分析**：
- 架构"更统一"（伪收益）
- 实际用户价值：零

#### 方案B：保持独立 + 5分钟补丁 ✅
```javascript
// 备份时简单追加
exportBackup: async () => {
  const backup = {
    storeData: {...},
    journeyPhotos: await AsyncStorage.getItem('journey_photos')
  };
}
```

**成本分析**：
- 开发时间：5分钟
- 无需迁移
- 零风险

**收益分析**：
- 解决备份问题（真需求）
- 保持系统稳定
- 性能优化（主Store保持轻量）

### 决策矩阵

| 评估维度 | 方案A（整合） | 方案B（独立） | 权重 |
|---------|--------------|--------------|------|
| 实施成本 | 3小时 😞 | 5分钟 😊 | 30% |
| 用户价值 | 0 😞 | 相同 😊 | 40% |
| 系统风险 | 高 😞 | 零 😊 | 20% |
| 维护成本 | 低 😊 | 低 😊 | 10% |
| **总分** | **2.0** | **10.0** | - |

## 关键论据

### 1. 这是性能优化，不是技术债

三级图片系统是**有意的设计**：
```javascript
// 场景优化
Timeline滚动 → 100x100 → 无卡顿
照片查看 → 800x800 → 快速加载
导出分享 → 原图 → 高质量
```

### 2. 符合"Worse is Better"哲学

> "New Jersey Style: 简单的实现比简单的接口更重要"

独立存储虽然"不优雅"，但：
- 实现简单
- 运行稳定
- 易于理解

### 3. 遵循稳定性原则

**Never Break Working Code**
- 现有系统运行良好
- 用户数据安全
- 没有投诉

## 后果

### 正面后果 ✅
1. **性能优化**：主Store保持<100KB，启动快速
2. **模块独立**：照片系统故障不影响核心功能
3. **灵活演进**：两个系统可独立优化
4. **零风险**：无需数据迁移

### 负面后果 ⚠️
1. **架构不一致**：新开发者可能困惑
   - 缓解措施：本文档已解释原因
2. **备份复杂**：需要处理两个存储键
   - 缓解措施：5分钟补丁已解决

## 经验教训

1. **识别真假问题**
   - 真问题：备份不完整 → 5分钟解决
   - 假问题：架构不统一 → 不是问题

2. **避免过早重构**
   - 3小时重构 vs 5分钟补丁
   - 选择补丁是正确的工程决策

3. **数据说话**
   - Store.photos从未使用 = 不需要的抽象
   - journey_photos运行良好 = 合适的设计

## 替代方案（已拒绝）

### 删除Store.photos
- 风险：可能有未知依赖
- 决定：注释保留，提供历史上下文

### 创建统一的照片服务
- 评估：过度工程，当前需求不支持
- 决定：YAGNI (You Aren't Gonna Need It)

## 复审计划

- **3个月后（2025年3月）**：评估Store.photos是否被使用
- **6个月后（2025年6月）**：如仍未使用，考虑删除

## 参考资料

- [Worse is Better](https://dreamsongs.com/WorseIsBetter.html) - Richard P. Gabriel
- [YAGNI Principle](https://martinfowler.com/bliki/Yagni.html) - Martin Fowler
- 内部分析：My Journey存储架构评估（2024-12-20）

---

*决策者：开发团队*  
*日期：2024-12-20*  
*下次复审：2025-03-20*