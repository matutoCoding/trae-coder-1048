import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const formatNumber = (num: number, decimals = 2): string => {
  if (num >= 100000000) return (num / 100000000).toFixed(decimals) + '亿';
  if (num >= 10000) return (num / 10000).toFixed(decimals) + '万';
  if (num >= 1000) return num.toLocaleString('zh-CN');
  return num.toFixed(decimals);
};

export const formatTonnage = (tonnes: number): string => {
  if (tonnes >= 100000000) return (tonnes / 100000000).toFixed(2) + ' 亿吨';
  if (tonnes >= 10000) return (tonnes / 10000).toFixed(2) + ' 万吨';
  return tonnes.toLocaleString('zh-CN') + ' 吨';
};

export const formatArea = (km2: number): string => {
  if (km2 >= 10000) return (km2 / 10000).toFixed(2) + ' 万km²';
  return km2.toLocaleString('zh-CN') + ' km²';
};

export const formatDateTime = (iso: string): string => {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export const formatDate = (iso: string): string => {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export const formatRelativeTime = (iso: string): string => {
  const now = new Date().getTime();
  const t = new Date(iso).getTime();
  const diff = now - t;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return '刚刚';
  if (mins < 60) return `${mins}分钟前`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}小时前`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}天前`;
  return formatDate(iso);
};

export const blockStatusLabel: Record<string, string> = {
  planned: '计划中', surveying: '勘查中', completed: '已完成', archived: '已归档'
};

export const blockStatusColor: Record<string, string> = {
  planned: 'bg-deep-500/20 text-deep-300 border-deep-500/30',
  surveying: 'bg-ocean-500/20 text-ocean-300 border-ocean-500/30',
  completed: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
  archived: 'bg-slate-500/20 text-slate-300 border-slate-500/30',
};

export const voyageStatusLabel: Record<string, string> = {
  planned: '计划中', in_progress: '执行中', completed: '已完成', cancelled: '已取消'
};

export const voyageStatusColor: Record<string, string> = {
  planned: 'bg-deep-500/20 text-deep-300 border-deep-500/30',
  in_progress: 'bg-ocean-500/20 text-ocean-300 border-ocean-500/30 animate-pulse-slow',
  completed: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
  cancelled: 'bg-red-500/20 text-red-300 border-red-500/30',
};

export const equipmentStatusLabel: Record<string, string> = {
  operational: '运行中', maintenance: '维护中', faulty: '故障', retired: '已退役'
};

export const equipmentStatusColor: Record<string, string> = {
  operational: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
  maintenance: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
  faulty: 'bg-red-500/20 text-red-300 border-red-500/30',
  retired: 'bg-slate-500/20 text-slate-300 border-slate-500/30',
};

export const sampleTypeLabel: Record<string, string> = {
  polymetallic_nodule: '多金属结核', sediment: '沉积物', rock: '岩石', water: '海水'
};

export const sampleTypeColor: Record<string, string> = {
  polymetallic_nodule: 'bg-ocean-500/20 text-ocean-300 border-ocean-500/30',
  sediment: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
  rock: 'bg-slate-500/20 text-slate-300 border-slate-500/30',
  water: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
};

export const maintenanceTypeLabel: Record<string, string> = {
  routine: '例行保养', repair: '故障维修', upgrade: '升级改造', inspection: '检查标定'
};

export const reportStatusLabel: Record<string, string> = {
  draft: '草稿', reviewing: '评审中', approved: '已批准', published: '已发布'
};

export const reportStatusColor: Record<string, string> = {
  draft: 'bg-slate-500/20 text-slate-300 border-slate-500/30',
  reviewing: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
  approved: 'bg-ocean-500/20 text-ocean-300 border-ocean-500/30',
  published: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
};

export const reportTypeLabel: Record<string, string> = {
  voyage: '航次报告', assessment: '资源评估', annual: '年度报告', special: '专题报告'
};

export const logTypeConfig: Record<string, { color: string; icon: string }> = {
  info: { color: 'text-deep-300 bg-deep-500/20', icon: 'info' },
  warning: { color: 'text-amber-300 bg-amber-500/20', icon: 'alert-triangle' },
  event: { color: 'text-ocean-300 bg-ocean-500/20', icon: 'activity' },
  data: { color: 'text-emerald-300 bg-emerald-500/20', icon: 'database' },
};

export const equipmentTypeLabel: Record<string, string> = {
  ROV: 'ROV遥控潜水器', AUV: 'AUV自主航行器', CTD: 'CTD温盐深仪',
  Grab: '取样设备', Sonar: '声纳系统', Other: '其他设备'
};
