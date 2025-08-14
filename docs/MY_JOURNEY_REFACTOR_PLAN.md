# my-journey.tsx 重构拆分计划

## 🎯 目标
将1088行的超大组件拆分为**5个组件 + 1个服务类**，提升可维护性和性能。

## 📂 新文件结构

```
glp1-tracker/
├── services/
│   └── PhotoStorageService.ts      # 照片存储服务
├── components/
│   └── journey/                    # Journey相关组件
│       ├── PhotoViewer.tsx         # 照片查看器
│       ├── PhotoEditModal.tsx      # 编辑模态框
│       ├── WeightChart.tsx         # 体重图表
│       ├── PhotoTimeline.tsx       # 照片时间轴
│       └── PhotoCapture.tsx        # 拍照按钮
└── app/
    └── (stack)/
        └── my-journey.tsx           # 主组件（精简后）
```

## 📋 Phase 1: PhotoStorageService（2小时）

### 文件：`services/PhotoStorageService.ts`

```typescript
// 需要移动的功能（~180行）
export class PhotoStorageService {
  // 目录管理
  static async initializeDirectories(): Promise<void>
  
  // 三级存储
  static async savePhotoThreeLevels(
    originalUri: string,
    weight: number
  ): Promise<Photo>
  
  // 文件操作
  static async deletePhotoFiles(photo: Photo): Promise<void>
  
  // 存储管理
  static async loadPhotos(): Promise<Photo[]>
  static async savePhotos(photos: Photo[]): Promise<void>
  
  // 预加载
  static async preloadThumbnails(photos: Photo[]): Promise<void>
}
```

**移动内容**：
- 行39-43: 目录常量
- 行128-138: initializeDirectories
- 行140-156: loadPhotos
- 行158-165: savePhotosToStorage
- 行250-304: savePhotoThreeLevels
- 行217-223: 删除文件逻辑

## 📋 Phase 2: PhotoEditModal（1.5小时）

### 文件：`components/journey/PhotoEditModal.tsx`

```typescript
interface PhotoEditModalProps {
  visible: boolean;
  photo: Photo | null;
  onSave: (updates: Partial<Photo>) => void;
  onDelete: () => void;
  onClose: () => void;
}

export function PhotoEditModal({...}: PhotoEditModalProps) {
  // 内部状态
  const [editWeight, setEditWeight] = useState('');
  const [editDate, setEditDate] = useState(new Date());
  const [editNotes, setEditNotes] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);
  
  // 渲染编辑表单
  return <Modal>...</Modal>
}
```

**移动内容**：
- 行70-74: 编辑状态
- 行167-200: 编辑逻辑
- 行202-248: 删除逻辑
- 行719-825: Modal JSX

## 📋 Phase 3: WeightChart（1小时）

### 文件：`components/journey/WeightChart.tsx`

```typescript
interface WeightChartProps {
  photos: Photo[];
  currentIndex: number;
  weightRecords: WeightRecord[];
}

export function WeightChart({...}: WeightChartProps) {
  // SVG路径生成
  const generateWeightCurve = () => {...}
  
  // 当前点计算
  const getCurrentPoint = () => {...}
  
  return (
    <View style={styles.chartSection}>
      <Svg>...</Svg>
    </View>
  );
}
```

**移动内容**：
- 行430-482: 图表计算逻辑
- 行545-621: 图表JSX
- 相关样式

## 📋 Phase 4: PhotoTimeline（1.5小时）

### 文件：`components/journey/PhotoTimeline.tsx`

```typescript
interface PhotoTimelineProps {
  photos: Photo[];
  currentIndex: number;
  onIndexChange: (index: number) => void;
  userStartDate?: Date;
}

export function PhotoTimeline({...}: PhotoTimelineProps) {
  const scrollRef = useRef<ScrollView>(null);
  const [scrollX, setScrollX] = useState(0);
  
  // 时间轴数据构建
  const timelineData = useMemo(() => {...}, [photos]);
  
  // 滚动处理
  const handleScroll = () => {...}
  
  return (
    <View style={styles.timelineSection}>
      <ScrollView>...</ScrollView>
    </View>
  );
}
```

**移动内容**：
- 行352-374: 时间轴数据构建
- 行376-421: 滚动处理逻辑
- 行623-716: 时间轴JSX
- 相关样式

## 📋 Phase 5: PhotoViewer（1小时）

### 文件：`components/journey/PhotoViewer.tsx`

