import { useMemo, useState, useEffect, useRef } from 'react';
import { useAppStore } from '@/store';
import { cn, formatDate, formatDateTime, formatRelativeTime, voyageStatusLabel, voyageStatusColor, logTypeConfig } from '@/lib/utils';
import { useToast } from '@/components/Toast';
import ReactECharts from 'echarts-for-react';
import {
  Ship, Calendar, Users, Target, MapPin, ChevronRight,
  Anchor, Compass, Gauge, User, ScrollText, AlertTriangle,
  Info, Activity, Database, Plus, MessageSquare, Search,
  Filter, X, Circle, ZoomIn, Navigation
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

const logFilterOptions: { key: VoyageLog['type'] | 'all'; label: string; icon: typeof Info }[] = [
  { key: 'all', label: '全部', icon: Filter },
  { key: 'info', label: '系统信息', icon: Info },
  { key: 'event', label: '现场事件', icon: Activity },
  { key: 'data', label: '数据采集', icon: Database },
  { key: 'warning', label: '告警', icon: AlertTriangle },
];

export default function VoyageList() {
  const { voyages, surveyBlocks, voyageLogs, setSelectedVoyageId } = useAppStore();
  const { showToast } = useToast();
  const [selectedId, setSelectedId] = useState<string | null>(voyages[0]?.id || null);
  const [showAddLog, setShowAddLog] = useState(false);
  const [newLog, setNewLog] = useState({ type: 'info' as VoyageLog['type'], title: '', content: '' });
  const [logTypeFilter, setLogTypeFilter] = useState<VoyageLog['type'] | 'all'>('all');
  const [logKeyword, setLogKeyword] = useState('');
  const [highlightedLogId, setHighlightedLogId] = useState<string | null>(null);
  const logContainerRef = useRef<HTMLDivElement>(null);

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

  // 全部日志（用于全局搜索）
  const allLogs = useMemo(
    () => [...voyageLogs].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()),
    [voyageLogs]
  );

  // 当前航次日志，带筛选
  const selectedLogs = useMemo(() => {
    let list = voyageLogs.filter(l => l.voyage_id === selectedId);
    if (logTypeFilter !== 'all') list = list.filter(l => l.type === logTypeFilter);
    if (logKeyword.trim()) {
      const kw = logKeyword.trim().toLowerCase();
      list = list.filter(l =>
        l.title.toLowerCase().includes(kw) ||
        l.content.toLowerCase().includes(kw) ||
        l.author.toLowerCase().includes(kw)
      );
    }
    return list.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [voyageLogs, selectedId, logTypeFilter, logKeyword]);

  // 全局搜索：跨航次
  const globalSearchResults = useMemo(() => {
    if (!logKeyword.trim()) return [];
    const kw = logKeyword.trim().toLowerCase();
    return allLogs.filter(l =>
      l.title.toLowerCase().includes(kw) ||
      l.content.toLowerCase().includes(kw) ||
      l.author.toLowerCase().includes(kw)
    ).slice(0, 20);
  }, [allLogs, logKeyword]);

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
    if (!selectedId || !newLog.title.trim()) {
      showToast('error', '请填写日志标题');
      return;
    }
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
    showToast('success', '日志已添加', `${logTypeLabelMap[log.type]} · ${log.title}`);
  };

  const handleLogClick = (log: VoyageLog) => {
    // 切换到对应航次
    if (log.voyage_id !== selectedId) {
      setSelectedId(log.voyage_id);
      setSelectedVoyageId(log.voyage_id);
      showToast('info', '已定位到对应航次', voyages.find(v => v.id === log.voyage_id)?.name);
    }
    // 高亮日志并滚动
    setHighlightedLogId(log.id);
    setTimeout(() => {
      const el = document.getElementById(`log-item-${log.id}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 200);
    setTimeout(() => setHighlightedLogId(null), 3000);
    showToast('info', `日志时间：${formatDateTime(log.timestamp)}`, log.title);
  };

  const handleJumpToVoyageOfLog = (log: VoyageLog) => {
    setSelectedId(log.voyage_id);
    setSelectedVoyageId(log.voyage_id);
    setHighlightedLogId(log.id);
    showToast('success', '已跳转到对应航次', voyages.find(v => v.id === log.voyage_id)?.name);
  };

  // 日志类型统计（用于筛选栏显示数量）
  const logTypeStats = useMemo(() => {
    const stats: Record<string, number> = { all: 0 };
    voyageLogs.filter(l => l.voyage_id === selectedId).forEach(l => {
      stats[l.type] = (stats[l.type] || 0) + 1;
      stats.all++;
    });
    return stats;
  }, [voyageLogs, selectedId]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-gradient-to-br from-ocean-500/30 to-deep-500/20 border border-ocean-500/30">
            <Ship className="w-6 h-6 text-ocean-300" />
          </div>
          <div>
            <h1 className="text-2xl font-bold font-display text-white">航次管理</h1>
            <p className="text-sm text-slate-400">深海勘查航次计划、执行监控与日志记录</p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button className="btn-secondary text-sm flex items-center gap-2">
            <Calendar className="w-4 h-4" /> 筛选
          </button>
          <button className="btn-primary text-sm flex items-center gap-2">
            <Anchor className="w-4 h-4" /> 新建航次
          </button>
        </div>
      </div>

      <div className="glass-card p-5">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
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
              if (params.data?.voyageId) {
                setSelectedId(params.data.voyageId);
                setSelectedVoyageId(params.data.voyageId);
              }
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
              const isSelected = v.id === selectedId;
              return (
                <div
                  key={v.id}
                  onClick={() => { setSelectedId(v.id); setSelectedVoyageId(v.id); }}
                  className={cn(
                    'glass-card-hover p-5 cursor-pointer transition-all duration-300 relative overflow-hidden',
                    isSelected && 'border-ocean-400/60 bg-white/10 shadow-[0_0_30px_rgba(14,124,134,0.15)]'
                  )}
                >
                  {isSelected && (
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
                    <ChevronRight className={cn('w-5 h-5 text-slate-500 transition-all', isSelected && 'rotate-90 text-ocean-400')} />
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

          {/* 全局搜索结果提示 */}
          {logKeyword.trim() && globalSearchResults.length > 0 && !globalSearchResults.every(l => l.voyage_id === selectedId) && (
            <div className="glass-card p-3 border border-ocean-500/20 bg-ocean-500/5">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-2 text-sm text-slate-300">
                  <Search className="w-4 h-4 text-ocean-400" />
                  <span>在其他航次中找到 <b className="text-ocean-300">{globalSearchResults.filter(l => l.voyage_id !== selectedId).length}</b> 条匹配日志</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {globalSearchResults.filter(l => l.voyage_id !== selectedId).slice(0, 3).map(log => (
                    <button
                      key={log.id}
                      onClick={() => handleJumpToVoyageOfLog(log)}
                      className="text-[11px] badge border bg-white/5 text-slate-300 hover:bg-ocean-500/20 hover:text-ocean-200 transition-colors flex items-center gap-1"
                    >
                      <Navigation className="w-3 h-3" />
                      {voyages.find(v => v.id === log.voyage_id)?.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="glass-card flex flex-col overflow-hidden">
            <div className="p-4 border-b border-white/10 space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div className="flex items-center gap-2">
                  <ScrollText className="w-5 h-5 text-ocean-400" />
                  <h2 className="section-title">航次日志流</h2>
                  <span className="badge border bg-ocean-500/15 text-ocean-300 border-ocean-500/30">
                    {selectedLogs.length} / {voyageLogs.filter(l => l.voyage_id === selectedId).length} 条
                  </span>
                </div>
                <button
                  onClick={() => setShowAddLog(!showAddLog)}
                  className="btn-secondary !py-1.5 !px-3 text-xs flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />添加日志
                </button>
              </div>

              {/* 搜索框 */}
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  value={logKeyword}
                  onChange={(e) => setLogKeyword(e.target.value)}
                  placeholder="搜索日志标题、内容、作者...（支持跨航次搜索）"
                  className="input-field !pl-9 text-sm"
                />
                {logKeyword && (
                  <button
                    onClick={() => setLogKeyword('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-white/5 flex items-center justify-center text-slate-400 hover:text-white transition-colors"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>

              {/* 类型筛选 */}
              <div className="flex items-center gap-1.5 flex-wrap">
                <Filter className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                {logFilterOptions.map(opt => {
                  const Icon = opt.icon;
                  const isActive = logTypeFilter === opt.key;
                  const count = opt.key === 'all' ? logTypeStats.all || 0 : (logTypeStats[opt.key] || 0);
                  return (
                    <button
                      key={opt.key}
                      onClick={() => setLogTypeFilter(opt.key)}
                      className={cn(
                        'flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs transition-all border',
                        isActive
                          ? 'bg-ocean-500/20 text-ocean-200 border-ocean-500/40'
                          : 'bg-white/[0.02] text-slate-400 border-white/5 hover:bg-white/5 hover:text-slate-200'
                      )}
                    >
                      <Icon className="w-3 h-3" />
                      <span>{opt.label}</span>
                      <span className={cn(
                        'font-display',
                        isActive ? 'text-ocean-300' : 'text-slate-600'
                      )}>{count}</span>
                    </button>
                  );
                })}
              </div>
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

            <div ref={logContainerRef} className="flex-1 overflow-y-auto scrollbar-thin max-h-[500px]">
              {selectedLogs.length === 0 ? (
                <div className="py-16 text-center">
                  <ScrollText className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                  <p className="text-slate-500 text-sm">
                    {logKeyword.trim() || logTypeFilter !== 'all' ? '没有匹配的日志' : '暂无航次日志'}
                  </p>
                  <p className="text-slate-600 text-xs mt-1">
                    {logKeyword.trim() || logTypeFilter !== 'all'
                      ? '尝试清除筛选条件'
                      : '点击「添加日志」记录航次动态'}
                  </p>
                  {(logKeyword.trim() || logTypeFilter !== 'all') && (
                    <button
                      onClick={() => { setLogKeyword(''); setLogTypeFilter('all'); }}
                      className="mt-3 text-xs text-ocean-400 hover:text-ocean-300"
                    >
                      清除筛选
                    </button>
                  )}
                </div>
              ) : (
                <div className="relative">
                  <div className="absolute left-[27px] top-2 bottom-2 w-px bg-gradient-to-b from-ocean-500/40 via-ocean-500/20 to-transparent" />
                  <div className="p-4 space-y-4">
                    {selectedLogs.map((log, idx) => {
                      const Icon = logTypeIconMap[log.type] || Info;
                      const cfg = logTypeConfig[log.type];
                      const isHighlighted = highlightedLogId === log.id;
                      const voyageOfLog = voyages.find(v => v.id === log.voyage_id);
                      return (
                        <div
                          id={`log-item-${log.id}`}
                          key={log.id}
                          onClick={() => handleLogClick(log)}
                          className={cn(
                            'relative pl-14 animate-fade-in-up cursor-pointer',
                            isHighlighted && 'ring-2 ring-ocean-400/50 rounded-xl ring-offset-2 ring-offset-abyss-dark'
                          )}
                          style={{ animationDelay: `${idx * 50}ms` }}
                        >
                          <div className={cn(
                            'absolute left-0 top-0 w-11 h-11 rounded-xl flex items-center justify-center border backdrop-blur-sm',
                            cfg.color,
                            log.type === 'warning' && 'animate-pulse-slow',
                            isHighlighted && 'scale-110 ring-2 ring-ocean-400'
                          )}>
                            <Icon className="w-5 h-5" />
                          </div>
                          <div className={cn(
                            'glass-card-hover p-4 transition-all duration-300',
                            isHighlighted && 'bg-ocean-500/10 border-ocean-500/40'
                          )}>
                            <div className="flex items-start justify-between mb-2 gap-3">
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1 flex-wrap">
                                  <h4 className="text-white font-medium">{log.title}</h4>
                                  <span className={cn('badge border text-[10px]', cfg.color)}>
                                    {logTypeLabelMap[log.type]}
                                  </span>
                                  {/* 跨航次搜索时显示所属航次 */}
                                  {voyageOfLog && voyageOfLog.id !== selectedId && (
                                    <button
                                      onClick={(e) => { e.stopPropagation(); handleJumpToVoyageOfLog(log); }}
                                      className="badge border bg-deep-500/20 text-deep-300 border-deep-500/30 text-[10px] flex items-center gap-1 hover:bg-deep-500/30"
                                    >
                                      <ZoomIn className="w-3 h-3" />{voyageOfLog.name}
                                    </button>
                                  )}
                                </div>
                                <div className="flex items-center gap-3 text-xs text-slate-500 flex-wrap">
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
