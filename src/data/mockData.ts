import type {
  SurveyBlock, Voyage, VoyageLog, SamplingRecord, SampleAnalysis,
  CTDData, TopographyData, EnvironmentData, Equipment, EquipmentLog,
  MaintenanceRecord, ResourceAssessment, Report, DashboardStats, CTDProfilePoint
} from '@/types';

export const surveyBlocks: SurveyBlock[] = [
  {
    id: 'blk-001',
    name: '克拉里昂-克利珀顿区 A1',
    code: 'CCFZ-A1',
    area_km2: 75000,
    coordinates: [[-120, 10], [-115, 10], [-115, 15], [-120, 15]],
    status: 'surveying',
    depth_range: '4000-5500m',
    min_depth: 4000,
    max_depth: 5500,
    created_at: '2025-03-15',
    description: '东太平洋克拉里昂-克利珀顿断裂带重点勘查区块，多金属结核资源潜力巨大。'
  },
  {
    id: 'blk-002',
    name: '克拉里昂-克利珀顿区 B2',
    code: 'CCFZ-B2',
    area_km2: 62500,
    coordinates: [[-125, 8], [-120, 8], [-120, 13], [-125, 13]],
    status: 'completed',
    depth_range: '4200-5200m',
    min_depth: 4200,
    max_depth: 5200,
    created_at: '2025-02-10',
    description: '已完成初步勘查，结核丰度较高，进入详查阶段。'
  },
  {
    id: 'blk-003',
    name: '印度洋中脊 C3',
    code: 'IO-C3',
    area_km2: 45000,
    coordinates: [[70, -15], [75, -15], [75, -10], [70, -10]],
    status: 'planned',
    depth_range: '3500-4800m',
    min_depth: 3500,
    max_depth: 4800,
    created_at: '2025-04-20',
    description: '印度洋中脊硫化物勘查区块，计划2025年Q3启动勘查。'
  },
  {
    id: 'blk-004',
    name: '南太平洋海山 D4',
    code: 'SP-D4',
    area_km2: 38000,
    coordinates: [[-160, -20], [-155, -20], [-155, -15], [-160, -15]],
    status: 'surveying',
    depth_range: '1000-3000m',
    min_depth: 1000,
    max_depth: 3000,
    created_at: '2025-01-08',
    description: '富钴结壳勘查靶区，海山区地形复杂。'
  }
];

export const voyages: Voyage[] = [
  {
    id: 'voy-001',
    name: '大洋一号 DY45航次',
    block_id: 'blk-001',
    start_date: '2025-05-10',
    end_date: '2025-07-20',
    status: 'in_progress',
    vessel: '大洋一号',
    team_members: ['张伟', '李明', '王芳', '陈海洋', '刘深'],
    objectives: '开展CCFZ-A1区块多金属结核详查，完成地形测量、CTD剖面、海底取样等任务。',
    progress: 65
  },
  {
    id: 'voy-002',
    name: '海洋六号 HY6-2025航次',
    block_id: 'blk-002',
    start_date: '2025-03-01',
    end_date: '2025-04-30',
    status: 'completed',
    vessel: '海洋六号',
    team_members: ['赵洋', '孙波', '周磊', '吴冰'],
    objectives: '完成CCFZ-B2区块补充取样与环境基线调查。',
    progress: 100
  },
  {
    id: 'voy-003',
    name: '向阳红09 XYX09-Q3',
    block_id: 'blk-001',
    start_date: '2025-08-01',
    end_date: '2025-09-30',
    status: 'planned',
    vessel: '向阳红09',
    team_members: ['郑远', '钱潮', '孙岩'],
    objectives: 'CCFZ-A1区块第二航段勘查任务，重点ROV精细调查。',
    progress: 0
  },
  {
    id: 'voy-004',
    name: '蛟龙号 JL-2025-01',
    block_id: 'blk-004',
    start_date: '2025-04-15',
    end_date: '2025-06-15',
    status: 'in_progress',
    vessel: '蛟龙号母船',
    team_members: ['马潜', '韩深', '冯涛', '沈洋'],
    objectives: '南太平洋海山区富钴结壳勘查，载人深潜验证。',
    progress: 40
  },
  {
    id: 'voy-005',
    name: '大洋二号 DY52预研',
    block_id: 'blk-003',
    start_date: '2025-09-15',
    end_date: '2025-11-30',
    status: 'planned',
    vessel: '大洋二号',
    team_members: ['待定'],
    objectives: '印度洋中脊热液硫化物预查航次。',
    progress: 0
  }
];

