# my-journey.tsx 依赖关系分析报告

## 📊 文件统计
- **总行数**：1088行
- **复杂度**：极高
- **职责数量**：8个主要功能

## 🔍 功能模块分解

### 1. 文件结构概览
| 模块 | 行数 | 占比 | 说明 |
|------|------|------|------|
| 导入和类型定义 | 53行 | 4.9% | 18个导入，1个接口 |
| 主组件逻辑 | 429行 | 39.4% | 业务逻辑和状态管理 |
| JSX渲染 | 344行 | 31.6% | UI渲染代码 |
| 样式定义 | 254行 | 23.3% | 50+个样式对象 |
| 导出语句 | 8行 | 0.7% | ErrorBoundary包装 |

### 2. 核心功能模块详细分析

#### 📸 拍照功能（45行）
```
位置：行306-350
功能：takePhoto()
依赖：
- ImagePicker
- FileSystem  
- Haptics
- Alert
职责：
- 请求相机权限
- 启动相机
- 调用三级存储系统
- 更新状态
```

#### ✏️ 编辑功能（33行）
```
位置：行167-200
功能：openEditModal(), handleUpdatePhoto()
依赖：
- 当前照片索引
- photos状态
- AsyncStorage
职责：
- 打开编辑模态框
- 更新照片信息
- 重新排序
- 保存到存储
```

#### 🗑 删除功能（47行）
```
位置：行202-248
功能：handleDeletePhoto()
依赖：
- FileSystem
- Alert
- photos状态
职责：
- 确认对话框
- 删除文件
- 更新索引
- 更新存储
```

#### 💾 三级存储系统（55行）
```
位置：行250-304
功能：savePhotoThreeLevels()
依赖：
- ImageManipulator
- FileSystem
复杂度：高
职责：
- 生成3个尺寸（100x100, 400x400, 1024x1024）
- 不同压缩率（0.7, 0.8, 0.9）
- 文件移动和存储
```

#### 📅 时间轴UI（94行）
```
位置：行623-716（JSX部分）
功能：Timeline scrolling and interaction
依赖：
- ScrollView ref
- 手势处理
- Haptics反馈
职责：
- 水平滚动
- 日期标记渲染
- 缩略图显示
- 中心指示器
```

#### 📊 体重图表（77行 + 52行逻辑）
```
位置：行545-621（JSX）+ 行430-482（逻辑）
功能：Weight trend visualization
依赖：
- react-native-svg
- photos数据
职责：
- SVG路径生成
- 曲线平滑
- 点位标记
```

#### 🖼 照片显示（33行）
```
位置：行511-543
功能：Photo display with quality switching
依赖：
- Image组件
- 质量切换逻辑
职责：
- 预览/全尺寸切换
- 加载指示器
- 空状态处理
```

#### 📝 编辑模态框（107行）
```
位置：行719-825
功能：Photo edit modal
依赖：
- Modal组件
- DateTimePicker
- TextInput
职责：
- 体重编辑
- 日期选择
- 笔记输入
- 删除操作
```

## 🕸 依赖关系图

```mermaid
graph TD
    A[MyJourneyScreen] --> B[照片管理]
    A --> C[UI渲染]
    A --> D[数据持久化]
    
    B --> B1[拍照]
    B --> B2[编辑]
    B --> B3[删除]
    B --> B4[三级存储]
    
    C --> C1[照片显示]
    C --> C2[时间轴]
    C --> C3[体重图表]
    C --> C4[编辑模态框]
    
    D --> D1[AsyncStorage]
    D --> D2[FileSystem]
    
    B1 --> E[ImagePicker]
    B1 --> F[ImageManipulator]
    B4 --> F
    
    C2 --> G[ScrollView]
    C2 --> H[Haptics]
    C3 --> I[SVG]
```

## 🔄 共享状态分析

### 需要提升的状态
| 状态 | 当前位置 | 使用处 | 建议 |
|------|----------|--------|------|
| photos | 组件内 | 6个函数 | 提升到Context或Store |
| currentPhotoIndex | 组件内 | 8个函数 | 保持局部 |
| isLoading | 组件内 | 2个函数 | 保持局部 |
| editModal相关 | 组件内 | 3个函数 | 可以独立组件 |

### 被多处调用的函数
1. **savePhotosToStorage** - 被4个函数调用
2. **getCurrentPhotoUri** - 被渲染层调用
3. **Haptics.impactAsync** - 被5处调用

## 🎯 重构建议

### 立即可拆分的模块

#### 1. PhotoStorage服务（~120行）
```typescript
// services/PhotoStorageService.ts
export class PhotoStorageService {
  initializeDirectories()
  savePhotoThreeLevels()
  deletePhotoFiles()
  loadPhotos()
  savePhotos()
}
```

#### 2. PhotoEditModal组件（~150行）
```typescript
// components/PhotoEditModal.tsx
export function PhotoEditModal({
  visible,
  photo,
  onSave,
  onDelete,
  onClose
}) {...}
```

#### 3. WeightChart组件（~130行）
```typescript
// components/WeightChart.tsx  
export function WeightChart({
  photos,
  currentIndex,
  weightRecords
}) {...}
```

#### 4. PhotoTimeline组件（~150行）
```typescript
// components/PhotoTimeline.tsx
export function PhotoTimeline({
  photos,
  currentIndex,
  onIndexChange
}) {...}
```

#### 5. PhotoViewer组件（~80行）
```typescript
// components/PhotoViewer.tsx
export function PhotoViewer({
  photo,
  quality,
  onTakePhoto
}) {...}
```

## 📈 拆分收益分析

### 代码量减少预测
- 主文件：1088行 → ~350行（68%减少）
- 单一职责：8个 → 1个
- 可测试性：0% → 80%+
- 维护成本：高 → 低

### 性能提升预测
- 首次渲染：减少~30%
- 重渲染：减少~50%（通过memo）
- 包体积：可按需加载

## 🚦 风险评估

### 高风险区域
1. **三级存储系统** - 文件操作复杂，错误处理不足
2. **时间轴滚动** - 性能敏感，大量数据时可能卡顿
3. **SVG渲染** - 动态计算路径，可能有性能问题

### 中风险区域
1. **状态同步** - photos在多处修改
2. **内存管理** - 图片预加载可能内存泄漏
3. **错误恢复** - 缺少事务机制

## ✅ 行动计划

### Phase 1: 服务层抽离（2小时）
1. 创建PhotoStorageService
2. 移动所有存储相关逻辑
3. 添加错误处理

### Phase 2: UI组件拆分（3小时）
1. 拆分PhotoEditModal
2. 拆分WeightChart
3. 拆分PhotoTimeline
4. 拆分PhotoViewer

### Phase 3: 状态优化（2小时）
1. 实现照片Context
2. 优化重渲染
3. 添加React.memo

### Phase 4: 测试与验证（1小时）
1. 功能测试
2. 性能测试
3. 边界测试

---

## 总结
my-journey.tsx是一个**严重违反单一职责原则**的超大组件，混合了数据管理、UI渲染、文件操作、状态管理等多个关注点。通过拆分为5个独立组件和1个服务类，可以将代码量减少68%，显著提升可维护性和性能。

**建议优先级**：🔴 紧急 - 这是当前代码库中最大的技术债务。