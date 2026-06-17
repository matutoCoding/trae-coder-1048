import ReactECharts from 'echarts-for-react';
import {
  Layers, Ship, FlaskConical, Cpu, Gem, Activity,
  Anchor, Database, FileText, BarChart3, Wrench, Waves
} from 'lucide-react';
import { useAppStore } from '@/store';
import { cn, formatNumber, formatTonnage, formatRelativeTime } from '@/lib/utils';

const activityIconMap: Record<string, React.ElementType> = {
  voyage: Ship,
  sampling: FlaskConical,
  equipment: Wrench,
  assessment: BarChart3,
  report: FileText,
  data: Waves,
};

const statCards = [
  { key: 'totalBlocks', label: '勘查区块', unit: '个', icon: Layers, color: 'from-ocean-500 to-ocean-700' },
  { key: 'activeVoyages', label: '执行航次', unit: '个', icon: Ship, color: 'from-deep-500 to-deep-700' },
  { key: 'totalSamples', label: '样品总数', unit: '件', icon: FlaskConical, color: 'from-cyan-500 to-ocean-600' },
  { key: 'totalEquipment', label: '设备总数', unit: '台', icon: Cpu, color: 'from-indigo-500 to-deep-600' },
];

export default function Dashboard() {
  const { dashboardStats } = useAppStore();

  const lineOption = {
    backgroundColor: 'transparent',
    grid: { top: 40, right: 20, bottom: 30, left: 45 },
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(11, 18, 32, 0.95)',
      borderColor: 'rgba(14, 124, 134, 0.3)',
      textStyle: { color: '#E2E8F0' },
      formatter: '{b}<br/>取样数: {c} 件',
    },
    xAxis: {
      type: 'category',
      data: dashboardStats.monthlySamplingTrend.map(d => d.month.slice(5) + '月'),
      axisLine: { lineStyle: { color: 'rgba(255,255,255,0.1)' } },
      axisLabel: { color: '#94A3B8', fontFamily: 'Orbitron, sans-serif', fontSize: 11 },
      axisTick: { show: false },
    },
    yAxis: {
      type: 'value',
      axisLine: { show: false },
      axisLabel: { color: '#94A3B8', fontFamily: 'Orbitron, sans-serif', fontSize: 11 },
      splitLine: { lineStyle: { color: 'rgba(255,255,255,0.05)' } },
    },
    series: [{
      data: dashboardStats.monthlySamplingTrend.map(d => d.count),
      type: 'line',
      smooth: true,
      symbol: 'circle',
      symbolSize: 8,
      lineStyle: { width: 3, color: '#2E9DC2', shadowColor: 'rgba(46, 157, 194, 0.5)', shadowBlur: 10 },
      itemStyle: { color: '#2E9DC2', borderColor: '#0B1220', borderWidth: 2 },
      areaStyle: {
        color: {
          type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [
            { offset: 0, color: 'rgba(46, 157, 194, 0.4)' },
            { offset: 1, color: 'rgba(46, 157, 194, 0)' },
          ],
        },
      },
    }],
  };

  const pieCommon = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(11, 18, 32, 0.95)',
      borderColor: 'rgba(14, 124, 134, 0.3)',
      textStyle: { color: '#E2E8F0' },
    },
    legend: {
      orient: 'vertical',
      right: 10,
      top: 'center',
      textStyle: { color: '#94A3B8', fontSize: 12 },
      itemWidth: 10,
      itemHeight: 10,
    },
    series: [{
      type: 'pie',
      radius: ['50%', '72%'],
      center: ['35%', '50%'],
      avoidLabelOverlap: true,
      itemStyle: { borderColor: '#0B1220', borderWidth: 2, borderRadius: 4 },
      label: { show: false },
      emphasis: {
        label: { show: true, fontSize: 13, fontWeight: 600, color: '#fff', fontFamily: 'Orbitron, sans-serif' },
        itemStyle: { shadowBlur: 15, shadowColor: 'rgba(14, 124, 134, 0.5)' },
      },
    }],
  };

  const blockPieOption = {
    ...pieCommon,
    series: [{
      ...pieCommon.series[0],
      data: [
        { value: dashboardStats.blockStatusDistribution.find(d => d.name === '勘查中')?.value || 0, name: '勘查中', itemStyle: { color: '#0E7C86' } },
        { value: dashboardStats.blockStatusDistribution.find(d => d.name === '已完成')?.value || 0, name: '已完成', itemStyle: { color: '#10B981' } },
        { value: dashboardStats.blockStatusDistribution.find(d => d.name === '计划中')?.value || 0, name: '计划中', itemStyle: { color: '#2563EB' } },
      ],
    }],
  };

  const equipPieOption = {
    ...pieCommon,
    series: [{
      ...pieCommon.series[0],
      data: [
        { value: dashboardStats.equipmentStatusDistribution.find(d => d.name === '运行中')?.value || 0, name: '运行中', itemStyle: { color: '#10B981' } },
        { value: dashboardStats.equipmentStatusDistribution.find(d => d.name === '维护中')?.value || 0, name: '维护中', itemStyle: { color: '#F59E0B' } },
        { value: dashboardStats.equipmentStatusDistribution.find(d => d.name === '故障')?.value || 0, name: '故障', itemStyle: { color: '#EF4444' } },
      ],
    }],
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-white tracking-wider">勘查总览</h1>
          <p className="text-sm text-slate-400 mt-1">深海采矿勘查系统实时数据监控面板</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-ocean-300 font-display">
          <Activity className="w-4 h-4 animate-pulse" />
          <span>系统运行正常</span>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {statCards.map(card => {
          const Icon = card.icon;
          const value = dashboardStats[card.key as keyof typeof dashboardStats] as number;
          return (
            <div key={card.key} className="stat-card group">
              <div className={cn('absolute -right-8 -top-8 w-24 h-24 rounded-full bg-gradient-to-br opacity-20 blur-2xl group-hover:opacity-30 transition-opacity', card.color)} />
              <div className="flex items-start justify-between">
                <div className={cn('p-2.5 rounded-lg bg-gradient-to-br', card.color)}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
              </div>
              <div className="mt-4">
                <div className="data-label">{card.label}</div>
                <div className="flex items-baseline gap-1 mt-1">
                  <span className="data-value">{formatNumber(value, 0)}</span>
                  <span className="text-sm text-slate-400">{card.unit}</span>
                </div>
              </div>
            </div>
          );
        })}
        <div className="stat-card group">
          <div className="absolute -right-8 -top-8 w-24 h-24 rounded-full bg-gradient-to-br from-amber-500 to-orange-700 opacity-20 blur-2xl group-hover:opacity-30 transition-opacity" />
          <div className="flex items-start justify-between">
            <div className="p-2.5 rounded-lg bg-gradient-to-br from-amber-500 to-orange-600">
              <Gem className="w-5 h-5 text-white" />
            </div>
          </div>
          <div className="mt-4">
            <div className="data-label">估算资源量</div>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="data-value text-amber-300">{formatTonnage(dashboardStats.totalEstimatedTonnage).split(' ')[0]}</span>
              <span className="text-sm text-slate-400">{formatTonnage(dashboardStats.totalEstimatedTonnage).split(' ')[1]}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="section-title flex items-center gap-2">
              <Waves className="w-5 h-5 text-ocean-400" />
              月度取样趋势
            </h2>
            <span className="text-xs text-slate-500 font-display">单位：件</span>
          </div>
          <ReactECharts option={lineOption} style={{ height: 280 }} />
        </div>

        <div className="glass-card p-5">
          <div className="flex items-center gap-2 mb-4">
            <Anchor className="w-5 h-5 text-ocean-400" />
            <h2 className="section-title">区块状态分布</h2>
          </div>
          <ReactECharts option={blockPieOption} style={{ height: 220 }} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="glass-card p-5">
          <div className="flex items-center gap-2 mb-4">
            <Cpu className="w-5 h-5 text-ocean-400" />
            <h2 className="section-title">设备状态分布</h2>
          </div>
          <ReactECharts option={equipPieOption} style={{ height: 220 }} />
        </div>

        <div className="lg:col-span-2 glass-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="section-title flex items-center gap-2">
              <Database className="w-5 h-5 text-ocean-400" />
              最近活动
            </h2>
          </div>
          <div className="space-y-1 max-h-[280px] overflow-y-auto scrollbar-thin pr-2">
            {dashboardStats.recentActivities.map((activity, idx) => {
              const Icon = activityIconMap[activity.type] || Activity;
              return (
                <div
                  key={activity.id}
                  className="flex items-start gap-3 p-3 rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
                  style={{ animationDelay: `${idx * 60}ms` }}
                >
                  <div className="p-2 rounded-lg bg-ocean-500/15 shrink-0">
                    <Icon className="w-4 h-4 text-ocean-300" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-medium text-white truncate">{activity.title}</span>
                      <span className="text-xs text-slate-500 font-display shrink-0">
                        {formatRelativeTime(activity.timestamp)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5 truncate">{activity.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