export const voyageLogs: VoyageLog[] = [
  { id: 'log-001', voyage_id: 'voy-001', timestamp: '2025-06-18T08:30:00', type: 'info', title: '起航', content: '科考船从母港出发，航向CCFZ-A1区块。海况良好。', author: '张伟' },
  { id: 'log-002', voyage_id: 'voy-001', timestamp: '2025-06-19T14:20:00', type: 'data', title: '首站CTD数据采集完成', content: 'STA001站位CTD剖面数据采集成功，最大水深4980米。', author: '李明' },
  { id: 'log-003', voyage_id: 'voy-001', timestamp: '2025-06-20T10:15:00', type: 'event', title: '多金属结核取样成功', content: '箱式取样器在STA003站位获取多金属结核样品约120kg。', author: '王芳' },
  { id: 'log-004', voyage_id: 'voy-001', timestamp: '2025-06-21T22:45:00', type: 'warning', title: '设备告警', content: 'ROV光纤通信出现短暂中断，已排查恢复。', author: '陈海洋' },
  { id: 'log-005', voyage_id: 'voy-002', timestamp: '2025-04-25T16:00:00', type: 'info', title: '航次完成', content: 'HY6-2025航次所有任务完成，准备返航。', author: '赵洋' },
  { id: 'log-006', voyage_id: 'voy-004', timestamp: '2025-06-10T09:00:00', type: 'event', title: '载人深潜第12潜次', content: '蛟龙号完成第12潜次，最大下潜深度2860米，获取结壳样品。', author: '马潜' }
];

const generateSampleCode = (i: number) => `SMP-${String(2025).slice(2)}-${String(i).padStart(4, '0')}`;
const sampleTypes = ['polymetallic_nodule', 'sediment', 'rock', 'water'] as const;
const sampleTypeLabels: Record<string, string> = {
  polymetallic_nodule: '多金属结核', sediment: '沉积物', rock: '岩石', water: '海水'
};

export const samplingRecords: SamplingRecord[] = Array.from({ length: 56 }, (_, i) => {
  const isNodule = i < 42;
  const type = isNodule ? 'polymetallic_nodule' : sampleTypes[i % 4];
  const block = i < 35 ? 'blk-001' : (i < 48 ? 'blk-002' : 'blk-004');
  const voyage = i < 25 ? 'voy-001' : (i < 40 ? 'voy-002' : 'voy-004');
  return {
    id: `smp-${String(i + 1).padStart(3, '0')}`,
    voyage_id: voyage,
    block_id: block,
    sample_time: `2025-${String(4 + Math.floor(i / 20)).padStart(2, '0')}-${String(((i % 28) + 1)).padStart(2, '0')}T${String(8 + (i % 12)).padStart(2, '0')}:${String((i * 7) % 60).padStart(2, '0')}:00`,
    longitude: block === 'blk-001' ? -118 + (i % 10) * 0.3 : (block === 'blk-002' ? -123 + (i % 8) * 0.35 : -158 + (i % 6) * 0.4),
    latitude: block === 'blk-001' ? 11 + (i % 7) * 0.4 : (block === 'blk-002' ? 9 + (i % 6) * 0.5 : -18 + (i % 5) * 0.6),
    depth: isNodule ? 4200 + (i * 23) % 1200 : 1500 + (i * 41) % 3000,
    sample_type: type,
    weight_kg: isNodule ? 50 + (i * 11) % 80 : 5 + (i * 3) % 20,
    sample_code: generateSampleCode(i + 1),
    description: `${sampleTypeLabels[type]}样品，${block === 'blk-001' ? 'CCFZ-A1' : block === 'blk-002' ? 'CCFZ-B2' : 'SP-D4'}区块第${(i % 20) + 1}站位。`
  };
});

