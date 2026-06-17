import { useState } from 'react';
import { Wrench, Calendar, User, DollarSign, Filter, ChevronDown, ChevronUp, CheckCircle2, Clock as ClockIcon, PlayCircle } from 'lucide-react';
import { useAppStore } from '@/store';
import { cn, maintenanceTypeLabel, formatDate, formatNumber } from '@/lib/utils';
import type { MaintenanceType } from '@/types';

const maintenanceStatusLabel: Record<string, string> = {
  scheduled: '待执行',
  in_progress: '进行中',
  completed: '已完成',
};

const maintenanceStatusColor: Record<string, string> = {
  scheduled: 'bg-slate-500/20 text-slate-300 border-slate-500/30',
  in_progress: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
  completed: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
};

const maintenanceStatusIcon: Record<string, typeof ClockIcon> = {
  scheduled: ClockIcon,
  in_progress: PlayCircle,
  completed: CheckCircle2,
};

const maintenanceTypeColor: Record<string, string> = {
  routine: 'bg-ocean-500/20 text-ocean-300 border-ocean-500/30',
  repair: 'bg-red-500/20 text-red-300 border-red-500/30',
  upgrade: 'bg-deep-500/20 text-deep-300 border-deep-500/30',
  inspection: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
};

export default function EquipmentMaintenance() {
  const { maintenanceRecords, equipmentList, updateMaintenanceStatus } = useAppStore();
  const [typeFilter, setTypeFilter] = useState<MaintenanceType | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filteredRecords = maintenanceRecords.filter((r) => {
    if (typeFilter !== 'all' && r.type !== typeFilter) return false;
    if (statusFilter !== 'all' && r.status !== statusFilter) return false;
    return true;
  });

  const getEquipmentName = (id: string) => equipmentList.find((e) => e.id === id)?.name || id;

  const stats = [
    { label: '待执行', value: maintenanceRecords.filter(r => r.status === 'scheduled').length, icon: ClockIcon, color: 'text-slate-400', bg: 'bg-slate-500/20' },
    { label: '进行中', value: maintenanceRecords.filter(r => r.status === 'in_progress').length, icon: PlayCircle, color: 'text-amber-400', bg: 'bg-amber-500/20' },
    { label: '已完成', value: maintenanceRecords.filter(r => r.status === 'completed').length, icon: CheckCircle2, color: 'text-emerald-400', bg: 'bg-emerald-500/20' },
    { label: '本月费用', value: '¥' + formatNumber(maintenanceRecords.reduce((s, r) => s + r.cost, 0), 0), icon: DollarSign, color: 'text-ocean-400', bg: 'bg-ocean-500/20' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-white">设备维护</h1>
          <p className="text-sm text-slate-400 mt-1">管理深海设备维护记录与进度追踪</p>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="relative overflow-hidden rounded-xl border border-white/10 bg-abyss-light/60 backdrop-blur p-4">
            <div className="flex items-center gap-3">
              <div className={cn('w-10 h-10 rounded-lg border flex items-center justify-center', s.bg, s.color.replace('text-', 'border-').replace('400', '500/30'))}>
                <s.icon className={cn('w-5 h-5', s.color)} />
              </div>
              <div>
                <p className="text-xs text-slate-400">{s.label}</p>
                <p className="text-2xl font-bold text-white">{s.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3 p-4 rounded-xl border border-white/10 bg-abyss-light/60 backdrop-blur">
        <div className="flex items-center gap-2 text-slate-400">
          <Filter className="w-4 h-4" />
          <span className="text-sm">筛选:</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {(['all', 'routine', 'repair', 'upgrade', 'inspection'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTypeFilter(t)}
              className={cn(
                'text-xs px-3 py-1.5 rounded-md border transition-all',
                typeFilter === t
                  ? 'bg-ocean-500/30 text-ocean-200 border-ocean-500/50'
                  : 'bg-white/5 text-slate-400 border-white/10 hover:text-white hover:border-white/20'
              )}
            >
              {t === 'all' ? '全部类型' : maintenanceTypeLabel[t]}
            </button>
          ))}
        </div>
        <div className="h-5 w-px bg-white/10" />
        <div className="flex flex-wrap gap-2">
          {(['all', 'scheduled', 'in_progress', 'completed'] as const).map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={cn(
                'text-xs px-3 py-1.5 rounded-md border transition-all',
                statusFilter === s
                  ? 'bg-ocean-500/30 text-ocean-200 border-ocean-500/50'
                  : 'bg-white/5 text-slate-400 border-white/10 hover:text-white hover:border-white/20'
              )}
            >
              {s === 'all' ? '全部状态' : maintenanceStatusLabel[s]}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-white/10 bg-abyss-light/60 backdrop-blur overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10 bg-white/[0.02]">
                <th className="text-left text-xs font-medium text-slate-400 px-5 py-3">设备名称</th>
                <th className="text-left text-xs font-medium text-slate-400 px-5 py-3">维护类型</th>
                <th className="text-left text-xs font-medium text-slate-400 px-5 py-3">日期</th>
                <th className="text-left text-xs font-medium text-slate-400 px-5 py-3">技术人员</th>
                <th className="text-left text-xs font-medium text-slate-400 px-5 py-3">费用</th>
                <th className="text-left text-xs font-medium text-slate-400 px-5 py-3">进度状态</th>
                <th className="text-left text-xs font-medium text-slate-400 px-5 py-3 w-8"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredRecords.map((r) => {
                const StatusIcon = maintenanceStatusIcon[r.status];
                const isExpanded = expandedId === r.id;
                return (
                  <>
                    <tr key={r.id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-deep-500/30 to-ocean-500/30 flex items-center justify-center">
                            <Wrench className="w-4 h-4 text-ocean-300" />
                          </div>
                          <span className="text-sm text-white font-medium">{getEquipmentName(r.equipment_id)}</span>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span className={cn('text-xs px-2 py-1 rounded-md border', maintenanceTypeColor[r.type])}>
                          {maintenanceTypeLabel[r.type]}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2 text-sm text-slate-300">
                          <Calendar className="w-3.5 h-3.5 text-slate-500" />
                          {formatDate(r.maintenance_date)}
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2 text-sm text-slate-300">
                          <User className="w-3.5 h-3.5 text-slate-500" />
                          {r.technician}
                        </div>
                      </td>
                      <td className="px-5 py-4 text-sm text-white font-medium">¥{formatNumber(r.cost, 0)}</td>
                      <td className="px-5 py-4">
                        <button
                          onClick={() => {
                            const next = r.status === 'scheduled' ? 'in_progress' : r.status === 'in_progress' ? 'completed' : 'scheduled';
                            updateMaintenanceStatus(r.id, next);
                          }}
                          className={cn('flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-md border transition-all hover:brightness-110', maintenanceStatusColor[r.status])}
                        >
                          <StatusIcon className="w-3 h-3" />
                          {maintenanceStatusLabel[r.status]}
                        </button>
                      </td>
                      <td className="px-5 py-4">
                        <button
                          onClick={() => setExpandedId(isExpanded ? null : r.id)}
                          className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
                        >
                          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </button>
                      </td>
                    </tr>
                    {isExpanded && (
                      <tr>
                        <td colSpan={7} className="px-5 py-4 bg-white/[0.02] border-t border-white/5">
                          <div className="space-y-3">
                            <div>
                              <p className="text-xs text-slate-500 mb-1">维护描述</p>
                              <p className="text-sm text-slate-300">{r.description}</p>
                            </div>
                            {r.parts_replaced.length > 0 && (
                              <div>
                                <p className="text-xs text-slate-500 mb-1">更换部件</p>
                                <div className="flex flex-wrap gap-1.5">
                                  {r.parts_replaced.map((p, i) => (
                                    <span key={i} className="text-xs px-2 py-0.5 rounded bg-white/5 text-slate-300 border border-white/10">
                                      {p}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    )}
                  </>
                );
              })}
            </tbody>
          </table>
        </div>
        {filteredRecords.length === 0 && (
          <div className="py-16 text-center text-slate-500 text-sm">
            暂无符合条件的维护记录
          </div>
        )}
      </div>
    </div>
  );
}
