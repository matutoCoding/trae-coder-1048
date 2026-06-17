import { useMemo, useState } from 'react';
import { useAppStore } from '@/store';
import { cn, formatDate, formatDateTime, formatRelativeTime, voyageStatusLabel, voyageStatusColor, logTypeConfig } from '@/lib/utils';
import ReactECharts from 'echarts-for-react';
import {
  Ship, Calendar, Users, Target, MapPin, ChevronRight,
  Anchor, Compass, Gauge, User, ScrollText, AlertTriangle,
  Info, Activity, Database, Plus, MessageSquare
} from 'lucide-react';
import type { Voyage, VoyageLog } from '@/types';

const logTypeIconMap: Record<string, typeof Info> = {
  info: Info,
  warning: AlertTriangle,
  event: Activity,
  data: Database,
};

const logTypeLabelMap: Record<string, string> = {
  info: '系统信息',
  warning: '告警',
  event: '现场事件',
  data: '数据采集',
};

export default function VoyageList() {
  const { voyages, surveyBlocks, voyageLogs } = useAppStore();
  const [selectedId, setSelectedId] = useState<string | null>(voyages[0]?.id || null);
  const [showAddLog, setShowAddLog] = useState(false);
  const [newLog, setNewLog] = useState({ type: 'info' as VoyageLog['type'], title: '', content: '' });

  const sortedVoyages = useMemo(
    () => [...voyages].sort((a, b) => new Date(a.start_date).getTime() - new Date(b.start_date).getTime()),
    [voyages]
  );

  const vessels = useMemo(() => {
    const set = new Set(sortedVoyages.map(v => v.vessel));
    return Array.from(set);
  }, [sortedVoyages]);

  const selectedVoyage = sortedVoyages.find(v => v.id === selectedId);
  const selectedBlock = surveyBlocks.find(b => b.id === selectedVoyage?.block_id);
  const selectedLogs = useMemo(
    () => voyageLogs.filter(l => l.voyage_id === selectedId).sort((a, b) =>
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    ),
    [voyageLogs, selectedId]
  );

  const timelineOption = useMemo(() => {
    const vesselY: Record<string, number> = {};
    vessels.forEach((v, i) => { vesselY[v] = i; });

    return {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'item',
        backgroundColor: 'rgba(15, 23, 42, 0.95)',
        borderColor: 'rgba(14, 124, 134, 0.3)',
        borderWidth: 1,
        textStyle: { color: '#E2E8F0', fontSize: 12 },
        formatter: (p: any) => {
          if (p.seriesType === 'custom' || p.seriesType === 'scatter') {
            const v = sortedVoyages.find(x => x.id === p.data?.voyageId);
            if (!v) return '';
            return `<div style="padding:4px 0">
              <b style="color:#0E7C86;font-size:13px">${v.name}</b><br/>
              <span style="color:#94A3B8">船舶：</span>${v.vessel}<br/>
              <span style="color:#94A3B8">状态：</span>${voyageStatusLabel[v.status]}<br/>
              <span style="color:#94A3B8">周期：</span>${v.start_date} ~ ${v.end_date}<br/>
              <span style="color:#94A3B8">进度：</span>${v.progress}%
            </div>`;
          }
          return '';
        }
      },
      grid: { left: 110, right: 50, top: 40, bottom: 40 },
      xAxis: {
        type: 'time',
        axisLine: { lineStyle: { color: 'rgba(148, 163, 184, 0.25)' } },
        axisLabel: { color: '#94A3B8', fontSize: 11, formatter: (d: number) => {
          const date = new Date(d);
          return `${date.getMonth() + 1}/${date.getDate()}`;
        }},
        splitLine: { lineStyle: { color: 'rgba(148, 163, 184, 0.08)', type: 'dashed' } }
      },
      yAxis: {
        type: 'category',
        data: vessels,
        axisLine: { lineStyle: { color: 'rgba(148, 163, 184, 0.25)' } },
        axisLabel: {
          color: '#E2E8F0',
          fontSize: 12,
          fontWeight: 500,
          formatter: (val: string) => `🚢 ${val}`
        },
        splitLine: { show: true, lineStyle: { color: 'rgba(148, 163, 184, 0.06)', type: 'dashed' } }
      },
      series: [
        ...sortedVoyages.map((v) => {
          const yIdx = vesselY[v.vessel];
          const start = new Date(v.start_date).getTime();
          const end = new Date(v.end_date).getTime();
          const isSelected = v.id === selectedId;
          const baseColor = v.status === 'completed' ? '#10B981'
            : v.status === 'in_progress' ? '#0E7C86'
            : v.status === 'planned' ? '#2563EB' : '#EF4444';
          return {
            type: 'custom',
            name: v.name,
            voyageId: v.id,
            renderItem: (_: any, params: any) => {
              const p1 = params.coordSys.dataToPoint([start, yIdx]);
              const p2 = params.coordSys.dataToPoint([end, yIdx]);
              const width = Math.max(p2[0] - p1[0], 20);
              const height = 26;
              const y = p1[1] - height / 2;
              return {
                type: 'group',
                children: [
                  isSelected ? {
                    type: 'rect',
                    shape: { x: p1[0] - 8, y: y - 6, width: width + 16, height: height + 12 },
                    style: {
                      fill: 'rgba(14, 124, 134, 0.12)',
                      stroke: '#0E7C86',
                      lineWidth: 2,
                      lineDash: [6, 4],
                      shadowBlur: 20,
                      shadowColor: 'rgba(14, 124, 134, 0.4)'
                    }
                  } : null,
                  {
                    type: 'rect',
                    shape: { x: p1[0], y, width, height, r: 6 },
                    style: {
                      fill: {
                        type: 'linear', x: 0, y: 0, x2: 1, y2: 0,
                        colorStops: [
                          { offset: 0, color: baseColor + (isSelected ? 'E0' : '90') },
                          { offset: 1, color: baseColor + (isSelected ? 'B0' : '60') }
                        ]
                      },
                      stroke: baseColor,
                      lineWidth: isSelected ? 2 : 1
                    }
                  },
                  {
                    type: 'text',
                    style: {
                      x: p1[0] + width / 2,
                      y: y + height / 2,
                      text: v.name.length > 10 ? v.name.slice(0, 10) + '…' : v.name,
                      textAlign: 'center',
                      textVerticalAlign: 'middle',
                      fill: '#fff',
                      fontSize: 11,
                      fontWeight: 600
                    }
                  },
                  v.status === 'in_progress' ? {
                    type: 'circle',
                    shape: { cx: p1[0] + (width * v.progress / 100), cy: y + height / 2, r: 6 },
                    style: { fill: '#fff', stroke: baseColor, lineWidth: 2, shadowBlur: 10, shadowColor: '#fff' }
                  } : null
                ].filter(Boolean) as any[]
              };
            },
            data: [{ value: [start, yIdx], voyageId: v.id }],
            onclick: () => setSelectedId(v.id)
          } as any;
        })
      ]
    };
  }, [voyages, vessels, selectedId]);

  const handleAddLog = () => {
    if (!selectedId || !newLog.title.trim()) return;
    const log: VoyageLog = {
      id: `log-${Date.now()}`,
      voyage_id: selectedId,
      timestamp: new Date().toISOString(),
      type: newLog.type,
      title: newLog.title,
      content: newLog.content,
      author: '项目管理员'
    };
    useAppStore.getState().addVoyageLog(log);
    setNewLog({ type: 'info', title: '', content: '' });
    setShowAddLog(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-gradient-to-br from-ocean-500/30 to-deep-500/20 border border-ocean-500/30">
            <Ship className="w-6 h-6 text-ocean-300" />
          </div>
          <div>
            <h1 className="text-2xl font-bold font-display text-white">航次管理</h1>
            <p className="text-sm text-slate-400">深海勘查航次计划、执行监控与日志记录</p>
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

      <div className="glass-card p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Compass className="w-5 h-5 text-ocean-400" />
            <h2 className="section-title">航次时间线（按船舶分组）</h2>
          </div>
          <div className="flex items-center gap-3 text-xs text-slate-400">
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />已完成</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-ocean-500 animate-pulse" />执行中</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-deep-500" />计划中</span>
          </div>
        </div>
        <ReactECharts
          option={timelineOption}
          style={{ height: Math.max(200, vessels.length * 80 + 60) }}
          theme="dark"
          onEvents={{
            click: (params: any) => {
              if (params.data?.voyageId) setSelectedId(params.data.voyageId);
            }
          }}
        />
      </div>

      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-12 lg:col-span-5 space-y-4">
          <div className="flex items-center gap-2">
            <Gauge className="w-5 h-5 text-ocean-400" />
            <h2 className="section-title">航次列表</h2>
            <span className="text-xs text-slate-500">共 {sortedVoyages.length} 个航次</span>
          </div>
          <div className="space-y-3 max-h-[700px] overflow-y-auto scrollbar-thin pr-1">
            {sortedVoyages.map(v => {
              const block = surveyBlocks.find(b => b.id === v.block_id);
              const logCount = voyageLogs.filter(l => l.voyage_id === v.id).length;
              return (
                <div
                  key={v.id}
                  onClick={() => setSelectedId(v.id)}
                  className={cn(
                    'glass-card-hover p-5 cursor-pointer transition-all duration-300 relative overflow-hidden',
                    v.id === selectedId && 'border-ocean-400/60 bg-white/10 shadow-[0_0_30px_rgba(14,124,134,0.15)]'
                  )}
                >
                  {v.id === selectedId && (
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-ocean-400 to-deep-500" />
                  )}
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                        <h3 className="text-lg font-semibold text-white">{v.name}</h3>
                        <span className={cn('badge border', voyageStatusColor[v.status])}>
                          {voyageStatusLabel[v.status]}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-slate-400 flex-wrap">
                        <span className="flex items-center gap-1"><Ship className="w-3.5 h-3.5" />{v.vessel}</span>
                        <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{block?.code}</span>
                        <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />{formatDate(v.start_date)}</span>
                        <span className="flex items-center gap-1"><MessageSquare className="w-3.5 h-3.5" />{logCount} 条日志</span>
                      </div>
                    </div>
                    <ChevronRight className={cn('w-5 h-5 text-slate-500 transition-all', v.id === selectedId && 'rotate-90 text-ocean-400')} />
                  </div>
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="text-slate-400">任务进度</span>
                      <span className="font-display font-semibold text-ocean-300">{v.progress}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-white/5 overflow-hidden">
                      <div
                        className={cn(
                          'h-full rounded-full transition-all duration-700',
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

        <div className="col-span-12 lg:col-span-7 space-y-4">
          {selectedVoyage && selectedBlock && (
            <div className="grid grid-cols-2 gap-4">
              <div className="glass-card p-4">
                <div className="flex items-center gap-2 mb-3"><Target className="w-4 h-4 text-ocean-400" /><span className="data-label">考察区块</span></div>
                <div className="text-white font-medium">{selectedBlock.name}</div>
                <div className="text-xs text-slate-500 mt-0.5">{selectedBlock.code} · {selectedBlock.depth_range}</div>
              </div>
              <div className="glass-card p-4">
                <div className="flex items-center gap-2 mb-3"><Users className="w-4 h-4 text-ocean-400" /><span className="data-label">团队规模</span></div>
                <div className="text-white font-medium text-lg font-display">{selectedVoyage.team_members.length}<span className="text-sm text-slate-400 ml-1">人</span></div>
                <div className="text-xs text-slate-500 mt-0.5">首席：{selectedVoyage.team_members[0]}</div>
              </div>
              <div className="glass-card p-4 col-span-2">
                <div className="flex items-center gap-2 mb-2"><Ship className="w-4 h-4 text-ocean-400" /><span className="data-label">任务目标</span></div>
                <p className="text-slate-200 text-sm leading-relaxed">{selectedVoyage.objectives}</p>
              </div>
            </div>
          )}

          <div className="glass-card flex flex-col overflow-hidden">
            <div className="p-4 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ScrollText className="w-5 h-5 text-ocean-400" />
                <h2 className="section-title">航次日志流</h2>
                <span className="badge border bg-ocean-500/15 text-ocean-300 border-ocean-500/30">
                  {selectedLogs.length} 条
                </span>
              </div>
              <button
                onClick={() => setShowAddLog(!showAddLog)}
                className="btn-secondary !py-1.5 !px-3 text-xs flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />添加日志
              </button>
            </div>

            {showAddLog && (
              <div className="p-4 border-b border-white/10 bg-abyss-light/40 animate-fade-in-up">
                <div className="grid grid-cols-2 gap-3 mb-3">
                  <select
                    value={newLog.type}
                    onChange={(e) => setNewLog({ ...newLog, type: e.target.value as VoyageLog['type'] })}
                    className="input-field text-sm"
                  >
                    <option value="info">ℹ️ 系统信息</option>
                    <option value="event">📌 现场事件</option>
                    <option value="data">📊 数据采集</option>
                    <option value="warning">⚠️ 告警</option>
                  </select>
                  <input
                    type="text" placeholder="日志标题..."
                    value={newLog.title}
                    onChange={(e) => setNewLog({ ...newLog, title: e.target.value })}
                    className="input-field text-sm"
                  />
                </div>
                <textarea
                  placeholder="详细内容..."
                  value={newLog.content}
                  onChange={(e) => setNewLog({ ...newLog, content: e.target.value })}
                  className="input-field text-sm mb-3 min-h-[72px] resize-none"
                />
                <div className="flex justify-end gap-2">
                  <button onClick={() => setShowAddLog(false)} className="btn-secondary text-sm !py-1.5 !px-4">取消</button>
                  <button onClick={handleAddLog} className="btn-primary text-sm !py-1.5 !px-4">保存日志</button>
                </div>
              </div>
            )}

            <div className="flex-1 overflow-y-auto scrollbar-thin max-h-[500px]">
              {selectedLogs.length === 0 ? (
                <div className="py-16 text-center">
                  <ScrollText className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                  <p className="text-slate-500 text-sm">暂无航次日志</p>
                  <p className="text-slate-600 text-xs mt-1">点击「添加日志」记录航次动态</p>
                </div>
              ) : (
                <div className="relative">
                  <div className="absolute left-[27px] top-2 bottom-2 w-px bg-gradient-to-b from-ocean-500/40 via-ocean-500/20 to-transparent" />
                  <div className="p-4 space-y-4">
                    {selectedLogs.map((log, idx) => {
                      const Icon = logTypeIconMap[log.type] || Info;
                      const cfg = logTypeConfig[log.type];
                      return (
                        <div key={log.id} className="relative pl-14 animate-fade-in-up" style={{ animationDelay: `${idx * 50}ms` }}>
                          <div className={cn(
                            'absolute left-0 top-0 w-11 h-11 rounded-xl flex items-center justify-center border backdrop-blur-sm',
                            cfg.color,
                            log.type === 'warning' && 'animate-pulse-slow'
                          )}>
                            <Icon className="w-5 h-5" />
                          </div>
                          <div className="glass-card-hover p-4">
                            <div className="flex items-start justify-between mb-2 gap-3">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1 flex-wrap">
                                  <h4 className="text-white font-medium">{log.title}</h4>
                                  <span className={cn('badge border text-[10px]', cfg.color)}>
                                    {logTypeLabelMap[log.type]}
                                  </span>
                                </div>
                                <div className="flex items-center gap-3 text-xs text-slate-500">
                                  <span className="flex items-center gap-1"><User className="w-3 h-3" />{log.author}</span>
                                  <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{formatDateTime(log.timestamp)}</span>
                                  <span className="text-ocean-400">{formatRelativeTime(log.timestamp)}</span>
                                </div>
                              </div>
                            </div>
                            {log.content && (
                              <p className="text-slate-300 text-sm leading-relaxed bg-abyss-dark/40 rounded-lg px-3 py-2 border border-white/5">
                                {log.content}
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