export const sampleAnalyses: SampleAnalysis[] = samplingRecords
  .filter(s => s.sample_type === 'polymetallic_nodule')
  .slice(0, 35)
  .map((s, i) => ({
    id: `ana-${String(i + 1).padStart(3, '0')}`,
    sampling_id: s.id,
    mn_content: +(24 + (i * 0.7) % 12).toFixed(2),
    fe_content: +(5 + (i * 0.3) % 4).toFixed(2),
    ni_content: +(1.1 + (i * 0.08) % 0.9).toFixed(3),
    co_content: +(0.25 + (i * 0.03) % 0.35).toFixed(3),
    cu_content: +(0.8 + (i * 0.05) % 0.6).toFixed(3),
    zn_content: +(0.05 + (i * 0.01) % 0.08).toFixed(3),
    moisture_content: +(8 + (i * 0.2) % 5).toFixed(1),
    analysis_date: `2025-${String(5 + Math.floor(i / 18)).padStart(2, '0')}-${String(((i % 28) + 1)).padStart(2, '0')}`,
    analyst: ['王芳', '李明', '陈海洋'][i % 3],
    remarks: i % 7 === 0 ? '样品品位较高，值得重点关注。' : '常规分析完成。'
  }));

function generateCTDProfile(): CTDProfilePoint[] {
  const points: CTDProfilePoint[] = [];
  for (let d = 0; d <= 5000; d += 50) {
    const temp = d < 200 ? (25 - d * 0.11) : (3.2 - (d - 200) * 0.0006);
    const sal = d < 150 ? (34.5 + d * 0.002) : (34.7 + Math.sin(d / 800) * 0.15);
    const sigma = 1024 + d * 0.0008;
    const oxy = d < 100 ? (6.5 - d * 0.005) : (4.5 + Math.sin(d / 600) * 0.8);
    points.push({
      depth: d,
      temperature: +temp.toFixed(3),
      salinity: +sal.toFixed(3),
      density: +sigma.toFixed(3),
      oxygen: +oxy.toFixed(3)
    });
  }
  return points;
}

export const ctdDataList: CTDData[] = Array.from({ length: 18 }, (_, i) => ({
  id: `ctd-${String(i + 1).padStart(3, '0')}`,
  voyage_id: i < 10 ? 'voy-001' : (i < 15 ? 'voy-002' : 'voy-004'),
  station: i + 1,
  longitude: i < 10 ? -118.5 + i * 0.25 : (i < 15 ? -123 + (i - 10) * 0.4 : -158 + (i - 15) * 0.5),
  latitude: i < 10 ? 11.5 + (i % 5) * 0.35 : (i < 15 ? 10 + (i - 10) * 0.4 : -17 + (i - 15) * 0.45),
  profile_data: generateCTDProfile(),
  measure_date: `2025-${String(5 + Math.floor(i / 10)).padStart(2, '0')}-${String(((i * 3) % 28) + 1).padStart(2, '0')}`
}));

function generateDepthGrid(): { x: number; y: number; z: number }[] {
  const grid: { x: number; y: number; z: number }[] = [];
  for (let i = 0; i < 20; i++) {
    for (let j = 0; j < 20; j++) {
      const baseDepth = 4500;
      const variation = Math.sin(i / 3) * 300 + Math.cos(j / 4) * 250 + Math.sin((i + j) / 5) * 180;
      grid.push({ x: i, y: j, z: baseDepth + variation + (i * j) % 50 });
    }
  }
  return grid;
}

