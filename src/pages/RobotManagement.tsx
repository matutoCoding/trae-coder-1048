import { Bot, Clock, Gauge, AlertTriangle, CheckCircle, Wrench, XCircle, MapPin, Activity } from 'lucide-react';
import { useAppStore } from '@/store';
import { cn, equipmentStatusLabel, equipmentStatusColor, equipmentTypeLabel, formatNumber, formatDate } from '@/lib/utils';

const statusDotColor: Record<string, string> = {
  operational: 'bg-emerald-400',
  maintenance: 'bg-amber-400',
  faulty: 'bg-red-400',
  retired: 'bg-slate-400',
};

const statusIcon: Record<string, typeof CheckCircle> = {
  operational: CheckCircle,
  maintenance: Wrench,
  faulty: AlertTriangle,
  retired: XCircle,
};

const typeIcon: Record<string, typeof Bot> = {
  ROV: Bot,
  AUV: Activity,
  CTD: Gauge,
  Grab: Bot,
  Sonar: Activity,
  Other: Bot,
};

export default function RobotManagement() {
  const { equipmentList } = useAppStore();

  const stats = [
    { label: '设备总数', value: equipmentList.length, icon: Bot, color: 'text-ocean-400' },
    { label: '运行中', value: equipmentList.filter(e => e.status === 'operational').length, icon: CheckCircle, color: 'text-emerald-400' },
    { label: '维护中', value: equipmentList.filter(e => e.status === 'maintenance').length, icon: Wrench, color: 'text-amber-400' },
    { label: '故障', value: equipmentList.filter(e => e.status === 'faulty').length, icon: AlertTriangle, color: 'text-red-400' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-white">水下机器人管理</h1>
          <p className="text-sm text-slate-400 mt-1">实时监控深海科考设备运行状态</p>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="relative overflow-hidden rounded-xl border border-white/10 bg-abyss-light/60 backdrop-blur p-4">
            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-ocean-500/10 to-transparent rounded-full -translate-y-8 translate-x-8" />
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center">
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

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {equipmentList.map((eq) => {
          const StatusIcon = statusIcon[eq.status];
          const TypeIcon = typeIcon[eq.type] || Bot;
          return (
            <div
              key={eq.id}
              className="group relative overflow-hidden rounded-xl border border-white/10 bg-abyss-light/60 backdrop-blur p-5 hover:border-ocean-500/40 transition-all duration-300 hover:shadow-lg hover:shadow-ocean-500/10"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-ocean-500/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-ocean-500/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

              <div className="relative">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-deep-500/30 to-ocean-500/30 border border-ocean-500/20 flex items-center justify-center">
                    <TypeIcon className="w-6 h-6 text-ocean-300" />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={cn('relative flex h-2.5 w-2.5')}>
                      <span className={cn('animate-ping absolute inline-flex h-full w-full rounded-full opacity-75', statusDotColor[eq.status])} />
                      <span className={cn('relative inline-flex rounded-full h-2.5 w-2.5', statusDotColor[eq.status])} />
                    </span>
                    <span className={cn('text-xs px-2 py-0.5 rounded-md border', equipmentStatusColor[eq.status])}>
                      {equipmentStatusLabel[eq.status]}
                    </span>
                  </div>
                </div>

                <h3 className="font-semibold text-white text-base mb-0.5">{eq.name}</h3>
                <p className="text-xs text-slate-400 mb-4">{equipmentTypeLabel[eq.type]} · {eq.model}</p>

                <div className="space-y-2.5 text-sm">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-slate-400">
                      <Clock className="w-3.5 h-3.5" />
                      <span>累计使用</span>
                    </div>
                    <span className="text-white font-medium">{formatNumber(eq.total_usage_hours, 0)} h</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-slate-400">
                      <Gauge className="w-3.5 h-3.5" />
                      <span>最大下潜</span>
                    </div>
                    <span className="text-ocean-300 font-medium">{formatNumber(eq.max_depth_m, 0)} m</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-slate-400">
                      <MapPin className="w-3.5 h-3.5" />
                      <span>当前位置</span>
                    </div>
                    <span className="text-white text-xs">{eq.location}</span>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between">
                  <div className="text-xs text-slate-500">
                    上次维护: <span className="text-slate-400">{formatDate(eq.last_maintenance)}</span>
                  </div>
                  <StatusIcon className={cn('w-4 h-4',
                    eq.status === 'operational' && 'text-emerald-400',
                    eq.status === 'maintenance' && 'text-amber-400',
                    eq.status === 'faulty' && 'text-red-400',
                    eq.status === 'retired' && 'text-slate-400',
                  )} />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
