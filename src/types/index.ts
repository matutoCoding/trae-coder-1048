export type BlockStatus = 'planned' | 'surveying' | 'completed' | 'archived';
export type VoyageStatus = 'planned' | 'in_progress' | 'completed' | 'cancelled';
export type EquipmentStatus = 'operational' | 'maintenance' | 'faulty' | 'retired';
export type SampleType = 'polymetallic_nodule' | 'sediment' | 'water' | 'rock';
export type MaintenanceType = 'routine' | 'repair' | 'upgrade' | 'inspection';
export type ReportType = 'voyage' | 'assessment' | 'annual' | 'special';
export type ReportStatus = 'draft' | 'reviewing' | 'approved' | 'published';

export interface SurveyBlock {
  id: string;
  name: string;
  code: string;
  area_km2: number;
  coordinates: number[][];
  status: BlockStatus;
  depth_range: string;
  min_depth: number;
  max_depth: number;
  created_at: string;
  description: string;
}

export interface Voyage {
  id: string;
  name: string;
  block_id: string;
  start_date: string;
  end_date: string;
  status: VoyageStatus;
  vessel: string;
  team_members: string[];
  objectives: string;
  progress: number;
}

export interface VoyageLog {
  id: string;
  voyage_id: string;
  timestamp: string;
  type: 'info' | 'warning' | 'event' | 'data';
  title: string;
  content: string;
  author: string;
}

export interface SamplingRecord {
  id: string;
  voyage_id: string;
  block_id: string;
  sample_time: string;
  longitude: number;
  latitude: number;
  depth: number;
  sample_type: SampleType;
  weight_kg: number;
  sample_code: string;
  description: string;
}

export interface SampleAnalysis {
  id: string;
  sampling_id: string;
  mn_content: number;
  fe_content: number;
  ni_content: number;
  co_content: number;
  cu_content: number;
  zn_content: number;
  moisture_content: number;
  analysis_date: string;
  analyst: string;
  remarks: string;
}

export interface CTDProfilePoint {
  depth: number;
  temperature: number;
  salinity: number;
  density: number;
  oxygen: number;
}

export interface CTDData {
  id: string;
  voyage_id: string;
  station: number;
  longitude: number;
  latitude: number;
  profile_data: CTDProfilePoint[];
  measure_date: string;
}

export interface DepthPoint {
  x: number;
  y: number;
  z: number;
}

export interface TopographyData {
  id: string;
  voyage_id: string;
  block_id: string;
  depth_grid: DepthPoint[];
  resolution: string;
  survey_date: string;
  bounds: { minLng: number; maxLng: number; minLat: number; maxLat: number };
}

export interface EnvironmentData {
  id: string;
  voyage_id: string;
  parameter_type: string;
  value: number;
  unit: string;
  longitude: number;
  latitude: number;
  depth: number;
  measure_time: string;
  station: number;
}

export interface Equipment {
  id: string;
  name: string;
  type: 'ROV' | 'AUV' | 'CTD' | 'Grab' | 'Sonar' | 'Other';
  model: string;
  serial_number: string;
  manufacturer: string;
  purchase_date: string;
  status: EquipmentStatus;
  total_usage_hours: number;
  max_depth_m: number;
  last_maintenance: string;
  next_maintenance: string;
  location: string;
  description: string;
}

export interface EquipmentLog {
  id: string;
  equipment_id: string;
  voyage_id: string;
  usage_hours: number;
  operator: string;
  notes: string;
  log_date: string;
}

export interface MaintenanceRecord {
  id: string;
  equipment_id: string;
  type: MaintenanceType;
  maintenance_date: string;
  description: string;
  technician: string;
  status: 'scheduled' | 'in_progress' | 'completed';
  cost: number;
  parts_replaced: string[];
}

export interface ResourceAssessment {
  id: string;
  block_id: string;
  assessment_date: string;
  estimated_tonnage: number;
  average_grade_mn: number;
  average_grade_ni: number;
  average_grade_co: number;
  average_grade_cu: number;
  confidence_level: number;
  methodology: string;
  results_summary: string;
  nodule_abundance: number;
  assessment_area: number;
}

export interface Report {
  id: string;
  title: string;
  type: ReportType;
  voyage_ids: string[];
  block_ids: string[];
  created_date: string;
  updated_date: string;
  content: string;
  status: ReportStatus;
  author: string;
  sections: ReportSection[];
}

export interface ReportSection {
  id: string;
  title: string;
  content: string;
  order: number;
}

export interface DashboardStats {
  totalBlocks: number;
  activeVoyages: number;
  totalSamples: number;
  totalEquipment: number;
  totalEstimatedTonnage: number;
  completedSurveys: number;
  recentActivities: ActivityItem[];
  monthlySamplingTrend: { month: string; count: number }[];
  blockStatusDistribution: { name: string; value: number }[];
  equipmentStatusDistribution: { name: string; value: number }[];
}

export interface ActivityItem {
  id: string;
  type: 'voyage' | 'sampling' | 'equipment' | 'assessment' | 'report' | 'data';
  title: string;
  description: string;
  timestamp: string;
  icon: string;
}