export const topographyDataList: TopographyData[] = [
  {
    id: 'topo-001',
    voyage_id: 'voy-001',
    block_id: 'blk-001',
    depth_grid: generateDepthGrid(),
    resolution: '100m x 100m',
    survey_date: '2025-06-15',
    bounds: { minLng: -119, maxLng: -117, minLat: 11, maxLat: 13 }
  },
  {
    id: 'topo-002',
    voyage_id: 'voy-002',
    block_id: 'blk-002',
    depth_grid: generateDepthGrid(),
    resolution: '100m x 100m',
    survey_date: '2025-04-10',
    bounds: { minLng: -124, maxLng: -122, minLat: 9, maxLat: 11 }
  }
];

const envParams = [
  { type: '溶解氧', unit: 'mg/L', base: 4.5, range: 2.5 },
  { type: 'pH值', unit: '', base: 7.8, range: 0.4 },
  { type: '浊度', unit: 'NTU', base: 2.5, range: 3 },
  { type: '硝酸盐', unit: 'μmol/L', base: 30, range: 20 },
  { type: '磷酸盐', unit: 'μmol/L', base: 2.5, range: 1.5 },
  { type: '叶绿素a', unit: 'mg/m³', base: 0.3, range: 0.5 },
];

export const environmentDataList: EnvironmentData[] = Array.from({ length: 72 }, (_, i) => {
  const param = envParams[i % envParams.length];
  return {
    id: `env-${String(i + 1).padStart(3, '0')}`,
    voyage_id: i < 48 ? 'voy-001' : 'voy-002',
    parameter_type: param.type,
    value: +(param.base + Math.sin(i / 5) * param.range + (i % 9) * 0.1).toFixed(3),
    unit: param.unit,
    longitude: -118.5 + (i % 12) * 0.2,
    latitude: 11 + Math.floor(i / 12) * 0.4,
    depth: 100 + (i % 10) * 400,
    measure_time: `2025-06-${String(((i % 28) + 1)).padStart(2, '0')}T${String(8 + (i % 10)).padStart(2, '0')}:00:00`,
    station: Math.floor(i / 6) + 1
  };
});

