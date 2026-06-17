import { create } from 'zustand';
import type {
  SurveyBlock, Voyage, VoyageLog, SamplingRecord, SampleAnalysis,
  CTDData, TopographyData, EnvironmentData, Equipment, EquipmentLog,
  MaintenanceRecord, ResourceAssessment, Report, DashboardStats
} from '@/types';
import {
  surveyBlocks, voyages, voyageLogs, samplingRecords, sampleAnalyses,
  ctdDataList, topographyDataList, environmentDataList, equipmentList,
  equipmentLogs, maintenanceRecords, resourceAssessments, reports, dashboardStats
} from '@/data/mockData';

interface AppState {
  surveyBlocks: SurveyBlock[];
  voyages: Voyage[];
  voyageLogs: VoyageLog[];
  samplingRecords: SamplingRecord[];
  sampleAnalyses: SampleAnalysis[];
  ctdDataList: CTDData[];
  topographyDataList: TopographyData[];
  environmentDataList: EnvironmentData[];
  equipmentList: Equipment[];
  equipmentLogs: EquipmentLog[];
  maintenanceRecords: MaintenanceRecord[];
  resourceAssessments: ResourceAssessment[];
  reports: Report[];
  dashboardStats: DashboardStats;
  selectedBlockId: string | null;
  selectedVoyageId: string | null;
  sidebarCollapsed: boolean;
  setSelectedBlockId: (id: string | null) => void;
  setSelectedVoyageId: (id: string | null) => void;
  toggleSidebar: () => void;
  addSamplingRecord: (record: SamplingRecord) => void;
  addVoyageLog: (log: VoyageLog) => void;
  addReport: (report: Report) => void;
  updateReport: (id: string, data: Partial<Report>) => void;
  updateMaintenanceStatus: (id: string, status: MaintenanceRecord['status']) => void;
}

export const useAppStore = create<AppState>((set) => ({
  surveyBlocks,
  voyages,
  voyageLogs,
  samplingRecords,
  sampleAnalyses,
  ctdDataList,
  topographyDataList,
  environmentDataList,
  equipmentList,
  equipmentLogs,
  maintenanceRecords,
  resourceAssessments,
  reports,
  dashboardStats,
  selectedBlockId: null,
  selectedVoyageId: null,
  sidebarCollapsed: false,
  setSelectedBlockId: (id) => set({ selectedBlockId: id }),
  setSelectedVoyageId: (id) => set({ selectedVoyageId: id }),
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
  addSamplingRecord: (record) => set((s) => ({
    samplingRecords: [record, ...s.samplingRecords],
    dashboardStats: { ...s.dashboardStats, totalSamples: s.dashboardStats.totalSamples + 1 }
  })),
  addVoyageLog: (log) => set((s) => ({ voyageLogs: [log, ...s.voyageLogs] })),
  addReport: (report) => set((s) => ({ reports: [report, ...s.reports] })),
  updateReport: (id, data) => set((s) => ({
    reports: s.reports.map(r => r.id === id ? { ...r, ...data, updated_date: new Date().toISOString().slice(0, 10) } : r)
  })),
  updateMaintenanceStatus: (id, status) => set((s) => ({
    maintenanceRecords: s.maintenanceRecords.map(m => m.id === id ? { ...m, status } : m)
  })),
}));
