import { useMemo, useState } from 'react';
import { useAppStore } from '@/store';
import { cn, formatDate, voyageStatusLabel, voyageStatusColor } from '@/lib/utils';
import ReactECharts from 'echarts-for-react';
import {
  Ship, Calendar, Users, Target, MapPin, ChevronRight,
  Anchor, Compass, Gauge, User
} from 'lucide-react';
import type { Voyage } from '@/types';

export default function VoyageList() {
  const { voyages, surveyBlocks } = useAppStore();
  const [selectedId, setSelectedId] = useState<string | null>(voyages[0]?.id || null);

  const sortedVoyages = useMemo(
    () => [...voyages].sort((a, b) => new Date(a.start_date).getTime() - new Date(b.start_date).getTime()),
    [voyages]
  );

  const selectedVoyage = sortedVoyages.find(v => v.id === selectedId);
  const selectedBlock = surveyBlocks.find(b => b.id === selectedVoyage?.block_id);

  const timelineOption = useMemo(() => {
    const sorted = [...voyages].sort((a, b) => new Date(a.start_date).getTime() - new Date(b.start_date).getTime());
    return {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'item',
        backgroundColor: 'rgba(15, 23, 42, 0.95)',
        borderColor: 'rgba(14, 124, 134, 0.3)',
        textStyle: { color: '#E2E8F0' },
        formatter: (p: any) => {
          const v = sorted[p.dataIndex];
          return `<b>${v.name}</b><br/>状态: ${voyageStatusLabel[v.status]}<br/>${v.start_date} ~ ${v.end_date}`;
        }
      },
      grid: { left: 60, right: 40, top: 40, bottom: 30 },
      xAxis: {
        type: 'time',
        axisLine: { lineStyle: { color: 'rgba(148, 163, 184, 0.2)' } },
        axisLabel: { color: '#94A3B8', fontSize: 11 },
        splitLine: { lineStyle: { color: 'rgba(148, 163, 184, 0.08)' } }
      },
      yAxis: {
        type: 'category',
        data: sorted.map(v => v.vessel),
        axisLine: { lineStyle: { color: 'rgba(148, 163, 184, 0.2)' } },
        axisLabel: { color: '#94A3B8', fontSize: 11 },
        splitLine: { show: false }
      },
      series: [{
        type: 'custom',
        renderItem: (_: any, params: any) => {
          const v = sorted[params.dataIndex];
          const start = new Date(v.start_date).getTime();
          const end = new Date(v.end_date).getTime();
          return {
            type: 'group',
            children: [
              {
                type: 'rect',
                shape: { x: params.coordSys.dataToPoint([start, 0])[0], y: params.coordSys.dataToPoint([0, 0])[1] - 8, width: params.coordSys.dataToPoint([end, 0])[0] - params.coordSys.dataToPoint([start, 0])[0], height: 16 },
                style: {
                  fill: v.status === 'completed' ? 'rgba(16, 185, 129, 0.6)' : v.status === 'in_progress' ? 'rgba(14, 124, 134, 0.6)' : v.status === 'planned' ? 'rgba(37, 99, 235, 0.4)' : 'rgba(239, 68, 68, 0.4)',
                  stroke: v.status === 'completed' ? '#10B981' : v.status === 'in_progress' ? '#0E7C86' : v.status === 'planned' ? '#2563EB' : '#EF4444',
                  lineWidth: 1,
                  strokeDashArray: v.status === 'planned' ? [4, 4] : null
                }
              }
            ]
          };
        },
        data: sorted.map(() => 0),
        encode: { x: [0, 1], y: 0 }
      },
      ...sorted.map((v, i) => {
        const color = v.status === 'completed' ? '#10B981' : v.status === 'in_progress' ? '#0E7C86' : v.status === 'planned' ? '#2563EB' : '#EF4444';
        return {
          type: 'scatter',
          name: v.name,
          coordinateSystem: 'cartesian2d',
          xAxisIndex: 0,
          yAxisIndex: 0,
          symbolSize: v.id === selectedId ? 14 : 10,
          data: [[new Date(v.start_date).getTime() + (new Date(v.end_date).getTime() - new Date(v.start_date).getTime()) / 2, i]],
          itemStyle: { color, borderColor: '#fff', borderWidth: 2 },
          emphasis: { scale: 1.3 }
        } as any;
      })
      ]
    };
  }, [voyages, selectedId]);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-gradient-to-br from-ocean-500/30 to-deep-500/20 border border-ocean-500/30">
            <Ship className="w-6 h-6 text-ocean-300" />
          </div>
          <div>
            <h1 className="text-2xl font-bold font-display text-white">航次管理</h1>
            <p className="text-sm text-slate-400">深海勘查航次计划与执行监控</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button className="btn-secondary text-sm flex items-center gap-2">
            <Calendar className="w-4 h-4" /> 筛选
          </button>
          <button className="btn-primary text-sm flex items-center gap-2">
            <Anchor className="w-4 h-4" /> 新建航次
          </button>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-12 glass-card p-5">
          <div className="flex items-center gap-2 mb-4">
            <Compass className="w-5 h-5 text-ocean-400" />
            <h2 className="section-title">航次时间线</h2>
          </div>
          <ReactECharts option={timelineOption} style={{ height: 220 }} theme="dark" />
        </div>

        <div className="col-span-12 lg:col-span-7 space-y-4">
          <div className="flex items-center gap-2">
            <Gauge className="w-5 h-5 text-ocean-400" />
            <h2 className="section-title">航次列表</h2>
          </div>
          <div className="space-y-3">
            {sortedVoyages.map(v => {
              const block = surveyBlocks.find(b => b.id === v.block_id);
              return (
                <div
                  key={v.id}
                  onClick={() => setSelectedId(v.id)}
                  className={cn(
                    'glass-card-hover p-5 cursor-pointer',
                    v.id === selectedId && 'border-ocean-400/50 bg-white/10'
                  )}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-lg font-semibold text-white">{v.name}</h3>
                        <span className={cn('badge border', voyageStatusColor[v.status])}>
                          {voyageStatusLabel[v.status]}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-slate-400">
                        <span className="flex items-center gap-1"><Ship className="w-3.5 h-3.5" />{v.vessel}</span>
                        <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{block?.code}</span>
                        <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />{formatDate(v.start_date)} ~ {formatDate(v.end_date)}</span>
                      </div>
                    </div>
                    <ChevronRight className={cn('w-5 h-5 text-slate-500 transition-transform', v.id === selectedId && 'rotate-90 text-ocean-400')} />
                  </div>
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="text-slate-400">任务进度</span>
                      <span className="font-display font-semibold text-ocean-300">{v.progress}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-white/5 overflow-hidden">
                      <div
                        className={cn(
                          'h-full rounded-full transition-all duration-500',
                          v.status === 'completed' ? 'bg-gradient-to-r from-emerald-500 to-emerald-400' :
                          v.status === 'in_progress' ? 'bg-gradient-to-r from-ocean-500 to-ocean-400' :
                          'bg-gradient-to-r from-deep-500 to-deep-400'
                        )}
                        style={{ width: `${v.progress}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="col-span-12 lg:col-span-5 space-y-4">
          {selectedVoyage && (
            <>
              <div className="glass-card p-5">
                <div className="flex items-center gap-2 mb-4">
                  <Target className="w-5 h-5 text-ocean-400" />
                  <h2 className="section-title">航次详情</h2>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between py-2 border-b border-white/5">
                    <span className="text-slate-400 text-sm">航次名称</span>
                    <span className="text-white font-medium">{selectedVoyage.name}</span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-white/5">
                    <span className="text-slate-400 text-sm">考察区块</span>
                    <span className="text-white">{selectedBlock?.name || '-'}</span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-white/5">
                    <span className="text-slate-400 text-sm">执行船舶</span>
                    <span className="text-white">{selectedVoyage.vessel}</span>
                  </div>
                  <div className="py-2">
                    <span className="text-slate-400 text-sm">任务目标</span>
                    <p className="text-slate-200 text-sm mt-1.5 leading-relaxed">{selectedVoyage.objectives}</p>
                  </div>
                </div>
              </div>

              <div className="glass-card p-5">
                <div className="flex items-center gap-2 mb-4">
                  <Users className="w-5 h-5 text-ocean-400" />
                  <h2 className="section-title">人员分配 <span className="text-slate-400 font-sans text-sm font-normal ml-2">({selectedVoyage.team_members.length}人)</span></h2>
                </div>
                <div className="space-y-2.5">
                  {selectedVoyage.team_members.map((member, i) => (
                    <div key={i} className="flex items-center gap-3 p-2.5 rounded-lg bg-white/5 hover:bg-white/10 transition-colors">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-ocean-500/40 to-deep-500/40 flex items-center justify-center border border-ocean-500/30">
                        <User className="w-4 h-4 text-ocean-300" />
                      </div>
                      <div className="flex-1">
                        <div className="text-white font-medium text-sm">{member}</div>
                        <div className="text-xs text-slate-400">{i === 0 ? '首席科学家' : i === 1 ? '副首席' : '科考队员'}</div>
                      </div>
                      <span className={cn('badge border', i === 0 ? 'bg-ocean-500/20 text-ocean-300 border-ocean-500/30' : 'bg-slate-500/20 text-slate-300 border-slate-500/30')}>
                        {i === 0 ? '负责' : '参与'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