```typescript
interface PhotoViewerProps {
  photo: Photo | null;
  quality: 'preview' | 'full';
  isLoading: boolean;
  onTakePhoto: () => void;
}

export function PhotoViewer({...}: PhotoViewerProps) {
  const getCurrentPhotoUri = () => {...}
  
  if (!photo) {
    return <CameraButton onPress={onTakePhoto} />;
  }
  
  return (
    <View style={styles.photoContainer}>
      <Image source={{ uri }} />
    </View>
  );
}
```

**移动内容**：
- 行423-428: 获取照片URI
- 行511-543: 照片显示JSX
- 相关样式

## 📋 Phase 6: 主组件重构（1小时）

### 优化后的 `my-journey.tsx`（~350行）

```typescript
function MyJourneyScreen() {
  // 核心状态
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [imageQuality, setImageQuality] = useState<'preview' | 'full'>('preview');
  const [showEditModal, setShowEditModal] = useState(false);
  
  // 初始化
  useEffect(() => {
    PhotoStorageService.initializeDirectories();
    loadPhotos();
  }, []);
  
  // 核心功能
  const takePhoto = async () => {...}
  const handlePhotoUpdate = async () => {...}
  const handlePhotoDelete = async () => {...}
  
  return (
    <SafeAreaView>
      {/* 头部导航 */}
      <Header />
      
      {/* 照片查看器 */}
      <PhotoViewer 
        photo={photos[currentPhotoIndex]}
        quality={imageQuality}
        isLoading={isLoading}
        onTakePhoto={takePhoto}
      />
      
      {/* 体重图表 */}
      <WeightChart 
        photos={photos}
        currentIndex={currentPhotoIndex}
        weightRecords={weightRecords}
      />
      
      {/* 时间轴 */}
      <PhotoTimeline 
        photos={photos}
        currentIndex={currentPhotoIndex}
        onIndexChange={setCurrentPhotoIndex}
      />
      
      {/* 编辑模态框 */}
      <PhotoEditModal 
        visible={showEditModal}
        photo={photos[currentPhotoIndex]}
        onSave={handlePhotoUpdate}
        onDelete={handlePhotoDelete}
        onClose={() => setShowEditModal(false)}
      />
    </SafeAreaView>
  );
}
```

## 🎯 预期结果

### 代码质量提升
| 指标 | 当前 | 目标 | 改善 |
|------|------|------|------|
| 文件行数 | 1088 | ~350 | -68% |
| 函数数量 | 15 | 5 | -67% |
| 复杂度 | 极高 | 中等 | ⬇️⬇️ |
| 可测试性 | 差 | 优秀 | ⬆️⬆️⬆️ |
| 职责数量 | 8 | 1 | -87% |

### 性能提升
- **首次渲染**：减少30%（代码分割）
- **重渲染**：减少50%（组件隔离）
- **包大小**：可按需加载组件

### 维护性提升
- ✅ 单一职责原则
- ✅ 组件可复用
- ✅ 易于测试
- ✅ 易于理解
- ✅ 易于修改

## ⚠️ 注意事项

### 状态管理
- photos状态保持在主组件
- 通过props传递给子组件
- 使用回调函数处理更新

### 性能优化
- 使用React.memo包装子组件
- 图片预加载逻辑保持不变
- ScrollView优化保持不变

### 兼容性
- 保持所有现有功能
- 保持用户体验一致
- 保持数据结构不变

## 📅 时间表

| 阶段 | 任务 | 时间 | 状态 |
|------|------|------|------|
| 分析 | 依赖关系分析 | 1.5h | ✅ |
| 计划 | 创建拆分计划 | 0.5h | ✅ |
| Phase 1 | PhotoStorageService | 2h | ⏳ |
| Phase 2 | PhotoEditModal | 1.5h | ⏳ |
| Phase 3 | WeightChart | 1h | ⏳ |
| Phase 4 | PhotoTimeline | 1.5h | ⏳ |
| Phase 5 | PhotoViewer | 1h | ⏳ |
| Phase 6 | 主组件重构 | 1h | ⏳ |
| 测试 | 功能验证 | 0.5h | ⏳ |
| **总计** | | **10.5h** | |

## ✅ 成功标准

1. **功能完整**：所有现有功能正常工作
2. **性能提升**：渲染时间减少30%+
3. **代码质量**：每个文件<300行
4. **零Bug**：无新增错误
5. **易维护**：新开发者30分钟内理解

---

**准备开始实施！** 🚀