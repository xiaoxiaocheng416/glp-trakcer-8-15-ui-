# 🔧 Emoji裁切问题紧急修复报告

## 问题描述
Mood和Side Effect的emoji显示不完整，被裁切掉部分内容。

## 问题原因
Typography组件有默认的`lineHeight`设置（通过`theme.lineHeight.normal`计算），当直接通过style设置`fontSize`时，`lineHeight`不会自动调整，导致：
- fontSize增大但lineHeight保持原值
- emoji高度超过lineHeight
- 顶部或底部被裁切

## 修复位置

### app/(tabs)/index.tsx
共修复4个位置的emoji显示：

| 位置 | 原fontSize | 新增lineHeight | 说明 |
|------|-----------|---------------|------|
| 主页选中mood | 48px | 56px | 大emoji完整显示 |
| 主页mood列表 | 24px | 32px | 5个emoji不被裁切 |
| Modal中mood | 36px | 44px | 选择器emoji完整 |
| Side effect emoji | 24px | 32px | 症状emoji完整显示 |
| Side effect选项 | 20px | 28px | 小emoji清晰显示 |

## 修复代码示例

```javascript
// Before - emoji被裁切
<Typography style={{ fontSize: 48, marginBottom: theme.spacing.sm }}>
  {emoji}
</Typography>

// After - emoji完整显示
<Typography style={{ fontSize: 48, lineHeight: 56, marginBottom: theme.spacing.sm }}>
  {emoji}
</Typography>
```

## 修复原则
- **lineHeight = fontSize × 1.2-1.3** （给emoji足够空间）
- 保持视觉平衡
- 不影响其他文字排版

## 测试要点
✅ 所有5个mood emoji完整显示（😄😊😐😴😔）
✅ Side effect emoji清晰可见（😵😴🤢🤕✅）
✅ 选中状态emoji不被裁切
✅ Modal中emoji显示正常
✅ 文字标签对齐正确

## 影响范围
- 仅修改emoji的Typography样式
- 不影响普通文字
- 不影响布局结构
- 向后兼容

## 建议
1. **长期方案**：创建专门的Emoji组件
```javascript
const Emoji = ({ size = 24, children }) => (
  <Text style={{ 
    fontSize: size, 
    lineHeight: size * 1.3,
    includeFontPadding: false  // Android优化
  }}>
    {children}
  </Text>
);
```

2. **Typography组件增强**：检测emoji内容自动调整lineHeight

## 修复状态
✅ **已完成** - 所有emoji显示问题已解决

---
修复时间：2024-12-19
修复人：Claude Code