export const equipmentList: Equipment[] = [
  {
    id: 'eq-001', name: '海龙III ROV', type: 'ROV', model: 'Hailong-III',
    serial_number: 'HL-ROV-003', manufacturer: '中国船舶科学研究中心',
    purchase_date: '2022-06-15', status: 'operational', total_usage_hours: 1248,
    max_depth_m: 6000, last_maintenance: '2025-05-20', next_maintenance: '2025-08-20',
    location: '大洋一号', description: '6000米级无人遥控潜水器，配备高清摄像、多功能机械手。'
  },
  {
    id: 'eq-002', name: '潜龙三号 AUV', type: 'AUV', model: 'Qianlong-III',
    serial_number: 'QL-AUV-003', manufacturer: '沈阳自动化研究所',
    purchase_date: '2021-09-10', status: 'maintenance', total_usage_hours: 856,
    max_depth_m: 4500, last_maintenance: '2025-03-15', next_maintenance: '2025-06-20',
    location: '海洋六号', description: '4500米级自主水下航行器，用于海底微地形地貌测量。'
  },
  {
    id: 'eq-003', name: 'Sea-Bird SBE 911plus CTD', type: 'CTD', model: 'SBE 911plus',
    serial_number: 'SBE-911-0284', manufacturer: 'Sea-Bird Scientific',
    purchase_date: '2020-11-25', status: 'operational', total_usage_hours: 2156,
    max_depth_m: 6800, last_maintenance: '2025-06-01', next_maintenance: '2025-09-01',
    location: '大洋一号', description: '温盐深剖面仪，含溶解氧、浊度、叶绿素等多参数传感器。'
  },
  {
    id: 'eq-004', name: '深海多管取样器', type: 'Grab', model: 'MUC-8',
    serial_number: 'MUC-8-017', manufacturer: '自然资源部第一海洋所',
    purchase_date: '2023-03-08', status: 'operational', total_usage_hours: 423,
    max_depth_m: 6000, last_maintenance: '2025-05-10', next_maintenance: '2025-08-10',
    location: '大洋一号', description: '8管沉积物多管取样器，用于海底表层沉积物无扰动取样。'
  },
  {
    id: 'eq-005', name: 'EM122多波束测深系统', type: 'Sonar', model: 'EM122',
    serial_number: 'EM122-0512', manufacturer: 'Kongsberg',
    purchase_date: '2019-08-20', status: 'operational', total_usage_hours: 8750,
    max_depth_m: 11000, last_maintenance: '2025-04-18', next_maintenance: '2025-07-18',
    location: '大洋一号', description: '全海深多波束回声测深系统，用于高精度海底地形测量。'
  },
  {
    id: 'eq-006', name: '蛟龙号载人潜水器', type: 'Other', model: 'Jiaolong',
    serial_number: 'JL-HOV-001', manufacturer: '中船重工',
    purchase_date: '2012-06-01', status: 'operational', total_usage_hours: 1680,
    max_depth_m: 7000, last_maintenance: '2025-05-28', next_maintenance: '2025-08-28',
    location: '蛟龙号母船', description: '7000米级载人潜水器，可搭载3人执行深海科考任务。'
  },
  {
    id: 'eq-007', name: '奋斗者号载人潜水器', type: 'Other', model: 'Fendouzhe',
    serial_number: 'FDZ-HOV-001', manufacturer: '中船重工',
    purchase_date: '2020-11-30', status: 'operational', total_usage_hours: 920,
    max_depth_m: 11000, last_maintenance: '2025-06-05', next_maintenance: '2025-09-05',
    location: '探索一号', description: '万米级全海深载人潜水器，曾坐底马里亚纳海沟10909米。'
  },
  {
    id: 'eq-008', name: '深海摄像系统', type: 'Other', model: 'OCC-6000',
    serial_number: 'OCC-6000-012', manufacturer: 'Ocean Modules',
    purchase_date: '2022-12-10', status: 'faulty', total_usage_hours: 320,
    max_depth_m: 6000, last_maintenance: '2025-02-28', next_maintenance: '2025-06-30',
    location: '海洋六号', description: '深海高清拖曳摄像系统，当前存在图像传输故障待修。'
  }
];

export const equipmentLogs: EquipmentLog[] = equipmentList.slice(0, 5).flatMap((eq, ei) =>
  Array.from({ length: 4 }, (_, i) => ({
    id: `eql-${String(ei * 4 + i + 1).padStart(3, '0')}`,
    equipment_id: eq.id,
    voyage_id: i < 2 ? 'voy-001' : 'voy-002',
    usage_hours: 6 + (ei * 3 + i * 5) % 18,
    operator: ['陈海洋', '刘深', '马潜'][i % 3],
    notes: `${eq.name}执行第${i + 1}次下潜/作业任务，状态正常。`,
    log_date: `2025-0${5 + i % 2}-${String((i * 7 + ei * 3) % 28 + 1).padStart(2, '0')}`
  }))
);

export const maintenanceRecords: MaintenanceRecord[] = [
  {
    id: 'mt-001', equipment_id: 'eq-002', type: 'routine', maintenance_date: '2025-06-20',
    description: '潜龙三号季度例行保养：更换密封圈、检查推进器、校准传感器。',
    technician: '张工', status: 'in_progress', cost: 35000, parts_replaced: ['主密封圈x2', '推进器轴承x4']
  },
  {
    id: 'mt-002', equipment_id: 'eq-008', type: 'repair', maintenance_date: '2025-06-10',
    description: '深海摄像系统图像传输故障检修，疑似光纤模块损坏。',
    technician: '李工', status: 'scheduled', cost: 85000, parts_replaced: ['光纤传输模块x1']
  },
  {
    id: 'mt-003', equipment_id: 'eq-003', type: 'inspection', maintenance_date: '2025-06-01',
    description: 'SBE 911plus CTD传感器校准与年度检定。',
    technician: '王工', status: 'completed', cost: 12000, parts_replaced: []
  },
  {
    id: 'mt-004', equipment_id: 'eq-005', type: 'upgrade', maintenance_date: '2025-04-18',
    description: 'EM122多波束系统软件升级至最新版本V8.2。',
    technician: '赵工/Kongsberg远程', status: 'completed', cost: 28000, parts_replaced: []
  },
  {
    id: 'mt-005', equipment_id: 'eq-006', type: 'routine', maintenance_date: '2025-05-28',
    description: '蛟龙号航次前全面检查：压载、生命支持、通信系统。',
    technician: '蛟龙号保障团队', status: 'completed', cost: 120000, parts_replaced: ['蓄电池组x1']
  }
];

