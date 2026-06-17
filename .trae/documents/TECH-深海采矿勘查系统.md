## 1. 架构设计

```mermaid
flowchart LR
    subgraph "前端展示层"
        A["React 18 + TypeScript"]
        B["React Router 路由"]
        C["Zustand 状态管理"]
        D["Tailwind CSS 样式"]
        E["ECharts 数据可视化"]
    end
    subgraph "业务逻辑层"
        F["页面组件 Pages"]
        G["通用组件 Components"]
        H["自定义Hooks Hooks"]
        I["工具函数 Utils"]
    end
    subgraph "数据层"
        J["Mock 数据模拟"]
        K["本地存储 LocalStorage"]
    end
    A --> F
    F --> G
    F --> C
    C --> J
    F --> H
    H --> J
    F --> E
    D --> F
    D --> G
    B --> F
    G --> I
```

## 2. 技术描述
- **前端框架**：React@18 + TypeScript@5 + Vite@5
- **路由**：react-router-dom@6
- **状态管理**：zustand@4
- **样式方案**：tailwindcss@3 + postcss
- **UI组件库**：基于Tailwind自研组件
- **图标**：lucide-react
- **图表可视化**：echarts@5 + echarts-for-react
- **地图**：简单SVG/Canvas自定义海洋地图(无需外部地图服务)
- **后端**：无后端，纯前端Mock数据
- **数据持久化**：LocalStorage + Mock数据

## 3. 路由定义
| Route | 页面组件 | 用途 |
|-------|---------|------|
| / | Dashboard | 工作台仪表盘首页 |
| /blocks | BlockList | 勘查区块管理 |
| /voyages | VoyageList | 航次计划管理 |
| /voyages/:id | VoyageDetail | 航次详情与记录 |
| /sampling | SamplingList | 海底取样管理 |
| /sampling/analysis | SampleAnalysis | 样品分析数据 |
| /data/topography | TopographyData | 海底地形测量 |
| /data/ctd | CtdData | 温盐深CTD数据 |
| /data/environment | EnvironmentData | 环境基线调查 |
| /equipment/robots | RobotManagement | 水下机器人管理 |
| /equipment/maintenance | EquipmentMaintenance | 设备维护管理 |
| /assessment | ResourceAssessment | 资源量评估 |
| /reports | ReportGenerator | 报告生成 |

## 4. 数据模型

### 4.1 数据实体关系

```mermaid
erDiagram
    SURVEY_BLOCK ||--o{ VOYAGE : contains
    VOYAGE ||--o{ SAMPLING_RECORD : has
    VOYAGE ||--o{ CTD_DATA : has
    VOYAGE ||--o{ TOPOGRAPHY_DATA : has
    VOYAGE ||--o{ ENVIRONMENT_DATA : has
    VOYAGE ||--o{ EQUIPMENT_LOG : uses
    SAMPLING_RECORD ||--|| SAMPLE_ANALYSIS : produces
    SAMPLING_RECORD }o--|| SURVEY_BLOCK : belongs_to
    EQUIPMENT ||--o{ EQUIPMENT_LOG : has
    EQUIPMENT ||--o{ MAINTENANCE_RECORD : has
    RESOURCE_ASSESSMENT }o--|| SURVEY_BLOCK : evaluates
    REPORT ||--o{ VOYAGE : references

    SURVEY_BLOCK {
        string id PK
        string name
        string code
        number area_km2
        string coordinates
        string status
        string depth_range
        date created_at
    }
    VOYAGE {
        string id PK
        string name
        string block_id FK
        date start_date
        date end_date
        string status
        string vessel
        string team_members
        text objectives
    }
    SAMPLING_RECORD {
        string id PK
        string voyage_id FK
        string block_id FK
        datetime sample_time
        number longitude
        number latitude
        number depth
        string sample_type
        number weight_kg
        string description
    }
    SAMPLE_ANALYSIS {
        string id PK
        string sampling_id FK
        number mn_content
        number fe_content
        number ni_content
        number co_content
        number cu_content
        text remarks
        date analysis_date
    }
    CTD_DATA {
        string id PK
        string voyage_id FK
        number station
        number longitude
        number latitude
        json profile_data
        date measure_date
    }
    TOPOGRAPHY_DATA {
        string id PK
        string voyage_id FK
        json depth_grid
        string resolution
        date survey_date
    }
    ENVIRONMENT_DATA {
        string id PK
        string voyage_id FK
        string parameter_type
        number value
        string unit
        number longitude
        number latitude
        datetime measure_time
    }
    EQUIPMENT {
        string id PK
        string name
        string type
        string model
        string serial_number
        date purchase_date
        string status
        number total_usage_hours
    }
    EQUIPMENT_LOG {
        string id PK
        string equipment_id FK
        string voyage_id FK
        number usage_hours
        text operator
        text notes
        date log_date
    }
    MAINTENANCE_RECORD {
        string id PK
        string equipment_id FK
        string type
        date maintenance_date
        text description
        text technician
        string status
    }
    RESOURCE_ASSESSMENT {
        string id PK
        string block_id FK
        date assessment_date
        number estimated_tonnage
        number average_grade
        number confidence_level
        text methodology
        text results_summary
    }
    REPORT {
        string id PK
        string title
        string type
        array voyage_ids
        date created_date
        text content
        string status
    }
```

### 4.2 模拟数据说明
- 所有模块提供完整的Mock数据，覆盖3个勘查区块、5个航次、50+条取样记录
- 图表数据生成真实的深海探测数据特征曲线
- 设备管理包含4台ROV/AUV设备台账与维护记录