export const resourceAssessments: ResourceAssessment[] = [
  {
    id: 'ra-001', block_id: 'blk-001', assessment_date: '2025-06-10',
    estimated_tonnage: 385000000, average_grade_mn: 28.6, average_grade_ni: 1.42,
    average_grade_co: 0.38, average_grade_cu: 1.05, confidence_level: 68,
    methodology: '地质统计学法（克里金插值）结合体积法估算',
    results_summary: '基于已完成的65%勘查数据，CCFZ-A1区块预测多金属结核资源量约3.85亿吨，锰平均品位28.6%，镍+钴+铜综合品位2.85%，具备较高经济价值。',
    nodule_abundance: 12.8, assessment_area: 48750
  },
  {
    id: 'ra-002', block_id: 'blk-002', assessment_date: '2025-05-15',
    estimated_tonnage: 268000000, average_grade_mn: 30.2, average_grade_ni: 1.58,
    average_grade_co: 0.42, average_grade_cu: 1.18, confidence_level: 82,
    methodology: '传统体积法 + 地统计学验证',
    results_summary: 'CCFZ-B2区块已完成详查，资源量估算约2.68亿吨，整体品位优于A1区块，镍平均品位达1.58%，高品位区集中在区块中部。',
    nodule_abundance: 14.2, assessment_area: 62500
  },
  {
    id: 'ra-003', block_id: 'blk-004', assessment_date: '2025-05-28',
    estimated_tonnage: 45000000, average_grade_mn: 0, average_grade_ni: 0.52,
    average_grade_co: 0.85, average_grade_cu: 0.08, confidence_level: 35,
    methodology: '初步估算（基于有限取样数据）',
    results_summary: '南太平洋海山D4区块富钴结壳初步资源量估算约4500万吨，钴平均品位0.85%，远高于结核型矿床，但数据量有限，需进一步勘查。',
    nodule_abundance: 0, assessment_area: 15200
  }
];

export const reports: Report[] = [
  {
    id: 'rpt-001', title: 'CCFZ-A1区块2025年中期勘查报告',
    type: 'voyage', voyage_ids: ['voy-001'], block_ids: ['blk-001'],
    created_date: '2025-06-15', updated_date: '2025-06-18',
    content: '', status: 'draft', author: '张伟',
    sections: [
      { id: 'sec-1', title: '一、概述', content: '本报告总结了DY45航次截至目前的工作进展...', order: 1 },
      { id: 'sec-2', title: '二、调查方法与设备', content: '采用多波束测深、CTD剖面测量、箱式取样等方法...', order: 2 },
      { id: 'sec-3', title: '三、海底地形地貌', content: '测区整体水深位于4000-5500米之间，地形相对平缓...', order: 3 },
      { id: 'sec-4', title: '四、多金属结核特征', content: '已获取结核样品56件，平均丰度12.8 kg/m²...', order: 4 },
      { id: 'sec-5', title: '五、初步资源评价', content: '根据现有数据估算资源量约3.85亿吨...', order: 5 },
      { id: 'sec-6', title: '六、结论与建议', content: '建议继续开展后续详查工作...', order: 6 },
    ]
  },
  {
    id: 'rpt-002', title: 'CCFZ-B2区块资源量评估报告',
    type: 'assessment', voyage_ids: ['voy-002'], block_ids: ['blk-002'],
    created_date: '2025-05-15', updated_date: '2025-05-20',
    content: '', status: 'approved', author: '李明',
    sections: [
      { id: 'sec-a', title: '摘要', content: 'CCFZ-B2区块多金属结核资源量评估...', order: 1 },
      { id: 'sec-b', title: '数据基础', content: '基于HY6-2025航次及历史数据...', order: 2 },
      { id: 'sec-c', title: '评估方法', content: '采用体积法结合地质统计学...', order: 3 },
      { id: 'sec-d', title: '评估结果', content: '总资源量2.68亿吨，平均品位Mn 30.2%...', order: 4 },
    ]
  },
  {
    id: 'rpt-003', title: '2025年度勘查进展报告',
    type: 'annual', voyage_ids: ['voy-001', 'voy-002', 'voy-004'], block_ids: ['blk-001', 'blk-002', 'blk-004'],
    created_date: '2025-06-01', updated_date: '2025-06-18',
    content: '', status: 'reviewing', author: '项目办',
    sections: [
      { id: 's-1', title: '年度工作概述', content: '2025年度已执行3个航次，完成工作量...', order: 1 },
      { id: 's-2', title: '主要成果', content: '获取多金属结核样品、地形数据、环境数据...', order: 2 },
      { id: 's-3', title: '下半年计划', content: '继续执行DY45、XYX09、DY52航次...', order: 3 },
    ]
  }
];

export const dashboardStats: DashboardStats = {
  totalBlocks: surveyBlocks.length,
  activeVoyages: voyages.filter(v => v.status === 'in_progress').length,
  totalSamples: samplingRecords.length,
  totalEquipment: equipmentList.length,
  totalEstimatedTonnage: resourceAssessments.reduce((sum, r) => sum + r.estimated_tonnage, 0),
  completedSurveys: surveyBlocks.filter(b => b.status === 'completed').length,
  recentActivities: [
    { id: 'a1', type: 'sampling', title: '新样品记录', description: `SMP-${String(2025).slice(2)}-0056 多金属结核样品已录入`, timestamp: '2025-06-18T10:32:00', icon: 'flask' },
    { id: 'a2', type: 'voyage', title: '航次进度更新', description: 'DY45航次完成65%任务目标', timestamp: '2025-06-18T09:15:00', icon: 'ship' },
    { id: 'a3', type: 'equipment', title: '设备维护', description: '海龙III ROV完成航次间保养', timestamp: '2025-06-17T16:45:00', icon: 'wrench' },
    { id: 'a4', type: 'assessment', title: '资源评估完成', description: 'CCFZ-A1区块中期资源量评估发布', timestamp: '2025-06-17T14:20:00', icon: 'bar-chart' },
    { id: 'a5', type: 'report', title: '报告送审', description: '2025年度进展报告提交专家评审', timestamp: '2025-06-16T11:00:00', icon: 'file-text' },
    { id: 'a6', type: 'data', title: 'CTD数据采集', description: 'STA018站位温盐深剖面数据入库', timestamp: '2025-06-15T20:08:00', icon: 'waves' },
  ],
  monthlySamplingTrend: [
    { month: '2025-01', count: 32 },
    { month: '2025-02', count: 45 },
    { month: '2025-03', count: 68 },
    { month: '2025-04', count: 72 },
    { month: '2025-05', count: 95 },
    { month: '2025-06', count: 108 },
  ],
  blockStatusDistribution: [
    { name: '勘查中', value: 2 },
    { name: '已完成', value: 1 },
    { name: '计划中', value: 1 },
  ],
  equipmentStatusDistribution: [
    { name: '运行中', value: 6 },
    { name: '维护中', value: 1 },
    { name: '故障', value: 1 },
  ]
};
